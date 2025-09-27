import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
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

    if (!user || !user.isActive) {
      return NextResponse.json({ message: "Invalid user" }, { status: 401 })
    }

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "12")
    const status = searchParams.get("status")
    const skip = (page - 1) * limit

    // Build query
    const query: any = { userId: new ObjectId(decoded.userId) }
    if (status && status !== "all") {
      query.status = status
    }

    // Get images with pagination
    const images = await db.collection("images").find(query).sort({ uploadedAt: -1 }).skip(skip).limit(limit).toArray()

    // Get total count
    const total = await db.collection("images").countDocuments(query)

    // Get status counts
    const statusCounts = await db
      .collection("images")
      .aggregate([
        { $match: { userId: new ObjectId(decoded.userId) } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray()

    const counts = {
      all: total,
      pending: 0,
      approved: 0,
      rejected: 0,
      flagged: 0,
    }

    statusCounts.forEach((item) => {
      counts[item._id as keyof typeof counts] = item.count
    })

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
        reviewedAt: img.reviewedAt,
        reviewNotes: img.reviewNotes,
        views: img.views,
        likes: img.likes,
        dimensions: img.dimensions,
        fileSize: img.fileSize,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      statusCounts: counts,
    })
  } catch (error) {
    console.error("Get user images error:", error)
    return NextResponse.json({ message: "Failed to fetch images" }, { status: 500 })
  }
}
