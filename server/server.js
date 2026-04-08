const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const connectDB = require('./config/db');
const moodRoutes = require('./routes/moodRoutes');

const port = process.env.PORT || 5000;

const app = express();


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));


app.use('/api/moods', moodRoutes);


app.use((err, req, res, next) => {
    const statusCode = res.statusCode ? res.statusCode : 500;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack
    });
});


const startServer = async () => {
    // Attempt DB connection
    const isConnected = await connectDB();
    
    if (!isConnected) {
        console.warn('⚠️ Server starting WITHOUT a database connection. Some features will be unavailable.');
    }

    app.listen(port, () => console.log(`🚀 Server started on port ${port}`));
};

startServer();
