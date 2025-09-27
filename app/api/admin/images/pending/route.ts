import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    // Verify authentication and admin role
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret") as any

    const db = await connectDB()
    const user = await db.collection("users").findOne({
      _id: new ObjectId(decoded.userId),
    })

    if (!user || !["admin", "moderator", "super_admin"].includes(user.role)) {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 })
    }

    // Get pending images with user information
    const images = await db
      .collection("images")
      .aggregate([
        { $match: { status: "pending" } },
        { $sort: { uploadedAt: 1 } }, // Oldest first
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: "$user" },
        {
          $project: {
            filename: 1,
            thumbnailFilename: 1,
            title: 1,
            description: 1,
            tags: 1,
            status: 1,
            uploadedAt: 1,
            fileSize: 1,
            dimensions: 1,
            "user.name": 1,
            "user.email": 1,
            "user.studentId": 1,
          },
        },
      ])
      .toArray()

    return NextResponse.json({
      images: images.map((img) => ({
        id: img._id,
        filename: img.filename,
        thumbnailFilename: img.thumbnailFilename,
        title: img.title,
        description: img.description,
        tags: img.tags,
        status: img.status,
        uploadedAt: img.uploadedAt,
        fileSize: img.fileSize,
        dimensions: img.dimensions,
        user: img.user,
      })),
    })
  } catch (error) {
    console.error("Get pending images error:", error)
    return NextResponse.json({ message: "Failed to fetch pending images" }, { status: 500 })
  }
}
