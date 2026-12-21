import {getState,saveState,addActivity} from "./storage.js";
export const $ = (s,root=document)=>root.querySelector(s);
export const $$ = (s,root=document)=>[...root.querySelectorAll(s)];
export const escapeHTML = value => String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const formatDate = value => new Date(value).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});
export const formatBytes = n => n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`;
export function toast(message,type=""){
  const el=document.createElement("div");el.className=`toast ${type}`;el.textContent=message;$("#toastContainer").append(el);setTimeout(()=>el.remove(),3200);
}
export function navigate(view){
  $$(".view").forEach(el=>el.classList.toggle("active",el.id===`view-${view}`));
  $$(".nav-item[data-view]").forEach(el=>el.classList.toggle("active",el.dataset.view===view));
  const active=$(`.nav-item[data-view="${view}"]`);$("#pageName").textContent=active?.textContent.trim()||view;
  $("#sidebar").classList.remove("open");window.dispatchEvent(new CustomEvent("oracle:view",{detail:view}));
}
export function openCaseModal(){
  $("#caseForm").reset();$("#modalTitle").textContent="New investigation";$("#caseForm").dataset.editId="";$("#modalBackdrop").classList.add("open");$("#caseTitle").focus();
}
export function closeCaseModal(){$("#modalBackdrop").classList.remove("open");}
export function createCase(data,editId=""){
  const s=getState();
  if(editId){const c=s.cases.find(x=>x.id===editId);if(!c)return;c.title=data.title;c.ref=data.ref||c.ref;c.description=data.description;c.risk=data.risk;}
  else s.cases.unshift({id:crypto.randomUUID(),...data,status:"Active",createdAt:Date.now()});
  saveState();addActivity(`${editId?"Investigation updated":"Investigation created"}: ${data.title}`,"◎");
}
export function updateCaseStatus(id,status){
  const c=getState().cases.find(x=>x.id===id);if(!c)return;c.status=status;saveState();addActivity(`${c.title} marked ${status}`,"◎");
}
export function renderCaseOptions(){
  const options=getState().cases.map(c=>`<option value="${escapeHTML(c.id)}">${escapeHTML(c.title)}</option>`).join("");
  ["#evidenceCaseFilter","#timelineCaseFilter"].forEach(sel=>{const el=$(sel);if(el){const old=el.value;el.innerHTML='<option value="all">All investigations</option>'+options;el.value=[...el.options].some(o=>o.value===old)?old:"all";}});
}


