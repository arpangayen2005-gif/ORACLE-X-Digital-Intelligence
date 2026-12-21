import {getState} from "./storage.js";
import {$} from "./ui.js";
let seed=0;
export function drawNetwork(){
 const canvas=$("#networkCanvas");if(!canvas)return;const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const s=getState(),nodes=[];
 s.cases.forEach((c,i)=>nodes.push({id:c.id,label:c.title,type:"case",x:w*(.18+(i%3)*.31)+(Math.sin(seed+i)*13),y:h*(.24+Math.floor(i/3)*.38)+(Math.cos(seed+i)*10)}));
 s.evidence.slice(0,12).forEach((e,i)=>nodes.push({id:e.id,label:e.name,type:"evidence",caseId:e.caseId,x:w*(.14+(i%4)*.23),y:h*(.67+(Math.floor(i/4)*.09))}));
 const entityCount=Math.min(4,Math.max(2,s.cases.length));for(let i=0;i<entityCount;i++)nodes.push({id:"entity"+i,label:"Entity "+String.fromCharCode(65+i),type:"entity",x:w*(.23+i*.18),y:h*(.12+(i%2)*.12)});
 ctx.strokeStyle="#31465e";ctx.lineWidth=1;nodes.forEach(n=>{const parent=n.type==="evidence"?nodes.find(x=>x.id===n.caseId):n.type==="entity"?nodes.find(x=>x.type==="case"):null;if(parent){ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(parent.x,parent.y);ctx.stroke();}});
 nodes.forEach(n=>{const color=n.type==="case"?"#53d9e8":n.type==="evidence"?"#9b8cff":"#f5b95c";ctx.beginPath();ctx.arc(n.x,n.y,n.type==="case"?8:6,0,Math.PI*2);ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;ctx.font="10px Manrope";ctx.fillStyle="#c8d5e4";ctx.textAlign="center";ctx.fillText(n.label.length>19?n.label.slice(0,17)+"…":n.label,n.x,n.y+20);});
 if(!nodes.length){ctx.fillStyle="#8795aa";ctx.textAlign="center";ctx.font="12px Manrope";ctx.fillText("Create investigations or add evidence to populate the map.",w/2,h/2);}
}
export function refreshNetwork(){seed+=Math.random()*10;drawNetwork();}
