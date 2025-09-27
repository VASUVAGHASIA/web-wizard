import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const { imageId } = await request.json()

    if (!imageId) {
      return NextResponse.json({ message: "Image ID is required" }, { status: 400 })
    }

    const db = await connectDB()

    // Check if image exists and is approved
    const image = await db.collection("images").findOne({
      _id: new ObjectId(imageId),
      status: "approved",
    })

    if (!image) {
      return NextResponse.json({ message: "Image not found" }, { status: 404 })
    }

    // For simplicity, we'll just increment the like count
    // In a real app, you'd want to track individual user likes
    await db.collection("images").updateOne({ _id: new ObjectId(imageId) }, { $inc: { likes: 1 } })

    return NextResponse.json({ message: "Image liked successfully" })
  } catch (error) {
    console.error("Like image error:", error)
    return NextResponse.json({ message: "Failed to like image" }, { status: 500 })
  }
}
