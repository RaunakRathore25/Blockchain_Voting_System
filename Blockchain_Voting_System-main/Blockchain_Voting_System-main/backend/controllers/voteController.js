const Vote = require('../models/Vote');
const Election = require('../models/Election');
const Voter = require('../models/Voter');
const { getContract, web3, createCommitment, generateSalt } = require('../utils/web3');
const logger = require('../utils/logger');

// @desc    Cast vote (commit phase)
// @route   POST /api/votes
// @access  Public
const castVote = async (req, res, next) => {
    try {
        const { electionId, choice, walletAddress, signature } = req.body;

        if (!electionId || !choice || !walletAddress) {
            return res.status(400).json({
                success: false,
                message: 'Please provide electionId, choice, and walletAddress',
            });
        }

        const election = await Election.findById(electionId);
        if (!election) {
            return res.status(404).json({
                success: false,
                message: 'Election not found',
            });
        }

        if (election.status !== 'open') {
            return res.status(400).json({
                success: false,
                message: 'Election must be open to cast votes',
            });
        }

        // Check voter eligibility
        const voter = await Voter.findOne({
            election: electionId,
            walletAddress: walletAddress.toLowerCase(),
        });

        if (!voter) {
            return res.status(403).json({
                success: false,
                message: 'Voter not registered for this election',
            });
        }

        if (voter.voteCommitted) {
            return res.status(400).json({
                success: false,
                message: 'Vote already committed',
            });
        }

        // Generate salt and create commitment
        const salt = generateSalt();
        const commitment = createCommitment(choice, salt);

        // Commit vote on blockchain
        const contract = getContract();
        let transactionResult;

        try {
            // Verify signature (simplified - in production, use proper signature verification)
            const commitTx = await contract.methods
                .castVote(election.blockchainElectionId, commitment)
                .send({ from: walletAddress.toLowerCase(), gas: 300000 });

            transactionResult = {
                transactionHash: commitTx.transactionHash,
                blockNumber: commitTx.blockNumber,
                blockHash: commitTx.blockHash,
                gasUsed: commitTx.gasUsed,
            };

            // Save vote in MongoDB (commit phase)
            const vote = await Vote.create({
                election: electionId,
                voter: voter._id,
                walletAddress: walletAddress.toLowerCase(),
                phase: 'commit',
                commitment: commitment,
                salt: salt,
                choice: choice, // Store temporarily for reveal later
                transactionHash: commitTx.transactionHash,
                blockNumber: commitTx.blockNumber,
                blockHash: commitTx.blockHash,
                gasUsed: commitTx.gasUsed,
            });

            // Update voter record
            voter.voteCommitted = true;
            voter.metadata.commitTxHash = commitTx.transactionHash;
            await voter.save();

            // Update election metadata
            election.metadata.votesCommitted++;
            await election.save();

            logger.info(`Vote committed: ${vote._id} for election ${electionId}`);

            res.status(201).json({
                success: true,
                data: {
                    voteId: vote._id,
                    commitment,
                    salt,
                    transactionHash: commitTx.transactionHash,
                    blockNumber: commitTx.blockNumber,
                    message: 'Vote committed successfully. Keep your salt safe for reveal phase.',
                },
            });
        } catch (blockchainError) {
            logger.error(`Blockchain error committing vote: ${blockchainError.message}`);
            return res.status(500).json({
                success: false,
                message: 'Failed to commit vote on blockchain',
                error: blockchainError.message,
            });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Reveal vote (reveal phase)
// @route   POST /api/votes/reveal
// @access  Public
const revealVote = async (req, res, next) => {
    try {
        const { voteId, choice, salt, walletAddress } = req.body;

        if (!voteId || !choice || !salt || !walletAddress) {
            return res.status(400).json({
                success: false,
                message: 'Please provide voteId, choice, salt, and walletAddress',
            });
        }

        const vote = await Vote.findById(voteId);
        if (!vote) {
            return res.status(404).json({
                success: false,
                message: 'Vote not found',
            });
        }

        if (vote.walletAddress.toLowerCase() !== walletAddress.toLowerCase()) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized: vote does not belong to this wallet',
            });
        }

        const election = await Election.findById(vote.election);
        if (election.status !== 'closed') {
            return res.status(400).json({
                success: false,
                message: 'Election must be closed to reveal votes',
            });
        }

        // Verify commitment matches
        const commitment = createCommitment(choice, salt);
        if (commitment !== vote.commitment) {
            return res.status(400).json({
                success: false,
                message: 'Invalid reveal: choice and salt do not match commitment',
            });
        }

        // Reveal vote on blockchain
        const contract = getContract();

        try {
            const revealTx = await contract.methods
                .revealVote(election.blockchainElectionId, choice, salt)
                .send({ from: walletAddress.toLowerCase(), gas: 300000 });

            // Update vote record
            vote.phase = 'reveal';
            vote.verified = true;
            vote.transactionHash = revealTx.transactionHash;
            vote.blockNumber = revealTx.blockNumber;
            vote.blockHash = revealTx.blockHash;
            vote.gasUsed = revealTx.gasUsed;
            await vote.save();

            // Update voter record
            const voter = await Voter.findById(vote.voter);
            voter.voteRevealed = true;
            voter.metadata.revealTxHash = revealTx.transactionHash;
            await voter.save();

            // Update election metadata
            election.metadata.votesRevealed++;
            await election.save();

            logger.info(`Vote revealed: ${vote._id} for election ${election._id}`);

            res.status(200).json({
                success: true,
                data: {
                    voteId: vote._id,
                    choice,
                    transactionHash: revealTx.transactionHash,
                    blockNumber: revealTx.blockNumber,
                    message: 'Vote revealed successfully',
                },
            });
        } catch (blockchainError) {
            logger.error(`Blockchain error revealing vote: ${blockchainError.message}`);
            return res.status(500).json({
                success: false,
                message: 'Failed to reveal vote on blockchain',
                error: blockchainError.message,
            });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Verify vote transaction
// @route   GET /api/votes/verify/:txHash
// @access  Public
const verifyVote = async (req, res, next) => {
    try {
        const { txHash } = req.params;

        const vote = await Vote.findOne({ transactionHash: txHash }).populate(
            'election voter'
        );

        if (!vote) {
            return res.status(404).json({
                success: false,
                message: 'Vote transaction not found',
            });
        }

        // Verify on blockchain
        try {
            const receipt = await web3.eth.getTransactionReceipt(txHash);
            const transaction = await web3.eth.getTransaction(txHash);

            const confirmationCount = receipt.status
                ? await web3.eth.getBlockNumber() - receipt.blockNumber
                : 0;

            res.status(200).json({
                success: true,
                data: {
                    vote: {
                        phase: vote.phase,
                        election: vote.election.name,
                        timestamp: vote.createdAt,
                    },
                    transaction: {
                        hash: txHash,
                        blockNumber: receipt.blockNumber,
                        blockHash: receipt.blockHash,
                        from: transaction.from,
                        to: transaction.to,
                        gasUsed: receipt.gasUsed,
                        status: receipt.status ? 'Success' : 'Failed',
                        confirmations: confirmationCount,
                    },
                    verified: receipt.status === true,
                },
            });
        } catch (blockchainError) {
            res.status(200).json({
                success: true,
                data: {
                    vote: {
                        phase: vote.phase,
                        election: vote.election.name,
                        timestamp: vote.createdAt,
                    },
                    transaction: {
                        hash: txHash,
                        blockNumber: vote.blockNumber,
                        status: 'Unknown',
                    },
                    verified: false,
                    error: 'Unable to verify on blockchain',
                },
            });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's votes
// @route   GET /api/votes/my/:walletAddress
// @access  Public
const getMyVotes = async (req, res, next) => {
    try {
        const { walletAddress } = req.params;

        const votes = await Vote.find({
            walletAddress: walletAddress.toLowerCase(),
        })
            .populate('election', 'name status')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: votes.length,
            data: votes,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    castVote,
    revealVote,
    verifyVote,
    getMyVotes,
};

