import express from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { verifyToken, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(verifyToken);

router.post('/', async (req, res) => {
    const decremented = [];
    try {
        const cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
        if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Your cart is empty' });
        let totalAmount = 0;
        const orderItems = [];
        for (const item of cart.items) {
            const product = item.productId;
            if (!product || item.quantity < 1 || product.stock < item.quantity) {
                return res.status(400).json({ message: `${product?.name || 'A product'} is out of stock or has insufficient stock` });
            }
            totalAmount += product.price * item.quantity;
            orderItems.push({ productId: product._id, name: product.name, image: product.image, price: product.price, quantity: item.quantity });
        }
        for (const item of orderItems) {
            const updated = await Product.findOneAndUpdate(
                { _id: item.productId, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { new: true }
            );
            if (!updated) {
                for (const prev of decremented) {
                    await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } });
                }
                return res.status(400).json({ message: `${item.name} is out of stock or has insufficient stock` });
            }
            decremented.push(item);
        }
        const order = await Order.create({ userId: req.user.id, items: orderItems, totalAmount });
        cart.items = []; await cart.save();
        res.status(201).json({ message: 'Order placed successfully', data: order });
    } catch (err) {
        for (const prev of decremented) {
            await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } }).catch(() => {});
        }
        res.status(500).json({ message: err.message });
    }
});

router.get('/my-orders', async (req, res) => {
    try { const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }); res.json(orders); }
    catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/', adminOnly, async (req, res) => {
    try { const orders = await Order.find().populate('userId', 'name email').sort({ createdAt: -1 }); res.json(orders); }
    catch (err) { res.status(500).json({ message: err.message }); }
});

router.patch('/:id/status', adminOnly, async (req, res) => {
    try { const { status } = req.body; if (!['Processing', 'Shipped', 'Delivered'].includes(status)) return res.status(400).json({ message: 'Invalid order status' }); const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }); if (!order) return res.status(404).json({ message: 'Order not found' }); res.json({ message: 'Order status updated', data: order }); }
    catch (err) { res.status(400).json({ message: err.message }); }
});

export default router;
