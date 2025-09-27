"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Activity, User, Upload, Shield, Eye } from "lucide-react"

interface AuditLogEntry {
  id: string
  userId: string
  userName: string
  action: string
  details: any
  ipAddress: string
  timestamp: string
}

export function AuditLog() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    fetchAuditLogs()
  }, [page])

  const fetchAuditLogs = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/admin/audit-logs?page=${page}&limit=50`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (page === 1) {
          setLogs(data.logs)
        } else {
          setLogs((prev) => [...prev, ...data.logs])
        }
        setHasMore(data.hasMore)
      }
    } catch (error) {
      console.error("Failed to fetch audit logs:", error)
    } finally {
      setLoading(false)
    }
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case "login":
        return <User className="h-4 w-4 text-green-600" />
      case "image_upload":
        return <Upload className="h-4 w-4 text-blue-600" />
      case "image_review":
        return <Shield className="h-4 w-4 text-purple-600" />
      case "user_status_change":
        return <Shield className="h-4 w-4 text-orange-600" />
      default:
        return <Activity className="h-4 w-4 text-gray-600" />
    }
  }

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case "login":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "image_upload":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "image_review":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
      case "user_status_change":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const formatActionDetails = (action: string, details: any) => {
    switch (action) {
      case "image_upload":
        return `Uploaded "${details.title}" (${details.filename})`
      case "image_review":
        return `${details.action} image "${details.title}"`
      case "user_status_change":
        return `${details.isActive ? "Activated" : "Deactivated"} user ${details.targetUserName}`
      case "login":
        return "User logged in"
      default:
        return JSON.stringify(details)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Audit Log
        </CardTitle>
        <CardDescription>System activity and user actions</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && logs.length === 0 ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Loading audit logs...</p>
          </div>
        ) : (
          <>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>IP Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm">{new Date(log.timestamp).toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <span className="font-medium">{log.userName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getActionBadgeColor(log.action)}>
                          {getActionIcon(log.action)}
                          <span className="ml-1 capitalize">{log.action.replace("_", " ")}</span>
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <div className="truncate" title={formatActionDetails(log.action, log.details)}>
                          {formatActionDetails(log.action, log.details)}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">{log.ipAddress}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {hasMore && (
              <div className="text-center mt-6">
                <Button onClick={() => setPage((prev) => prev + 1)} disabled={loading} variant="outline">
                  {loading ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}

            {logs.length === 0 && !loading && (
              <div className="text-center py-8">
                <Eye className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No audit logs found</h3>
                <p className="text-gray-600 dark:text-gray-300">System activity will appear here as it occurs.</p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
