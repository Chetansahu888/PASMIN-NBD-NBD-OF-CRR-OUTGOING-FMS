"use client"

import type { Lead } from "@/app/page"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, PhoneCall, CheckCircle, Clock, TrendingUp, Users, Activity } from "lucide-react"

interface DashboardProps {
  leads: Lead[]
}

export function Dashboard({ leads }: DashboardProps) {
  const totalLeads = leads.length
  const activeCalls = leads.filter((l) => l.status === "call-tracker").length
  const completed = leads.filter((l) => l.status === "completed").length
  const pending = leads.filter((l) => l.status === "new" || l.status === "in-progress").length

  const stats = [
    {
      title: "Total Leads",
      value: totalLeads.toString(),
      change: "+12.5%",
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "In Call Tracker",
      value: activeCalls.toString(),
      change: "+4.2%",
      icon: PhoneCall,
      color: "text-info",
      bgColor: "bg-info/10",
    },
    {
      title: "Completed",
      value: completed.toString(),
      change: "+8.1%",
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Pending",
      value: pending.toString(),
      change: "-2.3%",
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ]

  const recentActivity = leads.slice(0, 5).map((lead, i) => ({
    id: lead.id,
    action:
      lead.status === "new"
        ? "New lead added"
        : lead.status === "call-tracker"
          ? "Moved to Call Tracker"
          : lead.status === "completed"
            ? "Lead completed"
            : "Lead updated",
    user: lead.salesPerson,
    time: lead.timestamp,
    status: lead.status,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Welcome back! Here's your FMS overview</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Activity className="h-4 w-4 text-primary animate-pulse" />
          <span>Live</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="bg-card/50 backdrop-blur border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                    <p className={`text-xs mt-1 ${stat.change.startsWith("+") ? "text-success" : "text-destructive"}`}>
                      {stat.change} from last month
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/50 backdrop-blur border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <TrendingUp className="h-5 w-5 text-primary" />
              Performance Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Lead Conversion", value: totalLeads > 0 ? Math.round((completed / totalLeads) * 100) : 0 },
                {
                  name: "Call Tracker Progress",
                  value: totalLeads > 0 ? Math.round((activeCalls / totalLeads) * 100) : 0,
                },
                { name: "New Leads", value: totalLeads > 0 ? Math.round((pending / totalLeads) * 100) : 0 },
                {
                  name: "Overall Progress",
                  value: totalLeads > 0 ? Math.round(((completed + activeCalls) / totalLeads) * 100) : 0,
                },
              ].map((metric) => (
                <div key={metric.name} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{metric.name}</span>
                    <span className="text-foreground font-medium">{metric.value}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <Users className="h-5 w-5 text-accent" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No recent activity</p>
              ) : (
                recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.status === "new"
                          ? "bg-primary"
                          : activity.status === "completed"
                            ? "bg-success"
                            : activity.status === "call-tracker"
                              ? "bg-info"
                              : "bg-warning"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.user}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
