import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
    try {
        const name = req.body?.name?.trim();
        const email = req.body?.email?.trim().toLowerCase();
        const password = req.body?.password;
        if (!name || !email || !password) return res.status(400).json({ message: 'Please fill all fields' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address' });
        if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ message: 'Password must contain at least 6 characters' });
        const oldUser = await User.findOne({ email });
        if (oldUser) return res.status(400).json({ message: 'Email already registered' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword, role: 'customer' });
        const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ message: 'Account created successfully', token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/login', async (req, res) => {
    try {
        const email = req.body?.email?.trim().toLowerCase();
        const password = req.body?.password;
        if (!email || !password || typeof password !== 'string') return res.status(400).json({ message: 'Please enter email and password' });
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid email or password' });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: 'Invalid email or password' });
        const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({ message: 'Login successful', token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/me', verifyToken, async (req, res) => {
    try { const user = await User.findById(req.user.id).select('-password'); if (!user) return res.status(404).json({ message: 'User not found' }); res.json(user); }
    catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
