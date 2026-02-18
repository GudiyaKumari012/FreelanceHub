const Order = require('../models/Order');
const Gig = require('../models/Gig');

const getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    const query = role === 'freelancer' ? { sellerId: userId } : { buyerId: userId };
    const orders = await Order.find(query)
      .populate('gigId', 'title images category')
      .populate('buyerId', 'username avatar')
      .populate('sellerId', 'username avatar')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('gigId')
      .populate('buyerId', 'username avatar email')
      .populate('sellerId', 'username avatar email');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    const userId = req.user.id;
    if (order.buyerId._id.toString() !== userId && order.sellerId._id.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const userId = req.user.id;
    const isSeller = order.sellerId.toString() === userId;
    const isBuyer = order.buyerId.toString() === userId;

    // Only seller can mark as delivered
    if (status === 'delivered' && !isSeller) {
      return res.status(403).json({ message: 'Only seller can mark as delivered' });
    }
    // Only buyer can mark as completed
    if (status === 'completed' && !isBuyer) {
      return res.status(403).json({ message: 'Only buyer can complete the order' });
    }

    order.status = status;
    await order.save();

    // Increment gig sales if completed
    if (status === 'completed') {
      await Gig.findByIdAndUpdate(order.gigId, { $inc: { sales: 1 } });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addRequirements = async (req, res) => {
  try {
    const { requirements } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.buyerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    order.requirements = requirements;
    order.status = 'in_progress';
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getOrders, getOrderById, updateOrderStatus, addRequirements };
