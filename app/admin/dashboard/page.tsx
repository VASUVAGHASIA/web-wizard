"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { useRouter } from "next/navigation"
import { AdminStatsCards } from "@/components/admin/admin-stats-cards"
import { ReviewQueue } from "@/components/admin/review-queue"
import { UserManagement } from "@/components/admin/user-management"
import { AuditLog } from "@/components/admin/audit-log"
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, Users, FileText, BarChart3 } from "lucide-react"

interface AdminStats {
  totalImages: number
  pendingReview: number
  totalUsers: number
  activeStudents: number
  approvedToday: number
  rejectedToday: number
}

export default function AdminDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats>({
    totalImages: 0,
    pendingReview: 0,
    totalUsers: 0,
    activeStudents: 0,
    approvedToday: 0,
    rejectedToday: 0,
  })
  const [activeTab, setActiveTab] = useState("review")

  useEffect(() => {
    if (!loading && (!user || !["admin", "moderator", "super_admin"].includes(user.role))) {
      router.push("/admin")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user && ["admin", "moderator", "super_admin"].includes(user.role)) {
      fetchStats()
    }
  }, [user])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch admin stats:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user || !["admin", "moderator", "super_admin"].includes(user.role)) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Shield className="h-6 w-6" />
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Manage student submissions and platform content</p>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Welcome back, {user.name} ({user.role})
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <AdminStatsCards stats={stats} />

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="review" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Review Queue
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2" disabled={user.role !== "super_admin"}>
              <Users className="h-4 w-4" />
              User Management
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Audit Log
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="review" className="mt-6">
            <ReviewQueue onStatsUpdate={fetchStats} />
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            {user.role === "super_admin" ? (
              <UserManagement />
            ) : (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Access restricted to Super Admins only</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="audit" className="mt-6">
            <AuditLog />
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <AnalyticsDashboard />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
