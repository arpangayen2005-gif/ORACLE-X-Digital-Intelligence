import {loadState,getState,saveState,addActivity,exportBackup,resetState} from "./storage.js";
import {$,$$,toast,navigate,openCaseModal,closeCaseModal,createCase,renderCaseOptions} from "./ui.js";
import {renderDashboard} from "./dashboard.js";
import {renderAllModules,renderCases,renderEvidence,renderTimeline,renderReports,uploadEvidence,analyzeFile,openTimelineEventModal,closeTimelineEventModal,saveTimelineEvent,generateReport,handleModuleClick} from "./modules.js";
import {drawNetwork,refreshNetwork} from "./network.js";

loadState();
function refresh(){renderDashboard();renderAllModules();renderCaseOptions();if($("#view-network").classList.contains("active"))drawNetwork();}
refresh();

$$(".nav-item[data-view]").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.view)));
$$("[data-action='new-case']").forEach(btn=>btn.addEventListener("click",openCaseModal));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#closeModal").addEventListener("click",closeCaseModal);$("#cancelModal").addEventListener("click",closeCaseModal);
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeCaseModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeCaseModal();closeTimelineEventModal();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();navigate("investigations");$("#caseSearch").focus();}});
$("#caseForm").addEventListener("submit",e=>{
 e.preventDefault();const data={title:$("#caseTitle").value.trim(),ref:$("#caseRef").value.trim()||`INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`,description:$("#caseDescription").value.trim(),risk:$("#caseRisk").value};
 if(!data.title)return;const editId=e.currentTarget.dataset.editId||"";createCase(data,editId);closeCaseModal();refresh();toast(editId?"Investigation updated.":"Investigation created.");
});
document.addEventListener("oracle:edit-case",e=>{const c=e.detail;$("#caseForm").dataset.editId=c.id;$("#modalTitle").textContent="Edit investigation";$("#caseTitle").value=c.title;$("#caseRef").value=c.ref;$("#caseDescription").value=c.description;$("#caseRisk").value=c.risk;$("#modalBackdrop").classList.add("open");});
$("#caseSearch").addEventListener("input",renderCases);$("#caseFilter").addEventListener("change",renderCases);
$("#uploadEvidenceBtn").addEventListener("click",()=>$("#evidenceInput").click());
$("#evidenceInput").addEventListener("change",async e=>{if(e.target.files.length)await uploadEvidence([...e.target.files]);e.target.value="";});
$("#evidenceSearch").addEventListener("input",renderEvidence);$("#evidenceCaseFilter").addEventListener("change",renderEvidence);
$("#evidenceGrid").addEventListener("change",e=>{
 const select=e.target.closest("[data-evidence-assign]");if(!select)return;
 const item=getState().evidence.find(x=>x.id===select.dataset.evidenceAssign);if(!item)return;
 item.caseId=select.value;saveState();addActivity(`Evidence assignment updated: ${item.name}`,"▤");renderEvidence();toast("Evidence assignment saved.");
});
$("#analyzerInput").addEventListener("change",e=>{if(e.target.files[0])analyzeFile(e.target.files[0]);});
$("#timelineCaseFilter").addEventListener("change",renderTimeline);
$("[data-action='new-event']").addEventListener("click",openTimelineEventModal);
$("#closeEventModal").addEventListener("click",closeTimelineEventModal);
$("#cancelEventModal").addEventListener("click",closeTimelineEventModal);
$("#eventBackdrop").addEventListener("click",e=>{if(e.target.id==="eventBackdrop")closeTimelineEventModal();});
$("#eventForm").addEventListener("submit",e=>{
 e.preventDefault();
 const data={title:$("#eventTitle").value.trim(),caseId:$("#eventCase").value,date:$("#eventDate").value,description:$("#eventDescription").value.trim()};
 if(!data.title||!data.date)return;
 if(saveTimelineEvent(data)){closeTimelineEventModal();refresh();}
});
$("#generateReport").addEventListener("click",generateReport);
$("#randomizeNetwork").addEventListener("click",refreshNetwork);
document.addEventListener("click",handleModuleClick);
function toggleTheme(){const light=document.body.classList.toggle("light-theme");getState().settings.theme=light?"light":"dark";saveState();}
$("#themeBtn").addEventListener("click",toggleTheme);$("#settingsTheme").addEventListener("click",toggleTheme);
$("#analystName").value=getState().settings.analyst||"Analyst";$("#analystName").addEventListener("change",e=>{getState().settings.analyst=e.target.value.trim()||"Analyst";saveState();toast("Display name saved.");});
if(getState().settings.theme==="light")document.body.classList.add("light-theme");
$("#exportData").addEventListener("click",()=>{exportBackup();toast("Workspace backup exported.");});
$("#clearData").addEventListener("click",()=>{if(confirm("This permanently clears the local ORACLE X workspace data. Continue?")){resetState();refresh();toast("Workspace cleared and reset.");}});
window.addEventListener("oracle:view",e=>{if(e.detail==="network")drawNetwork();if(e.detail==="overview")renderDashboard();});
window.addEventListener("resize",()=>{if($("#view-overview").classList.contains("active"))renderDashboard();if($("#view-network").classList.contains("active"))drawNetwork();});
