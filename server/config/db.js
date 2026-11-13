import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const DATABASE_URL = process.env.DATABASE_URL;

    if (!DATABASE_URL) {
      throw new Error("DATABASE_URL is missing in environment variables.");
    }

    await mongoose.connect(DATABASE_URL, {
      dbName: process.env.DB_NAME || "daily-life-track",
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
