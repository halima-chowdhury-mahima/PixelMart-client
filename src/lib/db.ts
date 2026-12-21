import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing from environment variables.");
}

declare global {
  var mongoClient: MongoClient | undefined;
  var mongoClientPromise: Promise<MongoClient> | undefined;
}

const client = global.mongoClient ?? new MongoClient(uri);

const clientPromise =
  global.mongoClientPromise ?? client.connect();

if (process.env.NODE_ENV !== "production") {
  global.mongoClient = client;
  global.mongoClientPromise = clientPromise;
}

export const db = client.db("pixelmart");
export { client, clientPromise };