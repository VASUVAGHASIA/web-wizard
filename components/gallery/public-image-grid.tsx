// "use client"

// import { useState } from "react"
// import { Card, CardContent } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Button } from "@/components/ui/button"
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog"
// import { getThumbnailUrl, getImageUrl } from "@/lib/image-utils"
// import { Heart, Eye, Calendar, User, Tag, Share2 } from "lucide-react"

// interface GalleryImage {
//   id: string
//   filename: string
//   thumbnailFilename: string
//   title: string
//   description: string
//   tags: string[]
//   uploadedAt: string
//   views: number
//   likes: number
//   dimensions: { width: number; height: number }
//   student: {
//     name: string
//     studentId?: string
//   }
// }

// interface PublicImageGridProps {
//   images: GalleryImage[]
//   loading: boolean
//   viewMode: "grid" | "list"
// }

// export function PublicImageGrid({ images, loading, viewMode }: PublicImageGridProps) {
//   const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null)
//   const [likedImages, setLikedImages] = useState<Set<string>>(new Set())

//   const handleLike = async (imageId: string) => {
//     try {
//       const response = await fetch("/api/gallery/like", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ imageId }),
//       })

//       if (response.ok) {
//         setLikedImages((prev) => {
//           const newSet = new Set(prev)
//           if (newSet.has(imageId)) {
//             newSet.delete(imageId)
//           } else {
//             newSet.add(imageId)
//           }
//           return newSet
//         })
//       }
//     } catch (error) {
//       console.error("Failed to like image:", error)
//     }
//   }

//   const handleShare = async (image: GalleryImage) => {
//     if (navigator.share) {
//       try {
//         await navigator.share({
//           title: image.title,
//           text: `Check out "${image.title}" by ${image.student.name}`,
//           url: window.location.href,
//         })
//       } catch (error) {
//         console.error("Error sharing:", error)
//       }
//     } else {
//       // Fallback: copy to clipboard
//       navigator.clipboard.writeText(window.location.href)
//       alert("Link copied to clipboard!")
//     }
//   }

//   if (loading) {
//     const skeletonCount = viewMode === "grid" ? 12 : 6
//     return (
//       <div
//         className={
//           viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-6"
//         }
//       >
//         {Array.from({ length: skeletonCount }).map((_, i) => (
//           <Card key={i} className="animate-pulse">
//             {viewMode === "grid" ? (
//               <>
//                 <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
//                 <CardContent className="p-4">
//                   <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
//                   <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
//                 </CardContent>
//               </>
//             ) : (
//               <CardContent className="p-4 flex gap-4">
//                 <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
//                 <div className="flex-1">
//                   <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
//                   <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-2"></div>
//                   <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
//                 </div>
//               </CardContent>
//             )}
//           </Card>
//         ))}
//       </div>
//     )
//   }

//   if (viewMode === "list") {
//     return (
//       <div className="space-y-6">
//         {images.map((image) => (
//           <Card key={image.id} className="overflow-hidden hover:shadow-lg transition-shadow">
//             <CardContent className="p-6">
//               <div className="flex gap-6">
//                 <div className="flex-shrink-0">
//                   <img
//                     src={getThumbnailUrl(image.thumbnailFilename || image.filename)}
//                     alt={image.title}
//                     className="w-32 h-32 object-cover rounded-lg"
//                   />
//                 </div>

//                 <div className="flex-1 min-w-0">
//                   <div className="flex items-start justify-between mb-2">
//                     <h3 className="text-xl font-semibold truncate">{image.title}</h3>
//                     <div className="flex items-center gap-2 text-sm text-gray-500">
//                       <span className="flex items-center gap-1">
//                         <Eye className="h-3 w-3" />
//                         {image.views}
//                       </span>
//                       <span className="flex items-center gap-1">
//                         <Heart className="h-3 w-3" />
//                         {image.likes}
//                       </span>
//                     </div>
//                   </div>

//                   <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-3">
//                     <User className="h-4 w-4" />
//                     <span>{image.student.name}</span>
//                     {image.student.studentId && <span>({image.student.studentId})</span>}
//                     <Calendar className="h-4 w-4 ml-2" />
//                     <span>{new Date(image.uploadedAt).toLocaleDateString()}</span>
//                   </div>

//                   <p className="text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">
//                     {image.description || "No description available"}
//                   </p>

//                   {image.tags.length > 0 && (
//                     <div className="flex flex-wrap gap-2 mb-4">
//                       {image.tags.map((tag, index) => (
//                         <Badge key={index} variant="secondary" className="text-xs">
//                           {tag}
//                         </Badge>
//                       ))}
//                     </div>
//                   )}

