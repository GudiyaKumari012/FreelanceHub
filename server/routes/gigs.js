const express = require('express');
const router = express.Router();
const { createGig, getGigs, getGigById, getMyGigs, updateGig, deleteGig } = require('../controllers/gigController');
const { verifyToken, verifyFreelancer } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getGigs);
router.get('/my', verifyToken, verifyFreelancer, getMyGigs);
router.get('/:id', getGigById);
router.post('/', verifyToken, verifyFreelancer, upload.array('images', 5), createGig);
router.put('/:id', verifyToken, verifyFreelancer, upload.array('images', 5), updateGig);
router.delete('/:id', verifyToken, deleteGig);

module.exports = router;
