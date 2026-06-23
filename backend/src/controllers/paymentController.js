const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const prisma = require('../prismaClient');

// @desc    Create Stripe Checkout Session
// @route   POST /api/payment/create-checkout-session
exports.createCheckoutSession = async (req, res) => {
  const { items, totalAmount } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items are required' });
  }
  if (!totalAmount || totalAmount <= 0) {
    return res.status(400).json({ error: 'Valid totalAmount is required' });
  }

  try {
    // Order pehle banao (status PENDING), phir Stripe session mein orderId pass karo
    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        total: totalAmount,
        status: 'PENDING',
        items: {
          create: items.map(item => ({
            menuItemId: item.id,
            quantity: item.quantity
          }))
        }
      }
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map(item => ({
        price_data: {
          currency: 'inr',
          product_data: { name: item.name },
          unit_amount: Math.round(item.price * 100), // Stripe paisa (paise) mein leta hai
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      metadata: { orderId: order.id }, // webhook mein identify karne ke liye
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:5000'}/api/payment/success?orderId=${order.id}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5000'}/api/payment/cancel`,
    });

    res.json({ url: session.url, orderId: order.id });
  } catch (error) {
    console.error('createCheckoutSession error:', error);
    res.status(500).json({ error: 'Payment failed' });
  }
};

// @desc    Stripe Webhook — Payment successful hone par chalega
// @route   POST /api/payment/webhook
// NOTE: Is route pe express.raw() middleware lagaya gaya hai (routes file mein)
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body, // raw body chahiye
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (!orderId) {
      console.error('No orderId in session metadata');
      return res.json({ received: true });
    }

    try {
      const order = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'PREPARING' },
      });

      console.log(`💰 Payment Successful! Order ${orderId} → PREPARING`);

      // Socket.io se user ko real-time update bhejo
      const io = req.app.get('io');
      if (io) {
        io.to(`user_${order.userId}`).emit('order_status_changed', {
          orderId: order.id,
          status: 'PREPARING'
        });
      }
    } catch (dbError) {
      console.error('Order update failed:', dbError);
    }
  }

  res.json({ received: true });
};
