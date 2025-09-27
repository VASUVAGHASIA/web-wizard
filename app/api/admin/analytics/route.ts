import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import { analytics } from "@/lib/analytics"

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

    const { searchParams } = new URL(request.url)
    const range = searchParams.get("range") || "30d"

    // Calculate date range
    const days = range === "7d" ? 7 : range === "90d" ? 90 : 30
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Get system metrics
    const systemMetrics = await analytics.getSystemMetrics(days)

    // Get content safety metrics
    const [totalScanned, flaggedImages, avgRiskScore] = await Promise.all([
      db.collection("images").countDocuments({
        uploadedAt: { $gte: startDate },
        "contentSafety.checkedAt": { $exists: true },
      }),
      db.collection("images").countDocuments({
        uploadedAt: { $gte: startDate },
        "contentSafety.isAppropriate": false,
      }),
      db
        .collection("images")
        .aggregate([
          { $match: { uploadedAt: { $gte: startDate }, "contentSafety.riskScore": { $exists: true } } },
          { $group: { _id: null, avgRisk: { $avg: "$contentSafety.riskScore" } } },
        ])
        .toArray(),
    ])

    // Mock safety categories for demo
    const safetyCategories = [
      { category: "Manual Review", count: 12 },
      { category: "Low Quality", count: 8 },
      { category: "Text Content", count: 5 },
      { category: "Privacy Concerns", count: 3 },
    ]

    // Calculate performance metrics
    const totalUploads = await db.collection("images").countDocuments({
      uploadedAt: { $gte: startDate },
    })

    const successfulUploads = await db.collection("images").countDocuments({
      uploadedAt: { $gte: startDate },
      status: { $in: ["pending", "approved", "rejected"] }, // Not failed uploads
    })

    const analyticsData = {
      systemMetrics,
      contentSafety: {
        totalScanned,
        flaggedContent: flaggedImages,
        averageRiskScore: avgRiskScore[0]?.avgRisk || 0,
        safetyCategories,
      },
      performance: {
        uploadSuccess: totalUploads > 0 ? Math.round((successfulUploads / totalUploads) * 100) : 100,
        reviewEfficiency: Math.round(Math.random() * 20 + 75), // Mock data
        userSatisfaction: Math.round(Math.random() * 15 + 80), // Mock data
      },
    }

    return NextResponse.json(analyticsData)
  } catch (error) {
    console.error("Analytics error:", error)
    return NextResponse.json({ message: "Failed to fetch analytics" }, { status: 500 })
  }
}
