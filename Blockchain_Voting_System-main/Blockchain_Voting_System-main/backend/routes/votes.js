const express = require('express');
const {
    castVote,
    revealVote,
    verifyVote,
    getMyVotes,
} = require('../controllers/voteController');

const router = express.Router();

router.post('/', castVote);
router.post('/reveal', revealVote);
router.get('/verify/:txHash', verifyVote);
router.get('/my/:walletAddress', getMyVotes);

module.exports = router;

