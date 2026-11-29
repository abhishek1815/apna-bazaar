import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { app } from '../server.js';
import { ensureSeedData } from '../seed.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';

dotenv.config();

let server;
let baseUrl;
let adminToken;
let customerToken;
let createdProductId;
let secondProductId;

async function request(path, { method = 'GET', token, body } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { json = text; }
    return { status: res.status, data: json };
}

describe('Apna Bazaar API Integration Tests', () => {
    before(async () => {
        const baseUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/apna_bazaar';
        const testUri = baseUri.replace(/\/[^/?]+(\?|$)/, '/apna_bazaar_test$1');
        await mongoose.connect(testUri);
        await mongoose.connection.dropDatabase();

        const adminPassword = await bcrypt.hash('Admin@123', 10);
        await User.create({ name: 'Test Admin', email: 'admin@apnabazaar.com', password: adminPassword, role: 'admin' });

        await new Promise((resolve) => {
            server = app.listen(0, '127.0.0.1', () => {
                const { port } = server.address();
                baseUrl = `http://127.0.0.1:${port}/api`;
                resolve();
            });
        });
    });

    after(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
        if (server) await new Promise((resolve) => server.close(resolve));
    });

    describe('Auth & Middleware', () => {
        it('rejects registration with missing fields or invalid email or short password', async () => {
            let res = await request('/auth/register', { method: 'POST', body: { name: '   ', email: 'a@b.com', password: 'password123' } });
            assert.equal(res.status, 400);

            res = await request('/auth/register', { method: 'POST', body: { name: 'Alice', email: 'not-an-email', password: 'password123' } });
            assert.equal(res.status, 400);

            res = await request('/auth/register', { method: 'POST', body: { name: 'Alice', email: 'alice@example.com', password: '123' } });
            assert.equal(res.status, 400);
        });

        it('registers a customer, prevents duplicate email, and logs in', async () => {
            const reg = await request('/auth/register', {
                method: 'POST',
                body: { name: 'Alice', email: 'Alice@Example.com', password: 'secret123' },
            });
            assert.equal(reg.status, 201);
            assert.equal(reg.data.user.role, 'customer');
            assert.equal(reg.data.user.email, 'alice@example.com');
            assert.ok(reg.data.token);
            customerToken = reg.data.token;

            const dup = await request('/auth/register', {
                method: 'POST',
                body: { name: 'Alice 2', email: 'alice@example.com', password: 'secret123' },
            });
            assert.equal(dup.status, 400);

            const loginRes = await request('/auth/login', {
                method: 'POST',
                body: { email: 'alice@example.com', password: 'secret123' },
            });
            assert.equal(loginRes.status, 200);
            assert.ok(loginRes.data.token);
        });

        it('returns 400 (not 500) on login with missing password or wrong credentials', async () => {
            const missingPwd = await request('/auth/login', {
                method: 'POST',
                body: { email: 'alice@example.com' },
            });
            assert.equal(missingPwd.status, 400);

            const badPwd = await request('/auth/login', {
                method: 'POST',
                body: { email: 'alice@example.com', password: 'wrongpassword' },
            });
            assert.equal(badPwd.status, 400);
        });

        it('logs in seeded admin and protects /auth/me', async () => {
            const unauth = await request('/auth/me');
            assert.equal(unauth.status, 401);

            const adminLogin = await request('/auth/login', {
                method: 'POST',
                body: { email: 'admin@apnabazaar.com', password: 'Admin@123' },
            });
            assert.equal(adminLogin.status, 200);
            assert.equal(adminLogin.data.user.role, 'admin');
            adminToken = adminLogin.data.token;

            const me = await request('/auth/me', { token: customerToken });
            assert.equal(me.status, 200);
            assert.equal(me.data.email, 'alice@example.com');
            assert.equal(me.data.password, undefined);
        });
    });

    describe('Products & Filtering', () => {
        it('blocks customer from creating products and validates negative price/stock', async () => {
            const forbidden = await request('/products', {
                method: 'POST',
                token: customerToken,
                body: { name: 'Hack', description: 'Desc', price: 100, category: 'Home', stock: 5, image: 'https://example.com/a.jpg' },
            });
            assert.equal(forbidden.status, 403);

            const badPrice = await request('/products', {
                method: 'POST',
                token: adminToken,
                body: { name: 'Bad', description: 'Desc', price: -10, category: 'Home', stock: 5, image: 'https://example.com/a.jpg' },
            });
            assert.equal(badPrice.status, 400);

            const badStock = await request('/products', {
                method: 'POST',
                token: adminToken,
                body: { name: 'Bad', description: 'Desc', price: 100, category: 'Home', stock: -1, image: 'https://example.com/a.jpg' },
            });
            assert.equal(badStock.status, 400);
        });

        it('allows admin to create, update, and filter products safely', async () => {
            const p1 = await request('/products', {
                method: 'POST',
                token: adminToken,
                body: { name: 'Ceramic Mug (Large)', description: 'Handcrafted mug', price: 500, category: 'Home', stock: 5, image: 'https://example.com/mug.jpg' },
            });
            assert.equal(p1.status, 201);
            createdProductId = p1.data.data._id;

            const p2 = await request('/products', {
                method: 'POST',
                token: adminToken,
                body: { name: 'Linen Tote', description: 'Market bag', price: 1200, category: 'Accessories', stock: 2, image: 'https://example.com/tote.jpg' },
            });
            assert.equal(p2.status, 201);
            secondProductId = p2.data.data._id;

            // Regex special char search should not throw 500
            const regexSearch = await request('/products?search=(');
            assert.equal(regexSearch.status, 200);
            assert.equal(regexSearch.data.length, 1);

            // Invalid minPrice returns 400 instead of NaN CastError 500
            const badFilter = await request('/products?minPrice=abc');
            assert.equal(badFilter.status, 400);

            const filtered = await request('/products?category=Home&minPrice=400&maxPrice=600');
            assert.equal(filtered.status, 200);
            assert.equal(filtered.data.length, 1);
            assert.equal(filtered.data[0].name, 'Ceramic Mug (Large)');

            const updated = await request(`/products/${createdProductId}`, {
                method: 'PUT',
                token: adminToken,
                body: { name: 'Ceramic Mug (Large)', description: 'Updated', price: 550, category: 'Home', stock: 5, image: 'https://example.com/mug.jpg' },
            });
            assert.equal(updated.status, 200);
            assert.equal(updated.data.data.price, 550);
        });

        it('returns 400 for invalid product ID and 404 for unknown ObjectId', async () => {
            const invalid = await request('/products/not-an-id');
            assert.equal(invalid.status, 400);

            const missing = await request(`/products/${new mongoose.Types.ObjectId()}`);
            assert.equal(missing.status, 404);
        });
    });

    describe('Cart & Orders', () => {
        it('validates cart quantities and handles add/update/delete', async () => {
            const floatQty = await request('/cart', {
                method: 'POST',
                token: customerToken,
                body: { productId: createdProductId, quantity: 1.5 },
            });
            assert.equal(floatQty.status, 400);

            const nanQty = await request('/cart', {
                method: 'POST',
                token: customerToken,
                body: { productId: createdProductId, quantity: 'abc' },
            });
            assert.equal(nanQty.status, 400);

            const overStock = await request('/cart', {
                method: 'POST',
                token: customerToken,
                body: { productId: createdProductId, quantity: 99 },
            });
            assert.equal(overStock.status, 400);

            const add1 = await request('/cart', {
                method: 'POST',
                token: customerToken,
                body: { productId: createdProductId, quantity: 2 },
            });
            assert.equal(add1.status, 200);
            assert.equal(add1.data.data.items.length, 1);

            const upd = await request(`/cart/${createdProductId}`, {
                method: 'PUT',
                token: customerToken,
                body: { quantity: 3 },
            });
            assert.equal(upd.status, 200);
            assert.equal(upd.data.data.items[0].quantity, 3);

            const add2 = await request('/cart', {
                method: 'POST',
                token: customerToken,
                body: { productId: secondProductId, quantity: 1 },
            });
            assert.equal(add2.status, 200);
            assert.equal(add2.data.data.items.length, 2);

            const rem = await request(`/cart/${secondProductId}`, {
                method: 'DELETE',
                token: customerToken,
            });
            assert.equal(rem.status, 200);
            assert.equal(rem.data.data.items.length, 1);
        });

        it('removes deleted products from customer carts cleanly', async () => {
            const temp = await request('/products', {
                method: 'POST',
                token: adminToken,
                body: { name: 'Temp Item', description: 'Temp', price: 200, category: 'Lifestyle', stock: 4, image: 'https://example.com/t.jpg' },
            });
            const tempId = temp.data.data._id;

            await request('/cart', {
                method: 'POST',
                token: customerToken,
                body: { productId: tempId, quantity: 1 },
            });

            const del = await request(`/products/${tempId}`, {
                method: 'DELETE',
                token: adminToken,
            });
            assert.equal(del.status, 200);

            const cart = await request('/cart', { token: customerToken });
            assert.equal(cart.status, 200);
            assert.equal(cart.data.items.length, 1);
            assert.equal(cart.data.items[0].productId._id, createdProductId);
        });

        it('places order with server-side total, reduces stock atomically, and clears cart', async () => {
            const orderRes = await request('/orders', {
                method: 'POST',
                token: customerToken,
            });
            assert.equal(orderRes.status, 201);
            assert.equal(orderRes.data.data.totalAmount, 550 * 3);
            assert.equal(orderRes.data.data.status, 'Processing');

            const productAfter = await request(`/products/${createdProductId}`);
            assert.equal(productAfter.data.stock, 2); // 5 - 3

            const cartAfter = await request('/cart', { token: customerToken });
            assert.equal(cartAfter.data.items.length, 0);

            const myOrders = await request('/orders/my-orders', { token: customerToken });
            assert.equal(myOrders.status, 200);
            assert.equal(myOrders.data.length, 1);

            // Customer cannot list all orders or update order status
            const forbiddenOrders = await request('/orders', { token: customerToken });
            assert.equal(forbiddenOrders.status, 403);

            const forbiddenStatus = await request(`/orders/${orderRes.data.data._id}/status`, {
                method: 'PATCH',
                token: customerToken,
                body: { status: 'Shipped' },
            });
            assert.equal(forbiddenStatus.status, 403);

            // Admin can list and update status
            const allOrders = await request('/orders', { token: adminToken });
            assert.equal(allOrders.status, 200);
            assert.equal(allOrders.data.length, 1);

            const statusUpdate = await request(`/orders/${orderRes.data.data._id}/status`, {
                method: 'PATCH',
                token: adminToken,
                body: { status: 'Shipped' },
            });
            assert.equal(statusUpdate.status, 200);
            assert.equal(statusUpdate.data.data.status, 'Shipped');

            const invalidStatus = await request(`/orders/${orderRes.data.data._id}/status`, {
                method: 'PATCH',
                token: adminToken,
                body: { status: 'Cancelled' },
            });
            assert.equal(invalidStatus.status, 400);
        });

        it('prevents concurrent checkout from driving stock negative', async () => {
            const reg2 = await request('/auth/register', {
                method: 'POST',
                body: { name: 'Bob', email: 'bob@example.com', password: 'secret123' },
            });
            const bobToken = reg2.data.token;

            // Both customers add all 2 remaining units of createdProductId
            await request('/cart', { method: 'POST', token: customerToken, body: { productId: createdProductId, quantity: 2 } });
            await request('/cart', { method: 'POST', token: bobToken, body: { productId: createdProductId, quantity: 2 } });

            const [r1, r2] = await Promise.all([
                request('/orders', { method: 'POST', token: customerToken }),
                request('/orders', { method: 'POST', token: bobToken }),
            ]);

            const statuses = [r1.status, r2.status].sort();
            assert.deepEqual(statuses, [201, 400]);

            const productFinal = await request(`/products/${createdProductId}`);
            assert.equal(productFinal.data.stock, 0);
        });
    });

    describe('Health & Seeding', () => {
        it('returns 200 ok on /api/health and ensures seed data idempotently', async () => {
            const health = await request('/health');
            assert.equal(health.status, 200);
            assert.deepEqual(health.data, { status: 'ok' });

            await Product.deleteMany({});
            await ensureSeedData();
            await ensureSeedData();
            const allProducts = await Product.countDocuments();
            assert.equal(allProducts, 8);
        });
    });

    describe('Error Handling', () => {
        it('returns 404 JSON for unknown /api routes and 400 for malformed JSON', async () => {
            const notFound = await request('/does-not-exist');
            assert.equal(notFound.status, 404);
            assert.equal(notFound.data.message, 'API endpoint not found');

            const badJson = await fetch(`${baseUrl}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: '{invalid-json',
            });
            assert.equal(badJson.status, 400);
        });
    });
});
