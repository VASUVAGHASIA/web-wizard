import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageIcon, Eye, Heart, Users } from "lucide-react"

interface GalleryStatsData {
  totalImages: number
  totalViews: number
  totalLikes: number
  featuredArtists: number
}

interface GalleryStatsProps {
  stats: GalleryStatsData
}

export function GalleryStats({ stats }: GalleryStatsProps) {
  const statCards = [
    {
      title: "Artworks",
      value: stats.totalImages.toLocaleString(),
      description: "Student creations",
      icon: ImageIcon,
      color: "text-blue-600",
    },
    {
      title: "Total Views",
      value: stats.totalViews.toLocaleString(),
      description: "Gallery visits",
      icon: Eye,
      color: "text-green-600",
    },
    {
      title: "Total Likes",
      value: stats.totalLikes.toLocaleString(),
      description: "Community appreciation",
      icon: Heart,
      color: "text-red-600",
    },
    {
      title: "Featured Artists",
      value: stats.featuredArtists.toLocaleString(),
      description: "Talented students",
      icon: Users,
      color: "text-purple-600",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export { GalleryStats as GalleryStatsComponent }
