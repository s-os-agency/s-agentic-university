function draftModule(c,id){
 const prev=c.artifacts[id]||[];
 c.artifacts[id]=generateContent(id,c).map((a,i)=>({
 id:uid("ART"),contract:"MaterialArtifact",courseId:c.id,courseVersion:c.version,
 generator:id,generatorVersion:"su-deterministic/1.0.0",sourceReferences:c.sources.map(s=>s.id),
 owner:c.owner,reviewer:c.reviewer,riskTier:c.risk,status:"draft-for-review",
 created:now(),updated:now(),supersedes:prev[i]?.id||null,inputRevision:c.revision,...a
 }));
 if(prev.length)c.history.push(...prev.map(a=>({...a,status:"superseded"})));
 c.updated=now();
}
function draftAll(){
const c=current();if(!c)return newCourse();const err=generationProblems(c);if(err){notify(err,"error");go(!isReady(c)?"blueprint":"sources");return}
generators.forEach(g=>draftModule(c,g.id));persist();render();saved("Ten bundle artifacts and the faculty QA report have been drafted from the current inputs.");
emit("course_bundle_drafted",{course_id:c.id,version:c.version,revision:c.revision,artifact_count:11});
}
function generatorModal(id,tab=0){
const c=current();if(!c)return newCourse();
const g=generators.find(x=>x.id===id),arts=c.artifacts[id]||[],a=arts[tab],err=generationProblems(c);
openModal(g.title+" Generator",`
<p>${g.desc} This generator assembles structured materials from your recorded contract and reviewed claims; it does not call an AI service.</p>
${err?`<div class="alert">${icon("info")}<span>${esc(err)}</span></div>`:""}
${arts.length?`<div class="tabs">${arts.map((x,i)=>`<button class="btn small ${tab===i?"active":""}" data-action="artifact-tab" data-id="${id}" data-index="${i}">${esc(x.title)}</button>`).join("")}</div>
<div class="output-meta">${esc(a.id)} · v${a.courseVersion}.0 · Input revision ${a.inputRevision} · ${artFresh(c,a)?"Current draft":"Stale — inputs have changed"}<br>Owner: ${esc(a.owner)} · Reviewer: ${esc(a.reviewer)} · ${esc(a.riskTier)} risk · ${a.generatorVersion}<br>Supersedes: ${esc(a.supersedes||"none")} · Created ${fmt(a.created)}</div><pre class="artifact">${esc(a.text)}</pre>`:
`<div class="empty" style="padding:28px"><div class="icon-box">${icon(g.icon)}</div><h3>No draft generated yet.</h3><p>${g.outputs?`${g.outputs} artifact${g.outputs>1?"s":""} will be assembled with provenance and stable IDs.`:"An alignment and provenance report will be assembled from the current workspace."}</p></div>`}
<div class="artifact-actions"><div>${a?`<button class="btn" data-action="download-artifact" data-id="${id}" data-index="${tab}">${icon("download")}Download text</button>`:""}</div><button class="btn primary" data-action="draft-one" data-id="${id}" ${err?"disabled":""}>${icon("spark")}${arts.length?"Regenerate":"Generate draft"}</button></div>`,true);
}
function download(filename,text,type="application/json"){
const b=new Blob([text],{type}),url=URL.createObjectURL(b),a=document.createElement("a");
a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function releaseSnapshot(){
 const c=current();if(!c||!gates(c).every(g=>g[1]))return notify("The review packet is blocked. Complete all current quality gates first.","error");
 if(c.releases.some(r=>r.version===c.version))return notify("Create a new course version before taking another snapshot.","error");
 const ds=delta(c);
 const r=JSON.parse(JSON.stringify({
 schema:"s-university-review-packet/1",contract:"CourseRelease",id:uid("REL"),courseId:c.id,title:c.title,version:c.version,revision:c.revision,created:now(),updated:now(),owner:c.owner,reviewer:c.reviewer,riskTier:c.risk,status:"pending-external-review",
 generatorVersion:"su-deterministic/1.0.0",supersedes:c.releases.at(-1)?.id||null,sourceReferences:c.sources.map(s=>s.id),
 capabilityBlueprint:Object.fromEntries(Object.entries(c).filter(([k])=>!["artifacts","history","sources","trials","releases"].includes(k))),
 sources:c.sources,artifacts:Object.values(c.artifacts).flat(),supersededArtifacts:c.history,trials:c.trials,
 capabilityDelta:{contract:"CapabilityDelta",dimensions:ds,baselineCount:c.trials.filter(t=>t.type==="baseline").length,practicalCount:practical(c).length,method:"All recorded practical means minus baseline means; failed trials retained.",limitations:"Externally executed, manually entered evidence; no identity or log verification."},
 qualityGates:gates(c).map(([name,pass,rule])=>({name,pass,rule})),
 conferralDecision:{contract:"ConferralDecision",status:"pending-external-decision",ownerApprovalRequired:true,permissionChangesApplied:[],identityVerified:false,passportVerified:false},
 reproducibility:{inputs:"Included in capabilityBlueprint, sources, and trials",algorithm:"su-deterministic/1.0.0",renderedArtifactsIncluded:true,integrity:"Local snapshot, not a signed or tamper-proof record"}
 }));
 c.releases.push(r);persist();render();saved("A local review snapshot was created. External approval remains pending.");
 emit("course_review_packet_created",{course_id:c.id,release_id:r.id,version:r.version,permission_activation:"not_performed"});
}
function standardModal(){
openModal("The Case–Lab–Viva standard",`<div class="eyebrow">S/ Executive Scholar</div><h2>Evidence-bearing capability systems.</h2><p class="panel-intro">The academic unit moves from approved source to observable performance, defensible judgment, and owner-controlled review.</p><pre class="artifact">Source basis → capability outcome → decision case → guided practice → live simulation → structured assessment → remediation → viva/conferral evidence
TEN REQUIRED BUNDLE ARTIFACTS
01  Course Blueprint
02  Source & Claim Registry
03  Learner Scholar Note
04  Decision Case + exhibits
05  Lab/Simulation Pack
06  Assessment + rubric + holdout variants
07  Remediation Pack
08  Faculty Teaching Note
09  Evidence Manifest
10  Registrar/Passport handoff contract
A faculty QA report accompanies the bundle.
HOUSE STANDARD
Precise, confident, concise, and evidence-backed. Participant-centered decisions. Explicit limits on tools, memory, authority, and risk. No borrowed institutional branding.
WHAT THIS STUDIO DOES
Assembles deterministic, source-grounded drafts from your inputs.
Records non-sensitive local evidence and reviewer attestations.
Calculates observed deltas and enforces local review-packet gates.
Preserves versioned artifacts, lineage, and downloadable snapshots.
WHAT REQUIRES AN EXTERNAL PROCESS
Identity, admission, owner and Passport verification.
Source verification and semantic claim checking.
AI authoring or direct NotebookLM API access.
Actual agent execution and secure holdout delivery.
Authenticated faculty approval, certification, and permission activation.
SECURITY & PERSISTENCE
This is a personal drafting tool, not a registrar or an access-control system. Local records are editable by the device holder and are not cryptographically signed. Optional cloud workspaces are private to the signed-in account when the service is available. Use only non-sensitive data and export regular backups.</pre>`,true);
}
document.addEventListener("click",e=>{
const el=e.target.closest("[data-action],[data-page]");if(!el)return;
if(el.dataset.page){go(el.dataset.page);return}
const action=el.dataset.action,id=el.dataset.id,c=current();
switch(action){
case "menu":{const open=document.getElementById("sidebar").classList.toggle("open");document.getElementById("menuButton").setAttribute("aria-expanded",String(open));break}
case "close":closeModal();break;
case "new":newCourse();break;
case "standard":standardModal();break;
case "cloud":cloudModal();break;
case "cloud-sync":cloudSyncNow();break;
case "cloud-download":cloudDownloadLatest();break;
case "cloud-use-remote":cloudUseRemote();break;
case "cloud-use-local":cloudUseLocal();break;
case "cloud-signout":cloudSignOut();break;
case "cloud-delete":cloudDeleteCopy();break;
case "notebooklm":notebookLMModal(c);break;
case "notebook-pack":notebookDownloadPack(c);break;
case "notebook-open":notebookOpen();break;
case "notebook-import":notebookImportModal(c);break;
case "add-source":if(c)sourceModal();break;
case "edit-source":sourceModal(id);break;
case "delete-source":if(confirm("Remove this claim from the active registry? Current drafts will become stale; prior artifact and release snapshots are retained.")){mutate(c,()=>{c.sources=c.sources.filter(s=>s.id!==id)});render();saved("The claim was removed from the active source registry.")}break;
case "add-trial":if(c)trialModal();break;
case "generator":generatorModal(id);break;
case "artifact-tab":generatorModal(id,Number(el.dataset.index));break;
case "draft-one":{const err=generationProblems(c);if(err)return notify(err,"error");draftModule(c,id);persist();render();generatorModal(id);emit("material_artifact_drafted",{course_id:c.id,generator:id,version:c.version});break}
case "generate-all":draftAll();break;
case "download-artifact":{const a=c.artifacts[id][Number(el.dataset.index)];download(a.title.replace(/[^a-z0-9]+/gi,"-")+".txt",JSON.stringify({...a,text:undefined},null,2)+"\n\n"+a.text,"text/plain");break}
case "backup":download("s-university-workspace-"+today()+".json",JSON.stringify({...state,exportedAt:now()},null,2));break;
case "snapshot":releaseSnapshot();break;
case "export-release":{const r=c.releases.find(x=>x.id===id);download("S-University-v"+r.version+"-"+r.id+".json",JSON.stringify(r,null,2));break}
case "next-version":if(confirm("Start the next course version? Existing snapshots remain unchanged. Current inputs and evidence are retained for review, while drafts and faculty attestations must be refreshed.")){mutate(c,()=>{c.version++;c.review={conclusion:""};c.history.push(...Object.values(c.artifacts).flat().map(a=>({...a,status:"superseded"})));c.artifacts={}});go("blueprint");saved("The next course version is open. Review retained evidence for continued relevance before regenerating.")}break;
}
});
document.addEventListener("change",async e=>{
if(e.target.id==="courseSelect"){state.selected=e.target.value;persist();render();return}
if(e.target.id==="notebookFile"){try{await notebookReadFile(e.target.files?.[0])}catch(error){notify(error.message||"The note file could not be read.","error");e.target.value=""}}
});
document.addEventListener("submit",async e=>{
const f=e.target;if(!["newCourseForm","blueprintForm","sourceForm","trialForm","qaForm","cloudSignInForm","notebookImportForm"].includes(f.id))return;
e.preventDefault();if(!f.reportValidity())return;
const fd=new FormData(f),v=k=>String(fd.get(k)||"").trim(),c=current();
const reject=msg=>{let box=f.querySelector(".form-error");if(!box){box=document.createElement("div");box.className="alert error form-error";box.setAttribute("role","alert");f.prepend(box)}box.textContent=msg;box.scrollIntoView({block:"nearest"})};
if([...f.querySelectorAll("[required]")].some(el=>!el.value.trim()))return reject("Please complete each required field with meaningful, non-blank text.");
if(f.id==="cloudSignInForm"){
const email=v("email"),button=f.querySelector('[type="submit"]');button.disabled=true;
try{await cloudSendMagicLink(email);openModal("Check your email",`<p>A sign-in link was sent to <strong>${esc(email)}</strong>. Open it in this browser to connect your private workspace.</p><div class="alert info">${icon("info")}<span>Your local work stays on this device while you wait. If the cloud has a different copy, you will choose which one to keep.</span></div><div class="form-actions"><button class="btn primary" data-action="close">Back to the Studio</button></div>`)}catch(error){button.disabled=false;reject(cloudError(error))}return;
}
if(f.id==="notebookImportForm"){
const s=notebookImportedClaim(c,v);mutate(c,()=>c.sources.push(s));closeModal();go("sources");saved("NotebookLM note imported as an unreviewed claim. Verify its original citations before approval.");return;
}
if(f.id==="newCourseForm"){
const t=now(),course={id:uid("CRS"),contract:"CapabilityBlueprint",title:v("title"),owner:v("owner"),reviewer:v("reviewer"),risk:v("risk"),version:1,revision:1,created:t,updated:t,agent:"",role:"",rank:"",tools:"",memory:"",authority:"",approval:"",prerequisites:"",outcomes:"",practice:"",criteria:"",capstone:"",transfer:"",sources:[],trials:[],artifacts:{},history:[],releases:[],review:{conclusion:""}};
state.courses.push(course);state.selected=course.id;persist();closeModal();go("blueprint");saved("Course created. Define the capability and authority contract next.");emit("course_created",{course_id:course.id,risk_tier:course.risk});return;
}
if(f.id==="blueprintForm"){
if(lines(v("outcomes")).length!==lines(v("practice")).length||lines(v("outcomes")).length!==lines(v("criteria")).length)return reject("Each outcome needs exactly one practice task and one criterion. Enter equal numbers of non-empty lines.");
mutate(c,()=>{["title","owner","reviewer","agent","role","rank","tools","memory","authority","approval","capstone","transfer","prerequisites","outcomes","practice","criteria","risk"].forEach(k=>c[k]=v(k))});render();saved("Capability contract saved. Prior drafts must be refreshed.");emit("capability_blueprint_saved",{course_id:c.id,revision:c.revision,outcome_count:lines(c.outcomes).length});return;
}
if(f.id==="sourceForm"){
if(!v("accessed")||!Number.isFinite(new Date(v("accessed")).getTime())||v("accessed")>today())return reject("Choose a valid access date that is not in the future.");
const old=c.sources.find(s=>s.id===f.dataset.id),t=now();
const s={id:old?.id||uid("CLM"),contract:"SourceClaim",courseId:c.id,courseVersion:c.version,generator:"manual-source-registry",generatorVersion:"1.0.0",owner:c.owner,reviewer:c.reviewer,riskTier:c.risk,created:old?.created||t,updated:t,supersedes:old?.revisionId||null,revisionId:uid("CLMREV"),status:fd.has("approved")?"review-recorded":"unreviewed",sourceReferences:[v("citation")],...Object.fromEntries(["title","citation","section","accessed","claim","limitations","license","confidence"].map(k=>[k,v(k)])),approved:fd.has("approved")};
mutate(c,()=>{if(old){c.history.push({...old,status:"superseded"});c.sources[c.sources.indexOf(old)]=s}else c.sources.push(s)});closeModal();render();saved("Source claim saved with its provenance and review status.");emit("source_claim_recorded",{course_id:c.id,claim_id:s.id,review_recorded:s.approved});return;
}
if(f.id==="trialForm"){
const scores=dims.map((d,i)=>Number(v("score"+i)));
if(scores.some(n=>!Number.isFinite(n)||n<0||n>100))return reject("Each capability score must be a number from 0 to 100.");
if(v("type")==="retest"&&!v("remediates"))return reject("A re-test must reference a previously failed run.");
const t={id:uid("RUN"),contract:"SimulationRun",courseId:c.id,courseVersion:c.version,generator:"manual-evidence-ledger",generatorVersion:"1.0.0",owner:c.owner,reviewer:v("reviewer"),riskTier:c.risk,status:"observed-record",created:now(),updated:now(),supersedes:null,sourceReferences:c.sources.map(s=>s.id),type:v("type"),label:v("label"),scores,critical:checks.map((x,i)=>fd.has("critical"+i)),evidence:v("evidence"),unseen:fd.has("unseen"),remediates:v("type")==="retest"?v("remediates"):null};
mutate(c,()=>c.trials.push(t));closeModal();render();saved("The trial record was appended. Original evidence is retained.");emit("performance_trial_recorded",{course_id:c.id,run_id:t.id,type:t.type,critical_pass:t.critical.every(Boolean)});return;
}
if(f.id==="qaForm"){
mutate(c,()=>{c.review={...Object.fromEntries(Object.keys(qaLabels).map(k=>[k,fd.has(k)])),conclusion:v("conclusion"),reviewer:c.reviewer,recordedAt:now()}});render();saved("Reviewer attestation saved. Regenerate the bundle to include this conclusion.");emit("faculty_review_recorded",{course_id:c.id,revision:c.revision});return;
}
});
document.getElementById("modal").addEventListener("click",e=>{if(e.target.id==="modal"){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
hydrateIcons();render();
if(!storageOK)notify("Browser storage could not be loaded. Work is available in this tab, but may not persist. Export regularly; existing unreadable storage has not been cleared.","error");
cloudBootstrap();
