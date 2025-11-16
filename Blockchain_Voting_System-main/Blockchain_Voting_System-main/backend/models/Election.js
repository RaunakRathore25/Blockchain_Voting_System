const mongoose = require('mongoose');

const electionSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add an election name'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Please add a description'],
        },
        candidates: [
            {
                name: {
                    type: String,
                    required: true,
                },
                party: {
                    type: String,
                    default: 'Independent',
                },
            },
        ],
        startTime: {
            type: Date,
            required: true,
        },
        endTime: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ['created', 'open', 'closed', 'tallied'],
            default: 'created',
        },
        blockchainElectionId: {
            type: Number,
            required: true,
        },
        contractAddress: {
            type: String,
            required: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        metadata: {
            totalVoters: {
                type: Number,
                default: 0,
            },
            votesCommitted: {
                type: Number,
                default: 0,
            },
            votesRevealed: {
                type: Number,
                default: 0,
            },
        },
    },
    {
        timestamps: true,
    }
);

// Index for faster queries
electionSchema.index({ status: 1 });
electionSchema.index({ blockchainElectionId: 1 });

module.exports = mongoose.model('Election', electionSchema);

