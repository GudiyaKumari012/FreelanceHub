const Review = require('../models/Review');
const Gig = require('../models/Gig');
const Order = require('../models/Order');

const createReview = async (req, res) => {
  try {
    const { gigId, orderId, rating, comment } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.buyerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the buyer can leave a review' });
    }
    if (order.status !== 'completed') {
      return res.status(400).json({ message: 'Order must be completed before reviewing' });
    }
    if (order.isReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this order' });
    }

    const review = new Review({ gigId, userId: req.user.id, orderId, rating, comment });
    await review.save();

    // Update gig stats
    await Gig.findByIdAndUpdate(gigId, {
      $inc: { totalStars: rating, starNumber: 1 },
    });

    order.isReviewed = true;
    await order.save();

    const populated = await review.populate('userId', 'username avatar');
    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You have already reviewed this order' });
    }
    res.status(500).json({ message: err.message });
  }
};

const getGigReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ gigId: req.params.gigId })
      .populate('userId', 'username avatar country')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.userId.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Revert gig stats
    await Gig.findByIdAndUpdate(review.gigId, {
      $inc: { totalStars: -review.rating, starNumber: -1 },
    });

    await review.deleteOne();
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createReview, getGigReviews, deleteReview };
