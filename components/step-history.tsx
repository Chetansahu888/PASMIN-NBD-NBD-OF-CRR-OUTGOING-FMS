"use client"

import type { Lead } from "@/app/page"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { History, CheckCircle, Clock, FileText, User, Calendar, Phone, Edit } from "lucide-react"
import { cn } from "@/lib/utils"

interface StepHistoryProps {
  leads: Lead[]
}

interface HistoryItem {
  id: string
  leadNo: string
  step: number
  stepName: string
  action: string
  user: string
  timestamp: string
  details: string
}

export function StepHistory({ leads }: StepHistoryProps) {
  const generateHistory = (lead: Lead): HistoryItem[] => {
    const history: HistoryItem[] = []

    // Step 1: Lead Form
    history.push({
      id: `${lead.id}-1`,
      leadNo: lead.leadNo,
      step: 1,
      stepName: "Lead Form",
      action: "Created",
      user: lead.salesPerson,
      timestamp: lead.timestamp,
      details: `Lead received from ${lead.receivedFrom} - ${lead.enquiryReceived}`,
    })

    // Step 2: Update Details (if step >= 2 or has product info)
    if (lead.step >= 2 || lead.productName) {
      history.push({
        id: `${lead.id}-2`,
        leadNo: lead.leadNo,
        step: 2,
        stepName: "Update Details",
        action: lead.step === 2 ? "In Progress" : "Updated",
        user: lead.salesPerson,
        timestamp: lead.timestamp,
        details: lead.productName
          ? `Product: ${lead.productName}, Customer: ${lead.customerName || "N/A"}`
          : "Details pending",
      })
    }

    // Step 3: Call Tracker (if in call-tracker or completed)
    if (lead.status === "call-tracker" || lead.status === "completed") {
      history.push({
        id: `${lead.id}-3`,
        leadNo: lead.leadNo,
        step: 3,
        stepName: "Call Tracker",
        action: lead.status === "completed" ? "Completed" : "In Progress",
        user: lead.salesPerson,
        timestamp: lead.lastCallDate || lead.timestamp,
        details: lead.customerResponse ? `Response: ${lead.customerResponse}` : `Calls made: ${lead.callsMade || 0}`,
      })
    }

    return history.reverse() // Show latest first
  }

  const allHistory = leads.flatMap(generateHistory)

  const groupedHistory = allHistory.reduce(
    (acc, item) => {
      if (!acc[item.leadNo]) {
        acc[item.leadNo] = []
      }
      acc[item.leadNo].push(item)
      return acc
    },
    {} as Record<string, HistoryItem[]>,
  )

  const getStepColor = (step: number) => {
    switch (step) {
      case 1:
        return "bg-primary"
      case 2:
        return "bg-warning"
      case 3:
        return "bg-success"
      default:
        return "bg-muted"
    }
  }

  const getActionIcon = (action: string, step: number) => {
    if (step === 3) return <Phone className="h-4 w-4 text-success" />
    if (step === 2) return <Edit className="h-4 w-4 text-warning" />
    switch (action) {
      case "Completed":
        return <CheckCircle className="h-4 w-4 text-success" />
      case "In Progress":
        return <Clock className="h-4 w-4 text-warning" />
      case "Created":
        return <FileText className="h-4 w-4 text-primary" />
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <History className="h-6 w-6 text-primary" />
          Step History
        </h1>
        <p className="text-muted-foreground text-sm">Track all lead progression through steps</p>
      </div>

      {Object.keys(groupedHistory).length === 0 ? (
        <Card className="bg-card/50 backdrop-blur border-border">
          <CardContent className="py-12 text-center">
            <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No history available. Add leads to see their progression.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(groupedHistory).map(([leadNo, items]) => (
            <Card key={leadNo} className="bg-card/50 backdrop-blur border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-foreground flex items-center justify-between">
                  <span className="font-mono text-primary">{leadNo}</span>
                  <span className="text-sm text-muted-foreground font-normal">{items.length} steps</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-border" />

                  <div className="space-y-4">
                    {items.map((item) => (
                      <div key={item.id} className="relative flex gap-4">
                        <div
                          className={cn(
                            "relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-primary-foreground font-bold text-sm",
                            getStepColor(item.step),
                          )}
                        >
                          {item.step}
                        </div>

                        <div className="flex-1 bg-secondary/30 rounded-lg p-4 hover:bg-secondary/50 transition-colors">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {getActionIcon(item.action, item.step)}
                              <span className="font-medium text-foreground">{item.stepName}</span>
                            </div>
                            <span
                              className={cn(
                                "text-xs px-2 py-1 rounded-full",
                                item.action === "Completed" && "bg-success/20 text-success",
                                item.action === "In Progress" && "bg-warning/20 text-warning",
                                item.action === "Created" && "bg-primary/20 text-primary",
                                item.action === "Updated" && "bg-info/20 text-info",
                              )}
                            >
                              {item.action}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{item.details}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {item.user}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {item.timestamp}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
