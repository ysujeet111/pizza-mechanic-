// src/controllers/menuController.js
const prisma = require('../prismaClient');

// @desc    Get all AVAILABLE menu items (public, used by mobile app)
// @route   GET /api/menu
exports.getPublicMenu = async (req, res) => {
  try {
    const items = await prisma.menuItem.findMany({
      where: { isAvailable: true },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(items);
  } catch (error) {
    console.error('getPublicMenu error:', error);
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
};
