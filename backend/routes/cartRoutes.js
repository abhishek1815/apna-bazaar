import express from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();
router.use(verifyToken);

router.get('/', async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
        if (!cart) return res.json({ items: [] });
        const validItems = cart.items.filter(i => i.productId !== null);
        if (validItems.length !== cart.items.length) {
            cart.items = validItems.map(i => ({ productId: i.productId._id, quantity: i.quantity }));
            await cart.save();
            return res.json(await Cart.findById(cart._id).populate('items.productId'));
        }
        res.json(cart);
    }
    catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body || {};
        const qty = Number(quantity);
        if (!productId) return res.status(400).json({ message: 'Product ID is required' });
        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        if (!Number.isInteger(qty) || qty < 1 || qty > product.stock) return res.status(400).json({ message: 'Requested quantity is not available' });
        let cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) cart = await Cart.create({ userId: req.user.id, items: [] });
        const item = cart.items.find(i => i.productId?.toString() === productId);
        if (item) { if (item.quantity + qty > product.stock) return res.status(400).json({ message: 'Not enough stock available' }); item.quantity += qty; }
        else cart.items.push({ productId, quantity: qty });
        await cart.save();
        res.json({ message: 'Cart updated', data: await Cart.findById(cart._id).populate('items.productId') });
    } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:productId', async (req, res) => {
    try {
        const qty = Number(req.body?.quantity);
        const cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) return res.status(404).json({ message: 'Cart not found' });
        const item = cart.items.find(i => i.productId?.toString() === req.params.productId);
        if (!item) return res.status(404).json({ message: 'Item not found in cart' });
        const product = await Product.findById(req.params.productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        if (!Number.isInteger(qty) || qty < 1 || qty > product.stock) return res.status(400).json({ message: 'Quantity is not available' });
        item.quantity = qty; await cart.save();
        res.json({ message: 'Quantity updated', data: await Cart.findById(cart._id).populate('items.productId') });
    } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:productId', async (req, res) => {
    try { const cart = await Cart.findOne({ userId: req.user.id }); if (!cart) return res.status(404).json({ message: 'Cart not found' }); cart.items = cart.items.filter(i => i.productId && i.productId.toString() !== req.params.productId); await cart.save(); res.json({ message: 'Item removed', data: await Cart.findById(cart._id).populate('items.productId') }); }
    catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
