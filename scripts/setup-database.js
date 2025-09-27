// MongoDB setup script for Image Gallery App
// Run this script to create the initial database structure and sample data

const { MongoClient } = require("mongodb")
const bcrypt = require("bcryptjs")

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017"
const dbName = process.env.MONGODB_DB_NAME || "image-gallery"

async function setupDatabase() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db(dbName)

    // Create collections with validation
    await db.createCollection("users", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["email", "password", "name", "role"],
          properties: {
            email: { bsonType: "string" },
            password: { bsonType: "string" },
            name: { bsonType: "string" },
            role: { enum: ["student", "moderator", "admin", "super_admin"] },
            studentId: { bsonType: "string" },
            isActive: { bsonType: "bool" },
            createdAt: { bsonType: "date" },
            lastLogin: { bsonType: "date" },
          },
        },
      },
    })

    await db.createCollection("images", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["userId", "filename", "status"],
          properties: {
            userId: { bsonType: "objectId" },
            filename: { bsonType: "string" },
            originalName: { bsonType: "string" },
            title: { bsonType: "string" },
            description: { bsonType: "string" },
            tags: { bsonType: "array" },
            status: { enum: ["pending", "approved", "rejected", "flagged"] },
            fileSize: { bsonType: "number" },
            dimensions: { bsonType: "object" },
            mimeType: { bsonType: "string" },
            uploadedAt: { bsonType: "date" },
            reviewedAt: { bsonType: "date" },
            reviewedBy: { bsonType: "objectId" },
            reviewNotes: { bsonType: "string" },
            flagReason: { bsonType: "string" },
            views: { bsonType: "number" },
            likes: { bsonType: "number" },
          },
        },
      },
    })

    await db.createCollection("audit_logs", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["userId", "action", "timestamp"],
          properties: {
            userId: { bsonType: "objectId" },
            action: { bsonType: "string" },
            details: { bsonType: "object" },
            ipAddress: { bsonType: "string" },
            userAgent: { bsonType: "string" },
            timestamp: { bsonType: "date" },
          },
        },
      },
    })

    // Create indexes
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("users").createIndex({ studentId: 1 }, { unique: true, sparse: true })
    await db.collection("images").createIndex({ userId: 1 })
    await db.collection("images").createIndex({ status: 1 })
    await db.collection("images").createIndex({ uploadedAt: -1 })
    await db.collection("audit_logs").createIndex({ userId: 1 })
    await db.collection("audit_logs").createIndex({ timestamp: -1 })

    // Create sample users
    const hashedPassword = await bcrypt.hash("password123", 12)

    const sampleUsers = [
      {
        email: "admin@school.edu",
        password: hashedPassword,
        name: "System Administrator",
        role: "super_admin",
        isActive: true,
        createdAt: new Date(),
      },
      {
        email: "moderator@school.edu",
        password: hashedPassword,
        name: "Content Moderator",
        role: "moderator",
        isActive: true,
        createdAt: new Date(),
      },
      {
        email: "student1@school.edu",
        password: hashedPassword,
        name: "John Doe",
        role: "student",
        studentId: "STU001",
        isActive: true,
        createdAt: new Date(),
      },
      {
        email: "student2@school.edu",
        password: hashedPassword,
        name: "Jane Smith",
        role: "student",
        studentId: "STU002",
        isActive: true,
        createdAt: new Date(),
      },
    ]

    await db.collection("users").insertMany(sampleUsers)

    console.log("Database setup completed successfully!")
    console.log("Sample users created:")
    console.log("- admin@school.edu (super_admin)")
    console.log("- moderator@school.edu (moderator)")
    console.log("- student1@school.edu (student)")
    console.log("- student2@school.edu (student)")
    console.log("Default password for all users: password123")
  } catch (error) {
    console.error("Database setup error:", error)
  } finally {
    await client.close()
  }
}

setupDatabase()
