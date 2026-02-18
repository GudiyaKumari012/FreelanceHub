const express = require('express');
const router = express.Router();
const { createCheckoutSession, confirmPayment } = require('../controllers/paymentController');
const { verifyToken } = require('../middleware/auth');

router.post('/create-checkout-session', verifyToken, createCheckoutSession);
router.get('/confirm', verifyToken, confirmPayment);

module.exports = router;
