"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, Activity, TrendingUp } from "lucide-react"

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  sessions: number
  growthRate: number
  totalUsersChange: string
  activeUsersChange: string
  sessionsChange: string
  growthRateChange: string
}

export function StatsCards() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/dashboard/stats`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        console.error("Failed to fetch dashboard stats")
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const statsConfig = [
    {
      title: "Total Users",
      value: stats?.totalUsers?.toLocaleString() || "0",
      change: stats?.totalUsersChange || "0%",
      icon: Users,
      color: "text-chart-1",
    },
    {
      title: "Active Users",
      value: stats?.activeUsers?.toLocaleString() || "0",
      change: stats?.activeUsersChange || "0%",
      icon: UserCheck,
      color: "text-chart-2",
    },
    {
      title: "Sessions",
      value: stats?.sessions?.toLocaleString() || "0",
      change: stats?.sessionsChange || "0%",
      icon: Activity,
      color: "text-chart-3",
    },
    {
      title: "Growth Rate",
      value: stats?.growthRate ? `${stats.growthRate}%` : "0%",
      change: stats?.growthRateChange || "0%",
      icon: TrendingUp,
      color: "text-chart-4",
    },
  ]

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center justify-center h-24">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statsConfig.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-chart-2">{stat.change}</span> from last month
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
