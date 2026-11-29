import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{ productId: mongoose.Schema.Types.ObjectId, name: String, image: String, price: Number, quantity: Number }],
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['Processing', 'Shipped', 'Delivered'], default: 'Processing' }
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
export default Order;
