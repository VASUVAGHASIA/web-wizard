import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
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

    const { imageId, action, reviewNotes, flagReason } = await request.json()

    if (!imageId || !action || !["approve", "reject", "flag"].includes(action)) {
      return NextResponse.json({ message: "Invalid review data" }, { status: 400 })
    }

    if (action === "flag" && !flagReason?.trim()) {
      return NextResponse.json({ message: "Flag reason is required" }, { status: 400 })
    }

    // Get the image to review
    const image = await db.collection("images").findOne({
      _id: new ObjectId(imageId),
    })

    if (!image) {
      return NextResponse.json({ message: "Image not found" }, { status: 404 })
    }

    // Update image status
    const updateData: any = {
      status: action === "approve" ? "approved" : action === "reject" ? "rejected" : "flagged",
      reviewedAt: new Date(),
      reviewedBy: new ObjectId(decoded.userId),
      reviewNotes: reviewNotes?.trim() || null,
    }

    if (action === "flag") {
      updateData.flagReason = flagReason.trim()
    }

    await db.collection("images").updateOne({ _id: new ObjectId(imageId) }, { $set: updateData })

    // Log the review action
    await db.collection("audit_logs").insertOne({
      userId: new ObjectId(decoded.userId),
      action: "image_review",
      details: {
        imageId,
        action,
        title: image.title,
        reviewNotes: reviewNotes?.trim(),
        flagReason: action === "flag" ? flagReason.trim() : undefined,
      },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
      timestamp: new Date(),
    })

    return NextResponse.json({
      message: `Image ${action}d successfully`,
      status: updateData.status,
    })
  } catch (error) {
    console.error("Review image error:", error)
    return NextResponse.json({ message: "Review action failed" }, { status: 500 })
  }
}
