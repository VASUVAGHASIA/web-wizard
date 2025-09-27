import { MongoClient, type Db } from "mongodb"

let client: MongoClient
let db: Db

export async function connectDB(): Promise<Db> {
  if (db) {
    return db
  }

  try {
    const uri = process.env.MONGODB_URI
    if (!uri) {
      throw new Error("MONGODB_URI environment variable is not defined")
    }

    client = new MongoClient(uri)
    await client.connect()

    db = client.db(process.env.MONGODB_DB_NAME || "image_gallery")

    console.log("Connected to MongoDB")
    return db
  } catch (error) {
    console.error("MongoDB connection error:", error)
    throw error
  }
}

export async function connectToDatabase() {
  const database = await connectDB()
  return { db: database }
}

export async function closeDB() {
  if (client) {
    await client.close()
  }
}
