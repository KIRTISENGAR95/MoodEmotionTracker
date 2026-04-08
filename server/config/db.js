const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        console.log('Connecting to MongoDB...');
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            
            serverSelectionTimeoutMS: 5000, 
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return true;
    } catch (error) {
        console.error(` MongoDB Connection Error: ${error.message}`);
        console.error(' Action Required: Ensure MongoDB is running or update MONGO_URI in .env');
        return false;
    }
};

module.exports = connectDB;
