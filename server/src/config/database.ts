import mongoose from "mongoose";

export async function connectToDatabase(uri: string): Promise<void> {
  try {
    await mongoose.connect(uri);
  } catch {
    throw new Error(
      "Could not connect to MongoDB. Check that the database is running and MONGODB_URI is correct.",
    );
  }
}
