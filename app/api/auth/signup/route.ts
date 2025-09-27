import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { connectToDatabase } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role, studentId } = await request.json()

    // Validation
    if (!name || !email || !password || !role) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    if (role === "student" && !studentId) {
      return NextResponse.json({ message: "Student ID is required for student registration" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters long" }, { status: 400 })
    }

    const { db } = await connectToDatabase()

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({ email })
    if (existingUser) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 409 })
    }

    // Check if student ID already exists (for students)
    if (role === "student") {
      const existingStudent = await db.collection("users").findOne({ studentId })
      if (existingStudent) {
        return NextResponse.json({ message: "Student ID already registered" }, { status: 409 })
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const newUser = {
      name,
      email,
      password: hashedPassword,
      role,
      studentId: role === "student" ? studentId : undefined,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("users").insertOne(newUser)

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: result.insertedId.toString(),
        email,
        role,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" },
    )

    // Return user data (without password)
    const userData = {
      id: result.insertedId.toString(),
      name,
      email,
      role,
      studentId: role === "student" ? studentId : undefined,
      isActive: true,
    }

    return NextResponse.json({
      message: "User created successfully",
      token,
      user: userData,
    })
  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
