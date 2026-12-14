const CRM_HEADERS = ['Client_ID','Business_Name','Category','Location','Phone','Email','Website','Lead_Source','Service_Opportunity','Priority','Status','Last_Contact','Next_Follow_Up','Follow_Up_Count','Deal_Value','Payment_Status','Notes','Created_Date'];
function crmSpreadsheet(){
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
}
function crmSafe(v){const s=String(v||'');return /^[=+\-@\t\r]/.test(s)?"'"+s:s;}
function setupCRM(){
  const ss=crmSpreadsheet();
  const sheet=ss.getSheetByName('Client CRM')||ss.insertSheet('Client CRM');
  if(!sheet.getLastRow())sheet.getRange(1,1,1,18).setValues([CRM_HEADERS]);
  if(sheet.getRange(1,1,1,18).getDisplayValues()[0].join('|')!==CRM_HEADERS.join('|'))throw Error('CRM headers mismatch');
  const n=sheet.getMaxRows()-1;
  const list=(col,items)=>sheet.getRange(2,col,n,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(items,true).setAllowInvalid(false).build());
  list(10,['High','Medium','Low']);list(11,['New Lead','Contacted','Interested','Proposal Sent','Negotiation','Won','Lost']);list(16,['Not Paid','Partially Paid','Paid']);
  sheet.getRange('A1:R1').setBackground('#172554').setFontColor('#ffffff').setFontWeight('bold');
  sheet.getRange('L2:M').setNumberFormat('dd-MM-yyyy');sheet.getRange('O2:O').setNumberFormat('₹#,##0.00');sheet.setFrozenRows(1);
}
function importLeadsToCRM(){
  const ss=crmSpreadsheet(), crm=ss.getSheetByName('Client CRM'), source=ss.getSheetByName('Business Leads');
  if(!crm||!source)throw Error('Missing CRM or Business Leads');
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    const data=source.getDataRange().getDisplayValues(), h=data[0];
    const index=name=>h.indexOf(name);
    if(index('Lead_ID')<0||index('Business_Name')<0)throw Error('Lead headers mismatch');
    const saved=new Set(crm.getDataRange().getDisplayValues().slice(1).map(r=>r[0].trim()));
    const fresh=[];
    for(const r of data.slice(1)){
      const get=name=>r[index(name)]||'';
      const id=get('Lead_ID').trim(),name=get('Business_Name');
      if(!id||!name||saved.has(id))continue;
      fresh.push([crmSafe(id),crmSafe(name),crmSafe(get('Category')),crmSafe(get('Location')),crmSafe(get('Public_Contact')),'',crmSafe(get('Website')),'Smart Client Lead Finder',crmSafe(get('Suggested_Service')),'Medium','New Lead','','',0,0,'Not Paid','',new Date()]);
      saved.add(id);
    }
    if(fresh.length)crm.getRange(crm.getLastRow()+1,1,fresh.length,18).setValues(fresh);
    Logger.log('Imported Leads: '+fresh.length);
  }finally{lock.releaseLock();}
}
function crmDateSerial(value,timezone){
  let d;
  if(value instanceof Date){d=new Date(Utilities.formatDate(value,timezone,'yyyy-MM-dd')+'T00:00:00Z');}
  else {
    const m=String(value).trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if(!m)return null;
    d=new Date(Date.UTC(+m[3],+m[2]-1,+m[1]));
    if(d.getUTCDate()!==+m[1]||d.getUTCMonth()!==+m[2]-1)return null;
  }
  return Number.isFinite(d.getTime())?d.getTime()/86400000+25569:null;
}
function repairCRMDates(){
  const ss=crmSpreadsheet(),sheet=ss.getSheetByName('Client CRM'),n=sheet.getLastRow()-1;
  if(n<1)return;
  const rules={'contacted':3,'interested':2,'proposal sent':3,'negotiation':1};
  const results=sheet.getRange(2,11,n,2).getValues().map(r=>{
    const days=rules[String(r[0]).trim().toLowerCase()], serial=crmDateSerial(r[1],ss.getSpreadsheetTimeZone());
    return [days&&serial!==null?serial+days:''];
  });
  sheet.getRange(2,13,n,1).setValues(results).setNumberFormat('dd-MM-yyyy');
}
function autoCRMFollowUp(e){
  if(e?.range?.getSheet().getName()==='Client CRM'&&e.range.getColumn()<=12&&e.range.getLastColumn()>=11)repairCRMDates();
}
function activateCRMAutomation(){
  const ss=crmSpreadsheet();
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='autoCRMFollowUp'))
    ScriptApp.newTrigger('autoCRMFollowUp').forSpreadsheet(ss).onEdit().create();
}
function dailyCRMReport(){
  const email=PropertiesService.getScriptProperties().getProperty('REPORT_EMAIL');
  if(!email)throw Error('Missing REPORT_EMAIL');
  importLeadsToCRM();repairCRMDates();
  const ss=crmSpreadsheet(),r=ss.getSheetByName('Client CRM').getDataRange().getValues().slice(1).filter(row=>row[0]);
  const today=Utilities.formatDate(new Date(),ss.getSpreadsheetTimeZone(),'yyyy-MM-dd');
  const status=row=>String(row[10]).trim().toLowerCase();
  let due=0,overdue=0;const list=[];
  for(const row of r){
    if(['won','lost'].includes(status(row))||!(row[12] instanceof Date))continue;
    const date=Utilities.formatDate(row[12],ss.getSpreadsheetTimeZone(),'yyyy-MM-dd');
    if(date<=today){if(date===today)due++;else overdue++;list.push(row[1]+' | '+date);}
  }
  const count=s=>r.filter(row=>status(row)===s).length;
  const message=['Total leads: '+r.length,'New leads: '+count('new lead'),'Interested: '+count('interested'),'Won: '+count('won'),'Due: '+due,'Overdue: '+overdue,'',...list,'',ss.getUrl()].join('\n');
  MailApp.sendEmail(email,'Smart CRM Daily Report - '+today,message);
}
function createCRMDashboard(){
  const ss=crmSpreadsheet(); if(ss.getSheetByName('CRM Dashboard'))return;
  const d=ss.insertSheet('CRM Dashboard');
  d.getRange('A1:F2').merge().setValue('SMART CLIENT CRM DASHBOARD').setBackground('#172554').setFontColor('#ffffff').setFontSize(18).setFontWeight('bold');
  d.getRange('A4:B4').setValues([['Status','Count']]).setBackground('#2563eb').setFontColor('#ffffff');
  const statuses=['New Lead','Contacted','Interested','Proposal Sent','Negotiation','Won','Lost'];
  d.getRange(5,1,7,2).setValues(statuses.map(s=>[s,'=COUNTIF(\'Client CRM\'!K2:K,"'+s+'")']));
  d.getRange('A13:B15').setValues([['Total Leads',"=COUNTA('Client CRM'!A2:A)"],['Won Deal Value','=SUMIF(\'Client CRM\'!K2:K,"Won",\'Client CRM\'!O2:O)'],['Conversion Rate','=IFERROR(B10/B13,0)']]);
  d.getRange('B14').setNumberFormat('₹#,##0.00');d.getRange('B15').setNumberFormat('0.0%');
  d.setColumnWidth(1,200);d.setColumnWidth(2,100);d.setRowHeights(4,12,28);d.setHiddenGridlines(true);
  d.insertChart(d.newChart().setChartType(Charts.ChartType.BAR).addRange(d.getRange('A4:B11')).setPosition(4,4,0,0).setOption('title','Client Pipeline').setOption('legend',{position:'none'}).build());
}
