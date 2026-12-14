function portfolioSafe(value) {
  const s = String(value == null ? '' : value);
  return /^[=+\-@\t\r]/.test(s) ? "'"+s : s;
}
function generatePortfolioAI(prompt, fields) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('GEMINI_API_KEY');
  const model = props.getProperty('GEMINI_MODEL') || 'gemini-3.1-flash-lite';
  if (!key) throw Error('Missing GEMINI_API_KEY');
  const properties = Object.fromEntries(fields.map(f => [f,{type:'string'}]));
  const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{
    method:'post',contentType:'application/json',headers:{'x-goog-api-key':key},
    payload:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{
      temperature:0.3,maxOutputTokens:4096,responseMimeType:'application/json',
      responseJsonSchema:{type:'object',properties,required:fields}
    }}),muteHttpExceptions:true
  });
  if (res.getResponseCode() !== 200) throw Error('Gemini HTTP '+res.getResponseCode());
  const result = JSON.parse(res.getContentText());
  const parts = result.candidates?.[0]?.content?.parts || [];
  const data = JSON.parse(parts.filter(p=>!p.thought).map(p=>p.text||'').join(''));
  for (const f of fields) if (typeof data[f] !== 'string' || !data[f].trim()) throw Error('Missing or invalid field: '+f);
  return data;
}