//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-2">
//                       <Button
//                         variant="ghost"
//                         size="sm"
//                         onClick={() => handleLike(image.id)}
//                         className={likedImages.has(image.id) ? "text-red-500" : ""}
//                       >
//                         <Heart className={`h-4 w-4 ${likedImages.has(image.id) ? "fill-current" : ""}`} />
//                       </Button>
//                       <Button variant="ghost" size="sm" onClick={() => handleShare(image)}>
//                         <Share2 className="h-4 w-4" />
//                       </Button>
//                     </div>

//                     <Dialog>
//                       <DialogTrigger asChild>
//                         <Button variant="outline" size="sm" onClick={() => setSelectedImage(image)}>
//                           View Details
//                         </Button>
//                       </DialogTrigger>
//                       <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
//                         {selectedImage && (
//                           <ImageDetailView
//                             image={selectedImage}
//                             onLike={handleLike}
//                             onShare={handleShare}
//                             likedImages={likedImages}
//                           />
//                         )}
//                       </DialogContent>
//                     </Dialog>
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         ))}
//       </div>
//     )
//   }

//   // Grid view
//   return (
//     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
//       {images.map((image) => (
//         <Card key={image.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
//           <div className="aspect-square relative">
//             <img
//               src={getThumbnailUrl(image.thumbnailFilename || image.filename)}
//               alt={image.title}
//               className="w-full h-full object-cover"
//             />
//             <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
//               <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2">
//                 <Button
//                   variant="secondary"
//                   size="sm"
//                   onClick={() => handleLike(image.id)}
//                   className={likedImages.has(image.id) ? "text-red-500" : ""}
//                 >
//                   <Heart className={`h-4 w-4 ${likedImages.has(image.id) ? "fill-current" : ""}`} />
//                 </Button>
//                 <Button variant="secondary" size="sm" onClick={() => handleShare(image)}>
//                   <Share2 className="h-4 w-4" />
//                 </Button>
//               </div>
//             </div>
//           </div>
//           <CardContent className="p-4">
//             <h3 className="font-semibold truncate mb-1">{image.title}</h3>
//             <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-2">
//               <User className="h-3 w-3" />
//               <span className="truncate">{image.student.name}</span>
//             </div>

//             <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
//               <div className="flex items-center gap-3">
//                 <span className="flex items-center gap-1">
//                   <Eye className="h-3 w-3" />
//                   {image.views}
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <Heart className="h-3 w-3" />
//                   {image.likes}
//                 </span>
//               </div>
//               <span className="text-xs">{new Date(image.uploadedAt).toLocaleDateString()}</span>
//             </div>

//             {image.tags.length > 0 && (
//               <div className="flex flex-wrap gap-1 mb-3">
//                 {image.tags.slice(0, 2).map((tag, index) => (
//                   <Badge key={index} variant="outline" className="text-xs">
//                     {tag}
//                   </Badge>
//                 ))}
//                 {image.tags.length > 2 && (
//                   <Badge variant="outline" className="text-xs">
//                     +{image.tags.length - 2}
//                   </Badge>
//                 )}
//               </div>
//             )}

//             <Dialog>
//               <DialogTrigger asChild>
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   className="w-full bg-transparent"
//                   onClick={() => setSelectedImage(image)}
//                 >
//                   View Details
//                 </Button>
//               </DialogTrigger>
//               <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
//                 {selectedImage && (
//                   <ImageDetailView
//                     image={selectedImage}
//                     onLike={handleLike}
//                     onShare={handleShare}
//                     likedImages={likedImages}
//                   />
//                 )}
//               </DialogContent>
//             </Dialog>
//           </CardContent>
//         </Card>
//       ))}
//     </div>
//   )
// }

// function ImageDetailView({
//   image,
//   onLike,
//   onShare,
//   likedImages,
// }: {
//   image: GalleryImage
//   onLike: (id: string) => void
//   onShare: (image: GalleryImage) => void
//   likedImages: Set<string>
// }) {
//   return (
//     <>
//       <DialogHeader>
//         <DialogTitle>{image.title}</DialogTitle>
//         <DialogDescription>
//           Created by {image.student.name} • Uploaded {new Date(image.uploadedAt).toLocaleDateString()}
//         </DialogDescription>
//       </DialogHeader>

//       <div className="grid md:grid-cols-2 gap-6">
//         <div>
//           <img
//             src={getImageUrl(image.filename) || "/placeholder.svg"}
//             alt={image.title}
//             className="w-full rounded-lg"
//           />
//         </div>

//         <div className="space-y-4">
//           <div>
//             <h4 className="font-semibold mb-2">Artist</h4>
//             <div className="flex items-center gap-2">
//               <User className="h-4 w-4" />
//               <span>{image.student.name}</span>
//               {image.student.studentId && <span className="text-gray-500">({image.student.studentId})</span>}
//             </div>
//           </div>

