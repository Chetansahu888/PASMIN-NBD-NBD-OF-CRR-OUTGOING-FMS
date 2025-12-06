"use client"

import type React from "react"
import { useState } from "react"
import type { Lead } from "@/app/page"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, PhoneCall, Edit, Trash2, Phone, Loader2, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { updateCallRecordInSheet, updateLeadInSheet, syncAllDataToSheet } from "@/lib/google-sheets-api"

interface CallTrackerProps {
  leads: Lead[]
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>
  onUpdateCallRecord?: (lead: Lead) => Promise<any>
}

interface CallFormData {
  lastCallDate: string
  nextCallDateTime: string
  customerResponse: string
  nextAction: string
  callsMade: number
  enquiryReceived: string
  contactNo: string
  orderCancelReason: string
  status: "call-tracker" | "completed"
}

export function CallTracker({ leads, setLeads }: CallTrackerProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [isCallDialogOpen, setIsCallDialogOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [callFormData, setCallFormData] = useState<CallFormData>({
    lastCallDate: "",
    nextCallDateTime: "",
    customerResponse: "",
    nextAction: "",
    callsMade: 0,
    enquiryReceived: "",
    contactNo: "",
    orderCancelReason: "",
    status: "call-tracker",
  })

  const callTrackerLeads = leads.filter((lead) => lead.status === "call-tracker" || lead.status === "completed")

  const filteredCalls = callTrackerLeads.filter((lead) =>
    Object.values(lead).some((value) => String(value).toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const handleOpenCallDialog = (lead: Lead) => {
    setSelectedLead(lead)
    setCallFormData({
      lastCallDate: lead.lastCallDate || new Date().toISOString().split('T')[0],
      nextCallDateTime: lead.nextCallDateTime || "",
      customerResponse: lead.customerResponse || "",
      nextAction: lead.nextAction || "",
      callsMade: lead.callsMade || 0,
      enquiryReceived: lead.enquiryReceived || "",
      contactNo: lead.contactNo || "",
      orderCancelReason: lead.orderCancelReason || "",
      status: lead.status === "completed" ? "completed" : "call-tracker",
    })
    setIsCallDialogOpen(true)
  }

  const handleSaveCallData = async () => {
    if (!selectedLead) return
    
    setIsLoading(true)
    
    try {
      // Prepare call record data
      const callData = {
        leadNo: selectedLead.leadNo,
        firmName: selectedLead.firmName,
        salesPerson: selectedLead.salesPerson,
        companyName: selectedLead.companyName,
        department: selectedLead.department,
        location: selectedLead.location,
        productName: selectedLead.productName || "",
        customerName: selectedLead.customerName || "",
        lastCallDate: callFormData.lastCallDate,
        nextCallDateTime: callFormData.nextCallDateTime,
        customerResponse: callFormData.customerResponse,
        nextAction: callFormData.nextAction,
        callsMade: callFormData.callsMade + 1,
        enquiryReceived: callFormData.enquiryReceived || selectedLead.enquiryReceived,
        contactNo: callFormData.contactNo || selectedLead.contactNo || "",
        orderCancelReason: callFormData.orderCancelReason || "",
        status: callFormData.status === "completed" ? "completed" : "active",
      }

      // Update call record in Google Sheets
      const callResult = await updateCallRecordInSheet(callData)
      
      if (callResult.success) {
        // Update lead in FMS sheet
        const leadUpdateData: any = {
          leadNo: selectedLead.leadNo,
          status: callFormData.status,
          step: callFormData.status === "completed" ? 4 : 3,
        }
        
        // Only update contactNo if it's changed
        if (callFormData.contactNo && callFormData.contactNo !== selectedLead.contactNo) {
          leadUpdateData.contactNo = callFormData.contactNo
        }
        
        // Only update enquiryReceived if it's changed
        if (callFormData.enquiryReceived && callFormData.enquiryReceived !== selectedLead.enquiryReceived) {
          leadUpdateData.enquiryReceived = callFormData.enquiryReceived
        }
        
        const leadResult = await updateLeadInSheet(leadUpdateData)

        if (leadResult.success) {
          // Update local state with type assertion
          const updatedLeads = leads.map((lead) =>
            lead.id === selectedLead.id
              ? {
                  ...lead,
                  lastCallDate: callFormData.lastCallDate,
                  nextCallDateTime: callFormData.nextCallDateTime,
                  customerResponse: callFormData.customerResponse,
                  nextAction: callFormData.nextAction,
                  callsMade: callFormData.callsMade + 1,
                  enquiryReceived: callFormData.enquiryReceived || lead.enquiryReceived,
                  contactNo: callFormData.contactNo || lead.contactNo,
                  orderCancelReason: callFormData.orderCancelReason,
                  status: callFormData.status,
                  step: callFormData.status === "completed" ? 4 : 3,
                }
              : lead,
          ) as Lead[] // Type assertion here

          setLeads(updatedLeads)
          toast.success("✅ Call record saved to Google Sheets successfully!")
          
          // Update local storage
          if (typeof window !== 'undefined') {
            localStorage.setItem('leads', JSON.stringify(updatedLeads))
          }
        } else {
          toast.error("❌ Failed to update lead: " + leadResult.error)
        }
      } else {
        toast.error("❌ Failed to save call record: " + callResult.error)
      }
    } catch (error) {
      console.error("Error saving call data:", error)
      toast.error("❌ Failed to save call data to Google Sheets")
    } finally {
      setIsLoading(false)
      setIsCallDialogOpen(false)
      setSelectedLead(null)
    }
  }

  const handleDeleteCall = async (leadId: string, leadNo: string) => {
    if (!confirm("Are you sure you want to remove this lead from call tracker?")) return
    
    setIsLoading(true)
    
    try {
      // Update lead status back to in-progress in FMS sheet
      const leadResult = await updateLeadInSheet({
        leadNo: leadNo,
        status: "in-progress",
        step: 2,
      })

      if (leadResult.success) {
        // Update call record status to inactive
        const callResult = await updateCallRecordInSheet({
          leadNo: leadNo,
          status: "inactive",
        })

        if (callResult.success) {
          // Update local state
          const updatedLeads = leads.map((lead) => 
            lead.id === leadId 
              ? { ...lead, status: "in-progress", step: 2 } 
              : lead
          ) as Lead[]
          
          setLeads(updatedLeads)
          toast.success("✅ Lead removed from call tracker")
          
          // Update local storage
          if (typeof window !== 'undefined') {
            localStorage.setItem('leads', JSON.stringify(updatedLeads))
          }
        } else {
          toast.warning("⚠️ Lead updated but call record could not be updated")
        }
      } else {
        toast.error("❌ Failed to update lead: " + leadResult.error)
      }
    } catch (error) {
      console.error("Error deleting call:", error)
      toast.error("❌ Failed to remove from call tracker")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSyncWithGoogleSheets = async () => {
    if (filteredCalls.length === 0) {
      toast.info("ℹ️ No call records to sync")
      return
    }
    
    setIsSyncing(true)
    
    try {
      // Prepare all call records for sync
      const callRecords = filteredCalls.map(lead => ({
        leadNo: lead.leadNo,
        firmName: lead.firmName,
        salesPerson: lead.salesPerson,
        companyName: lead.companyName,
        department: lead.department,
        location: lead.location,
        productName: lead.productName || "",
        customerName: lead.customerName || "",
        lastCallDate: lead.lastCallDate || "",
        nextCallDateTime: lead.nextCallDateTime || "",
        customerResponse: lead.customerResponse || "",
        nextAction: lead.nextAction || "",
        callsMade: lead.callsMade || 0,
        enquiryReceived: lead.enquiryReceived || "",
        contactNo: lead.contactNo || "",
        orderCancelReason: lead.orderCancelReason || "",
        status: lead.status === "completed" ? "completed" : "active",
      }))

      // Also prepare leads that need updating
      const leadsToUpdate = filteredCalls.map(lead => ({
        leadNo: lead.leadNo,
        status: lead.status,
        step: lead.step || 3,
        contactNo: lead.contactNo || "",
        enquiryReceived: lead.enquiryReceived || "",
      }))

      // Use the syncAllData function
      const syncData = {
        leads: leadsToUpdate,
        callRecords: callRecords
      }
      
      const result = await syncAllDataToSheet(syncData)
      
      if (result.success) {
        toast.success(`✅ Synced ${result.stats?.callsUpdated || 0} call records to Google Sheets`)
      } else {
        toast.error("❌ Failed to sync: " + result.error)
      }
    } catch (error) {
      console.error("Error syncing with Google Sheets:", error)
      toast.error("❌ Failed to sync with Google Sheets")
    } finally {
      setIsSyncing(false)
    }
  }

  const getStatusColor = (status: Lead["status"]) => {
    switch (status) {
      case "new":
        return "bg-primary/20 text-primary border-primary/30"
      case "in-progress":
        return "bg-warning/20 text-warning border-warning/30"
      case "call-tracker":
        return "bg-info/20 text-info border-info/30"
      case "completed":
        return "bg-success/20 text-success border-success/30"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <PhoneCall className="h-6 w-6 text-accent" />
            Call Tracker
          </h1>
          <p className="text-muted-foreground text-sm">
            Track and manage customer calls - 
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSyncWithGoogleSheets}
          disabled={isSyncing || filteredCalls.length === 0}
          className="flex items-center gap-2"
        >
          {isSyncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Sync with Google Sheets
        </Button>
      </div>

      <Dialog open={isCallDialogOpen} onOpenChange={setIsCallDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2">
              <Phone className="h-5 w-5 text-accent" />
              Call Tracker - {selectedLead?.leadNo}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-foreground">Last Date Of Call</Label>
              <Input
                type="date"
                className="bg-input border-border text-foreground"
                value={callFormData.lastCallDate}
                onChange={(e) => setCallFormData({ ...callFormData, lastCallDate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Next Call Date & Time</Label>
              <Input
                type="datetime-local"
                className="bg-input border-border text-foreground"
                value={callFormData.nextCallDateTime}
                onChange={(e) => setCallFormData({ ...callFormData, nextCallDateTime: e.target.value })}
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label className="text-foreground">What Did The Customer Say</Label>
              <Textarea
                className="bg-input border-border text-foreground"
                value={callFormData.customerResponse}
                onChange={(e) => setCallFormData({ ...callFormData, customerResponse: e.target.value })}
                placeholder="Enter customer response"
                rows={2}
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label className="text-foreground">Next Action To Be Taken</Label>
              <Textarea
                className="bg-input border-border text-foreground"
                value={callFormData.nextAction}
                onChange={(e) => setCallFormData({ ...callFormData, nextAction: e.target.value })}
                placeholder="Enter next action"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">No. Of Calls Made</Label>
              <Input
                type="number"
                className="bg-input border-border text-foreground"
                value={callFormData.callsMade}
                onChange={(e) => setCallFormData({ ...callFormData, callsMade: Number.parseInt(e.target.value) || 0 })}
                min="0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Enquiry Received</Label>
              <Input
                className="bg-input border-border text-foreground"
                value={callFormData.enquiryReceived}
                onChange={(e) => setCallFormData({ ...callFormData, enquiryReceived: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Contact No.</Label>
              <Input
                className="bg-input border-border text-foreground"
                value={callFormData.contactNo}
                onChange={(e) => setCallFormData({ ...callFormData, contactNo: e.target.value })}
                placeholder="+91XXXXXXXXXX"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Status</Label>
              <Select
                value={callFormData.status}
                onValueChange={(value: "call-tracker" | "completed") => setCallFormData({ ...callFormData, status: value })}
              >
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="call-tracker">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-2">
              <Label className="text-foreground">Order Cancel Reason (If Any)</Label>
              <Textarea
                className="bg-input border-border text-foreground"
                value={callFormData.orderCancelReason}
                onChange={(e) => setCallFormData({ ...callFormData, orderCancelReason: e.target.value })}
                placeholder="Enter reason if order cancelled"
                rows={2}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsCallDialogOpen(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button 
              className="bg-accent hover:bg-accent/90 text-accent-foreground" 
              onClick={handleSaveCallData}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Call Record"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search call records..."
                className="pl-10 bg-input border-border text-foreground"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-accent/10 hover:bg-accent/10">
                  <TableHead className="text-foreground font-semibold">Lead No.</TableHead>
                  <TableHead className="text-foreground font-semibold">Product</TableHead>
                  <TableHead className="text-foreground font-semibold">Customer</TableHead>
                  <TableHead className="text-foreground font-semibold">Last Call</TableHead>
                  <TableHead className="text-foreground font-semibold">Next Call</TableHead>
                  <TableHead className="text-foreground font-semibold">Customer Response</TableHead>
                  <TableHead className="text-foreground font-semibold">Next Action</TableHead>
                  <TableHead className="text-foreground font-semibold">Calls</TableHead>
                  <TableHead className="text-foreground font-semibold">Contact</TableHead>
                  <TableHead className="text-foreground font-semibold">Status</TableHead>
                  <TableHead className="text-foreground font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCalls.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center text-muted-foreground py-8">
                      No leads in Call Tracker. Complete Update Details in FMS Sheet to see leads here.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCalls.map((lead) => (
                    <TableRow key={lead.id} className="hover:bg-secondary/30">
                      <TableCell className="font-mono text-primary">{lead.leadNo}</TableCell>
                      <TableCell className="text-foreground">{lead.productName || "-"}</TableCell>
                      <TableCell className="text-foreground">{lead.customerName || "-"}</TableCell>
                      <TableCell className="text-foreground">{lead.lastCallDate || "-"}</TableCell>
                      <TableCell className="text-foreground">
                        {lead.nextCallDateTime ? new Date(lead.nextCallDateTime).toLocaleString() : "-"}
                      </TableCell>
                      <TableCell className="text-foreground max-w-[120px] truncate">
                        {lead.customerResponse || "-"}
                      </TableCell>
                      <TableCell className="text-foreground max-w-[120px] truncate">{lead.nextAction || "-"}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="border-primary text-primary">
                          {lead.callsMade || 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground font-mono text-sm">{lead.contactNo || "-"}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-accent/20 hover:text-accent"
                            onClick={() => handleOpenCallDialog(lead)}
                            title="Update Call Record"
                            disabled={isLoading || isSyncing}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-destructive/20 hover:text-destructive"
                            onClick={() => handleDeleteCall(lead.id, lead.leadNo)}
                            title="Remove from Call Tracker"
                            disabled={isLoading || isSyncing}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}