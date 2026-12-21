import {getState,saveState,addActivity} from "./storage.js";
import {$,$$,escapeHTML,formatDate,formatBytes,toast,renderCaseOptions} from "./ui.js";

export function renderCases(){
 const s=getState(),q=($("#caseSearch")?.value||"").toLowerCase(),filter=$("#caseFilter")?.value||"all";
 const list=s.cases.filter(c=>(filter==="all"||c.status===filter)&&`${c.title} ${c.ref} ${c.description}`.toLowerCase().includes(q));
 $("#caseGrid").innerHTML=list.map(c=>`<article class="case-card"><div class="case-card-top"><span class="status ${c.status==="Active"?"active":c.status==="Closed"?"closed":"review"}">${escapeHTML(c.status)}</span><span class="risk ${c.risk.toLowerCase()}">${escapeHTML(c.risk)} risk</span></div><h3>${escapeHTML(c.title)}</h3><p>${escapeHTML(c.description||"No description provided.")}</p><div class="case-meta"><span>${escapeHTML(c.ref||"NO REF")}</span><span>${new Date(c.createdAt).toLocaleDateString()}</span></div><div class="card-actions"><button class="mini-btn" data-edit-case="${c.id}">Edit</button><button class="mini-btn" data-status-case="${c.id}">${c.status==="Closed"?"Reopen":"Close"}</button><button class="mini-btn" data-delete-case="${c.id}">Delete</button></div></article>`).join("")||'<div class="empty-inline">No matching investigations found.</div>';
 $("#navCaseCount").textContent=s.cases.length;renderCaseOptions();
}
export async function uploadEvidence(files){
 const s=getState();for(const file of files){
  const data=await file.arrayBuffer();let hash="Unavailable";
  if(crypto.subtle){const digest=await crypto.subtle.digest("SHA-256",data);hash=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");}
  s.evidence.unshift({id:crypto.randomUUID(),name:file.name,type:file.type||"Unknown",size:file.size,lastModified:file.lastModified,hash,caseId:"",addedAt:Date.now()});
 }
 saveState();addActivity(`${files.length} evidence file(s) added`,"▤");renderEvidence();toast(`${files.length} file(s) added to evidence vault.`);
}
export function renderEvidence(){
 const s=getState(),q=($("#evidenceSearch")?.value||"").toLowerCase(),filter=$("#evidenceCaseFilter")?.value||"all";
 const list=s.evidence.filter(e=>(filter==="all"||e.caseId===filter)&&e.name.toLowerCase().includes(q));
 $("#evidenceGrid").innerHTML=list.map(e=>{const c=s.cases.find(x=>x.id===e.caseId);return `<article class="evidence-card"><div class="file-icon">▤</div><div class="evidence-info"><b title="${escapeHTML(e.name)}">${escapeHTML(e.name)}</b><small>${formatBytes(e.size)} · ${escapeHTML(e.type)}</small><small>${c?escapeHTML(c.title):"Unassigned"} · ${formatDate(e.addedAt)}</small><select class="evidence-assignment" data-evidence-assign="${e.id}" aria-label="Assign evidence to investigation"><option value="">Unassigned</option>${s.cases.map(k=>`<option value="${escapeHTML(k.id)}" ${e.caseId===k.id?"selected":""}>${escapeHTML(k.title)}</option>`).join("")}</select></div><div class="evidence-actions"><button class="mini-btn" data-evidence-detail="${e.id}">Info</button><button class="mini-btn" data-evidence-delete="${e.id}">×</button></div></article>`}).join("")||'<div class="empty-inline">No evidence files found. Upload a file to begin.</div>';
 renderCaseOptions();
}
export async function analyzeFile(file){
 $("#analyzerFileName").textContent=file.name;
 const output=$("#analysisOutput");output.innerHTML='<div class="empty-inline">Reading file and calculating SHA-256…</div>';
 try{const buffer=await file.arrayBuffer();let hash="Web Crypto API unavailable";if(crypto.subtle){const digest=await crypto.subtle.digest("SHA-256",buffer);hash=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");}
 const rows=[["File name",file.name],["MIME type",file.type||"Not provided"],["File size",formatBytes(file.size)],["Last modified",formatDate(file.lastModified)],["Extension",file.name.includes(".")?file.name.split(".").pop().toUpperCase():"None"],["SHA-256",hash]];
 output.innerHTML=rows.map(([k,v])=>`<div class="analysis-row"><span>${escapeHTML(k)}</span><b class="${k==="SHA-256"?"hash":""}">${escapeHTML(v)}</b></div>`).join("")+`<div class="notice" style="margin-top:15px">Metadata inspection complete. No malware scan has been performed.</div>`;
 addActivity(`File analyzed: ${file.name}`,"⌁");toast("File analysis completed.");
 }catch(err){output.textContent="Unable to read this file: "+err.message;toast("File analysis failed.","error");}
}
export function renderTimeline(){
 const s=getState(),filter=$("#timelineCaseFilter")?.value||"all";
 const events=[...s.events].filter(e=>filter==="all"||e.caseId===filter).sort((a,b)=>b.date-a.date);
 $("#timelineList").innerHTML=events.map(e=>{const c=s.cases.find(x=>x.id===e.caseId);return `<article class="timeline-entry"><time>${formatDate(e.date)}</time><h3>${escapeHTML(e.title)}</h3><p>${escapeHTML(e.description||"")}${c?" · "+escapeHTML(c.title):""}</p></article>`}).join("")||'<div class="empty-inline">No timeline events. Add an event to begin.</div>';
 renderCaseOptions();
}
export function openTimelineEventModal(){
 const s=getState();
 if(!s.cases.length){toast("Create an investigation first.","error");return;}
 const select=$("#eventCase");
 select.innerHTML=s.cases.map(c=>`<option value="${escapeHTML(c.id)}">${escapeHTML(c.title)}</option>`).join("");
 const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 $("#eventDate").value=now.toISOString().slice(0,16);
 $("#eventForm").reset();
 select.value=s.cases[0].id;
 $("#eventDate").value=now.toISOString().slice(0,16);
 $("#eventBackdrop").classList.add("open");
 $("#eventTitle").focus();
}
export function closeTimelineEventModal(){$("#eventBackdrop").classList.remove("open");}
export function saveTimelineEvent(data){
 const s=getState();
 if(!s.cases.some(c=>c.id===data.caseId)){toast("Choose a valid investigation.","error");return false;}
 s.events.unshift({id:crypto.randomUUID(),caseId:data.caseId,title:data.title,description:data.description,date:new Date(data.date).getTime()});
 saveState();addActivity(`Timeline event added: ${data.title}`,"◷");renderTimeline();toast("Timeline event added.");return true;
}
export function generateReport(){
 const s=getState(),title=`ORACLE X — Workspace report`,report={id:crypto.randomUUID(),title,date:Date.now(),cases:s.cases.length,evidence:s.evidence.length,events:s.events.length};
 s.reports.unshift(report);saveState();addActivity("Workspace report generated","▧");renderReports();
 const html=`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>body{font:14px Arial;margin:45px;color:#172337}h1{color:#14283e}table{border-collapse:collapse;width:100%;margin:20px 0}td,th{border:1px solid #ccd5df;padding:9px;text-align:left}small{color:#63738a}.note{background:#eef5f8;padding:12px}</style></head><body><h1>${title}</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Analyst: ${escapeHTML(s.settings.analyst||"Analyst")}</p><h2>Summary</h2><table><tr><th>Metric</th><th>Count</th></tr><tr><td>Investigations</td><td>${s.cases.length}</td></tr><tr><td>Evidence metadata records</td><td>${s.evidence.length}</td></tr><tr><td>Timeline events</td><td>${s.events.length}</td></tr></table><h2>Investigations</h2><table><tr><th>Title</th><th>Reference</th><th>Status</th><th>Risk</th></tr>${s.cases.map(c=>`<tr><td>${escapeHTML(c.title)}</td><td>${escapeHTML(c.ref)}</td><td>${escapeHTML(c.status)}</td><td>${escapeHTML(c.risk)}</td></tr>`).join("")}</table><h2>Timeline</h2><table><tr><th>Date</th><th>Event</th><th>Investigation</th></tr>${s.events.map(e=>`<tr><td>${formatDate(e.date)}</td><td>${escapeHTML(e.title)}</td><td>${escapeHTML(s.cases.find(c=>c.id===e.caseId)?.title||"—")}</td></tr>`).join("")}</table><p class="note"><b>Simulation disclaimer:</b> ORACLE X is a browser-based demonstration. This report is generated from user-entered local data and is not a certified forensic report. No conclusions about real-world wrongdoing, file safety or authenticity are made.</p><script>window.onload=()=>window.print()<\/script></body></html>`;
 const w=window.open("","_blank");if(w){w.document.write(html);w.document.close();}else toast("Allow pop-ups to print the report.","error");
}
export function renderReports(){
 const r=getState().reports;$("#reportsContent").innerHTML=r.map(x=>`<article class="report-card"><div><b>${escapeHTML(x.title)}</b><small>${formatDate(x.date)} · ${x.cases} investigations · ${x.evidence} evidence records</small></div><button class="mini-btn" data-report-again>Generate latest</button></article>`).join("")||'<div class="empty-inline">No reports generated yet. Select Generate report to create one.</div>';
}
export function renderAllModules(){renderCases();renderEvidence();renderTimeline();renderReports();}
export function handleModuleClick(e){
 const edit=e.target.closest("[data-edit-case]");if(edit){const c=getState().cases.find(x=>x.id===edit.dataset.editCase);if(!c)return;document.dispatchEvent(new CustomEvent("oracle:edit-case",{detail:c}));return;}
 const status=e.target.closest("[data-status-case]");if(status){const c=getState().cases.find(x=>x.id===status.dataset.statusCase);if(!c)return;c.status=c.status==="Closed"?"Active":"Closed";saveState();addActivity(`${c.title} status changed to ${c.status}`,"◎");renderCases();toast("Investigation status updated.");return;}
 const del=e.target.closest("[data-delete-case]");if(del){if(!confirm("Delete this investigation? Related evidence will become unassigned."))return;const s=getState(),c=s.cases.find(x=>x.id===del.dataset.deleteCase);s.cases=s.cases.filter(x=>x.id!==del.dataset.deleteCase);s.evidence.forEach(x=>{if(x.caseId===del.dataset.deleteCase)x.caseId="";});saveState();addActivity(`Investigation deleted: ${c?.title||"Unknown"}`,"×");renderCases();toast("Investigation deleted.");return;}
 const info=e.target.closest("[data-evidence-detail]");if(info){const x=getState().evidence.find(x=>x.id===info.dataset.evidenceDetail);if(x)alert(`File: ${x.name}\nSize: ${formatBytes(x.size)}\nType: ${x.type}\nSHA-256: ${x.hash}\n\nOnly metadata and hash are retained after upload. File bytes are not stored.`);return;}
 const edel=e.target.closest("[data-evidence-delete]");if(edel){if(!confirm("Remove this evidence record?"))return;const s=getState();s.evidence=s.evidence.filter(x=>x.id!==edel.dataset.evidenceDelete);saveState();addActivity("Evidence record removed","▤");renderEvidence();toast("Evidence record removed.");return;}
 if(e.target.closest("[data-report-again]"))generateReport();
}
