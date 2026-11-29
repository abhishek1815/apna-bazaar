import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import connectDB from './config/db.js';
import { ensureSeedData } from './seed.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => res.send('Apna Bazaar API is running'));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

app.use('/api', (req, res) => res.status(404).json({ message: 'API endpoint not found' }));
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ 
            message: 'Invalid JSON request body' });
    }
    res.status(500).json({
         message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
export { app };
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET environment variable is not set');
        process.exit(1);
    }
    connectDB()
        .then(() => ensureSeedData())
        .then(() => app.listen(PORT, () => console.log(`Server listening on port ${PORT}`)))
        .catch((err) => {
            console.error('Startup failed:', err.message);
            process.exit(1);
        });
}