//           <div>
//             <h4 className="font-semibold mb-2">Description</h4>
//             <p className="text-sm text-gray-600 dark:text-gray-300">{image.description || "No description provided"}</p>
//           </div>

//           {image.tags.length > 0 && (
//             <div>
//               <h4 className="font-semibold mb-2 flex items-center gap-2">
//                 <Tag className="h-4 w-4" />
//                 Tags
//               </h4>
//               <div className="flex flex-wrap gap-2">
//                 {image.tags.map((tag, index) => (
//                   <Badge key={index} variant="secondary">
//                     {tag}
//                   </Badge>
//                 ))}
//               </div>
//             </div>
//           )}

//           <div>
//             <h4 className="font-semibold mb-2">Details</h4>
//             <div className="space-y-2 text-sm">
//               <div className="flex justify-between">
//                 <span>Dimensions:</span>
//                 <span>
//                   {image.dimensions.width} × {image.dimensions.height}
//                 </span>
//               </div>
//               <div className="flex justify-between">
//                 <span>Views:</span>
//                 <span>{image.views}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span>Likes:</span>
//                 <span>{image.likes}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span>Uploaded:</span>
//                 <span>{new Date(image.uploadedAt).toLocaleDateString()}</span>
//               </div>
//             </div>
//           </div>

//           <div className="flex gap-2 pt-4">
//             <Button
//               onClick={() => onLike(image.id)}
//               variant={likedImages.has(image.id) ? "default" : "outline"}
//               className="flex-1"
//             >
//               <Heart className={`h-4 w-4 mr-2 ${likedImages.has(image.id) ? "fill-current" : ""}`} />
//               {likedImages.has(image.id) ? "Liked" : "Like"}
//             </Button>
//             <Button onClick={() => onShare(image)} variant="outline" className="flex-1">
//               <Share2 className="h-4 w-4 mr-2" />
//               Share
//             </Button>
//           </div>
//         </div>
//       </div>
//     </>
//   )
// }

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
import { Heart, Eye, Calendar, User, Tag, Share2 } from "lucide-react"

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

interface PublicImageGridProps {
  images: GalleryImage[]
  loading: boolean
  viewMode: "grid" | "list"
}

/** Build URLs that Next can serve from /public/uploads */
const buildThumbUrl = (thumb?: string, main?: string) => {
  const name = thumb && thumb.length > 0 ? thumb : main
  return name ? (name.startsWith("http") ? name : `/uploads/${name}`) : "/placeholder.svg"
}
const buildImageUrl = (name?: string) =>
  name ? (name.startsWith("http") ? name : `/uploads/${name}`) : "/placeholder.svg"

