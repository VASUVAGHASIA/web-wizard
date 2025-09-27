import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"

export async function GET() {
  try {
    const db = await connectDB()

    // Get all unique tags from approved images
    const tags = await db
      .collection("images")
      .aggregate([
        { $match: { status: "approved" } },
        { $unwind: "$tags" },
        { $group: { _id: "$tags", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 50 }, // Limit to top 50 tags
      ])
      .toArray()

    return NextResponse.json({
      tags: tags.map((tag) => tag._id),
    })
  } catch (error) {
    console.error("Gallery tags error:", error)
    return NextResponse.json({ message: "Failed to fetch gallery tags" }, { status: 500 })
  }
}
