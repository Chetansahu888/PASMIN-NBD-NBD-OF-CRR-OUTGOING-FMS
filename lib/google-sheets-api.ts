/**
 * Google Sheets API Helper
 * Connected to PASMIN FMS Google Sheet
 */

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxvvaK03j63rq4erabIoqZSsRHcd91irTkQh_BeWJ38pyAJagjaTwuq7JrK9QL8jdse/exec"

export interface LeadData {
  leadNo?: string
  firmName: string
  receivedFrom: string
  salesPerson: string
  companyName: string
  department: string
  location: string
  enquiryReceived: string
  status?: string
  step?: number
  productName?: string
  customerName?: string
  contactNo?: string
  email?: string
  remarks?: string
}

export interface CallRecord {
  leadNo: string
  firmName: string
  salesPerson: string
  companyName: string
  department: string
  location: string
  productName: string
  customerName: string
  lastCallDate?: string
  nextCallDateTime?: string
  customerResponse?: string
  nextAction?: string
  callsMade?: number
  enquiryReceived?: string
  contactNo?: string
  orderCancelReason?: string
  status?: string
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout = 10000) {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    })
    clearTimeout(id)
    return response
  } catch (error) {
    clearTimeout(id)
    throw error
  }
}

/**
 * Fetch all data from Google Sheets
 */
export async function fetchAllData() {
  console.log("[v0] Fetching all data from Google Sheets...")

  try {
    const response = await fetchWithTimeout(`${GOOGLE_SCRIPT_URL}?action=getAllData`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })

    console.log("[v0] Response status:", response.status)
    const data = await response.json()
    console.log("[v0] Data received:", data)
    return data
  } catch (error) {
    console.error("[v0] Error fetching data:", error)
    return { leads: [], callRecords: [], error: String(error) }
  }
}

/**
 * Add a new lead to Google Sheets using GET method (CORS workaround)
 */
export async function addLeadToSheet(lead: LeadData) {
  console.log("[v0] Adding lead to Google Sheet:", lead)

  try {
    const params = new URLSearchParams({
      action: "addLead",
      data: JSON.stringify(lead),
    })

    const response = await fetchWithTimeout(`${GOOGLE_SCRIPT_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })

    const result = await response.json()
    console.log("[v0] Add lead result:", result)
    return result
  } catch (error) {
    console.error("[v0] Error adding lead:", error)
    return { success: false, error: String(error) }
  }
}

/**
 * Update a lead in Google Sheets
 */
export async function updateLeadInSheet(lead: Partial<LeadData> & { leadNo: string }) {
  console.log("[v0] Updating lead in Google Sheet:", lead)

  try {
    const params = new URLSearchParams({
      action: "updateLead",
      data: JSON.stringify(lead),
    })

    const response = await fetchWithTimeout(`${GOOGLE_SCRIPT_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })

    const result = await response.json()
    console.log("[v0] Update lead result:", result)
    return result
  } catch (error) {
    console.error("[v0] Error updating lead:", error)
    return { success: false, error: String(error) }
  }
}

/**
 * Delete a lead from Google Sheets
 */
export async function deleteLeadFromSheet(leadNo: string) {
  console.log("[v0] Deleting lead from Google Sheet:", leadNo)

  try {
    const params = new URLSearchParams({
      action: "deleteLead",
      leadNo: leadNo,
    })

    const response = await fetchWithTimeout(`${GOOGLE_SCRIPT_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })

    const result = await response.json()
    console.log("[v0] Delete lead result:", result)
    return result
  } catch (error) {
    console.error("[v0] Error deleting lead:", error)
    return { success: false, error: String(error) }
  }
}

/**
 * Add a call record to Google Sheets
 */
export async function addCallRecordToSheet(record: CallRecord) {
  console.log("[v0] Adding call record to Google Sheet:", record)

  try {
    const params = new URLSearchParams({
      action: "addCallRecord",
      data: JSON.stringify(record),
    })

    const response = await fetchWithTimeout(`${GOOGLE_SCRIPT_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })

    const result = await response.json()
    console.log("[v0] Add call record result:", result)
    return result
  } catch (error) {
    console.error("[v0] Error adding call record:", error)
    return { success: false, error: String(error) }
  }
}

/**
 * Update a call record in Google Sheets
 */
export async function updateCallRecordInSheet(record: Partial<CallRecord> & { leadNo: string }) {
  console.log("[v0] Updating call record in Google Sheet:", record)

  try {
    const params = new URLSearchParams({
      action: "updateCallRecord",
      data: JSON.stringify(record),
    })

    const response = await fetchWithTimeout(`${GOOGLE_SCRIPT_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })

    const result = await response.json()
    console.log("[v0] Update call record result:", result)
    return result
  } catch (error) {
    console.error("[v0] Error updating call record:", error)
    return { success: false, error: String(error) }
  }
}

/**
 * SYNC ALL DATA - New function to sync both leads and call records
 */
export async function syncAllDataToSheet(data: { leads: any[], callRecords: any[] }) {
  console.log("[v0] Syncing all data to Google Sheet:", data)

  try {
    const params = new URLSearchParams({
      action: "syncAllData",
      data: JSON.stringify(data),
    })

    const response = await fetchWithTimeout(`${GOOGLE_SCRIPT_URL}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })

    const result = await response.json()
    console.log("[v0] Sync all data result:", result)
    return result
  } catch (error) {
    console.error("[v0] Error syncing data:", error)
    return { success: false, error: String(error) }
  }
}