const express = require('express');
const {
    bulkRegisterVoters,
    getVoters,
    checkEligibility,
} = require('../controllers/voterController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router
    .route('/bulk')
    .post(protect, admin, bulkRegisterVoters);

router
    .route('/:electionId')
    .get(protect, admin, getVoters);

router
    .route('/check/:electionId/:walletAddress')
    .get(checkEligibility);

module.exports = router;

