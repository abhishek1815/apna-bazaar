import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import connectDB from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';

dotenv.config();
const products = [
 { name:'Everyday Canvas Tote', description:'A sturdy everyday carry-all made for market mornings, books and everything in between.', price:699, category:'Accessories', stock:24, image:'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900' },
 { name:'Stoneware Coffee Set', description:'A pair of tactile ceramic cups with a soft speckled glaze for slow coffee moments.', price:1299, category:'Home', stock:16, image:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900' },
 { name:'The Weekend Journal', description:'A cloth-bound notebook with 160 unlined pages for thoughts, plans and sketches.', price:449, category:'Stationery', stock:40, image:'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=900' },
 { name:'Amber Glass Bottle', description:'A reusable glass bottle with a minimal silhouette and easy carry sleeve.', price:549, category:'Lifestyle', stock:30, image:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900' },
 { name:'Soft Knit Throw', description:'A lightweight textured throw that adds a relaxed layer to your favourite corner.', price:1899, category:'Home', stock:12, image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900' },
 { name:'Everyday Leather Wallet', description:'A compact, clean-lined wallet designed to carry the essentials without bulk.', price:999, category:'Accessories', stock:18, image:'https://images.unsplash.com/photo-1627123424574-724758594e93?w=900' },
 { name:'Botanical Desk Planner', description:'A practical undated planner to make room for priorities, lists and small wins.', price:599, category:'Stationery', stock:35, image:'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900' },
 { name:'Ribbed Ceramic Vase', description:'A sculptural ceramic vase that looks just as good with a single stem.', price:1499, category:'Home', stock:9, image:'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=900' }
];

export async function ensureSeedData() {
 const email = 'admin@apnabazaar.com';
 const admin = await User.findOne({ email });
 if (!admin) {
  const password = await bcrypt.hash('Admin@123', 10);
  await User.create({ name:'Apna Bazaar Admin', email, password, role:'admin' });
 }
 if (await Product.countDocuments() === 0) {
  await Product.insertMany(products);
 }
}

async function seedData() {
 try {
  await connectDB();
  await ensureSeedData();
  console.log('Seed completed. Admin: admin@apnabazaar.com / Admin@123');
 } catch (err) { console.log(err.message); process.exitCode = 1; }
 finally { await mongoose.disconnect(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
 seedData();
}
