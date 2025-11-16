const mongoose = require('mongoose');

const voterSchema = mongoose.Schema(
    {
        voterId: {
            type: String,
            required: true,
            trim: true,
        },
        walletAddress: {
            type: String,
            required: true,
            lowercase: true,
        },
        election: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Election',
            required: true,
        },
        registeredOnChain: {
            type: Boolean,
            default: false,
        },
        hasVoted: {
            type: Boolean,
            default: false,
        },
        voteCommitted: {
            type: Boolean,
            default: false,
        },
        voteRevealed: {
            type: Boolean,
            default: false,
        },
        metadata: {
            registrationTxHash: {
                type: String,
                default: '',
            },
            commitTxHash: {
                type: String,
                default: '',
            },
            revealTxHash: {
                type: String,
                default: '',
            },
        },
    },
    {
        timestamps: true,
    }
);

// Compound index to ensure unique voter per election
voterSchema.index({ voterId: 1, election: 1 }, { unique: true });
voterSchema.index({ walletAddress: 1, election: 1 });

module.exports = mongoose.model('Voter', voterSchema);

