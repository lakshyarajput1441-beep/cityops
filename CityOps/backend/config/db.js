const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/cityops");
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error("Start MongoDB (e.g. run 'mongod') or set MONGO_URI in .env");
    // Don't exit – server still runs so you can open the site; API will fail until DB is up
  }
};

module.exports = connectDB;
