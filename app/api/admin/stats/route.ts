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

    // Get statistics
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [totalImages, pendingReview, totalUsers, activeStudents, approvedToday, rejectedToday] = await Promise.all([
      db.collection("images").countDocuments(),
      db.collection("images").countDocuments({ status: "pending" }),
      db.collection("users").countDocuments(),
      db.collection("users").countDocuments({ role: "student", isActive: true }),
      db.collection("images").countDocuments({
        status: "approved",
        reviewedAt: { $gte: today },
      }),
      db.collection("images").countDocuments({
        status: "rejected",
        reviewedAt: { $gte: today },
      }),
    ])

    return NextResponse.json({
      totalImages,
      pendingReview,
      totalUsers,
      activeStudents,
      approvedToday,
      rejectedToday,
    })
  } catch (error) {
    console.error("Admin stats error:", error)
    return NextResponse.json({ message: "Failed to fetch stats" }, { status: 500 })
  }
}
