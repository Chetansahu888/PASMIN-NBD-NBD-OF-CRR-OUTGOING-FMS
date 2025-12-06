"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Dashboard } from "@/components/dashboard"
import { FMSSheet } from "@/components/fms-sheet"
import { CallTracker } from "@/components/call-tracker"
import { StepHistory } from "@/components/step-history"
import { ParticlesBackground } from "@/components/particles-background"
import { LoginPage } from "@/components/login-page"
import { Bell, Search, User, LogOut, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  fetchAllData,
  addLeadToSheet,
  updateLeadInSheet,
  deleteLeadFromSheet,
  addCallRecordToSheet,
  updateCallRecordInSheet,
} from "@/lib/google-sheets-api"

export interface Lead {
  id: string
  timestamp: string
  leadNo: string
  firmName: string
  receivedFrom: string
  salesPerson: string
  companyName: string
  department: string
  location: string
  enquiryReceived: string  // Remove the ? to make it required
  status: "new" | "in-progress" | "call-tracker" | "completed"
  step: number
  productName?: string
  customerName?: string
  contactNo?: string
  email?: string
  remarks?: string
  lastCallDate?: string
  nextCallDateTime?: string
  customerResponse?: string
  nextAction?: string
  callsMade?: number
  orderCancelReason?: string
}

const initialLeads: Lead[] = []

