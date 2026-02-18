// routes/orders.js
const express = require('express');
const router = express.Router();
const { getOrders, getOrderById, updateOrderStatus, addRequirements } = require('../controllers/orderController');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, getOrders);
router.get('/:id', verifyToken, getOrderById);
router.put('/:id/status', verifyToken, updateOrderStatus);
router.put('/:id/requirements', verifyToken, addRequirements);

module.exports = router;