export function PublicImageGrid({ images, loading, viewMode }: PublicImageGridProps) {
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null)
  const [likedImages, setLikedImages] = useState<Set<string>>(new Set())

  const handleLike = async (imageId: string) => {
    try {
      const response = await fetch("/api/gallery/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId }),
      })
      if (response.ok) {
        setLikedImages(prev => {
          const s = new Set(prev)
          s.has(imageId) ? s.delete(imageId) : s.add(imageId)
          return s
        })
      }
    } catch (e) {
      console.error("Failed to like image:", e)
    }
  }

  const handleShare = async (image: GalleryImage) => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({
          title: image.title,
          text: `Check out "${image.title}" by ${image.student.name}`,
          url,
        })
      } catch (e) {
        console.error("Share failed:", e)
      }
    } else {
      await navigator.clipboard.writeText(url)
      alert("Link copied to clipboard!")
    }
  }

  const renderDialog = (image: GalleryImage) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => setSelectedImage(image)}
        >
          View Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        {selectedImage && (
          <ImageDetailView
            image={selectedImage}
            onLike={handleLike}
            onShare={handleShare}
            likedImages={likedImages}
          />
        )}
      </DialogContent>
    </Dialog>
  )

  const renderTags = (tags: string[], max = 2) => {
    const visible = tags.slice(0, max)
    const extra = tags.length - max
    return (
      <div className="flex flex-wrap gap-1 mb-3">
        {visible.map((t, i) => (
          <Badge key={i} variant="outline" className="text-xs">
            {t}
          </Badge>
        ))}
        {extra > 0 && (
          <Badge variant="outline" className="text-xs">
            +{extra}
          </Badge>
        )}
      </div>
    )
  }

  if (loading) {
    const skeletonCount = viewMode === "grid" ? 12 : 6
    return (
      <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-6"}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            {viewMode === "grid" ? (
              <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-lg" />
            ) : (
              <CardContent className="p-4 flex gap-4">
                <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-3 w-2/3 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-3 w-1/2 bg-gray-200 dark:bg-gray-700 rounded" />
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-6"}>
      {images.map((image) => {
        const thumbSrc = buildThumbUrl(image.thumbnailFilename, image.filename)
        return (
          <Card key={image.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
            {viewMode === "grid" ? (
              <>
                <div className="aspect-square relative">
                  <img
                    src={thumbSrc}
                    alt={image.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 flex gap-2 transition-opacity">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleLike(image.id)}
                        className={likedImages.has(image.id) ? "text-red-500" : ""}
                      >
                        <Heart className={`h-4 w-4 ${likedImages.has(image.id) ? "fill-current" : ""}`} />
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => handleShare(image)}>
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold truncate mb-1">{image.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <User className="h-3 w-3" />
                    <span className="truncate">{image.student.name}</span>
                  </div>

                  <div className="flex justify-between text-sm text-muted-foreground mb-3">
                    <div className="flex gap-3">
                      <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{image.views}</span>
                      <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{image.likes}</span>
                    </div>
                    <span className="text-xs">{new Date(image.uploadedAt).toLocaleDateString()}</span>
                  </div>

                  {renderTags(image.tags)}
                  {renderDialog(image)}
                </CardContent>
              </>
            ) : (
              <CardContent className="p-6">
                <div className="flex gap-6">
                  <img
                    src={thumbSrc}
                    alt={image.title}
                    className="w-32 h-32 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-2">
                      <h3 className="text-xl font-semibold truncate">{image.title}</h3>
                      <div className="flex gap-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{image.views}</span>
                        <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{image.likes}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <User className="h-4 w-4" />
                      <span>{image.student.name}</span>
                      {image.student.studentId && <span>({image.student.studentId})</span>}
                      <Calendar className="h-4 w-4 ml-2" />
                      <span>{new Date(image.uploadedAt).toLocaleDateString()}</span>
                    </div>

                    <p className="text-muted-foreground line-clamp-2 mb-3">
                      {image.description || "No description available"}
                    </p>

                    {renderTags(image.tags, 4)}

                    <div className="flex justify-between">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLike(image.id)}
                          className={likedImages.has(image.id) ? "text-red-500" : ""}
                        >
                          <Heart className={`h-4 w-4 ${likedImages.has(image.id) ? "fill-current" : ""}`} />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleShare(image)}>
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {renderDialog(image)}
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        )
      })}
    </div>
  )
}

function ImageDetailView({
  image,
  onLike,
  onShare,
  likedImages,
}: {
  image: GalleryImage
  onLike: (id: string) => void
  onShare: (image: GalleryImage) => void
  likedImages: Set<string>
}) {
  const fullSrc = buildImageUrl(image.filename)

  return (
    <>
      <DialogHeader>
        <DialogTitle>{image.title}</DialogTitle>
        <DialogDescription>
          Created by {image.student.name} • Uploaded {new Date(image.uploadedAt).toLocaleDateString()}
        </DialogDescription>
      </DialogHeader>

      <div className="grid md:grid-cols-2 gap-6">
        <img src={fullSrc} alt={image.title} className="w-full rounded-lg" />

        <div className="space-y-4">
          <section>
            <h4 className="font-semibold mb-2">Artist</h4>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>{image.student.name}</span>
              {image.student.studentId && <span className="text-gray-500">({image.student.studentId})</span>}
            </div>
          </section>

          <section>
            <h4 className="font-semibold mb-2">Description</h4>
            <p className="text-sm text-muted-foreground">{image.description || "No description provided"}</p>
          </section>

          {image.tags.length > 0 && (
            <section>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Tag className="h-4 w-4" /> Tags
              </h4>
              <div className="flex flex-wrap gap-2">
                {image.tags.map((tag, i) => (
                  <Badge key={i} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          <section>
            <h4 className="font-semibold mb-2">Details</h4>
            <ul className="text-sm space-y-1">
              <li className="flex justify-between"><span>Dimensions:</span><span>{image.dimensions.width} × {image.dimensions.height}</span></li>
              <li className="flex justify-between"><span>Views:</span><span>{image.views}</span></li>
              <li className="flex justify-between"><span>Likes:</span><span>{image.likes}</span></li>
              <li className="flex justify-between"><span>Uploaded:</span><span>{new Date(image.uploadedAt).toLocaleDateString()}</span></li>
            </ul>
          </section>

          <div className="flex gap-2 pt-4">
            <Button
              onClick={() => onLike(image.id)}
              variant={likedImages.has(image.id) ? "default" : "outline"}
              className="flex-1"
            >
              <Heart className={`h-4 w-4 mr-2 ${likedImages.has(image.id) ? "fill-current" : ""}`} />
              {likedImages.has(image.id) ? "Liked" : "Like"}
            </Button>
            <Button onClick={() => onShare(image)} variant="outline" className="flex-1">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
