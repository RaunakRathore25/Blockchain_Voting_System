const Election = require('../models/Election');
const Voter = require('../models/Voter');
const Vote = require('../models/Vote');
const { getContract, web3, sendTransaction } = require('../utils/web3');
const config = require('../config');
const logger = require('../utils/logger');

// @desc    Create new election
// @route   POST /api/elections
// @access  Private/Admin
const createElection = async (req, res, next) => {
    try {
        const { name, description, candidates, startTime, endTime } = req.body;

        // Validation
        if (!name || !description || !candidates || !startTime || !endTime) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields',
            });
        }

        if (candidates.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'At least 2 candidates required',
            });
        }

        // Convert dates to timestamps
        const startTimestamp = Math.floor(new Date(startTime).getTime() / 1000);
        const endTimestamp = Math.floor(new Date(endTime).getTime() / 1000);

        if (endTimestamp <= startTimestamp) {
            return res.status(400).json({
                success: false,
                message: 'End time must be after start time',
            });
        }

        // Create election on blockchain
        const contract = getContract();
        const accounts = await web3.eth.getAccounts();
        const adminAccount = accounts[0]; // Assuming first account is admin

        const createTx = await contract.methods
            .createElection(name, description, startTimestamp, endTimestamp)
            .send({ from: adminAccount, gas: 3000000 });

        // Get election ID from event
        const events = await contract.getPastEvents('ElectionCreated', {
            filter: {},
            fromBlock: createTx.blockNumber,
            toBlock: 'latest',
        });

        const blockchainElectionId = events[0].returnValues.electionId;

        // Create election in MongoDB
        const election = await Election.create({
            name,
            description,
            candidates,
            startTime,
            endTime,
            status: 'created',
            blockchainElectionId: parseInt(blockchainElectionId),
            contractAddress: config.blockchain.contractAddress,
            createdBy: req.user.id,
        });

        logger.info(`Election created: ${election._id} (Blockchain ID: ${blockchainElectionId})`);

        res.status(201).json({
            success: true,
            data: election,
            transactionHash: createTx.transactionHash,
            blockNumber: createTx.blockNumber,
        });
    } catch (error) {
        logger.error(`Error creating election: ${error.message}`);
        next(error);
    }
};

// @desc    Get all elections
// @route   GET /api/elections
// @access  Public
const getElections = async (req, res, next) => {
    try {
        const elections = await Election.find()
            .populate('createdBy', 'username email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: elections.length,
            data: elections,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single election
// @route   GET /api/elections/:id
// @access  Public
const getElection = async (req, res, next) => {
    try {
        const election = await Election.findById(req.params.id).populate(
            'createdBy',
            'username email'
        );

        if (!election) {
            return res.status(404).json({
                success: false,
                message: 'Election not found',
            });
        }

        // Get blockchain data
        try {
            const contract = getContract();
            const blockchainData = await contract.methods
                .getElection(election.blockchainElectionId)
                .call();

            const registeredCount = await contract.methods
                .getRegisteredVoterCount(election.blockchainElectionId)
                .call();

            res.status(200).json({
                success: true,
                data: {
                    ...election.toObject(),
                    blockchain: {
                        registeredVoters: parseInt(registeredCount),
                        status: ['Created', 'Open', 'Closed', 'Tallied'][blockchainData.status],
                    },
                },
            });
        } catch (blockchainError) {
            res.status(200).json({
                success: true,
                data: election,
                blockchainError: 'Unable to fetch blockchain data',
            });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Open election
// @route   PUT /api/elections/:id/open
// @access  Private/Admin
const openElection = async (req, res, next) => {
    try {
        const election = await Election.findById(req.params.id);

        if (!election) {
            return res.status(404).json({
                success: false,
                message: 'Election not found',
            });
        }

        if (election.status !== 'created') {
            return res.status(400).json({
                success: false,
                message: 'Election must be in created status',
            });
        }

        // Open election on blockchain
        const contract = getContract();
        const accounts = await web3.eth.getAccounts();

        const openTx = await contract.methods
            .openElection(election.blockchainElectionId)
            .send({ from: accounts[0], gas: 3000000 });

        // Update election status
        election.status = 'open';
        await election.save();

        logger.info(`Election opened: ${election._id}`);

        res.status(200).json({
            success: true,
            data: election,
            transactionHash: openTx.transactionHash,
            blockNumber: openTx.blockNumber,
        });
    } catch (error) {
        logger.error(`Error opening election: ${error.message}`);
        next(error);
    }
};

// @desc    Close election
// @route   PUT /api/elections/:id/close
// @access  Private/Admin
const closeElection = async (req, res, next) => {
    try {
        const election = await Election.findById(req.params.id);

        if (!election) {
            return res.status(404).json({
                success: false,
                message: 'Election not found',
            });
        }

        if (election.status !== 'open') {
            return res.status(400).json({
                success: false,
                message: 'Election must be in open status',
            });
        }

        // Close election on blockchain
        const contract = getContract();
        const accounts = await web3.eth.getAccounts();

        const closeTx = await contract.methods
            .closeElection(election.blockchainElectionId)
            .send({ from: accounts[0], gas: 3000000 });

        // Update election status
        election.status = 'closed';
        await election.save();

        logger.info(`Election closed: ${election._id}`);

        res.status(200).json({
            success: true,
            data: election,
            transactionHash: closeTx.transactionHash,
            blockNumber: closeTx.blockNumber,
        });
    } catch (error) {
        logger.error(`Error closing election: ${error.message}`);
        next(error);
    }
};

// @desc    Get election tally
// @route   GET /api/elections/:id/tally
// @access  Public
const getTally = async (req, res, next) => {
    try {
        const election = await Election.findById(req.params.id);

        if (!election) {
            return res.status(404).json({
                success: false,
                message: 'Election not found',
            });
        }

        // Get tallies from blockchain
        const contract = getContract();
        const tallies = {};

        for (const candidate of election.candidates) {
            const count = await contract.methods
                .getTally(election.blockchainElectionId, candidate.name)
                .call();
            tallies[candidate.name] = parseInt(count);
        }

        // Get vote statistics
        const voteStats = await Vote.aggregate([
            { $match: { election: election._id, phase: 'reveal' } },
            {
                $group: {
                    _id: '$choice',
                    count: { $sum: 1 },
                },
            },
        ]);

        res.status(200).json({
            success: true,
            data: {
                election: election.name,
                tallies,
                voteStats,
                metadata: election.metadata,
            },
        });
    } catch (error) {
        logger.error(`Error getting tally: ${error.message}`);
        next(error);
    }
};

module.exports = {
    createElection,
    getElections,
    getElection,
    openElection,
    closeElection,
    getTally,
};

