import mongoose from "mongoose";

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    if (mongoose.connection.readyState === 0) {
      connectionPromise = null;
    }
    return mongoose.connection;
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing in environment variables.");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.DATABASE_URL, {
        dbName: process.env.DB_NAME || "daily-life-track",
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
        minPoolSize: 0,
      })
      .then(() => {
        console.log(`MongoDB Connected: ${mongoose.connection.host}`);
        return mongoose.connection;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
      });
  }

  return connectionPromise;
};

export default connectDB;
