"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatFileSize, getThumbnailUrl, getImageUrl } from "@/lib/image-utils"
import { Eye, Heart, Calendar, FileText, Tag, AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react"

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

interface ImageGridProps {
  images: Image[]
  loading: boolean
  onRefresh: () => void
}

export function ImageGrid({ images, loading, onRefresh }: ImageGridProps) {
  const [selectedImage, setSelectedImage] = useState<Image | null>(null)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "flagged":
        return <AlertCircle className="h-4 w-4 text-orange-600" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "flagged":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
            <CardContent className="p-4">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (images.length === 0) {
    return (
      <Card className="p-12 text-center">
        <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-semibold mb-2">No images found</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">Upload your first image to get started</p>
        <Button onClick={onRefresh}>Refresh</Button>
      </Card>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {images.map((image) => (
          <Card key={image.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="aspect-square relative">
              <img
                src={getThumbnailUrl(image.thumbnailFilename || image.filename)}
                alt={image.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2">
                <Badge className={getStatusColor(image.status)}>
                  {getStatusIcon(image.status)}
                  <span className="ml-1 capitalize">{image.status}</span>
                </Badge>
              </div>
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold truncate mb-1">{image.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">
                {image.description || "No description"}
              </p>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {image.views}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="h-3 w-3" />
                    {image.likes}
                  </span>
                </div>
                <span className="text-xs">{formatFileSize(image.fileSize)}</span>
              </div>

              {image.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {image.tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {image.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{image.tags.length - 3}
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
                    onClick={() => setSelectedImage(image)}
                  >
                    View Details
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  {selectedImage && (
                    <>
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          {selectedImage.title}
                          <Badge className={getStatusColor(selectedImage.status)}>
                            {getStatusIcon(selectedImage.status)}
                            <span className="ml-1 capitalize">{selectedImage.status}</span>
                          </Badge>
                        </DialogTitle>
                        <DialogDescription>
                          Uploaded on {new Date(selectedImage.uploadedAt).toLocaleDateString()}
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
                            <h4 className="font-semibold mb-2">Details</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Dimensions:</span>
                                <span>
                                  {selectedImage.dimensions.width} × {selectedImage.dimensions.height}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>File Size:</span>
                                <span>{formatFileSize(selectedImage.fileSize)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Views:</span>
                                <span>{selectedImage.views}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Likes:</span>
                                <span>{selectedImage.likes}</span>
                              </div>
                            </div>
                          </div>

                          {selectedImage.reviewNotes && (
                            <div>
                              <h4 className="font-semibold mb-2">Review Notes</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-3 rounded">
                                {selectedImage.reviewNotes}
                              </p>
                            </div>
                          )}

                          {selectedImage.reviewedAt && (
                            <div className="text-xs text-gray-500">
                              <Calendar className="h-3 w-3 inline mr-1" />
                              Reviewed on {new Date(selectedImage.reviewedAt).toLocaleDateString()}
                            </div>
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
    </>
  )
}
