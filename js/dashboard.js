import {getState} from "./storage.js";
import {$,escapeHTML,formatDate} from "./ui.js";
export function renderDashboard(){
 const s=getState(),active=s.cases.filter(c=>c.status!=="Closed").length,high=s.cases.filter(c=>c.risk==="High"&&c.status!=="Closed").length;
 $("#statActive").textContent=active;$("#statEvidence").textContent=s.evidence.length;$("#statRisk").textContent=high;$("#statActivity").textContent=s.activity.length;$("#navCaseCount").textContent=s.cases.length;
 $("#recentCases").innerHTML=s.cases.slice(0,4).map(c=>`<div class="case-row"><div class="case-main"><b>${escapeHTML(c.title)}</b><small>${escapeHTML(c.ref)} · ${formatDate(c.createdAt)}</small></div><span class="status ${c.status==="Active"?"active":c.status==="Closed"?"closed":"review"}">${escapeHTML(c.status)}</span></div>`).join("")||'<div class="empty-inline">No investigations yet.</div>';
 $("#activityFeed").innerHTML=s.activity.slice(0,5).map(a=>`<div class="activity-item"><div class="activity-symbol">${escapeHTML(a.icon)}</div><div><b>${escapeHTML(a.text)}</b><small>${formatDate(a.date)}</small></div></div>`).join("")||'<div class="empty-inline">No activity recorded.</div>';
 const counts=["Low","Medium","High"].map(r=>s.cases.filter(c=>c.risk===r).length),total=Math.max(1,counts.reduce((a,b)=>a+b,0));const deg=counts.map(x=>x/total*360);
 $("#riskDonut").innerHTML=`<div class="donut" style="background:conic-gradient(var(--green) 0deg ${deg[0]}deg,var(--amber) ${deg[0]}deg ${deg[0]+deg[1]}deg,var(--red) ${deg[0]+deg[1]}deg 360deg)"><div class="donut-center"><b>${s.cases.length}</b><small>CASES</small></div></div>`;
 drawActivityChart();
}
function drawActivityChart(){
 const canvas=$("#activityChart");if(!canvas)return;const ctx=canvas.getContext("2d"),w=canvas.clientWidth,h=canvas.clientHeight,dpr=devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d;});const s=getState();
 const vals=days.map(d=>s.activity.filter(a=>new Date(a.date).toDateString()===d.toDateString()).length+s.events.filter(e=>new Date(e.date).toDateString()===d.toDateString()).length);
 const max=Math.max(3,...vals),left=25,bottom=h-25,top=10,usable=h-42,step=(w-left-12)/6;
 ctx.font="9px DM Mono";ctx.textAlign="center";days.forEach((d,i)=>{const x=left+i*step;ctx.strokeStyle="#26364a";ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.fillStyle="#8494a9";ctx.fillText(d.toLocaleDateString(undefined,{weekday:"short"}),x,h-7);});
 ctx.beginPath();vals.forEach((v,i)=>{const x=left+i*step,y=bottom-v/max*usable;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});ctx.strokeStyle="#53d9e8";ctx.lineWidth=2;ctx.stroke();
 vals.forEach((v,i)=>{const x=left+i*step,y=bottom-v/max*usable;ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fillStyle="#53d9e8";ctx.fill();});
}
