import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"

export async function GET() {
  try {
    const db = await connectDB()

    // Get gallery statistics
    const [totalImages, totalViews, totalLikes, featuredArtists] = await Promise.all([
      db.collection("images").countDocuments({ status: "approved" }),
      db
        .collection("images")
        .aggregate([{ $match: { status: "approved" } }, { $group: { _id: null, total: { $sum: "$views" } } }])
        .toArray()
        .then((result) => result[0]?.total || 0),
      db
        .collection("images")
        .aggregate([{ $match: { status: "approved" } }, { $group: { _id: null, total: { $sum: "$likes" } } }])
        .toArray()
        .then((result) => result[0]?.total || 0),
      db
        .collection("images")
        .aggregate([{ $match: { status: "approved" } }, { $group: { _id: "$userId" } }, { $count: "artists" }])
        .toArray()
        .then((result) => result[0]?.artists || 0),
    ])

    return NextResponse.json({
      totalImages,
      totalViews,
      totalLikes,
      featuredArtists,
    })
  } catch (error) {
    console.error("Gallery stats error:", error)
    return NextResponse.json({ message: "Failed to fetch gallery stats" }, { status: 500 })
  }
}
