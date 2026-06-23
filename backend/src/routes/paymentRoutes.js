const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { createCheckoutSession, stripeWebhook } = require('../controllers/paymentController');

router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhook
);

router.post('/create-checkout-session', protect, createCheckoutSession);

router.get('/success', (req, res) => {
  res.send('<h2>✅ Payment Successful! Order confirmed.</h2>');
});
router.get('/cancel', (req, res) => {
  res.send('<h2>❌ Payment Cancelled.</h2>');
});

module.exports = router;
