import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const URL = process.env.MONGO_URI;
export const dbName = "node-proj";
export const collectionName = "to-do";

const client = new MongoClient(URL);

export const connection = async () => {
  try {
    await client.connect();
    console.log("✅ MongoDB connected");
    return client.db(dbName);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};
