import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageIcon, Clock, Users, CheckCircle, XCircle, TrendingUp } from "lucide-react"

interface AdminStats {
  totalImages: number
  pendingReview: number
  totalUsers: number
  activeStudents: number
  approvedToday: number
  rejectedToday: number
}

interface AdminStatsCardsProps {
  stats: AdminStats
}

export function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const statCards = [
    {
      title: "Total Images",
      value: stats.totalImages,
      description: "All submissions",
      icon: ImageIcon,
      color: "text-blue-600",
    },
    {
      title: "Pending Review",
      value: stats.pendingReview,
      description: "Awaiting moderation",
      icon: Clock,
      color: "text-yellow-600",
    },
    {
      title: "Active Students",
      value: stats.activeStudents,
      description: `of ${stats.totalUsers} total users`,
      icon: Users,
      color: "text-green-600",
    },
    {
      title: "Approved Today",
      value: stats.approvedToday,
      description: "Published to gallery",
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Rejected Today",
      value: stats.rejectedToday,
      description: "Needs revision",
      icon: XCircle,
      color: "text-red-600",
    },
    {
      title: "Review Rate",
      value: `${Math.round(((stats.approvedToday + stats.rejectedToday) / Math.max(stats.pendingReview, 1)) * 100)}%`,
      description: "Daily completion",
      icon: TrendingUp,
      color: "text-purple-600",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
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
