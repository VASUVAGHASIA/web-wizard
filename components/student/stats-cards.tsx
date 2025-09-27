import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageIcon, Clock, CheckCircle, XCircle } from "lucide-react"

interface StatusCounts {
  all: number
  pending: number
  approved: number
  rejected: number
  flagged: number
}

interface StatsCardsProps {
  statusCounts: StatusCounts
}

export function StatsCards({ statusCounts }: StatsCardsProps) {
  const stats = [
    {
      title: "Total Images",
      value: statusCounts.all,
      description: "Images uploaded",
      icon: ImageIcon,
      color: "text-blue-600",
    },
    {
      title: "Pending Review",
      value: statusCounts.pending,
      description: "Awaiting approval",
      icon: Clock,
      color: "text-yellow-600",
    },
    {
      title: "Approved",
      value: statusCounts.approved,
      description: "Live in gallery",
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Rejected",
      value: statusCounts.rejected,
      description: "Need revision",
      icon: XCircle,
      color: "text-red-600",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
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
