"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PublicImageGrid } from "@/components/gallery/public-image-grid"
import { GalleryStatsComponent } from "@/components/gallery/gallery-stats"
import { Search, Filter, Grid, List, Home } from "lucide-react"
import Link from "next/link"

interface GalleryImage {
  id: string
  filename: string
  thumbnailFilename: string
  title: string
  description: string
  tags: string[]
  uploadedAt: string
  views: number
  likes: number
  dimensions: { width: number; height: number }
  student: {
    name: string
    studentId?: string
  }
}

interface GalleryStats {
  totalImages: number
  totalViews: number
  totalLikes: number
  featuredArtists: number
}

export default function PublicGallery() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [stats, setStats] = useState<GalleryStats>({
    totalImages: 0,
    totalViews: 0,
    totalLikes: 0,
    featuredArtists: 0,
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTag, setSelectedTag] = useState("all")
  const [sortBy, setSortBy] = useState("newest")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [availableTags, setAvailableTags] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    fetchImages()
    fetchStats()
    fetchTags()
  }, [searchTerm, selectedTag, sortBy, page])

  const fetchImages = async () => {
    try {
      setLoading(page === 1)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "12",
        search: searchTerm,
        tag: selectedTag,
        sort: sortBy,
      })

      const response = await fetch(`/api/gallery/images?${params}`)

      if (response.ok) {
        const data = await response.json()
        if (page === 1) {
          setImages(data.images)
        } else {
          setImages((prev) => [...prev, ...data.images])
        }
        setHasMore(data.hasMore)
      }
    } catch (error) {
      console.error("Failed to fetch gallery images:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/gallery/stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch gallery stats:", error)
    }
  }

  const fetchTags = async () => {
    try {
      const response = await fetch("/api/gallery/tags")
      if (response.ok) {
        const data = await response.json()
        setAvailableTags(data.tags)
      }
    } catch (error) {
      console.error("Failed to fetch tags:", error)
    }
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setPage(1)
  }

  const handleTagFilter = (tag: string) => {
    setSelectedTag(tag)
    setPage(1)
  }

  const handleSort = (sort: string) => {
    setSortBy(sort)
    setPage(1)
  }

  const loadMore = () => {
    setPage((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Student Art Gallery</h1>
              <p className="text-gray-600 dark:text-gray-300">
                Discover amazing artwork created by our talented students
              </p>
            </div>
            <Link href="/">
              <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                <Home className="h-4 w-4" />
                Home
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <GalleryStatsComponent stats={stats} />

        {/* Filters and Search */}
        <Card className="mt-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search artwork, artists, or descriptions..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Tag Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <Select value={selectedTag} onValueChange={handleTagFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tags</SelectItem>
                    {availableTags.map((tag) => (
                      <SelectItem key={tag} value={tag}>
                        {tag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sort */}
              <Select value={sortBy} onValueChange={handleSort}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="most_liked">Most Liked</SelectItem>
                  <SelectItem value="most_viewed">Most Viewed</SelectItem>
                  <SelectItem value="title">Title A-Z</SelectItem>
                </SelectContent>
              </Select>

              {/* View Mode */}
              <div className="flex items-center gap-1 border rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Active Filters */}
            {(searchTerm || selectedTag !== "all") && (
              <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                <span className="text-sm text-gray-500">Active filters:</span>
                {searchTerm && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Search: "{searchTerm}"
                    <button onClick={() => handleSearch("")} className="ml-1 hover:text-red-500">
                      ×
                    </button>
                  </Badge>
                )}
                {selectedTag !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Tag: {selectedTag}
                    <button onClick={() => handleTagFilter("all")} className="ml-1 hover:text-red-500">
                      ×
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gallery */}
        <div className="mt-8">
          <PublicImageGrid images={images} loading={loading} viewMode={viewMode} />

          {/* Load More */}
          {hasMore && !loading && images.length > 0 && (
            <div className="text-center mt-8">
              <Button onClick={loadMore} variant="outline" size="lg">
                Load More Artwork
              </Button>
            </div>
          )}

          {/* No Results */}
          {!loading && images.length === 0 && (
            <Card className="mt-8">
              <CardContent className="p-12 text-center">
                <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No artwork found</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Try adjusting your search terms or filters to discover more amazing student artwork.
                </p>
                <Button
                  onClick={() => {
                    handleSearch("")
                    handleTagFilter("all")
                  }}
                  variant="outline"
                >
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
