const User = require('../models/User');
const Gig = require('../models/Gig');
const Order = require('../models/Order');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const { password, isAdmin, role, ...updateData } = req.body;
    if (req.file) updateData.avatar = `/uploads/${req.file.filename}`;

    const updated = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    if (role === 'freelancer') {
      const [gigs, orders] = await Promise.all([
        Gig.find({ sellerId: userId }),
        Order.find({ sellerId: userId }),
      ]);

      const earnings = orders
        .filter((o) => o.status === 'completed')
        .reduce((sum, o) => sum + o.price, 0);

      res.json({
        totalGigs: gigs.length,
        totalOrders: orders.length,
        activeOrders: orders.filter((o) => o.status === 'in_progress').length,
        completedOrders: orders.filter((o) => o.status === 'completed').length,
        totalEarnings: earnings,
      });
    } else {
      const orders = await Order.find({ buyerId: userId });
      res.json({
        totalOrders: orders.length,
        activeOrders: orders.filter((o) =>
          ['pending', 'in_progress'].includes(o.status)
        ).length,
        completedOrders: orders.filter((o) => o.status === 'completed').length,
        totalSpent: orders
          .filter((o) => o.isPaid)
          .reduce((sum, o) => sum + o.price, 0),
      });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin only
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Gig.deleteMany({ sellerId: req.params.id });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getProfile, updateProfile, getDashboardStats, getAllUsers, deleteUser };
