const Voter = require('../models/Voter');
const Election = require('../models/Election');
const { getContract, web3 } = require('../utils/web3');
const logger = require('../utils/logger');

// @desc    Bulk register voters
// @route   POST /api/voters/bulk
// @access  Private/Admin
const bulkRegisterVoters = async (req, res, next) => {
    try {
        const { electionId, voters } = req.body;

        if (!electionId || !voters || !Array.isArray(voters)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide electionId and voters array',
            });
        }

        const election = await Election.findById(electionId);
        if (!election) {
            return res.status(404).json({
                success: false,
                message: 'Election not found',
            });
        }

        const contract = getContract();
        const accounts = await web3.eth.getAccounts();
        const adminAccount = accounts[0];

        const registeredVoters = [];
        const walletAddresses = [];

        // Register voters in MongoDB
        for (const voterData of voters) {
            try {
                const voter = await Voter.findOneAndUpdate(
                    {
                        voterId: voterData.voterId,
                        election: electionId,
                    },
                    {
                        voterId: voterData.voterId,
                        walletAddress: voterData.walletAddress.toLowerCase(),
                        election: electionId,
                    },
                    { upsert: true, new: true }
                );

                registeredVoters.push(voter);
                walletAddresses.push(voterData.walletAddress.toLowerCase());
            } catch (error) {
                logger.error(`Error registering voter ${voterData.voterId}: ${error.message}`);
            }
        }

        // Register voters on blockchain in batches
        try {
            const batchSize = 50; // Ethereum gas limit consideration
            for (let i = 0; i < walletAddresses.length; i += batchSize) {
                const batch = walletAddresses.slice(i, i + batchSize);
                await contract.methods
                    .registerVotersBatch(election.blockchainElectionId, batch)
                    .send({ from: adminAccount, gas: 3000000 });

                // Update MongoDB records
                for (let j = i; j < Math.min(i + batchSize, walletAddresses.length); j++) {
                    await Voter.findOneAndUpdate(
                        {
                            walletAddress: walletAddresses[j],
                            election: electionId,
                        },
                        { registeredOnChain: true }
                    );
                }
            }

            // Update election metadata
            election.metadata.totalVoters = registeredVoters.length;
            await election.save();

            logger.info(`Bulk registered ${registeredVoters.length} voters for election ${electionId}`);

            res.status(200).json({
                success: true,
                message: `Successfully registered ${registeredVoters.length} voters`,
                data: registeredVoters,
            });
        } catch (blockchainError) {
            logger.error(`Blockchain registration error: ${blockchainError.message}`);
            res.status(200).json({
                success: true,
                message: `Registered ${registeredVoters.length} voters in database. Blockchain registration pending.`,
                data: registeredVoters,
                warning: 'Blockchain registration failed',
            });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get voters for an election
// @route   GET /api/voters/:electionId
// @access  Private/Admin
const getVoters = async (req, res, next) => {
    try {
        const voters = await Voter.find({ election: req.params.electionId })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: voters.length,
            data: voters,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Check voter eligibility
// @route   GET /api/voters/check/:electionId/:walletAddress
// @access  Public
const checkEligibility = async (req, res, next) => {
    try {
        const { electionId, walletAddress } = req.params;

        const election = await Election.findById(electionId);
        if (!election) {
            return res.status(404).json({
                success: false,
                message: 'Election not found',
            });
        }

        const voter = await Voter.findOne({
            election: electionId,
            walletAddress: walletAddress.toLowerCase(),
        });

        if (!voter) {
            return res.status(200).json({
                success: true,
                eligible: false,
                message: 'Voter not registered',
            });
        }

        // Check on blockchain
        try {
            const contract = getContract();
            const isRegistered = await contract.methods
                .isVoterRegistered(election.blockchainElectionId, walletAddress.toLowerCase())
                .call();

            const hasCommitted = await contract.methods
                .hasCommittedVote(election.blockchainElectionId, walletAddress.toLowerCase())
                .call();

            res.status(200).json({
                success: true,
                eligible: isRegistered,
                voter: {
                    voterId: voter.voterId,
                    hasCommitted,
                    hasRevealed: voter.voteRevealed,
                },
            });
        } catch (blockchainError) {
            res.status(200).json({
                success: true,
                eligible: !!voter,
                voter: {
                    voterId: voter.voterId,
                    registeredOnChain: voter.registeredOnChain,
                },
            });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    bulkRegisterVoters,
    getVoters,
    checkEligibility,
};

