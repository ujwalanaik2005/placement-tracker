import { afterAll, beforeAll } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  process.env.NODE_ENV = "test";
  await mongoose.connect(mongoServer.getUri());
}, 600_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer?.stop();
});
