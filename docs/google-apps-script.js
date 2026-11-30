// GOOGLE APPS SCRIPT - Copy this to script.google.com
// This receives orders from your website and saves them to a Google Sheet

// Replace with your email to receive notifications
const NOTIFICATION_EMAIL = "yolanda@bakedbites.co.za";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Open or create the Orders spreadsheet
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Orders") || ss.insertSheet("Orders");
    
    // Add headers if first row is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Timestamp",
        "Reference",
        "Name",
        "Email", 
        "Phone",
        "Date",
        "Time",
        "Receive Method",
        "Area",
        "Address",
        "Items",
        "Notes",
        "Subtotal",
        "Delivery Fee",
        "Total",
        "Status"
      ]);
    }
    
    // Add the order
    sheet.appendRow([
      new Date().toISOString(),
      data.reference || "",
      data.name || "",
      data.email || "",
      data.phone || "",
      data.date || "",
      data.time || "",
      data.receiveMethod || "",
      data.area || "",
      data.address || "",
      data.items || "",
      data.notes || "",
      data.subtotal || "",
      data.deliveryFee || "",
      data.total || "",
      "Awaiting Review"
    ]);
    
    // Send email notification
    if (NOTIFICATION_EMAIL) {
      const subject = `🧁 New Order: ${data.reference}`;
      const body = `
New order received!

Reference: ${data.reference}
Customer: ${data.name}
Email: ${data.email}
Phone: ${data.phone}

Preferred Date: ${data.date}
Preferred Time: ${data.time}
Delivery: ${data.receiveMethod} - ${data.area || data.address || "N/A"}

Items:
${data.items}

Special Instructions:
${data.notes || "None"}

Subtotal: ${data.subtotal}
Delivery Fee: ${data.deliveryFee}
Total: ${data.total}

---
Review this order and send the customer a payment link.
      `;
      
      MailApp.sendEmail(NOTIFICATION_EMAIL, subject, body);
    }
    
    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput("Baked Bites Order API is running")
    .setMimeType(ContentService.MimeType.TEXT);
}
