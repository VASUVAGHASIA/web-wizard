import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import { ObjectId } from "mongodb"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import sharp from "sharp"
import { checkContentSafety, analyzeImage, calculateRiskScore } from "@/lib/content-safety"
import { analytics } from "@/lib/analytics"

export async function POST(request: NextRequest) {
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

    // Parse form data
    const formData = await request.formData()
    const file = formData.get("image") as File
    const title = formData.get("title") as string
    const description = formData.get("description") as string
    const tagsString = formData.get("tags") as string

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 })
    }

    // Validate file type and size
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { message: "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed." },
        { status: 400 },
      )
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({ message: "File too large. Maximum size is 10MB." }, { status: 400 })
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const [contentSafety, imageAnalysis] = await Promise.all([checkContentSafety(buffer), analyzeImage(buffer)])

    const riskScore = calculateRiskScore(contentSafety, imageAnalysis)

    // Process image with Sharp for metadata extraction
    const imageInfo = await sharp(buffer).metadata()

    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split(".").pop() || "jpg"
    const filename = `${user.studentId || user._id}-${timestamp}-${randomString}.${fileExtension}`
    const thumbnailFilename = `thumb-${filename}`

    const uploadsDir = join(process.cwd(), "public", "uploads")
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch (error) {
      // Directory might already exist
    }

    const optimizedBuffer = await sharp(buffer)
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer()

    const imagePath = join(uploadsDir, filename)
    await writeFile(imagePath, optimizedBuffer)

    const thumbnailBuffer = await sharp(buffer).resize(300, 300, { fit: "cover" }).jpeg({ quality: 80 }).toBuffer()

    const thumbnailPath = join(uploadsDir, thumbnailFilename)
    await writeFile(thumbnailPath, thumbnailBuffer)

    // Parse tags
    let tags = []
    try {
      tags = JSON.parse(tagsString || "[]")
    } catch (e) {
      tags = []
    }

    let initialStatus = "pending"
    if (!contentSafety.isAppropriate || riskScore > 30) {
      initialStatus = "flagged"
    }

    const imageDoc = {
      userId: new ObjectId(decoded.userId),
      filename,
      thumbnailFilename,
      originalName: file.name,
      title: title || file.name,
      description: description || "",
      tags,
      status: initialStatus,
      fileSize: file.size,
      dimensions: {
        width: imageInfo.width,
        height: imageInfo.height,
      },
      mimeType: file.type,
      uploadedAt: new Date(),
      views: 0,
      likes: 0,
      contentSafety: {
        isAppropriate: contentSafety.isAppropriate,
        confidence: contentSafety.confidence,
        categories: contentSafety.categories,
        reason: contentSafety.reason,
        riskScore,
        checkedAt: new Date(),
      },
      imageAnalysis: {
        hasText: imageAnalysis.hasText,
        extractedText: imageAnalysis.extractedText,
        dominantColors: imageAnalysis.dominantColors,
        objects: imageAnalysis.objects,
        faces: imageAnalysis.faces,
        isBlurry: imageAnalysis.isBlurry,
        isLowQuality: imageAnalysis.isLowQuality,
      },
    }

    const result = await db.collection("images").insertOne(imageDoc)

    analytics.track("image_upload", decoded.userId, {
      imageId: result.insertedId,
      filename,
      title,
      fileSize: file.size,
      initialStatus,
      riskScore,
      contentSafetyPassed: contentSafety.isAppropriate,
    })

    // Log the upload action
    await db.collection("audit_logs").insertOne({
      userId: new ObjectId(decoded.userId),
      action: "image_upload",
      details: {
        imageId: result.insertedId,
        filename,
        title,
        fileSize: file.size,
        initialStatus,
        riskScore,
      },
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
      timestamp: new Date(),
    })

    return NextResponse.json({
      message: "Image uploaded successfully",
      imageId: result.insertedId,
      filename,
      thumbnailFilename,
      status: initialStatus,
      contentSafety: {
        passed: contentSafety.isAppropriate,
        riskScore,
      },
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ message: "Upload failed" }, { status: 500 })
  }
}
