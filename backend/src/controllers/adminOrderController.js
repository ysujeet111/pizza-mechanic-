const prisma = require('../prismaClient');

const VALID_STATUSES = ['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

// @desc    Admin order status update + Socket.io real-time emit to the customer
// @route   PUT /api/admin/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`
    });
  }

  try {
    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: { user: true }
    });

    // Socket.io se real-time update bhejo connected client ko
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${order.userId}`).emit('order_status_changed', {
        orderId: order.id,
        status: order.status
      });
      console.log(`📡 Emitted status update to user_${order.userId}: ${status}`);
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error('updateOrderStatus error:', error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.status(500).json({ error: 'Failed to update status' });
  }
};

// @desc    Get all orders (Admin dashboard)
// @route   GET /api/admin/orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { menuItem: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(orders);
  } catch (error) {
    console.error('getAllOrders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};
