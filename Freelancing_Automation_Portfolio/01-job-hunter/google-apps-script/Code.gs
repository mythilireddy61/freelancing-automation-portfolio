const CONFIG = {
  sheetId: 'YOUR_SPREADSHEET_ID',
  email: 'you@example.com',
  sheet: 'Smart Jobs',
  queries: ['Excel automation','Excel data entry','Google Sheets automation','Python Excel','Website development','HTML CSS','WordPress','n8n automation','Business automation','PDF to Excel'],
  skills: ['excel','spreadsheet','data entry','google sheets','python','website','html','css','wordpress','n8n','automation','pdf to excel'],
  risks: ['registration fee','security deposit','pay upfront','investment required','telegram only','recharge task']
};
const HEADERS = ['Job_ID','Job_Title','Description','Min_Budget','Max_Budget','Currency','Apply_Link','Matched_Skills','Job_Score','Beginner_Friendly','Scam_Risk','Risk_Reason'];
function runDailyJobHunter() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (CONFIG.sheetId === 'YOUR_SPREADSHEET_ID' || CONFIG.email === 'you@example.com') throw Error('Configure spreadsheet ID and email');
    const ss = SpreadsheetApp.openById(CONFIG.sheetId);
    const sheet = ss.getSheetByName(CONFIG.sheet);
    if (!sheet || sheet.getRange(1,1,1,12).getValues()[0].join('|') !== HEADERS.join('|')) throw Error('Check sheet headers');
    const saved = new Set(sheet.getDataRange().getValues().slice(1).map(r=>String(r[0])));
    const pending = ss.getSheetByName('_Pending_Jobs') || ss.insertSheet('_Pending_Jobs');
    if (!pending.getLastRow()) pending.appendRow(HEADERS);
    let rows = pending.getDataRange().getValues().slice(1).filter(r=>!saved.has(String(r[0])));
    const unique = new Map(rows.map(r=>[String(r[0]),r]));
    let failures = 0;
    for (const query of CONFIG.queries) {
      try {
        const response = UrlFetchApp.fetch('https://www.freelancer.com/api/projects/0.1/projects/active/?limit=20&query='+encodeURIComponent(query),{muteHttpExceptions:true});
        if(response.getResponseCode()!==200) throw Error('HTTP '+response.getResponseCode());
        const projects=JSON.parse(response.getContentText()).result?.projects;
        if(!Array.isArray(projects)) throw Error('Invalid response');
        for(const p of projects) {
          if(!p.id || saved.has(String(p.id))) continue;
          const description=p.preview_description||p.description||'';
          const t=(p.title+' '+description).toLowerCase();
          const skills=CONFIG.skills.filter(s=>t.includes(s));
          if(!skills.length||CONFIG.risks.some(s=>t.includes(s))) continue;
          const beginner=/\b(beginner|simple|easy|basic|entry level)\b/.test(t);
          unique.set(String(p.id),[String(p.id),p.title,description.slice(0,2000),p.budget?.minimum??'',p.budget?.maximum??'',p.currency?.code||'', 'https://www.freelancer.com/projects/'+(p.seo_url||p.id),skills.join(', '),Math.min(100,skills.length*20+(beginner?20:0)),beginner?'Likely':'Unknown','No keyword flags','Manual verification required']);
        }
      } catch(e) { failures++;console.log(query+': '+e.message); }
      Utilities.sleep(500);
    }
    rows=[...unique.values()].sort((a,b)=>b[8]-a[8]);
    pending.clearContents();pending.appendRow(HEADERS);
    if(rows.length)pending.getRange(2,1,rows.length,12).setValues(rows.map(safeRow));
    SpreadsheetApp.flush();
    sendDailyReport(rows,failures);
    if(rows.length)sheet.getRange(sheet.getLastRow()+1,1,rows.length,12).setValues(rows.map(safeRow));
    SpreadsheetApp.flush();
    pending.clearContents();pending.appendRow(HEADERS);
  } finally { lock.releaseLock(); }
}
function safeRow(row){ return row.map(v=>typeof v==='string'&&/^[=+@-]/.test(v)?"'"+v:v); }
function esc(v){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function sendDailyReport(rows,failures){
  const status=failures===CONFIG.queries.length?'Search failed':failures?'Partial results':rows.length?'New jobs':'No new jobs';
  const cards=rows.slice(0,15).map(r=>'<div style="background:white;padding:20px;margin:12px 0;border-radius:12px"><h2>'+esc(r[1])+'</h2><p>Budget: '+esc(r[3])+' - '+esc(r[4])+' '+esc(r[5])+'</p><p>Score: '+esc(r[8])+'/100 | Skills: '+esc(r[7])+'</p><p>Beginner: '+esc(r[9])+' | '+esc(r[10])+'</p><p>'+esc(r[2])+'</p><a href="'+esc(r[6])+'">View project</a></div>').join('');
  MailApp.sendEmail({to:CONFIG.email,subject:'Daily Smart Report | '+status+' | '+rows.length,body:status+'; '+rows.length+' new jobs. Failed searches: '+failures,htmlBody:'<div style="font-family:Arial;background:#f1f5f9;padding:20px"><h1 style="background:#172554;color:white;padding:24px">Smart Freelance Hunter V3</h1><h2>'+status+': '+rows.length+'</h2><p>Failed searches: '+failures+'</p>'+cards+'<p>Review all saved jobs in Sheets. Verify clients and platform fees; keyword screening is not a guarantee. Never pay suspicious deposits.</p></div>'});
}
function setupDailyTrigger(){
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='runDailyJobHunter').forEach(t=>ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('runDailyJobHunter').timeBased().everyDays(1).atHour(8).inTimezone('Asia/Kolkata').create();
}
