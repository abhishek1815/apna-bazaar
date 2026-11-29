import express from 'express';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import { verifyToken, adminOnly } from '../middleware/auth.js';

const router = express.Router();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickProductFields = (body = {}) => ({
    name: body.name,
    description: body.description,
    price: body.price,
    category: body.category,
    stock: body.stock,
    image: body.image
});

router.get('/', async (req, res) => {
    try {
        const { search, category, minPrice, maxPrice } = req.query;
        const filter = {};
        if (search && search.trim()) filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
        if (category && category !== 'All') filter.category = category;
        const priceFilter = {};
        if (minPrice !== undefined && minPrice !== '') {
            const min = Number(minPrice);
            if (!Number.isFinite(min)) return res.status(400).json({ message: 'Invalid minimum price' });
            priceFilter.$gte = min;
        }
        if (maxPrice !== undefined && maxPrice !== '') {
            const max = Number(maxPrice);
            if (!Number.isFinite(max)) return res.status(400).json({ message: 'Invalid maximum price' });
            priceFilter.$lte = max;
        }
        if (Object.keys(priceFilter).length > 0) filter.price = priceFilter;
        const products = await Product.find(filter).sort({ createdAt: -1 });
        res.json(products);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id', async (req, res) => {
    try { const product = await Product.findById(req.params.id); if (!product) return res.status(404).json({ message: 'Product not found' }); res.json(product); }
    catch (err) { res.status(400).json({ message: 'Invalid product ID' }); }
});

router.post('/', verifyToken, adminOnly, async (req, res) => {
    try { const product = await Product.create(pickProductFields(req.body)); res.status(201).json({ message: 'Product added successfully', data: product }); }
    catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', verifyToken, adminOnly, async (req, res) => {
    try { const product = await Product.findByIdAndUpdate(req.params.id, pickProductFields(req.body), { new: true, runValidators: true }); if (!product) return res.status(404).json({ message: 'Product not found' }); res.json({ message: 'Product updated successfully', data: product }); }
    catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', verifyToken, adminOnly, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        await Cart.updateMany({}, { $pull: { items: { productId: product._id } } });
        res.json({ message: 'Product deleted successfully' });
    }
    catch (err) { res.status(400).json({ message: err.message }); }
});

export default router;
