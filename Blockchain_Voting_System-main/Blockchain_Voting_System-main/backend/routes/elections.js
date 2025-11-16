const express = require('express');
const {
    createElection,
    getElections,
    getElection,
    openElection,
    closeElection,
    getTally,
} = require('../controllers/electionController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router
    .route('/')
    .get(getElections)
    .post(protect, admin, createElection);

router
    .route('/:id')
    .get(getElection);

router
    .route('/:id/open')
    .put(protect, admin, openElection);

router
    .route('/:id/close')
    .put(protect, admin, closeElection);

router
    .route('/:id/tally')
    .get(getTally);

module.exports = router;

