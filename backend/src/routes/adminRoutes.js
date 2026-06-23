// src/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const {
  toggleItemAvailability,
  createMenuItem,
  deleteMenuItem,
  getAllItems
} = require('../controllers/adminController');
const { getAllOrders, updateOrderStatus } = require('../controllers/adminOrderController');
const { getAdminInsight } = require('../controllers/aiController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/items', protect, adminOnly, getAllItems);
router.post('/item', protect, adminOnly, createMenuItem);
router.put('/item/:id/toggle', protect, adminOnly, toggleItemAvailability);
router.delete('/item/:id', protect, adminOnly, deleteMenuItem);

router.get('/orders', protect, adminOnly, getAllOrders);
router.put('/orders/:id/status', protect, adminOnly, updateOrderStatus);

router.get('/ai-insights', protect, adminOnly, getAdminInsight);

module.exports = router;
