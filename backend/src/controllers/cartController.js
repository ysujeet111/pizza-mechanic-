const prisma = require('../prismaClient');

// @desc    Get logged-in user's cart
// @route   GET /api/cart
exports.getCart = async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.id },
      include: { items: { include: { menuItem: true } } }
    });
    res.status(200).json(cart || { items: [] });
  } catch (error) {
    console.error('getCart error:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

// @desc    Add item to cart (Swipe right pe ye trigger hoga)
// @route   POST /api/cart
exports.addToCart = async (req, res) => {
  const { menuItemId } = req.body;

  if (!menuItemId) {
    return res.status(400).json({ error: 'menuItemId is required' });
  }

  try {
    const menuItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    // Cart find karo ya create karo — race-condition safe upsert
    const cart = await prisma.cart.upsert({
      where: { userId: req.user.id },
      update: {},
      create: { userId: req.user.id },
    });

    const existingItem = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, menuItemId }
    });

    if (existingItem) {
      // Pehle se hai, toh quantity badhao
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: { increment: 1 } }
      });
    } else {
      // Naya item daalo
      await prisma.cartItem.create({
        data: { cartId: cart.id, menuItemId, quantity: 1 }
      });
    }

    res.status(200).json({ success: true, message: 'Added to cart via Swipe!' });
  } catch (error) {
    console.error('addToCart error:', error);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
};

// @desc    Remove (or decrement) an item from cart
// @route   DELETE /api/cart/:cartItemId
exports.removeFromCart = async (req, res) => {
  const { cartItemId } = req.params;
  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    // Ownership check — sirf apna item delete karo
    const cartItem = await prisma.cartItem.findFirst({
      where: { id: cartItemId, cartId: cart.id }
    });
    if (!cartItem) return res.status(404).json({ error: 'Item not found in your cart' });

    if (cartItem.quantity > 1) {
      await prisma.cartItem.update({
        where: { id: cartItemId },
        data: { quantity: { decrement: 1 } }
      });
    } else {
      await prisma.cartItem.delete({ where: { id: cartItemId } });
    }

    res.status(200).json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    console.error('removeFromCart error:', error);
    res.status(500).json({ error: 'Failed to remove from cart' });
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
exports.clearCart = async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    console.error('clearCart error:', error);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
};
