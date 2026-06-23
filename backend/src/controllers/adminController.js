// src/controllers/adminController.js
const prisma = require('../prismaClient');

// Get all menu items (admin view — includes unavailable items too)
exports.getAllItems = async (req, res) => {
  try {
    const items = await prisma.menuItem.findMany({ orderBy: { name: 'asc' } });
    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
};

// Toggle Item Availability (God Mode)
exports.toggleItemAvailability = async (req, res) => {
  const { id } = req.params;
  const { isAvailable } = req.body;

  try {
    const updatedItem = await prisma.menuItem.update({
      where: { id },
      data: { isAvailable: Boolean(isAvailable) }
    });

    res.status(200).json({
      success: true,
      message: `Item is now ${updatedItem.isAvailable ? 'LIVE' : 'SOLD OUT'} across the App!`,
      data: updatedItem
    });
  } catch (error) {
    console.error('Error toggling item availability:', error);
    if (error.code === 'P2025') return res.status(404).json({ error: 'Item not found' });
    res.status(500).json({ error: 'Failed to update item status' });
  }
};

// Create New Menu Item
exports.createMenuItem = async (req, res) => {
  const { name, description, price, category, image3dUrl } = req.body;

  if (!name || price === undefined || !category) {
    return res.status(400).json({ error: 'name, price and category are required' });
  }

  try {
    const newItem = await prisma.menuItem.create({
      data: { name, description, price: parseFloat(price), category, image3dUrl }
    });
    res.status(201).json({ success: true, data: newItem });
  } catch (error) {
    console.error('Error creating menu item:', error);
    res.status(500).json({ error: 'Failed to create menu item' });
  }
};

// Delete a menu item
exports.deleteMenuItem = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.menuItem.delete({ where: { id } });
    res.status(200).json({ success: true, message: 'Item deleted' });
  } catch (error) {
    console.error('Error deleting item:', error);
    if (error.code === 'P2025') return res.status(404).json({ error: 'Item not found' });
    res.status(500).json({ error: 'Failed to delete item' });
  }
};
