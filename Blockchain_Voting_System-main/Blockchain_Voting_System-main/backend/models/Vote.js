const mongoose = require('mongoose');

const voteSchema = mongoose.Schema(
    {
        election: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Election',
            required: true,
        },
        voter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Voter',
            required: true,
        },
        walletAddress: {
            type: String,
            required: true,
            lowercase: true,
        },
        phase: {
            type: String,
            enum: ['commit', 'reveal'],
            required: true,
        },
        commitment: {
            type: String, // Hash of choice + salt
            default: '',
        },
        choice: {
            type: String, // Revealed choice
            default: '',
        },
        salt: {
            type: String, // Random salt for commit-reveal
            default: '',
        },
        transactionHash: {
            type: String,
            required: true,
        },
        blockNumber: {
            type: Number,
            default: 0,
        },
        blockHash: {
            type: String,
            default: '',
        },
        gasUsed: {
            type: Number,
            default: 0,
        },
        verified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
voteSchema.index({ election: 1, voter: 1 });
voteSchema.index({ transactionHash: 1 });
voteSchema.index({ walletAddress: 1, election: 1 });

module.exports = mongoose.model('Vote', voteSchema);

