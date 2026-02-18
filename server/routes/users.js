const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getDashboardStats, getAllUsers, deleteUser } = require('../controllers/userController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/stats', verifyToken, getDashboardStats);
router.get('/:id', getProfile);
router.put('/:id', verifyToken, upload.single('avatar'), updateProfile);

// Admin
router.get('/', verifyToken, verifyAdmin, getAllUsers);
router.delete('/:id', verifyToken, verifyAdmin, deleteUser);

module.exports = router;