interface UserType {
  email: string
  name: string
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [user, setUser] = useState<UserType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)

  useEffect(() => {
    const savedUser = localStorage.getItem("fms_user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
      loadDataFromGoogleSheets()
    }
    setIsLoading(false)
  }, [])

  const loadDataFromGoogleSheets = async () => {
    setIsSyncing(true)
    console.log("[v0] Loading data from Google Sheets...")

    try {
      const data = await fetchAllData()
      console.log("[v0] Loaded data:", data)

      if (data.leads && data.leads.length > 0) {
        const formattedLeads: Lead[] = data.leads.map((lead: any, index: number) => ({
          id: lead.leadNo || `L${String(index + 1).padStart(3, "0")}`,
          timestamp: lead.timestamp || new Date().toLocaleString(),
          leadNo: lead.leadNo || `L${String(index + 1).padStart(3, "0")}`,
          firmName: lead.firmName || "",
          receivedFrom: lead.receivedFrom || "",
          salesPerson: lead.salesPerson || "",
          companyName: lead.companyName || "",
          department: lead.department || "",
          location: lead.location || "",
          enquiryReceived: lead.enquiryReceived || "",
          status: lead.status || "new",
          step: lead.step || 1,
          productName: lead.productName || "",
          customerName: lead.customerName || "",
          contactNo: lead.contactNo || "",
          email: lead.email || "",
          remarks: lead.remarks || "",
        }))
        setLeads(formattedLeads)
      }
    } catch (error) {
      console.error("[v0] Error loading data:", error)
    }

    setIsSyncing(false)
  }

  const handleAddLead = async (newLead: Lead) => {
    console.log("[v0] Adding new lead:", newLead)

    // Add to local state immediately
    setLeads((prev) => [...prev, newLead])

    // Sync to Google Sheets
    const result = await addLeadToSheet({
      leadNo: newLead.leadNo,
      firmName: newLead.firmName,
      receivedFrom: newLead.receivedFrom,
      salesPerson: newLead.salesPerson,
      companyName: newLead.companyName,
      department: newLead.department,
      location: newLead.location,
      enquiryReceived: newLead.enquiryReceived,
      status: newLead.status,
      step: newLead.step,
    })

    console.log("[v0] Add lead result:", result)
    return result
  }

  const handleUpdateLead = async (updatedLead: Lead) => {
    console.log("[v0] Updating lead:", updatedLead)

    // Update local state
    setLeads((prev) => prev.map((lead) => (lead.id === updatedLead.id ? updatedLead : lead)))

    // Sync to Google Sheets
    const result = await updateLeadInSheet({
      leadNo: updatedLead.leadNo,
      productName: updatedLead.productName,
      customerName: updatedLead.customerName,
      contactNo: updatedLead.contactNo,
      email: updatedLead.email,
      remarks: updatedLead.remarks,
      status: updatedLead.status,
      step: updatedLead.step,
    })

    // If moving to call tracker, add to Call Tracker sheet
    if (updatedLead.status === "call-tracker") {
      await addCallRecordToSheet({
        leadNo: updatedLead.leadNo,
        firmName: updatedLead.firmName,
        salesPerson: updatedLead.salesPerson,
        companyName: updatedLead.companyName,
        department: updatedLead.department,
        location: updatedLead.location,
        productName: updatedLead.productName || "",
        customerName: updatedLead.customerName || "",
        contactNo: updatedLead.contactNo,
        enquiryReceived: updatedLead.enquiryReceived,
      })
    }

    console.log("[v0] Update lead result:", result)
    return result
  }

  const handleUpdateCallRecord = async (updatedLead: Lead) => {
    console.log("[v0] Updating call record:", updatedLead)

    // Update local state
    setLeads((prev) => prev.map((lead) => (lead.id === updatedLead.id ? updatedLead : lead)))

    // Sync to Google Sheets
    const result = await updateCallRecordInSheet({
      leadNo: updatedLead.leadNo,
      lastCallDate: updatedLead.lastCallDate,
      nextCallDateTime: updatedLead.nextCallDateTime,
      customerResponse: updatedLead.customerResponse,
      nextAction: updatedLead.nextAction,
      callsMade: updatedLead.callsMade,
      contactNo: updatedLead.contactNo,
      orderCancelReason: updatedLead.orderCancelReason,
      status: updatedLead.status,
    })

    console.log("[v0] Update call record result:", result)
    return result
  }

  const handleDeleteLead = async (leadId: string, leadNo: string) => {
    console.log("[v0] Deleting lead:", leadId, leadNo)

    // Remove from local state
    setLeads((prev) => prev.filter((lead) => lead.id !== leadId))

    // Sync to Google Sheets
    const result = await deleteLeadFromSheet(leadNo)
    console.log("[v0] Delete lead result:", result)
    return result
  }

  const handleLogin = (userData: UserType) => {
    setUser(userData)
    localStorage.setItem("fms_user", JSON.stringify(userData))
    loadDataFromGoogleSheets()
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem("fms_user")
    setActiveTab("dashboard")
    setLeads([])
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary text-xl">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} />
  }

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard leads={leads} />
      case "fms":
        return (
          <FMSSheet
            leads={leads}
            setLeads={setLeads}
            onAddLead={handleAddLead}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
          />
        )
      case "call-tracker":
        return <CallTracker leads={leads} setLeads={setLeads} onUpdateCallRecord={handleUpdateCallRecord} />
      case "history":
        return <StepHistory leads={leads} />
      case "analytics":
        return (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-foreground mb-2">Analytics Coming Soon</h2>
              <p className="text-muted-foreground">Advanced analytics and reporting features</p>
            </div>
          </div>
        )
      case "team":
        return (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-foreground mb-2">Team Management Coming Soon</h2>
              <p className="text-muted-foreground">Manage your team members and permissions</p>
            </div>
          </div>
        )
      case "settings":
        return (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-foreground mb-2">Settings Coming Soon</h2>
              <p className="text-muted-foreground">Configure your FMS preferences</p>
            </div>
          </div>
        )
      default:
        return <Dashboard leads={leads} />
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <ParticlesBackground />
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 flex flex-col relative z-10">
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-foreground hidden md:block">PASMIN NBD & NBD OF CRR OUTGOING FMS</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={loadDataFromGoogleSheets}
              disabled={isSyncing}
              title="Sync with Google Sheets"
            >
              <RefreshCw className={`h-5 w-5 text-muted-foreground ${isSyncing ? "animate-spin" : ""}`} />
            </Button>

            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." className="w-64 pl-10 bg-input border-border text-foreground" />
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full bg-gradient-to-br from-primary to-accent">
                  <User className="h-5 w-5 text-primary-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card border-border">
                <DropdownMenuLabel className="text-foreground">
                  <div className="flex flex-col">
                    <span className="font-medium capitalize">{user.name}</span>
                    <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem className="text-foreground cursor-pointer">Profile Settings</DropdownMenuItem>
                <DropdownMenuItem className="text-foreground cursor-pointer">Preferences</DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive cursor-pointer focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 p-6 overflow-auto">{renderContent()}</div>
      </main>
    </div>
  )
}
