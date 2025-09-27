// "use client"

// import { useState, useCallback } from "react"
// import { useDropzone } from "react-dropzone"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Textarea } from "@/components/ui/textarea"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Alert, AlertDescription } from "@/components/ui/alert"
// import { Progress } from "@/components/ui/progress"
// import { Badge } from "@/components/ui/badge"
// import { Upload, X, ImageIcon, AlertCircle, CheckCircle } from "lucide-react"
// import { useAuth } from "@/components/auth/auth-provider"

// interface UploadedFile {
//   file: File
//   preview: string
//   id: string
//   title: string
//   description: string
//   tags: string[]
//   uploading: boolean
//   uploaded: boolean
//   error?: string
// }

// export function ImageUpload() {
//   const [files, setFiles] = useState<UploadedFile[]>([])
//   const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({})
//   const { user } = useAuth()

//   const onDrop = useCallback((acceptedFiles: File[]) => {
//     const newFiles = acceptedFiles.map((file) => ({
//       file,
//       preview: URL.createObjectURL(file),
//       id: Math.random().toString(36).substr(2, 9),
//       title: file.name.replace(/\.[^/.]+$/, ""),
//       description: "",
//       tags: [],
//       uploading: false,
//       uploaded: false,
//     }))

//     setFiles((prev) => [...prev, ...newFiles])
//   }, [])

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({
//     onDrop,
//     accept: {
//       "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
//     },
//     maxSize: 10 * 1024 * 1024, // 10MB
//     multiple: true,
//   })

//   const removeFile = (id: string) => {
//     setFiles((prev) => {
//       const file = prev.find((f) => f.id === id)
//       if (file) {
//         URL.revokeObjectURL(file.preview)
//       }
//       return prev.filter((f) => f.id !== id)
//     })
//   }

//   const updateFile = (id: string, updates: Partial<UploadedFile>) => {
//     setFiles((prev) => prev.map((file) => (file.id === id ? { ...file, ...updates } : file)))
//   }

//   const addTag = (fileId: string, tag: string) => {
//     if (!tag.trim()) return

//     updateFile(fileId, {
//       tags: [...(files.find((f) => f.id === fileId)?.tags || []), tag.trim()],
//     })
//   }

//   const removeTag = (fileId: string, tagIndex: number) => {
//     const file = files.find((f) => f.id === fileId)
//     if (file) {
//       const newTags = file.tags.filter((_, index) => index !== tagIndex)
//       updateFile(fileId, { tags: newTags })
//     }
//   }

//   const uploadFile = async (fileData: UploadedFile) => {
//     if (!user) return

//     updateFile(fileData.id, { uploading: true, error: undefined })

//     const formData = new FormData()
//     formData.append("image", fileData.file)
//     formData.append("title", fileData.title)
//     formData.append("description", fileData.description)
//     formData.append("tags", JSON.stringify(fileData.tags))

//     try {
//       const response = await fetch("/api/images/upload", {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
//         },
//         body: formData,
//       })

//       if (!response.ok) {
//         const error = await response.json()
//         throw new Error(error.message || "Upload failed")
//       }

//       updateFile(fileData.id, {
//         uploading: false,
//         uploaded: true,
//       })
//     } catch (error) {
//       updateFile(fileData.id, {
//         uploading: false,
//         error: error instanceof Error ? error.message : "Upload failed",
//       })
//     }
//   }

//   const uploadAll = async () => {
//     const pendingFiles = files.filter((f) => !f.uploaded && !f.uploading)

//     for (const file of pendingFiles) {
//       await uploadFile(file)
//     }
//   }

//   return (
//     <div className="space-y-6">
//       {/* Upload Dropzone */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Upload Images</CardTitle>
//           <CardDescription>Drag and drop your images here, or click to select files</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <div
//             {...getRootProps()}
//             className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
//               isDragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-gray-400"
//             }`}
//           >
//             <input {...getInputProps()} />
//             <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
//             {isDragActive ? (
//               <p className="text-lg">Drop the images here...</p>
//             ) : (
//               <div>
//                 <p className="text-lg mb-2">Drag & drop images here</p>
//                 <p className="text-sm text-gray-500 mb-4">Supports JPEG, PNG, GIF, WebP (max 10MB each)</p>
//                 <Button variant="outline">Choose Files</Button>
//               </div>
//             )}
//           </div>
//         </CardContent>
//       </Card>

//       {/* File List */}
//       {files.length > 0 && (
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between">
//             <div>
//               <CardTitle>Selected Images ({files.length})</CardTitle>
//               <CardDescription>Add titles, descriptions, and tags before uploading</CardDescription>
//             </div>
//             <Button onClick={uploadAll} disabled={files.every((f) => f.uploaded || f.uploading)}>
//               Upload All
//             </Button>
//           </CardHeader>
//           <CardContent className="space-y-4">
//             {files.map((fileData) => (
//               <div key={fileData.id} className="border rounded-lg p-4">
//                 <div className="flex gap-4">
//                   {/* Image Preview */}
//                   <div className="flex-shrink-0">
//                     <img
//                       src={fileData.preview || "/placeholder.svg"}
//                       alt="Preview"
//                       className="w-24 h-24 object-cover rounded-lg"
//                     />
//                   </div>

//                   {/* File Details */}
//                   <div className="flex-1 space-y-3">
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-2">
//                         <ImageIcon className="h-4 w-4" />
//                         <span className="font-medium">{fileData.file.name}</span>
//                         <span className="text-sm text-gray-500">
//                           ({(fileData.file.size / 1024 / 1024).toFixed(2)} MB)
//                         </span>
//                       </div>
//                       <div className="flex items-center gap-2">
//                         {fileData.uploaded && (
//                           <Badge variant="secondary" className="bg-green-100 text-green-800">
//                             <CheckCircle className="h-3 w-3 mr-1" />
//                             Uploaded
//                           </Badge>
//                         )}
//                         {fileData.error && (
//                           <Badge variant="destructive">
//                             <AlertCircle className="h-3 w-3 mr-1" />
//                             Error
//                           </Badge>
//                         )}
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => removeFile(fileData.id)}
//                           disabled={fileData.uploading}
//                         >
//                           <X className="h-4 w-4" />
//                         </Button>
//                       </div>
//                     </div>

//                     <div className="grid md:grid-cols-2 gap-3">
//                       <div>
//                         <Label htmlFor={`title-${fileData.id}`}>Title</Label>
//                         <Input
//                           id={`title-${fileData.id}`}
//                           value={fileData.title}
//                           onChange={(e) => updateFile(fileData.id, { title: e.target.value })}
//                           placeholder="Enter image title"
//                           disabled={fileData.uploading || fileData.uploaded}
//                         />
//                       </div>
//                       <div>
//                         <Label htmlFor={`tags-${fileData.id}`}>Tags</Label>
//                         <div className="flex flex-wrap gap-1 mb-2">
//                           {fileData.tags.map((tag, index) => (
//                             <Badge key={index} variant="secondary" className="text-xs">
//                               {tag}
//                               <button
//                                 onClick={() => removeTag(fileData.id, index)}
//                                 className="ml-1 hover:text-red-500"
//                                 disabled={fileData.uploading || fileData.uploaded}
//                               >
//                                 <X className="h-3 w-3" />
//                               </button>
//                             </Badge>
//                           ))}
//                         </div>
//                         <Input
//                           placeholder="Add tag and press Enter"
//                           onKeyPress={(e) => {
//                             if (e.key === "Enter") {
//                               addTag(fileData.id, e.currentTarget.value)
//                               e.currentTarget.value = ""
//                             }
//                           }}
//                           disabled={fileData.uploading || fileData.uploaded}
//                         />
//                       </div>
//                     </div>

//                     <div>
//                       <Label htmlFor={`description-${fileData.id}`}>Description</Label>
//                       <Textarea
//                         id={`description-${fileData.id}`}
//                         value={fileData.description}
//                         onChange={(e) => updateFile(fileData.id, { description: e.target.value })}
//                         placeholder="Describe your image..."
//                         rows={2}
//                         disabled={fileData.uploading || fileData.uploaded}
//                       />
//                     </div>

//                     {fileData.uploading && <Progress value={uploadProgress[fileData.id] || 0} className="w-full" />}

//                     {fileData.error && (
//                       <Alert variant="destructive">
//                         <AlertCircle className="h-4 w-4" />
//                         <AlertDescription>{fileData.error}</AlertDescription>
//                       </Alert>
//                     )}

//                     <div className="flex justify-end">
//                       <Button
//                         onClick={() => uploadFile(fileData)}
//                         disabled={fileData.uploading || fileData.uploaded}
//                         size="sm"
//                       >
//                         {fileData.uploading ? "Uploading..." : "Upload"}
//                       </Button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </CardContent>
//         </Card>
//       )}
//     </div>
//   )
// }


"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Upload, X, ImageIcon, AlertCircle, CheckCircle } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"

interface UploadedFile {
  file: File
  preview: string
  id: string
  title: string
  description: string
  tags: string[]
  uploading: boolean
  uploaded: boolean
  error?: string
  thumbnailFilename?: string // ✅ ADDED
}

export function ImageUpload() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const { user } = useAuth()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: Math.random().toString(36).substr(2, 9),
      title: file.name.replace(/\.[^/.]+$/, ""),
      description: "",
      tags: [],
      uploading: false,
      uploaded: false,
    }))

    setFiles((prev) => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: true,
  })

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id)
      if (file) URL.revokeObjectURL(file.preview)
      return prev.filter((f) => f.id !== id)
    })
  }

  const updateFile = (id: string, updates: Partial<UploadedFile>) => {
    setFiles((prev) => prev.map((file) => (file.id === id ? { ...file, ...updates } : file)))
  }

  const uploadFile = async (fileData: UploadedFile) => {
    if (!user) return
    updateFile(fileData.id, { uploading: true, error: undefined })

    const formData = new FormData()
    formData.append("image", fileData.file)
    formData.append("title", fileData.title)
    formData.append("description", fileData.description)
    formData.append("tags", JSON.stringify(fileData.tags))

    try {
      const response = await fetch("/api/images/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Upload failed")
      }

      const data = await response.json()

      updateFile(fileData.id, {
        uploading: false,
        uploaded: true,
        thumbnailFilename: data.thumbnailFilename, // ✅ Store thumb filename
      })

      console.log("📸 Uploaded:", data) // Optional: log returned info
    } catch (error) {
      updateFile(fileData.id, {
        uploading: false,
        error: error instanceof Error ? error.message : "Upload failed",
      })
    }
  }

  const uploadAll = async () => {
    const pendingFiles = files.filter((f) => !f.uploaded && !f.uploading)
    for (const file of pendingFiles) await uploadFile(file)
  }

  return (
    <div className="space-y-6">
      {/* Dropzone */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Images</CardTitle>
          <CardDescription>Drag and drop your images here, or click to select files</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-gray-400"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg mb-2">Drag & drop images here</p>
            <p className="text-sm text-gray-500 mb-4">Supports JPEG, PNG, GIF, WebP (max 10MB each)</p>
            <Button variant="outline">Choose Files</Button>
          </div>
        </CardContent>
      </Card>

      {/* Uploaded File Preview List */}
      {files.length > 0 && (
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Selected Images ({files.length})</CardTitle>
              <CardDescription>Add titles, descriptions, and tags before uploading</CardDescription>
            </div>
            <Button onClick={uploadAll} disabled={files.every((f) => f.uploaded || f.uploading)}>
              Upload All
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {files.map((fileData) => (
              <div key={fileData.id} className="border rounded-lg p-4">
                <div className="flex gap-4">
                  {/* Image Preview */}
                  <div className="flex-shrink-0">
                    <img
                      src={fileData.preview || "/placeholder.svg"}
                      alt="Preview"
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  </div>

                  {/* Form Fields */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4" />
                        <span className="font-medium">{fileData.file.name}</span>
                        <span className="text-sm text-gray-500">
                          ({(fileData.file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {fileData.uploaded && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Uploaded
                          </Badge>
                        )}
                        {fileData.error && (
                          <Badge variant="destructive">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Error
                          </Badge>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(fileData.id)}
                          disabled={fileData.uploading}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-3">
                      <div>
                        <Label>Title</Label>
                        <Input
                          value={fileData.title}
                          onChange={(e) => updateFile(fileData.id, { title: e.target.value })}
                          disabled={fileData.uploading || fileData.uploaded}
                        />
                      </div>
                      <div>
                        <Label>Tags</Label>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {fileData.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                              <button
                                onClick={() => {
                                  const newTags = [...fileData.tags]
                                  newTags.splice(index, 1)
                                  updateFile(fileData.id, { tags: newTags })
                                }}
                                className="ml-1 hover:text-red-500"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                        <Input
                          placeholder="Add tag and press Enter"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault()
                              const tag = (e.target as HTMLInputElement).value
                              if (tag.trim()) {
                                updateFile(fileData.id, { tags: [...fileData.tags, tag.trim()] })
                                ;(e.target as HTMLInputElement).value = ""
                              }
                            }
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <Label>Description</Label>
                      <Textarea
                        value={fileData.description}
                        onChange={(e) => updateFile(fileData.id, { description: e.target.value })}
                        disabled={fileData.uploading || fileData.uploaded}
                      />
                    </div>

                    {fileData.uploading && <Progress value={70} className="w-full" />} {/* Optional progress */}

                    {fileData.error && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{fileData.error}</AlertDescription>
                      </Alert>
                    )}

                    <div className="flex justify-end">
                      <Button
                        onClick={() => uploadFile(fileData)}
                        disabled={fileData.uploading || fileData.uploaded}
                        size="sm"
                      >
                        {fileData.uploading ? "Uploading..." : "Upload"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
