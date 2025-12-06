"use client"

import type React from "react"
import { useState, useEffect } from "react"
import type { Lead } from "@/app/page"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Search, FileSpreadsheet, ArrowRight, Edit, Loader2, ChevronDown, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface FMSSheetProps {
  leads: Lead[]
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>
  onAddLead?: (lead: Lead) => Promise<any>
  onUpdateLead?: (lead: Lead) => Promise<any>
  onDeleteLead?: (leadId: string, leadNo: string) => Promise<any>
}

export function FMSSheet({ leads, setLeads, onAddLead, onUpdateLead, onDeleteLead }: FMSSheetProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [activeStep, setActiveStep] = useState<string>("lead-form")
  const [isSaving, setIsSaving] = useState(false)

  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [updateFormData, setUpdateFormData] = useState({
    productName: "",
    customerName: "",
    contactNo: "",
    email: "",
    remarks: "",
  })
  const [showCustomProductInput, setShowCustomProductInput] = useState(false)
  const [customProductName, setCustomProductName] = useState("")

  const [formData, setFormData] = useState({
    firmName: "",
    receivedFrom: "",
    salesPerson: "",
    companyName: "",
    department: "",
    location: "",
  })

  // Options for dropdowns
  const firmNameOptions = ["Pmmpl", "Purab", "Rkl", "Refrasynth"]
  const receivedFromOptions = ["Indiamart", "By Management", "By Mail", "Other"]
  const salesPersonOptions = [
    "Ajay Gupta",
    "Ankit Verma",
    "Hareram Maurya",
    "Jayant Pandey",
    "Prakash Mohanty",
    "Prakash Tripathi",
    "Saket Agrawal",
    "Sital Kumar Kar",
    "Vijay Singh",
    "Vikas Mishra"
  ]
  const departmentOptions = [
    "DRI",
    "Pellet",
    "Power Plant",
    "Project",
    "Rolling Mill",
    "SMS",
    "Other"
  ]

  // Product name options with "Add custom product" option
  const productNameOptions = [
    "70% Alumina Castable",
    "90 S",
    "95 S",
    "Accoset 50",
    "Airtube anchor welding 50x6 mm",
    "Anchor",
    "Anchor Brick (PCPF)",
    "Anchor Brick (Pcpf)",
    "ANCHOR BRICKS 200 H",
    "Burner Block",
    "Calcined Alumina Grade A",
    "Castable Pas -6S",
    "Castable Pas -7A",
    "Ceramic Anchor Brick 200",
    "Ceramic Anchor Brick 270",
    "Ceramic Anchor Brick 365",
    "Ceramic Anchor Brick 370",
    "Ceramic Anchor Brick 415",
    "Ceramic Bla",
    "Ceramic Blanket",
    "Ceramic Blanket 12 MM",
    "Ceramic Blanket 25 MM",
    "Ceramic Board 30 MM",
    "Ceramic Fibre Paper 5 mm",
    "Ceramic Paper 03 MM",
    "Ceramic Paper 05 MM",
    "Ceramic Paper 05 MM PCS",
    "Ceramic Paper 10 MM",
    "Ceramic Paper 10 MM PCS",
    "Ceramic Paper 10mmX2mm",
    "Ceramic Paper 250x250x5 MM",
    "Ceramic Paper 30 MM",
    "CERAMIC PAPER SIZE: 10 MM x 4MM",
    "Ceramic Roll",
    "Cilt SS (30x30x05 mm)",
    "Cilt SS (30x30x08 mm)",
    "Cilt SS 304 (30x30x8 mm,10 mm)",
    "CLC",
    "Dens Castable",
    "DS (SSF)",
    "DS 6 A",
    "Dura 45",
    "Dura Cast",
    "Dura Guard",
    "Dura Guard with SS Fibre",
    "Dura Special",
    "Dura Special With 1% Ss Fiber",
    "Egypt Oriental Microsilica",
    "Fire Bricks",
    "Fire Clay Bricks",
    "Fire Clay Powder",
    "Fire Crete Super",
    "Fire Super",
    "GBXT (0-1)",
    "GBXT (1-3)",
    "GBXT (3-5)",
    "GBXT (5-8)",
    "HANGER BLOCK 365 H",
    "HC Super",
    "HCS",
    "HCS - 75 A",
    "High Alumina Binder",
    "High Cast",
    "High Cast Special",
    "High Cast Super",
    "High Cast Super (Z)",
    "High Grade Mortar",
    "High Strength LBD",
    "Hook Rod",
    "Hydrated Lime",
    "Hysil Block",
    "Hysil Pad",
    "Insu - 11",
    "Insucast 9",
    "Insulation Brick",
    "Insulation Bricks",
    "Insulation Castable",
    "Insulation Pad",
    "Insulation Pad Pcs",
    "Insulation Scrap",
    "Insulation Tape PVC Tape",
    "Insulyte - 11",
    "Insulyte 10 S",
    "Insulyte 7",
    "Jointing Mortar",
    "K Super",
    "LC - 30",
    "LC - 40",
    "LC - 45",
    "LC - 50",
    "LC - 55",
    "LC - 60",
    "LC - 70",
    "LC - 75 AR HS",
    "LC - 80",
    "LC - 90",
    "LC - 95",
    "LC - K",
    "LC 4 A",
    "LC 6 A",
    "LC 90 PCPF BLOCK",
    "LC- 70 AR",
    "LCCM - 90 MZ",
    "LCM - 30",
    "LCM - 45",
    "LCM - 50 AR",
    "LCM - 60",
    "LCM - 60 AR",
    "LCM - 60 S",
    "LCM - 60 SPECIAL",
    "LCM - 65",
    "LCM - 65 AR",
    "LCM - 65 AR With 1% SS Fiber",
    "LCM - 70",
    "LCM - 70 AR",
    "LCM - 70 LI",
    "LCM - 70 LI WITH 310 SSF",
    "Lcm - 70 Li With 310 Ssf",
    "LCM - 70 MZ",
    "LCM - 70 MZ SPECIAL",
    "LCM - 70 S",
    "LCM - 70 Super",
    "LCM - 75",
    "LCM - 75 AR",
    "LCM - 75 AR HS",
    "LCM - 75 AR HS (MZ)",
    "LCM - 75 AR With 1% SS Fiber",
    "LCM - 90",
    "LCM 40",
    "LCM 60 LI",
    "LCM 60 LI WITH SS F 310",
    "LCM 75 AR HS WITH 1% SS FIBER",
    "LCM 75 AR HS WITH SS FIBER",
    "LCM 75 Art",
    "LCM 75 Art (MZ)",
    "LCM-68 AR",
    "Liquid Binder",
    "M Fag 80 with 1.5% SSF",
    "M Fag 80 with SSF",
    "M Fag 90 with 1.5% SSF",
    "MAG GUARD",
    "MAG GUARD WITH CP",
    "Micro Silica",
    "Mid Cast Super",
    "Mortar",
    "Mortar 50%",
    "Mortar 70%",
    "MORTOR PP REFRACTORY",
    "MR04",
    "Neutral Ramming Mass",
    "P8",
    "Pas - C",
    "Pas - CLC",
    "Pas - LCM 75 AR (MZ)",
    "Pas Phoscast - 90 XR With 6% Phosphoric Acid",
    "Pasheat - A",
    "Pasheat - C",
    "Pasheat - CLC",
    "Pasheat - K",
    "Pasheat - KLC",
    "Pasheat C Special",
    "Pasmon 70 M",
    "Passoset Fine",
    "PCPF Block",
    "PCPF Hearth Block",
    "Planner",
    "Pneumatic gate",
    "Pre-Shaped Refractories No - 7",
    "Refactory Bricks",
    "Rejected Castable",
    "Rotary Kiln Calcined Bauxite 76%",
    "Rubber tyres wheel",
    "Sand Fines",
    "SB 80 Lumps",
    "SB90 Lumps",
    "SM 70 (0-1)",
    "SM 70 (1-3)",
    "SS - 304 ANCHOR (V-50 X DIA 6MM)",
    "SS - 304 ANCHOR (V-75 X DIA 8MM)",
    "SS - 310 ANCHOR (V - 175MM X DIA 6MM)",
    "SS - 310 ANCHOR (V - 200 X DIA 8MM) ZIGZAG",
    "SS - 310 UV ANCHOR (100 X 75 X DIA 8MM)",
    "SS 304 Clit 40x40x8mm",
    "SS 304 Kilt (50x50x8 mm)",
    "SS 304 L-HANGER 370 MM",
    "SS 304 STUD M 12X400 MM",
    "SS 304 V-150 Zig Zag",
    "SS 304 V-160 Zig Zag",
    "SS 304 V-175",
    "SS 304 Y-200x25x5mm L-Zig Zag",
    "SS 310 clit 40x40x8x10mm",
    "SS 310 Clit 50X50X8X10 mm",
    "SS 310 V-155x8mm",
    "SS 310 V-160x6mm Zig Zag",
    "SS 310 V-180x8mm Zig Zag",
    "SS 310 Zig zag Anchor UV 215X8 mm",
    "SS ANCHOR BRICKS 230 H",
    "SS ANCHOR BRICKS 365 H",
    "SS Fiber 0.5x30 MM",
    "SS Fiber 310 Grade",
    "SS-304 V160X8mm Zig Zag",
    "SS-304 Y Anchor (25x5x200 mm)",
    "SS310V6MMX160MM",
    "ULC 90",
    "ULC 95",
    "ULC 95 with 1% SS Fibre",
    "ULCM - 70 With 1% SS Fiber",
    "UV Anchor",
    "V-50 x 6 MM Grade 304",
    "V135X8mm",
    "Wastage Material",
    "Y-200 Flat Anchor",
    "Other (Add custom product)"
  ]

  const filteredLeads = leads.filter((lead) =>
    Object.values(lead).some((value) => String(value).toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const handleAddLead = async () => {
  setIsSaving(true)
  console.log("[v0] handleAddLead called with formData:", formData)

  const newLead: Lead = {
    id: Date.now().toString(),
    timestamp: new Date().toLocaleString(),
    leadNo: `L${String(leads.length + 1).padStart(3, "0")}`,
    firmName: formData.firmName || "",
    receivedFrom: formData.receivedFrom || "",
    salesPerson: formData.salesPerson || "",
    companyName: formData.companyName || "",
    department: formData.department || "",
    location: formData.location || "",
    enquiryReceived: "", // यहाँ add करें
    status: "new",
    step: 1,
  }

  if (onAddLead) {
    await onAddLead(newLead)
  } else {
    setLeads([...leads, newLead])
  }

  setFormData({
    firmName: "",
    receivedFrom: "",
    salesPerson: "",
    companyName: "",
    department: "",
    location: "",
  })
  setIsAddDialogOpen(false)
  setIsSaving(false)
}

  const handleOpenUpdateDialog = (lead: Lead) => {
    setSelectedLead(lead)
    setUpdateFormData({
      productName: lead.productName || "",
      customerName: lead.customerName || "",
      contactNo: lead.contactNo || "",
      email: lead.email || "",
      remarks: lead.remarks || "",
    })
    setShowCustomProductInput(false)
    setCustomProductName("")
    setIsUpdateDialogOpen(true)
  }

  const handleProductNameChange = (value: string) => {
    if (value === "Other (Add custom product)") {
      setShowCustomProductInput(true)
      setUpdateFormData({ ...updateFormData, productName: "" })
    } else {
      setShowCustomProductInput(false)
      setCustomProductName("")
      setUpdateFormData({ ...updateFormData, productName: value })
    }
  }

  const handleSaveUpdateDetails = async () => {
    if (!selectedLead) return
    setIsSaving(true)
    console.log("[v0] handleSaveUpdateDetails called for lead:", selectedLead.leadNo)

    // Use custom product name if entered
    const finalProductName = showCustomProductInput && customProductName.trim() 
      ? customProductName.trim() 
      : updateFormData.productName

    // Check if this is initial update or edit
    const isInitialUpdate = selectedLead.step === 1 || !selectedLead.productName
    
    // यदि lead पहली बार update हो रहा है, तो step 2 पर सेट करें
    // यदि पहले से ही step 2 या उससे ऊपर है, तो step 3 पर सेट करें
    const newStep = isInitialUpdate ? 2 : 3
    const newStatus = isInitialUpdate ? "in-progress" : "call-tracker"

    const updatedLead: Lead = {
      ...selectedLead,
      ...updateFormData,
      productName: finalProductName,
      status: newStatus,
      step: newStep,
      callsMade: isInitialUpdate ? 0 : (selectedLead.callsMade || 0),
    }

    if (onUpdateLead) {
      await onUpdateLead(updatedLead)
    } else {
      setLeads(leads.map((lead) => (lead.id === selectedLead.id ? updatedLead : lead)))
    }

    setIsUpdateDialogOpen(false)
    setSelectedLead(null)
    setShowCustomProductInput(false)
    setCustomProductName("")
    setIsSaving(false)
  }

  const handleDeleteLead = async (leadId: string, leadNo: string) => {
    console.log("[v0] handleDeleteLead called for:", leadId, leadNo)

    if (onDeleteLead) {
      await onDeleteLead(leadId, leadNo)
    } else {
      setLeads(leads.filter((lead) => lead.id !== leadId))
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

  const leadFormLeads = filteredLeads.filter((lead) => lead.step === 1)
  const updateDetailsLeads = filteredLeads.filter((lead) => lead.step === 2)
  const dataStepLeads = filteredLeads.filter((lead) => lead.step >= 3)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileSpreadsheet className="h-6 w-6 text-primary" />
            FMS Sheet
          </h1>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="h-4 w-4 mr-2" /> Add Lead
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-foreground">Add New Lead</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              {/* Our Firm Name Dropdown */}
              <div className="space-y-2">
                <Label className="text-foreground">Our Firm Name</Label>
                <Select
                  value={formData.firmName}
                  onValueChange={(value) => setFormData({ ...formData, firmName: value })}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Select firm" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {firmNameOptions.map((firm) => (
                      <SelectItem key={firm} value={firm}>{firm}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Lead Received From Dropdown */}
              <div className="space-y-2">
                <Label className="text-foreground">Lead Received From</Label>
                <Select
                  value={formData.receivedFrom}
                  onValueChange={(value) => setFormData({ ...formData, receivedFrom: value })}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {receivedFromOptions.map((source) => (
                      <SelectItem key={source} value={source}>{source}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sales Person Dropdown */}
              <div className="space-y-2">
                <Label className="text-foreground">Sales Person</Label>
                <Select
                  value={formData.salesPerson}
                  onValueChange={(value) => setFormData({ ...formData, salesPerson: value })}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Select sales person" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {salesPersonOptions.map((person) => (
                      <SelectItem key={person} value={person}>{person}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Company Name</Label>
                <Input
                  className="bg-input border-border text-foreground"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="Enter company name"
                />
              </div>

              {/* Department Dropdown */}
              <div className="space-y-2">
                <Label className="text-foreground">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => setFormData({ ...formData, department: value })}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {departmentOptions.map((dept) => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Location</Label>
                <Input
                  className="bg-input border-border text-foreground"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Enter location"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={handleAddLead}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...
                  </>
                ) : (
                  "Add Lead"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Update Details Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              Update Details - {selectedLead?.leadNo}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Product Name with Custom Input Option */}
            <div className="space-y-2">
              <Label className="text-foreground">Product Name</Label>
              <div className="space-y-2">
                <Select
                  value={showCustomProductInput ? "Other (Add custom product)" : updateFormData.productName}
                  onValueChange={handleProductNameChange}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Select product or add custom" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border max-h-[300px]">
                    {productNameOptions.map((product) => (
                      <SelectItem key={product} value={product} className="truncate">
                        {product}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {/* Custom Product Input */}
                {showCustomProductInput && (
                  <div className="flex gap-2 items-center">
                    <Input
                      className="bg-input border-border text-foreground flex-1"
                      value={customProductName}
                      onChange={(e) => setCustomProductName(e.target.value)}
                      placeholder="Enter custom product name"
                      autoFocus
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 hover:bg-destructive/20 hover:text-destructive"
                      onClick={() => {
                        setShowCustomProductInput(false)
                        setCustomProductName("")
                        setUpdateFormData({ ...updateFormData, productName: "" })
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                
                {/* Show selected product name */}
                {!showCustomProductInput && updateFormData.productName && updateFormData.productName !== "Other (Add custom product)" && (
                  <div className="text-sm text-muted-foreground mt-1 px-2">
                    Selected: <span className="text-foreground">{updateFormData.productName}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground">Name Of The Customer If Any</Label>
              <Input
                className="bg-input border-border text-foreground"
                value={updateFormData.customerName}
                onChange={(e) => setUpdateFormData({ ...updateFormData, customerName: e.target.value })}
                placeholder="Enter customer name"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Contact No. If Any</Label>
              <Input
                className="bg-input border-border text-foreground"
                value={updateFormData.contactNo}
                onChange={(e) => setUpdateFormData({ ...updateFormData, contactNo: e.target.value })}
                placeholder="Enter contact number"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Email No. If Any</Label>
              <Input
                type="email"
                className="bg-input border-border text-foreground"
                value={updateFormData.email}
                onChange={(e) => setUpdateFormData({ ...updateFormData, email: e.target.value })}
                placeholder="Enter email address"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Remarks</Label>
              <Textarea
                className="bg-input border-border text-foreground"
                value={updateFormData.remarks}
                onChange={(e) => setUpdateFormData({ ...updateFormData, remarks: e.target.value })}
                placeholder="Enter any remarks"
                rows={3}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={handleSaveUpdateDetails}
              disabled={isSaving || (showCustomProductInput && !customProductName.trim())}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...
                </>
              ) : (
                selectedLead?.step === 1 ? "Update & Send to Update Details" : "Update & Send to Call Tracker"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Tabs value={activeStep} onValueChange={setActiveStep} className="space-y-4">
        <TabsList className="bg-secondary/50 border border-border">
          <TabsTrigger
            value="lead-form"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Step 1: Lead Form ({leadFormLeads.length})
          </TabsTrigger>
          <TabsTrigger
            value="update-details"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Step 2: Update Details ({updateDetailsLeads.length})
          </TabsTrigger>
          <TabsTrigger
            value="data-step"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            Step 3: Data Step ({dataStepLeads.length})
          </TabsTrigger>
        </TabsList>

        <Card className="bg-card/50 backdrop-blur border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search leads..."
                  className="pl-10 bg-input border-border text-foreground"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Step 1: Lead Form */}
            <TabsContent value="lead-form" className="m-0">
              <div className="rounded-lg border border-border overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                      <TableHead className="text-foreground font-semibold">Timestamp</TableHead>
                      <TableHead className="text-foreground font-semibold">Lead No.</TableHead>
                      <TableHead className="text-foreground font-semibold">Firm Name</TableHead>
                      <TableHead className="text-foreground font-semibold">Received From</TableHead>
                      <TableHead className="text-foreground font-semibold">Sales Person</TableHead>
                      <TableHead className="text-foreground font-semibold">Company</TableHead>
                      <TableHead className="text-foreground font-semibold">Department</TableHead>
                      <TableHead className="text-foreground font-semibold">Location</TableHead>
                      <TableHead className="text-foreground font-semibold">Step</TableHead>
                      <TableHead className="text-foreground font-semibold">Status</TableHead>
                      <TableHead className="text-foreground font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leadFormLeads.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={11} className="text-center text-muted-foreground py-8">
                          No leads in Step 1. Add a new lead to get started.
                        </TableCell>
                      </TableRow>
                    ) : (
                      leadFormLeads.map((lead) => (
                        <TableRow key={lead.id} className="hover:bg-secondary/30">
                          <TableCell className="text-muted-foreground text-sm">{lead.timestamp}</TableCell>
                          <TableCell className="font-mono text-primary">{lead.leadNo}</TableCell>
                          <TableCell className="text-foreground">{lead.firmName}</TableCell>
                          <TableCell className="text-foreground">{lead.receivedFrom}</TableCell>
                          <TableCell className="text-foreground">{lead.salesPerson}</TableCell>
                          <TableCell className="text-foreground">{lead.companyName}</TableCell>
                          <TableCell className="text-foreground">{lead.department}</TableCell>
                          <TableCell className="text-foreground">{lead.location}</TableCell>
                          <TableCell>
                            <Badge className="bg-blue-500/20 text-blue-600 border-blue-300">
                              Step {lead.step}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-primary/20 hover:text-primary"
                                onClick={() => handleOpenUpdateDialog(lead)}
                                title="Update Details"
                              >
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-destructive/20 hover:text-destructive"
                                onClick={() => handleDeleteLead(lead.id, lead.leadNo)}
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
            </TabsContent>

            {/* Step 2: Update Details */}
            <TabsContent value="update-details" className="m-0">
              <div className="rounded-lg border border-border overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-warning/10 hover:bg-warning/10">
                      <TableHead className="text-foreground font-semibold">Lead No.</TableHead>
                      <TableHead className="text-foreground font-semibold">Firm Name</TableHead>
                      <TableHead className="text-foreground font-semibold">Step</TableHead>
                      <TableHead className="text-foreground font-semibold">Product Name</TableHead>
                      <TableHead className="text-foreground font-semibold">Customer Name</TableHead>
                      <TableHead className="text-foreground font-semibold">Contact No.</TableHead>
                      <TableHead className="text-foreground font-semibold">Email</TableHead>
                      <TableHead className="text-foreground font-semibold">Remarks</TableHead>
                      <TableHead className="text-foreground font-semibold">Status</TableHead>
                      <TableHead className="text-foreground font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {updateDetailsLeads.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                          No leads in Update Details. Click arrow on Step 1 leads to update.
                        </TableCell>
                      </TableRow>
                    ) : (
                      updateDetailsLeads.map((lead) => (
                        <TableRow key={lead.id} className="hover:bg-secondary/30">
                          <TableCell className="font-mono text-primary">{lead.leadNo}</TableCell>
                          <TableCell className="text-foreground">{lead.firmName}</TableCell>
                          <TableCell>
                            <Badge className="bg-yellow-500/20 text-yellow-600 border-yellow-300">
                              Step {lead.step}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-foreground">{lead.productName || "-"}</TableCell>
                          <TableCell className="text-foreground">{lead.customerName || "-"}</TableCell>
                          <TableCell className="text-foreground">{lead.contactNo || "-"}</TableCell>
                          <TableCell className="text-foreground">{lead.email || "-"}</TableCell>
                          <TableCell className="text-foreground max-w-[200px] truncate">
                            {lead.remarks || "-"}
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-primary/20 hover:text-primary"
                                onClick={() => handleOpenUpdateDialog(lead)}
                                title="Edit Details"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-destructive/20 hover:text-destructive"
                                onClick={() => handleDeleteLead(lead.id, lead.leadNo)}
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
            </TabsContent>

            {/* Step 3: Data Step */}
            <TabsContent value="data-step" className="m-0">
              <div className="rounded-lg border border-border overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-success/10 hover:bg-success/10">
                      <TableHead className="text-foreground font-semibold">Lead No.</TableHead>
                      <TableHead className="text-foreground font-semibold">Firm Name</TableHead>
                      <TableHead className="text-foreground font-semibold">Step</TableHead>
                      <TableHead className="text-foreground font-semibold">Sales Person</TableHead>
                      <TableHead className="text-foreground font-semibold">Company</TableHead>
                      <TableHead className="text-foreground font-semibold">Product Name</TableHead>
                      <TableHead className="text-foreground font-semibold">Customer Name</TableHead>
                      <TableHead className="text-foreground font-semibold">Location</TableHead>
                      <TableHead className="text-foreground font-semibold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dataStepLeads.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                          No leads in Data Step. Complete Update Details to move leads here.
                        </TableCell>
                      </TableRow>
                    ) : (
                      dataStepLeads.map((lead) => (
                        <TableRow key={lead.id} className="hover:bg-secondary/30">
                          <TableCell className="font-mono text-primary">{lead.leadNo}</TableCell>
                          <TableCell className="text-foreground">{lead.firmName}</TableCell>
                          <TableCell>
                            <Badge className="bg-green-500/20 text-green-600 border-green-300">
                              Step {lead.step}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-foreground">{lead.salesPerson}</TableCell>
                          <TableCell className="text-foreground">{lead.companyName}</TableCell>
                          <TableCell className="text-foreground">{lead.productName || "-"}</TableCell>
                          <TableCell className="text-foreground">{lead.customerName || "-"}</TableCell>
                          <TableCell className="text-foreground">{lead.location}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  )
}