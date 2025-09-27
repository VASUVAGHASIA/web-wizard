"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ImageUpload } from "@/components/upload/image-upload"
import { ImageGrid } from "@/components/student/image-grid"
import { StatsCards } from "@/components/student/stats-cards"
import { Upload, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react"

interface Image {
  id: string
  filename: string
  thumbnailFilename: string
  title: string
  description: string
  tags: string[]
  status: "pending" | "approved" | "rejected" | "flagged"
  uploadedAt: string
  reviewedAt?: string
  reviewNotes?: string
  views: number
  likes: number
  dimensions: { width: number; height: number }
  fileSize: number
}

interface StatusCounts {
  all: number
  pending: number
  approved: number
  rejected: number
  flagged: number
}

export default function StudentDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [images, setImages] = useState<Image[]>([])
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    flagged: 0,
  })
  const [currentStatus, setCurrentStatus] = useState("all")
  const [loadingImages, setLoadingImages] = useState(true)

  useEffect(() => {
    if (!loading && (!user || user.role !== "student")) {
      router.push("/student")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      fetchImages()
    }
  }, [user, currentStatus])

  const fetchImages = async () => {
    try {
      setLoadingImages(true)
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/images/user?status=${currentStatus}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setImages(data.images)
        setStatusCounts(data.statusCounts)
      }
    } catch (error) {
      console.error("Failed to fetch images:", error)
    } finally {
      setLoadingImages(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "student") {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Student Dashboard</h1>
              <p className="text-gray-600 dark:text-gray-300">Welcome back, {user.name}</p>
            </div>
            <Button onClick={() => router.push("/")}>Back to Home</Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <StatsCards statusCounts={statusCounts} />

        {/* Main Content */}
        <div className="mt-8">
          <Tabs value={currentStatus} onValueChange={setCurrentStatus}>
            <div className="flex items-center justify-between mb-6">
              <TabsList className="grid w-full max-w-md grid-cols-5">
                <TabsTrigger value="all" className="text-xs">
                  All ({statusCounts.all})
                </TabsTrigger>
                <TabsTrigger value="pending" className="text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  {statusCounts.pending}
                </TabsTrigger>
                <TabsTrigger value="approved" className="text-xs">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  {statusCounts.approved}
                </TabsTrigger>
                <TabsTrigger value="rejected" className="text-xs">
                  <XCircle className="h-3 w-3 mr-1" />
                  {statusCounts.rejected}
                </TabsTrigger>
                <TabsTrigger value="flagged" className="text-xs">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {statusCounts.flagged}
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="upload" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Upload New Images
                  </CardTitle>
                  <CardDescription>Share your creative work with the community</CardDescription>
                </CardHeader>
                <CardContent>
                  <ImageUpload />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="all">
              <ImageGrid images={images} loading={loadingImages} onRefresh={fetchImages} />
            </TabsContent>

            <TabsContent value="pending">
              <ImageGrid
                images={images.filter((img) => img.status === "pending")}
                loading={loadingImages}
                onRefresh={fetchImages}
              />
            </TabsContent>

            <TabsContent value="approved">
              <ImageGrid
                images={images.filter((img) => img.status === "approved")}
                loading={loadingImages}
                onRefresh={fetchImages}
              />
            </TabsContent>

            <TabsContent value="rejected">
              <ImageGrid
                images={images.filter((img) => img.status === "rejected")}
                loading={loadingImages}
                onRefresh={fetchImages}
              />
            </TabsContent>

            <TabsContent value="flagged">
              <ImageGrid
                images={images.filter((img) => img.status === "flagged")}
                loading={loadingImages}
                onRefresh={fetchImages}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Upload Section */}
        <div className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload New Images
              </CardTitle>
              <CardDescription>Share your creative work with the community</CardDescription>
            </CardHeader>
            <CardContent>
              <ImageUpload />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
