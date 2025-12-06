# Google Apps Script Setup for PASMIN FMS

## How to Connect Google Sheets

### Step 1: Open Google Apps Script
1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. Delete any existing code in the editor

### Step 2: Copy and Paste This Code

\`\`\`javascript
// Sheet names - update these if your sheet names are different
var FMS_SHEET_NAME = "FMS";
var CALL_TRACKER_SHEET_NAME = "Call Tracker";

function doGet(e) {
  try {
    var action = e.parameter.action;
    var result;
    
    switch(action) {
      case 'getLeads':
        result = getLeadsFromSheet();
        break;
      case 'getCallTracker':
        result = getCallTrackerData();
        break;
      case 'getAllData':
        result = getAllData();
        break;
      default:
        result = { error: 'Invalid action' };
    }
    
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch(error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var action = data.action;
    var result;
    
    switch(action) {
      case 'addLead':
        result = addLead(data.lead);
        break;
      case 'updateLead':
        result = updateLead(data.lead);
        break;
      case 'deleteLead':
        result = deleteLead(data.leadNo);
        break;
      case 'addCallRecord':
        result = addCallRecord(data.record);
        break;
      case 'updateCallRecord':
        result = updateCallRecord(data.record);
        break;
      case 'syncAll':
        result = syncAllData(data.leads, data.callRecords);
        break;
      default:
        result = { error: 'Invalid action' };
    }
    
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch(error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}

function getLeadsFromSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(FMS_SHEET_NAME);
  
  if (!sheet) {
    return { error: 'FMS sheet not found', leads: [] };
  }
  
  var data = sheet.getDataRange().getValues();
  var leads = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (row[0]) {
      leads.push({
        timestamp: row[0],
        leadNo: row[1],
        firmName: row[2],
        receivedFrom: row[3],
        salesPerson: row[4],
        companyName: row[5],
        department: row[6],
        location: row[7],
        enquiryReceived: row[8],
        status: row[9] || 'new',
        step: row[10] || 1,
        productName: row[11] || '',
        customerName: row[12] || '',
        contactNo: row[13] || '',
        email: row[14] || '',
        remarks: row[15] || ''
      });
    }
  }
  
  return { success: true, leads: leads };
}

function getCallTrackerData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(CALL_TRACKER_SHEET_NAME);
  
  if (!sheet) {
    return { error: 'Call Tracker sheet not found', records: [] };
  }
  
  var data = sheet.getDataRange().getValues();
  var records = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (row[0]) {
      records.push({
        leadNo: row[0],
        firmName: row[1],
        salesPerson: row[2],
        companyName: row[3],
        department: row[4],
        location: row[5],
        productName: row[6],
        customerName: row[7],
        lastCallDate: row[8],
        nextCallDateTime: row[9],
        customerResponse: row[10],
        nextAction: row[11],
        callsMade: row[12],
        enquiryReceived: row[13],
        contactNo: row[14],
        orderCancelReason: row[15],
        status: row[16] || 'pending'
      });
    }
  }
  
  return { success: true, records: records };
}

function getAllData() {
  var leadsResult = getLeadsFromSheet();
  var callTrackerResult = getCallTrackerData();
  
  return {
    success: true,
    leads: leadsResult.leads || [],
    callRecords: callTrackerResult.records || []
  };
}

function addLead(lead) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(FMS_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(FMS_SHEET_NAME);
    sheet.appendRow([
      'Timestamp', 'Lead No.', 'Our Firm Name', 'Lead Received From',
      'Name Of The Sales Person', 'Name Of The Company', 'Department',
      'Location', 'Enquiry Received', 'Status', 'Step',
      'Product Name', 'Name Of Customer', 'Contact No.', 'Email', 'Remarks'
    ]);
  }
  
  var lastRow = sheet.getLastRow();
  var leadNo = 'L' + ('00' + lastRow).slice(-3);
  
  sheet.appendRow([
    new Date().toLocaleString(),
    leadNo,
    lead.firmName,
    lead.receivedFrom,
    lead.salesPerson,
    lead.companyName,
    lead.department,
    lead.location,
    lead.enquiryReceived,
    'new',
    1,
    '', '', '', '', ''
  ]);
  
  return { success: true, leadNo: leadNo, message: 'Lead added successfully' };
}

function updateLead(lead) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(FMS_SHEET_NAME);
  
  if (!sheet) {
    return { error: 'FMS sheet not found' };
  }
  
  var data = sheet.getDataRange().getValues();
  
  for (var i = 1; i < data.length; i++) {
    if (data[i][1] === lead.leadNo) {
      var rowNum = i + 1;
      
      if (lead.productName !== undefined) sheet.getRange(rowNum, 12).setValue(lead.productName);
      if (lead.customerName !== undefined) sheet.getRange(rowNum, 13).setValue(lead.customerName);
      if (lead.contactNo !== undefined) sheet.getRange(rowNum, 14).setValue(lead.contactNo);
      if (lead.email !== undefined) sheet.getRange(rowNum, 15).setValue(lead.email);
      if (lead.remarks !== undefined) sheet.getRange(rowNum, 16).setValue(lead.remarks);
      if (lead.status !== undefined) sheet.getRange(rowNum, 10).setValue(lead.status);
      if (lead.step !== undefined) sheet.getRange(rowNum, 11).setValue(lead.step);
      
      return { success: true, message: 'Lead updated successfully' };
    }
  }
  
  return { error: 'Lead not found' };
}

function deleteLead(leadNo) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(FMS_SHEET_NAME);
  
  if (!sheet) {
    return { error: 'FMS sheet not found' };
  }
  
  var data = sheet.getDataRange().getValues();
  
  for (var i = 1; i < data.length; i++) {
    if (data[i][1] === leadNo) {
      sheet.deleteRow(i + 1);
      return { success: true, message: 'Lead deleted successfully' };
    }
  }
  
  return { error: 'Lead not found' };
}

function addCallRecord(record) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(CALL_TRACKER_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(CALL_TRACKER_SHEET_NAME);
    sheet.appendRow([
      'Lead No.', 'Our Firm Name', 'Name Of The Sales Person',
      'Name Of The Company', 'Department', 'Location', 'Product Name',
      'Name Of Customer', 'Last Date Of Call', 'Next Call Date & Time',
      'What Did The Customer Say', 'Next Action To Be Taken', 'No. Of Calls Made',
      'Enquiry Received', 'Contact No.', 'Order Cancel Reason', 'Status'
    ]);
  }
  
  sheet.appendRow([
    record.leadNo,
    record.firmName,
    record.salesPerson,
    record.companyName,
    record.department,
    record.location,
    record.productName,
    record.customerName,
    record.lastCallDate || '',
    record.nextCallDateTime || '',
    record.customerResponse || '',
    record.nextAction || '',
    record.callsMade || 0,
    record.enquiryReceived || '',
    record.contactNo || '',
    record.orderCancelReason || '',
    'pending'
  ]);
  
  return { success: true, message: 'Call record added successfully' };
}

function updateCallRecord(record) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(CALL_TRACKER_SHEET_NAME);
  
  if (!sheet) {
    return { error: 'Call Tracker sheet not found' };
  }
  
  var data = sheet.getDataRange().getValues();
  
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === record.leadNo) {
      var rowNum = i + 1;
      
      if (record.lastCallDate !== undefined) sheet.getRange(rowNum, 9).setValue(record.lastCallDate);
      if (record.nextCallDateTime !== undefined) sheet.getRange(rowNum, 10).setValue(record.nextCallDateTime);
      if (record.customerResponse !== undefined) sheet.getRange(rowNum, 11).setValue(record.customerResponse);
      if (record.nextAction !== undefined) sheet.getRange(rowNum, 12).setValue(record.nextAction);
      if (record.callsMade !== undefined) sheet.getRange(rowNum, 13).setValue(record.callsMade);
      if (record.contactNo !== undefined) sheet.getRange(rowNum, 15).setValue(record.contactNo);
      if (record.orderCancelReason !== undefined) sheet.getRange(rowNum, 16).setValue(record.orderCancelReason);
      if (record.status !== undefined) sheet.getRange(rowNum, 17).setValue(record.status);
      
      return { success: true, message: 'Call record updated successfully' };
    }
  }
  
  return { error: 'Record not found' };
}

function syncAllData(leads, callRecords) {
  var leadsUpdated = 0;
  var callsUpdated = 0;
  
  if (leads && leads.length > 0) {
    for (var i = 0; i < leads.length; i++) {
      updateLead(leads[i]);
      leadsUpdated++;
    }
  }
  
  if (callRecords && callRecords.length > 0) {
    for (var j = 0; j < callRecords.length; j++) {
      updateCallRecord(callRecords[j]);
      callsUpdated++;
    }
  }
  
  return { 
    success: true, 
    message: 'Synced ' + leadsUpdated + ' leads and ' + callsUpdated + ' call records' 
  };
}

function initializeSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var fmsSheet = ss.getSheetByName(FMS_SHEET_NAME);
  if (!fmsSheet) {
    fmsSheet = ss.insertSheet(FMS_SHEET_NAME);
    fmsSheet.appendRow([
      'Timestamp', 'Lead No.', 'Our Firm Name', 'Lead Received From',
      'Name Of The Sales Person', 'Name Of The Company', 'Department',
      'Location', 'Enquiry Received', 'Status', 'Step',
      'Product Name', 'Name Of Customer', 'Contact No.', 'Email', 'Remarks'
    ]);
    fmsSheet.getRange(1, 1, 1, 16).setBackground('#0d9488').setFontColor('#ffffff').setFontWeight('bold');
  }
  
  var callSheet = ss.getSheetByName(CALL_TRACKER_SHEET_NAME);
  if (!callSheet) {
    callSheet = ss.insertSheet(CALL_TRACKER_SHEET_NAME);
    callSheet.appendRow([
      'Lead No.', 'Our Firm Name', 'Name Of The Sales Person',
      'Name Of The Company', 'Department', 'Location', 'Product Name',
      'Name Of Customer', 'Last Date Of Call', 'Next Call Date & Time',
      'What Did The Customer Say', 'Next Action To Be Taken', 'No. Of Calls Made',
      'Enquiry Received', 'Contact No.', 'Order Cancel Reason', 'Status'
    ]);
    callSheet.getRange(1, 1, 1, 17).setBackground('#eab308').setFontColor('#000000').setFontWeight('bold');
  }
  
  return { success: true, message: 'Sheets initialized successfully' };
}
\`\`\`

### Step 3: Initialize Sheets
1. Save the project (Ctrl+S)
2. In the function dropdown, select **initializeSheets**
3. Click **Run** to create the FMS and Call Tracker sheets

### Step 4: Deploy as Web App
1. Click **Deploy > New deployment**
2. Click the gear icon and select **Web app**
3. Set **Execute as**: Me
4. Set **Who has access**: Anyone
5. Click **Deploy**
6. Copy the **Web App URL**

### Step 5: Connect to React App
Add the Web App URL as an environment variable:
- Variable name: `NEXT_PUBLIC_GOOGLE_SCRIPT_URL`
- Value: Your Web App URL

You can add this in the **Vars** section of the v0 sidebar.

---

## Sheet Structure

### FMS Sheet Columns:
| Column | Field |
|--------|-------|
| A | Timestamp |
| B | Lead No. |
| C | Our Firm Name |
| D | Lead Received From |
| E | Name Of The Sales Person |
| F | Name Of The Company |
| G | Department |
| H | Location |
| I | Enquiry Received |
| J | Status |
| K | Step |
| L | Product Name |
| M | Name Of Customer |
| N | Contact No. |
| O | Email |
| P | Remarks |

### Call Tracker Sheet Columns:
| Column | Field |
|--------|-------|
| A | Lead No. |
| B | Our Firm Name |
| C | Name Of The Sales Person |
| D | Name Of The Company |
| E | Department |
| F | Location |
| G | Product Name |
| H | Name Of Customer |
| I | Last Date Of Call |
| J | Next Call Date & Time |
| K | What Did The Customer Say |
| L | Next Action To Be Taken |
| M | No. Of Calls Made |
| N | Enquiry Received |
| O | Contact No. |
| P | Order Cancel Reason |
| Q | Status |
