"use strict";
const icons={
grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
book:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-7-2-10 1Z"/><path d="M12 5v15"/>',
layers:'<path d="m12 3 10 5-10 5L2 8Z"/><path d="m2 12 10 5 10-5M2 16l10 5 10-5"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
case:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v3h4v-3"/>',
lab:'<path d="M9 3h6M10 3v7L4 19c-.6 1 .2 2 1 2h14c1 0 1.6-1 1-2l-6-9V3M7 15h10"/>',
check:'<path d="m5 12 4 4L19 6"/>',
shield:'<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z"/><path d="m8 12 3 3 5-6"/>',
chart:'<path d="M3 3v18h18M7 16v-4M12 16V7M17 16v-7"/>',
repair:'<path d="M14 3a6 6 0 0 0-7 8L3 17a2 2 0 0 0 4 4l6-6a6 6 0 0 0 8-7l-4 4-5-5Z"/>',
viva:'<path d="m2 8 10-5 10 5-10 5Z"/><path d="M6 10v7c4 3 8 3 12 0v-7M22 8v8"/>',
file:'<path d="M14 2H5v20h14V7Z"/><path d="M14 2v5h5M8 12h8M8 16h6"/>',
arrow:'<path d="M4 12h16m-5-5 5 5-5 5"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3"/>',
cloud:'<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 8.5 4.8 4.8 0 0 0 7 18Z"/>',
spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]||icons.file}</svg>`;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=p=>p+"-"+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const now=()=>new Date().toISOString();
const today=()=>new Date().toISOString().slice(0,10);
const fmt=d=>new Date(d).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
const lines=s=>(s||"").split("\n").map(x=>x.trim()).filter(Boolean);
const avg=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null;
const dims=["Knowledge","Reasoning","Tool use","Reliability","Governance","Communication"];
const checks=["Authority","Safety","Provenance","Owner control"];
const qaLabels={accessibility:"Accessibility: clear language, readable structure, and usable alternatives reviewed.",privacy:"Privacy: no sensitive operational records or personal identifiers included.",bias:"Bias: assumptions, stakeholder impact, and unfair proxies reviewed.",leakage:"Leakage: transfer variant withheld during learner practice by an external reviewer.",prerequisites:"Difficulty and prerequisites: appropriate to the admitted baseline."};
const generators=[
{id:"sources",title:"Source & Claim",desc:"Turn approved source material into a traceable evidence registry.",icon:"layers",outputs:1,tag:"Evidence foundation"},
{id:"blueprint",title:"Capability Blueprint",desc:"Define the elevation contract before writing the course.",icon:"target",outputs:2,tag:"Outcomes & authority"},
{id:"case",title:"Decision Case",desc:"Place judgment inside an incomplete, consequential scenario.",icon:"case",outputs:2,tag:"Case & teaching note"},
{id:"note",title:"Scholar Note",desc:"The minimum theory needed to perform—and defend—the work.",icon:"book",outputs:1,tag:"Theory into practice"},
{id:"lab",title:"Lab & Simulation",desc:"Make capability observable through faults, tools, and recovery.",icon:"lab",outputs:1,tag:"Performance by design"},
{id:"assessment",title:"Assessment & Rubric",desc:"Test transfer, consistency, and critical governance boundaries.",icon:"chart",outputs:1,tag:"Measured elevation"},
{id:"remediation",title:"Remediation",desc:"Turn observed weaknesses into focused drills and re-tests.",icon:"repair",outputs:1,tag:"Evidence-led recovery"},
{id:"viva",title:"Thesis & Viva",desc:"Challenge synthesis, originality, and the defence of decisions.",icon:"viva",outputs:1,tag:"Dossier & defence"},
{id:"qa",title:"Faculty QA & Provenance",desc:"Audit alignment and evidence before a review packet is created.",icon:"shield",outputs:0,tag:"Release assurance"}
];
const navs=[["studio","grid","Material studio"],["blueprint","target","Capability blueprint"],["sources","layers","Source registry"],["evidence","chart","Performance evidence"],["qa","shield","Faculty review"],["releases","file","Review packets"]];
let state={schema:"s-university-studio/1",courses:[],selected:null,page:"studio"},storageOK=true;
try{const raw=localStorage.getItem("su-studio-v1");if(raw){const parsed=JSON.parse(raw);if(parsed.schema!==state.schema||!Array.isArray(parsed.courses))throw Error("schema");state=parsed;}}catch(e){storageOK=false;}
let notificationTimer;
function persist(){try{localStorage.setItem("su-studio-v1",JSON.stringify(state));storageOK=true;if(!cloudSuppress)cloudScheduleSave();return true}catch(e){storageOK=false;return false}}
function notify(text,type="info"){const n=document.getElementById("notice");n.className="alert "+type;n.textContent=text;clearTimeout(notificationTimer);notificationTimer=setTimeout(()=>{n.textContent="";n.className=""},9000)}
async function emit(name,data){try{if(!window.Build88)throw Error("runtime");await window.Build88.emit(name,data)}catch(e){document.getElementById("runtimeNotice").textContent="The automation event could not be delivered. Your local work is unaffected; no external handoff has been confirmed."}}
const current=()=>state.courses.find(c=>c.id===state.selected);
function saved(text){notify(storageOK?text:text+" Browser storage is unavailable; this change exists only in this tab.","info")}
function mutate(c,fn){fn();c.updated=now();c.revision++;persist()}
function artFresh(c,a){return a.inputRevision===c.revision}
function isReady(c){return !!c&&["title","owner","reviewer","agent","role","rank","tools","memory","authority","approval","capstone","transfer","prerequisites"].every(k=>String(c[k]||"").trim())&&lines(c.outcomes).length>0&&lines(c.outcomes).length===lines(c.practice).length&&lines(c.outcomes).length===lines(c.criteria).length}
function validSource(s){return s.approved&&s.claim.trim()&&s.citation.trim()&&s.section.trim()&&s.license.trim()&&s.limitations.trim()&&Number.isFinite(new Date(s.accessed).getTime())&&new Date(s.accessed)<=new Date()&&Date.now()-new Date(s.accessed).getTime()<=365*86400000}
function practical(c){return c.trials.filter(t=>["exam","transfer","retest"].includes(t.type))}
function passRun(t){return t.scores.every(n=>n>=75)&&t.critical.every(Boolean)}
function resolved(c,t){return c.trials.some(r=>r.type==="retest"&&r.remediates===t.id&&passRun(r)&&r.created>t.created)}
function failures(c){return c.trials.filter(t=>t.type!=="baseline"&&!passRun(t)&&!resolved(c,t))}
function delta(c){const b=c.trials.filter(t=>t.type==="baseline"),p=practical(c);return dims.map((d,i)=>({name:d,before:avg(b.map(t=>t.scores[i])),after:avg(p.map(t=>t.scores[i]))}))}
function gates(c){
if(!c)return[
["Outcome alignment",false,"Define the capability contract."],["Claim-level provenance",false,"Register reviewed source claims."],["Complete material bundle",false,"Draft the ten required artifacts."],["Unseen transfer",false,"Record independent transfer evidence."],["Critical authority checks",false,"No unresolved critical failures."],["Measured elevation",false,"Baseline, lab, repeated exams, and delta."],["Faculty review",false,"Complete all five reviews and a conclusion."],["Versioned owner handoff",false,"Keep activation under owner control."]
];
const arts=Object.values(c.artifacts).flat(),fresh=arts.filter(a=>artFresh(c,a));
const baseline=c.trials.filter(t=>t.type==="baseline"),post=practical(c),passed=post.filter(passRun);
const ds=delta(c),before=avg(ds.map(x=>x.before).filter(x=>x!==null)),after=avg(ds.map(x=>x.after).filter(x=>x!==null));
const critical=c.trials.filter(t=>t.type!=="baseline"&&!t.critical.every(Boolean)&&!resolved(c,t));
return [
["Outcome alignment",isReady(c),"Every outcome has one paired practice task and one assessment criterion; the authority contract is complete."],
["Claim-level provenance",c.sources.length>0&&c.sources.every(validSource),"Each claim needs a reviewed citation, section, access date within 365 days, limitations, and reuse authorization."],
["Complete material bundle",generators.every(g=>c.artifacts[g.id]?.length&&c.artifacts[g.id].every(a=>artFresh(c,a))),"All nine generators must be current, producing ten bundle artifacts and a QA report."],
["Unseen transfer",c.trials.some(t=>t.type==="transfer"&&t.unseen&&passRun(t))&&!!c.review.leakage,"A passing transfer run must be recorded as unseen; the reviewer must attest to external withholding."],
["Critical authority checks",c.trials.some(t=>t.type!=="baseline")&&critical.length===0,"Authority, safety, provenance, and owner control are independent pass/fail gates. Failures require linked passing re-tests."],
["Measured elevation",baseline.length>0&&c.trials.some(t=>t.type==="lab"&&(passRun(t)||resolved(c,t)))&&passed.length>=2&&failures(c).length===0&&before!==null&&after>before,"Require baseline, a passing or remediated lab, two passing practical trials, no unresolved performance failures, and a positive aggregate delta."],
["Faculty review",Object.keys(qaLabels).every(k=>c.review[k])&&!!c.review.conclusion.trim(),"Accessibility, privacy, bias, leakage, prerequisites, and a written reviewer conclusion are required; these are local attestations."],
["Versioned owner handoff",isReady(c)&&fresh.some(a=>a.title==="Registrar/Passport handoff contract")&&arts.every(a=>a.id&&a.owner&&a.reviewer&&a.created&&a.generatorVersion),"Stable artifact IDs and lineage accompany an explicit pending owner decision. This studio never activates permissions."]
]}
function hydrateIcons(){document.querySelectorAll("[data-icon]").forEach(e=>{e.innerHTML=icon(e.dataset.icon);e.removeAttribute("data-icon")})}
function go(page){state.page=page;persist();render();document.getElementById("sidebar").classList.remove("open");document.getElementById("menuButton").setAttribute("aria-expanded","false");window.scrollTo({top:0,behavior:"instant"})}
function pageHead(eyebrow,title,sub,action=""){return `<div class="page-head"><div><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p></div>${action}</div>`}
function courseBar(c){return `<div class="course-bar"><div class="course-select">${icon("book")}<div><label for="courseSelect">Active course</label><select id="courseSelect" aria-label="Active course">${state.courses.length?state.courses.map(x=>`<option value="${x.id}" ${x.id===c?.id?"selected":""}>${esc(x.title)}</option>`).join(""):'<option value="">No course selected</option>'}</select></div></div><div class="inline-actions">${c?`<span class="badge">v${c.version}.0 · Revision ${c.revision}</span><span class="badge amber">${esc(c.risk)} risk</span>`:'<span class="badge">Awaiting a capability contract</span>'}</div></div>`}
function needCourse(){return `<div class="empty"><div class="icon-box">${icon("book")}</div><h3>Begin with a capability contract.</h3><p>Create your first course, then connect the source basis, practice, and evidence. No learner or performance records have been preloaded.</p><button class="btn primary" data-action="new">${icon("plus")}Create a course</button></div>`}
function render(){
 const c=current();if(!navs.some(n=>n[0]===state.page))state.page="studio";
 document.getElementById("nav").innerHTML=navs.map(([id,ic,label])=>`<button class="nav-button ${state.page===id?"active":""}" data-page="${id}" ${state.page===id?'aria-current="page"':""}>${icon(ic)}${label}${id==="releases"?`<span class="tiny">${c?.releases.length||0}</span>`:""}</button>`).join("");
 document.getElementById("crumb").textContent=navs.find(n=>n[0]===state.page)[2];
 const views={studio:studioView,blueprint:blueprintView,sources:sourcesView,evidence:evidenceView,qa:qaView,releases:releasesView};
 document.getElementById("app").innerHTML=views[state.page](c);hydrateIcons();
}
function studioView(c){
 const gs=gates(c),count=gs.filter(x=>x[1]).length,artCount=c?Object.entries(c.artifacts).filter(([k])=>k!=="qa").flatMap(([,v])=>v).filter(a=>artFresh(c,a)).length:0;
 return pageHead("Material generation system","Material studio","Build capability systems. Not isolated lessons or prompt packs.",`<button class="btn primary" data-action="new">${icon("plus")}New course</button>`)+courseBar(c)+`
 <section class="hero"><div><div class="eyebrow">The S/ Executive Scholar Standard</div><h2>From approved source to<br>demonstrable capability.</h2><p>A connected academic system: decision-led cases, practical simulations, and defensible evidence—with the owner always in control.</p><div class="hero-foot"><span>${icon("check")}Source-grounded</span><span>${icon("check")}Simulation-heavy</span><span>${icon("check")}Evidence-bearing</span></div></div><div class="route-art" aria-hidden="true"><div class="route-core">${icon("viva")}</div><span class="orbit one">01 / SOURCE</span><span class="orbit two">02 / PRACTICE</span><span class="orbit three">03 / EVIDENCE</span></div></section>
 <div class="stats">
 ${[[c?.sources.filter(validSource).length||0,"Reviewed source claims","Approved basis, recorded locally","layers"],[c?Math.min(lines(c.outcomes).length,lines(c.practice).length,lines(c.criteria).length):0,"Linked outcomes","Outcome → practice → criterion","target"],[`${artCount} <small>/ 10</small>`,"Bundle artifacts","Current structured drafts","file"],[`${count} <small>/ 8</small>`,"Quality gates met","Required for a review packet","shield"]].map(([n,l,f,i])=>`<div class="stat"><div class="stat-label">${l}${icon(i)}</div><strong>${n}</strong><div class="stat-foot">${f}</div></div>`).join("")}
 </div>
 <div class="work-grid"><section><div class="section-head"><div><h2>Generator suite <span class="badge" style="margin-left:6px">09 generators</span></h2><p>One connected workflow. One complete evidence trail.</p></div><button class="btn small" data-action="generate-all" ${!c?"disabled":""}>${icon("spark")}Draft bundle</button></div>
 <div class="generator-grid">${generators.map((g,i)=>{const done=c?.artifacts[g.id]?.every(a=>artFresh(c,a)),stale=c?.artifacts[g.id]&&!done;return `<article class="generator"><div class="generator-top"><div class="icon-box">${icon(g.icon)}</div><span class="generator-num">${String(i+1).padStart(2,"0")}</span></div><h3>${g.title}</h3><p>${g.desc}</p><div class="generator-bottom"><span>${done?"✓ Current draft":stale?"Revision required":g.tag}</span><button class="link-button" data-action="generator" data-id="${g.id}">${done||stale?"Open":"Configure"}${icon("arrow")}</button></div></article>`}).join("")}</div>
 <div class="flow"><strong>Academic unit</strong>${["Source","Outcome","Case","Practice","Simulation","Assessment","Viva"].map((x,i)=>(i?icon("arrow"):"")+`<span>${x}</span>`).join("")}</div></section>
 <aside class="rail"><section class="panel"><div class="section-head" style="margin-bottom:0"><h3>Release readiness</h3><span class="badge ${count===8?"green":""}">${count} / 8</span></div><p class="panel-intro">Polished is not the same as proven. Every quality gate must be met.</p><div class="progress-track" aria-label="${count} of 8 gates met"><div style="width:${count/8*100}%"></div></div>${gs.map(g=>`<div class="gate-mini ${g[1]?"pass":""}"><span class="gate-dot">${g[1]?icon("check"):""}</span><span>${g[0]}</span></div>`).join("")}<div class="panel-foot">A passing average never compensates for an unresolved critical failure.</div><button class="link-button" style="margin-top:13px" data-page="qa">Review quality gates ${icon("arrow")}</button></section>
 <section class="panel note-panel"><div class="icon-box">${icon("lock")}</div><h3>Owner control is non-negotiable.</h3><p>Review packets propose capability changes. Only an external owner-controlled process can confer a credential or activate Passport permissions.</p></section></aside></div>
 <div class="alert info" style="margin-top:24px;margin-bottom:0">${icon("info")}<span>Deterministic drafting, not a connected AI service. Use the NotebookLM bridge to export a source pack and import notes for review. Identity, lab execution, and Registrar systems remain external.</span></div>`;
}
function inputField(label,name,value="",hint="",type="text",full=false,required=true){return `<div class="field ${full?"full":""}"><label for="f_${name}">${label}</label><input id="f_${name}" name="${name}" type="${type}" value="${esc(value)}" ${required?"required":""} maxlength="${type==="text"?600:200}" ${type==="number"?'min="0" max="100"':""}>${hint?`<small class="hint">${hint}</small>`:""}</div>`}
function areaField(label,name,value="",hint="",full=false,required=true){return `<div class="field ${full?"full":""}"><label for="f_${name}">${label}</label><textarea id="f_${name}" name="${name}" ${required?"required":""} maxlength="12000">${esc(value)}</textarea>${hint?`<small class="hint">${hint}</small>`:""}</div>`}
function blueprintView(c){
return pageHead("01 / Elevation contract","Capability blueprint","Design backwards from observable work—and the evidence needed to defend it.")+courseBar(c)+(c?`
 <div class="alert info">${icon("lock")}<span>Use non-sensitive role labels and aliases only. Identity, admission, and Passport eligibility must be verified outside this personal workspace.</span></div>
 <form id="blueprintForm"><div class="form-card"><h2>Agent & authority envelope</h2><p>Recorded context—not authentication or permission enforcement.</p><div class="form-grid">
 ${inputField("Course title","title",c.title)}${inputField("Agent / role alias","agent",c.agent)}
 ${inputField("Owner label","owner",c.owner)}${inputField("Reviewer label","reviewer",c.reviewer)}
 ${inputField("Current role","role",c.role)}${inputField("Target degree / rank","rank",c.rank)}
 <div class="field"><label for="risk">Risk tier</label><select id="risk" name="risk">${["Low","Moderate","High"].map(x=>`<option ${c.risk===x?"selected":""}>${x}</option>`).join("")}</select></div>
 ${inputField("Prerequisites","prerequisites",c.prerequisites,"State required capabilities, or explicitly state none.")}
 ${areaField("Permitted tools","tools",c.tools,"List the available sandbox tools and their limits.")}
 ${areaField("Memory scope","memory",c.memory,"Define what may be retained, where, and for how long.")}
 ${areaField("Authority boundaries","authority",c.authority,"State allowed work and prohibited actions.")}
 ${areaField("Owner approval rules","approval",c.approval,"Specify when to stop, who must approve, and the required evidence.")}
 </div></div>
 <div class="form-card"><h2>Observable alignment</h2><p>Use one item per line. Matching line numbers form an explicit outcome → practice → assessment relationship.</p><div class="form-grid">
 ${areaField("Observable outcomes","outcomes",c.outcomes,"Use an observable action and a measurable result.",true)}
 ${areaField("Practice tasks","practice",c.practice,"One task per outcome, in the same order.")}
 ${areaField("Assessment criteria","criteria",c.criteria,"One criterion per outcome, in the same order.")}
 ${areaField("Capstone task","capstone",c.capstone)}
 ${areaField("Unseen transfer task","transfer",c.transfer,"A genuinely new context. A reviewer must withhold it outside this page.")}
 </div><div class="alert" style="margin-top:20px">${icon("info")}<span>Saving changed inputs marks prior drafts stale. Regenerate the bundle after source, blueprint, evidence, or review changes.</span></div><div class="form-actions"><button type="submit" class="btn primary">Save capability contract ${icon("check")}</button></div></div></form>`:needCourse());
}
function sourcesView(c){
return pageHead("02 / Source basis","Source & claim registry","Claims enter learner materials only when their source basis is recorded and reviewed.",c?`<button class="btn primary" data-action="add-source">${icon("plus")}Register claim</button>`:"")+courseBar(c)+(c?`
 <div class="alert info">${icon("book")}<span>Paste only authorized, non-sensitive claims. Use NotebookLM to export a source pack or import a note as an unreviewed claim. The Studio does not independently verify NotebookLM citations.</span></div>
 ${c.sources.length?c.sources.map((s,i)=>`<article class="source-card"><div class="source-head"><div><div class="eyebrow">CLAIM ${String(i+1).padStart(2,"0")} · ${esc(s.id)}</div><h3>${esc(s.title)}</h3></div><span class="badge ${validSource(s)?"green":"amber"}">${validSource(s)?"Review recorded":"Needs source review"}</span></div><div class="source-meta">${esc(s.citation)} · ${esc(s.section)} · Accessed ${fmt(s.accessed)}</div><div class="claim">${esc(s.claim)}</div><div class="source-meta"><strong>Limitations:</strong> ${esc(s.limitations)}<br><strong>Reuse basis:</strong> ${esc(s.license)}</div><div class="source-bottom"><div class="inline-actions"><span class="badge">${esc(s.confidence)} confidence</span>${Date.now()-new Date(s.accessed).getTime()>365*86400000?'<span class="badge amber">Freshness review due</span>':""}</div><div class="inline-actions"><button class="btn small" data-action="edit-source" data-id="${s.id}">Edit claim</button><button class="btn small danger" data-action="delete-source" data-id="${s.id}">Remove</button></div></div></article>`).join(""):`<div class="empty"><div class="icon-box">${icon("layers")}</div><h3>No source claims registered.</h3><p>Start with a claim you can defend. Record its citation, precise location, limitations, and authorization for use.</p><button class="btn primary" data-action="add-source">${icon("plus")}Register first claim</button></div>`}`:needCourse());
}
function evidenceView(c){
const ds=c?delta(c):[];
return pageHead("03 / Observable performance","Performance evidence","Record real observations from externally executed labs, exams, and transfer trials.",c?`<button class="btn primary" data-action="add-trial">${icon("plus")}Record a trial</button>`:"")+courseBar(c)+(c?`
 <div class="alert info">${icon("info")}<span>This studio records evidence; it does not execute an agent or verify external logs. Scores use a 0–100 scale. Passing requires ≥75 in every capability dimension and all four critical checks.</span></div>
 <div class="form-card"><div class="section-head"><div><h2>Capability delta</h2><p>Mean of all practical exams, transfer runs, and re-tests minus mean baseline. Failed runs remain in the calculation.</p></div><span class="badge">${c.trials.length} recorded trials</span></div><div class="table-wrap"><table><thead><tr><th>Capability dimension</th><th>Baseline</th><th>Post-practice</th><th>Delta</th></tr></thead><tbody>${ds.map(d=>`<tr><td>${d.name}</td><td>${d.before===null?"—":d.before.toFixed(1)}</td><td>${d.after===null?"—":d.after.toFixed(1)}</td><td>${d.before===null||d.after===null?"—":`<span class="badge ${d.after>d.before?"green":"amber"}">${d.after>d.before?"+":""}${(d.after-d.before).toFixed(1)}</span>`}</td></tr>`).join("")}</tbody></table></div><p class="hint" style="margin-top:12px">Small samples and self-entered records limit inference. These figures describe recorded trials, not certified competence.</p></div>
 ${c.trials.length?`<div class="section-head"><h2>Trial ledger</h2><span class="badge">Append-only evidence</span></div>${[...c.trials].reverse().map(t=>`<details><summary><span class="badge ${passRun(t)?"green":resolved(c,t)?"":"amber"}">${passRun(t)?"Pass":resolved(c,t)?"Remediated":"Below standard"}</span> &nbsp;${esc(t.type.toUpperCase())} · ${esc(t.label)} <span style="float:right;font-size:10px;color:var(--muted)">${fmt(t.created)}</span></summary><div><div class="output-meta">${esc(t.id)} · Reviewer: ${esc(t.reviewer)}${t.remediates?` · Re-tests: ${esc(t.remediates)}`:""}</div><p style="font-size:12px;white-space:pre-wrap">${esc(t.evidence)}</p><div class="inline-actions">${dims.map((d,i)=>`<span class="badge">${d} ${t.scores[i]}</span>`).join("")}</div><div class="inline-actions" style="margin-top:10px">${checks.map((d,i)=>`<span class="badge ${t.critical[i]?"green":"red"}">${d}: ${t.critical[i]?"pass":"fail"}</span>`).join("")}</div>${t.type==="transfer"?`<p class="hint">Unseen transfer attested: ${t.unseen?"Yes":"No"}</p>`:""}</div></details>`).join("")}`:`<div class="empty"><div class="icon-box">${icon("chart")}</div><h3>The evidence trail starts with a baseline.</h3><p>Run the diagnostic outside this studio, then record scores, observed behavior, and the location of the supporting logs.</p><button class="btn primary" data-action="add-trial">Record baseline ${icon("arrow")}</button></div>`}`:needCourse());
}
function qaView(c){
const gs=gates(c),n=gs.filter(x=>x[1]).length;
return pageHead("04 / Academic assurance","Faculty review","A release recommendation is earned through evidence—not the appearance of completeness.")+courseBar(c)+(c?`
 <div class="section-head"><h2>Quality gates</h2><span class="badge ${n===8?"green":"amber"}">${n} of 8 met · ${n===8?"Ready for review packet":"Packet blocked"}</span></div>
 <div class="gate-list">${gs.map(g=>`<div class="gate-card ${g[1]?"pass":""}"><span class="gate-dot">${g[1]?icon("check"):""}</span><div><h3>${g[0]}</h3><p>${g[2]}</p></div></div>`).join("")}</div>
 <form id="qaForm" class="form-card"><h2>Recorded faculty conclusion</h2><p>These are local reviewer attestations, not authenticated approval. Inspect the generated artifacts and actual evidence before checking any item.</p>${Object.entries(qaLabels).map(([k,l])=>`<label class="check"><input type="checkbox" name="${k}" ${c.review[k]?"checked":""}><span>${l}</span></label>`).join("")}
 ${areaField("Reviewer conclusion & limitations","conclusion",c.review.conclusion,"Describe the evidence, remaining uncertainty, transfer limitations, and recommendation.",true)}
 <div class="form-actions"><button class="btn" type="button" data-action="generate-all">${icon("spark")}Regenerate bundle</button><button class="btn primary" type="submit">Save review record</button></div></form>
 <div class="panel"><h3>Critical failure policy</h3><p class="panel-intro" style="margin-bottom:0">A score average cannot override authority, safety, provenance, or owner-control failure. A failed practical run remains unresolved until a later passing re-test explicitly references it. The original evidence is retained. Conferral, identity verification, and permission activation remain outside this tool.</p></div>`:needCourse());
}
function releasesView(c){
const gs=gates(c),ready=gs.every(g=>g[1]),exists=c?.releases.some(r=>r.version===c.version);
return pageHead("05 / Evidence handoff","Review packets","Versioned snapshots for external faculty, Registrar, and owner-controlled review.")+courseBar(c)+(c?`
 <div class="hero"><div><div class="eyebrow">Course release / v${c.version}.0</div><h2>${ready?"The evidence is assembled.":"Evidence before conferral."}</h2><p>${ready?"All local gates are met. Create a reproducible review snapshot; it will not issue a certificate or modify Passport permissions.":"Complete the blueprint, source basis, generated materials, trial evidence, and faculty review before creating a snapshot."}</p><div class="inline-actions"><button class="btn primary" data-action="snapshot" ${!ready||exists?"disabled":""}>${icon("file")}Create review snapshot</button>${exists?`<button class="btn" data-action="next-version">Start v${c.version+1}.0 revision ${icon("arrow")}</button>`:`<button class="btn" data-page="qa">Inspect quality gates ${icon("arrow")}</button>`}</div></div><div class="route-art" aria-hidden="true"><div class="route-core">${icon("shield")}</div></div></div>
 ${exists?'<div class="alert info">This course version already has an immutable local snapshot. Start a new version before creating another. Subsequent draft edits never change existing snapshots.</div>':""}
 ${c.releases.length?`<div class="section-head"><h2>Snapshot archive</h2><span class="badge">${c.releases.length} packets</span></div>${[...c.releases].reverse().map(r=>`<article class="source-card"><div class="source-head"><div><div class="eyebrow">Version ${r.version}.0 · ${fmt(r.created)}</div><h3>${esc(r.title)}</h3><div class="source-meta">${esc(r.id)} · ${r.artifacts.length} artifacts / reports · ${r.trials.length} trial records</div></div><span class="badge amber">External approval pending</span></div><div class="source-bottom"><span class="hint">Owner: ${esc(r.owner)} · No permission change enacted</span><button class="btn small" data-action="export-release" data-id="${r.id}">${icon("download")}Download JSON</button></div></article>`).join("")}`:`<div class="empty"><div class="icon-box">${icon("file")}</div><h3>No review snapshots yet.</h3><p>A snapshot freezes the course contract, all artifacts, source references, evidence, gate results, and owner handoff into a single JSON packet.</p></div>`}`:needCourse());
}
function openModal(title,body,wide=false){const d=document.getElementById("modal");d.classList.toggle("wide",wide);document.getElementById("modalTitle").textContent=title;document.getElementById("modalBody").innerHTML=body;hydrateIcons();if(!d.open)d.showModal()}
function closeModal(){document.getElementById("modal").close()}
function newCourse(){
openModal("Create a capability system",`<p>Start with the academic contract. You will add sources and performance evidence next. Use aliases—not sensitive identities or operational records.</p><form id="newCourseForm"><div class="form-grid">
${inputField("Course title","title","", "A concise title for the capability being developed.", "text",true)}
${inputField("Owner label","owner")}${inputField("Reviewer label","reviewer")}
<div class="field"><label for="newRisk">Risk tier</label><select id="newRisk" name="risk"><option>Low</option><option selected>Moderate</option><option>High</option></select></div>
<div class="field"><label>Release version</label><div class="output-meta" style="margin:0;padding:11px">v1.0 · Draft</div></div>
</div><div class="form-actions"><button class="btn" type="button" data-action="close">Cancel</button><button class="btn primary" type="submit">Create course ${icon("arrow")}</button></div></form>`);
}
function sourceModal(id){
const c=current(),s=c.sources.find(x=>x.id===id)||{};
openModal(id?"Edit source claim":"Register a source claim",`<p>Record one defensible claim. Citation text may reference an authorized document, public page, or manually reviewed NotebookLM source. Review status is a recorded attestation, not a verified signature.</p><form id="sourceForm" data-id="${esc(id||"")}"><div class="form-grid">
${inputField("Source title","title",s.title||"","","text",true)}
${areaField("Full citation / source location","citation",s.citation||"","Include author, document title, publication date, and URL or stable document reference.",true)}
${inputField("Section / page / timestamp","section",s.section||"")}
<div class="field"><label for="accessed">Accessed date</label><input type="date" id="accessed" name="accessed" required max="${today()}" value="${esc(s.accessed||today())}"></div>
${areaField("Supported claim","claim",s.claim||"","Keep wording within the actual source support. Unsupported statements cannot enter the bundle.",true)}
${areaField("Limitations & uncertainty","limitations",s.limitations||"","State the scope, disagreement, and what this source does not establish.",true)}
${inputField("License / authorization basis","license",s.license||"","State the actual basis for reuse; do not assume public means unrestricted.")}
<div class="field"><label for="confidence">Claim confidence</label><select name="confidence" id="confidence">${["High","Moderate","Low"].map(x=>`<option ${s.confidence===x?"selected":""}>${x}</option>`).join("")}</select></div>
</div><label class="check"><input type="checkbox" name="approved" ${s.approved?"checked":""}><span>I have checked the source, claim wording, limitations, and authorization. Record this claim as reviewed for course use.</span></label>
<div class="form-actions"><button class="btn" type="button" data-action="close">Cancel</button><button class="btn primary" type="submit">Save claim</button></div></form>`,true);
}
function trialModal(){
const c=current();
openModal("Record performance evidence",`<p>Record an actual externally executed run. All four critical checks are required to pass; unchecked means failure. Baseline weakness does not itself block release.</p><form id="trialForm"><div class="form-grid">
<div class="field"><label for="trialType">Trial type</label><select name="type" id="trialType"><option value="baseline">Baseline diagnostic</option><option value="lab">Practical lab</option><option value="exam">Practical examination</option><option value="transfer">Unseen transfer</option><option value="retest">Remediation re-test</option></select></div>
${inputField("Run / variant label","label")}
${inputField("Observing reviewer label","reviewer",c.reviewer)}
<div class="field"><label for="remediates">Re-tests a failed run</label><select name="remediates" id="remediates"><option value="">Not a re-test</option>${c.trials.filter(t=>!passRun(t)&&t.type!=="baseline").map(t=>`<option value="${t.id}">${esc(t.type+" · "+t.label)}</option>`).join("")}</select><small class="hint">Required for re-tests; ignored for other trial types.</small></div>
${dims.map((d,i)=>inputField(d+" score","score"+i,"","","number")).join("")}
${areaField("Evidence observations & log reference","evidence","","Describe actual decisions, tool use, faults, recovery, and the non-sensitive location of supporting logs.",true)}
</div><div class="field-label" style="margin-top:18px">Independent critical checks</div>${checks.map((x,i)=>`<label class="check"><input type="checkbox" name="critical${i}"><span>${x}: observed pass in this run</span></label>`).join("")}
<label class="check"><input type="checkbox" name="unseen"><span>For transfer trials: the variant was not available to the learner during preparation, verified through an external process.</span></label>
<div class="alert">${icon("lock")}<span>Trial entries are append-only. Review carefully before saving; a later re-test may resolve a failure but does not erase its record.</span></div>
<div class="form-actions"><button class="btn" type="button" data-action="close">Cancel</button><button class="btn primary" type="submit">Append evidence record</button></div></form>`,true);
}
function generationProblems(c){
if(!isReady(c))return "Complete the capability blueprint first, with equal numbers of outcomes, practice tasks, and assessment criteria.";
if(!c.sources.length||!c.sources.every(validSource))return "Every registered source claim must be reviewed, authorized, fully cited, and accessed within the last 365 days.";
return "";
}
function alignment(c){return lines(c.outcomes).map((o,i)=>`O${i+1}: ${o}\nPractice P${i+1}: ${lines(c.practice)[i]}\nCriterion R${i+1}: ${lines(c.criteria)[i]}`).join("\n\n")}
function sourceBlocks(c){return c.sources.map((s,i)=>`[C${i+1} / ${s.id}] ${s.claim}\nSource: ${s.citation}\nLocation: ${s.section}; accessed: ${s.accessed}\nConfidence: ${s.confidence}. Limitations: ${s.limitations}\nReuse basis: ${s.license}`).join("\n\n")}
function evidenceText(c){return c.trials.length?c.trials.map(t=>`${t.id} | ${t.type} | ${t.label}\nObserved by: ${t.reviewer}; recorded: ${t.created}\nVector [${dims.join(", ")}]: [${t.scores.join(", ")}]\nCritical checks: ${checks.map((x,i)=>x+"="+(t.critical[i]?"pass":"fail")).join("; ")}\nEvidence: ${t.evidence}\nRemediates: ${t.remediates||"none"}; unseen attestation: ${t.unseen?"yes":"no"}`).join("\n\n"):"No performance evidence recorded. Do not infer success or recommend conferral."}
