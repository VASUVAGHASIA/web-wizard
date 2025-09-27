import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "12")
    const search = searchParams.get("search") || ""
    const tag = searchParams.get("tag") || "all"
    const sort = searchParams.get("sort") || "newest"
    const skip = (page - 1) * limit

    const db = await connectDB()

    // Build query for approved images only
    const query: any = { status: "approved" }

    // Add search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ]
    }

    // Add tag filter
    if (tag !== "all") {
      query.tags = tag
    }

    // Build sort options
    let sortOptions: any = {}
    switch (sort) {
      case "oldest":
        sortOptions = { uploadedAt: 1 }
        break
      case "most_liked":
        sortOptions = { likes: -1 }
        break
      case "most_viewed":
        sortOptions = { views: -1 }
        break
      case "title":
        sortOptions = { title: 1 }
        break
      default: // newest
        sortOptions = { uploadedAt: -1 }
    }

    // Get images with student information
    const images = await db
      .collection("images")
      .aggregate([
        { $match: query },
        { $sort: sortOptions },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "student",
          },
        },
        { $unwind: "$student" },
        {
          $project: {
            filename: 1,
            thumbnailFilename: 1,
            title: 1,
            description: 1,
            tags: 1,
            uploadedAt: 1,
            views: 1,
            likes: 1,
            dimensions: 1,
            "student.name": 1,
            "student.studentId": 1,
          },
        },
      ])
      .toArray()

    // Check if there are more images
    const totalCount = await db.collection("images").countDocuments(query)
    const hasMore = skip + limit < totalCount

    // Increment view count for each image (in background)
    if (images.length > 0) {
      const imageIds = images.map((img) => img._id)
      db.collection("images").updateMany({ _id: { $in: imageIds } }, { $inc: { views: 1 } })
    }

    return NextResponse.json({
      images: images.map((img) => ({
        id: img._id,
        filename: img.filename,
        thumbnailFilename: img.thumbnailFilename,
        title: img.title,
        description: img.description,
        tags: img.tags,
        uploadedAt: img.uploadedAt,
        views: img.views,
        likes: img.likes,
        dimensions: img.dimensions,
        student: img.student,
      })),
      hasMore,
      total: totalCount,
    })
  } catch (error) {
    console.error("Gallery images error:", error)
    return NextResponse.json({ message: "Failed to fetch gallery images" }, { status: 500 })
  }
}
