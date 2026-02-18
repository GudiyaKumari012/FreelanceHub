const express = require('express');
const router = express.Router();
const { createReview, getGigReviews, deleteReview } = require('../controllers/reviewController');
const { verifyToken } = require('../middleware/auth');

router.get('/gig/:gigId', getGigReviews);
router.post('/', verifyToken, createReview);
router.delete('/:id', verifyToken, deleteReview);

module.exports = router;
