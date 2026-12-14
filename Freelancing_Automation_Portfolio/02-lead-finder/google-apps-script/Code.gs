function runDailyLeadFinder() {
  Logger.log("Automation started");
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty("GEOAPIFY_API_KEY");
  const email = props.getProperty("REPORT_EMAIL");
  const id = props.getProperty("SPREADSHEET_ID");
  if (!key || !email || !id) {
    throw new Error("Script Properties missing");
  }
  const ss = SpreadsheetApp.openById(id);
  const sheet = ss.getSheetByName("Business Leads");
  if (!sheet) throw new Error("Business Leads tab missing");
  const saved = new Set(sheet.getDataRange().getValues()
    .slice(1).map(r => String(r[0])));
  const categories = {
    "catering.restaurant": "Menu Website",
    "catering.cafe": "Digital Menu Website",
    "accommodation.hotel": "Booking Automation",
    "commercial.clothing": "Catalogue Website",
    "commercial.supermarket": "Excel Automation"
  };
  const leads = [];
  let failures = 0;
  for (const category in categories) {
    try {
      const url = "https://api.geoapify.com/v2/places" +
        "?categories=" + category +
        "&filter=circle:78.4867,17.3850,15000" +
        "&limit=30&apiKey=" + encodeURIComponent(key);
      const response = UrlFetchApp.fetch(url, {muteHttpExceptions:true});
      if (response.getResponseCode() !== 200) {
        failures++;
        continue;
      }
      const data = JSON.parse(response.getContentText());
      for (const item of data.features || []) {
        const p = item.properties || {};
        const raw = p.datasource?.raw || {};
        const leadId = String(p.place_id || "");
        if (!leadId || !p.name || saved.has(leadId)) continue;
        const website = p.website || raw.website || raw["contact:website"] || "Not listed";
        const phone = p.contact?.phone || raw.phone || raw["contact:phone"] || "Not listed";
        const score = 40 + (website === "Not listed" ? 20 : 0) +
          (phone !== "Not listed" ? 20 : 0) + (p.formatted ? 10 : 0);
        leads.push([leadId,p.name,category,p.formatted || "Hyderabad",
          website,phone,"https://www.openstreetmap.org/?mlat=" + p.lat + "&mlon=" + p.lon,
          categories[category],score,"Needs Verification",new Date()]);
        saved.add(leadId);
      }
    } catch (err) {
      failures++;
      Logger.log("Search failed: " + category);
    }
  }
  leads.sort((a,b) => b[8]-a[8]);
  const selected = leads.slice(0,20);
  const report = selected.map((r,i) =>
    (i+1) + ". " + r[1] +
    "\nLocation: " + r[3] +
    "\nWebsite: " + r[4] +
    "\nContact: " + r[5] +
    "\nSuggested Service: " + r[7] +
    "\nPriority: " + r[8] + "/100" +
    "\nSource: " + r[6]).join("\n\n");
  MailApp.sendEmail(email, "Daily Client Leads | " + selected.length,
    "New Leads: " + selected.length + "\nFailed searches: " + failures +
    "\n\n" + (report || "No new leads returned.") +
    "\n\nVerify businesses before contacting." +
    "\nData: Geoapify and OpenStreetMap contributors." +
    "\nhttps://www.geoapify.com/" +
    "\nhttps://www.openstreetmap.org/copyright");
  if (selected.length) {
    const safe = selected.map(row => row.map(v =>
      typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v));
    sheet.getRange(sheet.getLastRow()+1,1,safe.length,11).setValues(safe);
  }
  Logger.log("New leads: " + selected.length);
  Logger.log("Failed searches: " + failures);
  Logger.log("Completed");
}
