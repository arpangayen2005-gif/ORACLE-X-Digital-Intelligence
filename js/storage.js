const KEY = "oracle-x-workspace-v1";
const seed = () => ({
  cases: [
    {id:"c1",title:"Project Northstar",ref:"INV-2026-001",description:"Review of a simulated set of unusual access events and related records.",risk:"High",status:"Active",createdAt:Date.now()-86400000*2},
    {id:"c2",title:"Signal Trace Review",ref:"INV-2026-002",description:"Organising sample communication metadata for a training exercise.",risk:"Medium",status:"Under review",createdAt:Date.now()-86400000*4},
    {id:"c3",title:"Archive Integrity Check",ref:"INV-2026-003",description:"A controlled exercise to compare file metadata and integrity hashes.",risk:"Low",status:"Closed",createdAt:Date.now()-86400000*8}
  ],
  evidence: [], events: [
    {id:"e1",caseId:"c1",title:"Investigation workspace created",description:"Initial case record created for the simulation.",date:Date.now()-86400000*2},
    {id:"e2",caseId:"c2",title:"Review initiated",description:"Sample metadata review started.",date:Date.now()-86400000*1.5},
    {id:"e3",caseId:"c1",title:"Evidence review scheduled",description:"Evidence review added to the case timeline.",date:Date.now()-3600000*5}
  ],
  activity: [{id:"a1",text:"Workspace initialized",date:Date.now()-86400000*2,icon:"◫"},{id:"a2",text:"Sample investigations loaded",date:Date.now()-86400000*2,icon:"◎"}],
  reports: [], settings:{analyst:"Analyst",theme:"dark"}
});
let state;
export function loadState(){
  try { const raw=localStorage.getItem(KEY); state=raw?JSON.parse(raw):seed(); }
  catch { state=seed(); }
  if(!state || !Array.isArray(state.cases)) state=seed();
  return state;
}
export function getState(){return state || loadState();}
export function saveState(){localStorage.setItem(KEY,JSON.stringify(getState()));}
export function addActivity(text,icon="⌁"){
  const s=getState();s.activity.unshift({id:crypto.randomUUID(),text,date:Date.now(),icon});s.activity=s.activity.slice(0,60);saveState();
}
export function exportBackup(){
  const blob=new Blob([JSON.stringify(getState(),null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="oracle-x-backup.json";a.click();URL.revokeObjectURL(url);
}
export function resetState(){state=seed();saveState();return state;}
