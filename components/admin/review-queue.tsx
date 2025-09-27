"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/components/auth/auth-provider"
import { formatFileSize, getImageUrl, getThumbnailUrl } from "@/lib/image-utils"
import { CheckCircle, XCircle, AlertTriangle, Eye, Calendar, User, Tag } from "lucide-react"

interface PendingImage {
  id: string
  filename: string
  thumbnailFilename: string
  title: string
  description: string
  tags: string[]
  status: string
  uploadedAt: string
  fileSize: number
  dimensions: { width: number; height: number }
  user: {
    name: string
    email: string
    studentId?: string
  }
}

interface ReviewQueueProps {
  onStatsUpdate: () => void
}

export function ReviewQueue({ onStatsUpdate }: ReviewQueueProps) {
  const { user } = useAuth()
  const [images, setImages] = useState<PendingImage[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState<PendingImage | null>(null)
  const [reviewNotes, setReviewNotes] = useState("")
  const [flagReason, setFlagReason] = useState("")
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    fetchPendingImages()
  }, [])

  const fetchPendingImages = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/admin/images/pending", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setImages(data.images)
      }
    } catch (error) {
      console.error("Failed to fetch pending images:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async (imageId: string, action: "approve" | "reject" | "flag") => {
    if (!user) return

    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/admin/images/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          imageId,
          action,
          reviewNotes: reviewNotes.trim(),
          flagReason: action === "flag" ? flagReason.trim() : undefined,
        }),
      })

      if (response.ok) {
        // Remove the reviewed image from the list
        setImages((prev) => prev.filter((img) => img.id !== imageId))
        setSelectedImage(null)
        setReviewNotes("")
        setFlagReason("")
        onStatsUpdate()
      } else {
        const error = await response.json()
        alert(error.message || "Review action failed")
      }
    } catch (error) {
      console.error("Review action failed:", error)
      alert("Review action failed")
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading review queue...</p>
        </CardContent>
      </Card>
    )
  }

  if (images.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
          <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
          <p className="text-gray-600 dark:text-gray-300">No images pending review at the moment.</p>
          <Button onClick={fetchPendingImages} className="mt-4">
            Refresh
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Review Queue ({images.length})</CardTitle>
          <CardDescription>Images awaiting moderation approval</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((image) => (
          <Card key={image.id} className="overflow-hidden">
            <div className="aspect-square relative">
              <img
                src={getThumbnailUrl(image.thumbnailFilename || image.filename)}
                alt={image.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2">
                <Badge variant="secondary">Pending</Badge>
              </div>
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold truncate mb-1">{image.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-2">
                {image.description || "No description"}
              </p>

              <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                <User className="h-3 w-3" />
                <span>{image.user.name}</span>
                {image.user.studentId && <span>({image.user.studentId})</span>}
              </div>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(image.uploadedAt).toLocaleDateString()}
                </span>
                <span>{formatFileSize(image.fileSize)}</span>
              </div>

              {image.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {image.tags.slice(0, 2).map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {image.tags.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{image.tags.length - 2}
                    </Badge>
                  )}
                </div>
              )}

              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                    onClick={() => {
                      setSelectedImage(image)
                      setReviewNotes("")
                      setFlagReason("")
                    }}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Review
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  {selectedImage && (
                    <>
                      <DialogHeader>
                        <DialogTitle>{selectedImage.title}</DialogTitle>
                        <DialogDescription>
                          Submitted by {selectedImage.user.name} on{" "}
                          {new Date(selectedImage.uploadedAt).toLocaleDateString()}
                        </DialogDescription>
                      </DialogHeader>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <img
                            src={getImageUrl(selectedImage.filename) || "/placeholder.svg"}
                            alt={selectedImage.title}
                            className="w-full rounded-lg"
                          />
                        </div>

                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold mb-2">Student Information</h4>
                            <div className="space-y-1 text-sm">
                              <div>Name: {selectedImage.user.name}</div>
                              <div>Email: {selectedImage.user.email}</div>
                              {selectedImage.user.studentId && <div>Student ID: {selectedImage.user.studentId}</div>}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-semibold mb-2">Description</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {selectedImage.description || "No description provided"}
                            </p>
                          </div>

                          {selectedImage.tags.length > 0 && (
                            <div>
                              <h4 className="font-semibold mb-2 flex items-center gap-2">
                                <Tag className="h-4 w-4" />
                                Tags
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {selectedImage.tags.map((tag, index) => (
                                  <Badge key={index} variant="secondary">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <div>
                            <h4 className="font-semibold mb-2">Image Details</h4>
                            <div className="space-y-1 text-sm">
                              <div>
                                Dimensions: {selectedImage.dimensions.width} × {selectedImage.dimensions.height}
                              </div>
                              <div>File Size: {formatFileSize(selectedImage.fileSize)}</div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <Label htmlFor="reviewNotes">Review Notes (Optional)</Label>
                              <Textarea
                                id="reviewNotes"
                                value={reviewNotes}
                                onChange={(e) => setReviewNotes(e.target.value)}
                                placeholder="Add notes for the student..."
                                rows={3}
                              />
                            </div>

                            <div>
                              <Label htmlFor="flagReason">Flag Reason (Required for flagging)</Label>
                              <Textarea
                                id="flagReason"
                                value={flagReason}
                                onChange={(e) => setFlagReason(e.target.value)}
                                placeholder="Reason for flagging this content..."
                                rows={2}
                              />
                            </div>
                          </div>

                          <div className="flex gap-2 pt-4">
                            <Button
                              onClick={() => handleReview(selectedImage.id, "approve")}
                              disabled={processing}
                              className="flex-1"
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleReview(selectedImage.id, "reject")}
                              disabled={processing}
                              variant="destructive"
                              className="flex-1"
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Reject
                            </Button>
                            <Button
                              onClick={() => handleReview(selectedImage.id, "flag")}
                              disabled={processing || !flagReason.trim()}
                              variant="outline"
                              className="flex-1"
                            >
                              <AlertTriangle className="h-4 w-4 mr-2" />
                              Flag
                            </Button>
                          </div>

                          {processing && (
                            <Alert>
                              <AlertDescription>Processing review action...</AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
