import mongoose from 'mongoose';

async function connectDB() {
    if (!process.env.MONGO_URI) {
        console.error('MONGO_URI environment variable is not set');
        process.exit(1);
    }
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connection established');
    } catch (err) {
        console.log(err.message);
        process.exit(1);
    }
}

export default connectDB;
