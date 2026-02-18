const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Gig = require('../models/Gig');

const createCheckoutSession = async (req, res) => {
  try {
    const { gigId } = req.body;
    const gig = await Gig.findById(gigId).populate('sellerId', 'username');
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    // Create a pending order first
    const order = new Order({
      gigId: gig._id,
      gigTitle: gig.title,
      gigImage: gig.images[0] || '',
      buyerId: req.user.id,
      sellerId: gig.sellerId._id,
      price: gig.price,
      deliveryTime: gig.deliveryTime,
      status: 'pending',
    });
    await order.save();

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: gig.title,
              description: `Service by ${gig.sellerId.username}`,
              images: gig.images.length > 0 ? [`${process.env.CLIENT_URL}${gig.images[0]}`] : [],
            },
            unit_amount: gig.price * 100, // cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/order-success?orderId=${order._id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/gig/${gigId}`,
      metadata: { orderId: order._id.toString() },
    });

    order.paymentIntent = session.id;
    await order.save();

    res.json({ url: session.url, orderId: order._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const confirmPayment = async (req, res) => {
  try {
    const { orderId, sessionId } = req.query;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (sessionId && process.env.STRIPE_SECRET_KEY) {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.payment_status === 'paid') {
        order.isPaid = true;
        order.status = 'pending';
        await order.save();
      }
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createCheckoutSession, confirmPayment };
