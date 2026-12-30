"use strict";
function notebookFileName(c){return (c.title||"course").replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"").toLowerCase()||"course"}
function notebookSourcePack(c){
 const artifacts=Object.values(c.artifacts||{}).flat();
 return `# ${c.title} — S/University source pack\n\nGenerated: ${now()}\nCourse ID: ${c.id}\nVersion: ${c.version}.0 · Input revision: ${c.revision}\n\n## Review boundary\n\nThis pack contains the recorded capability contract, source claims, and current local drafts. NotebookLM is a source workspace, not the system of record. Verify generated notes against the original sources before marking imported claims as reviewed.\n\n## Capability contract\n\n- Agent alias: ${c.agent||"Not recorded"}\n- Role: ${c.role||"Not recorded"}\n- Owner: ${c.owner}\n- Reviewer: ${c.reviewer}\n- Risk tier: ${c.risk}\n- Prerequisites: ${c.prerequisites}\n- Permitted tools: ${c.tools}\n- Memory scope: ${c.memory}\n- Authority limits: ${c.authority}\n- Owner approval rule: ${c.approval}\n- Capstone: ${c.capstone}\n\n### Observable alignment\n\n${alignment(c)}\n\n## Source registry\n\n${c.sources.length?c.sources.map((s,i)=>`### C${i+1}: ${s.title}\n\n- Claim ID: ${s.id}\n- Citation: ${s.citation}\n- Location: ${s.section}\n- Accessed: ${s.accessed}\n- Confidence: ${s.confidence}\n- Review status: ${s.approved?"Review recorded":"Unreviewed"}\n- Reuse basis: ${s.license}\n- Limitations: ${s.limitations}\n\n**Claim:** ${s.claim}\n`).join("\n"):"No source claims are recorded yet."}\n\n## Current material drafts\n\n${artifacts.length?artifacts.map(a=>`### ${a.title}\n\n- Artifact ID: ${a.id}\n- Generator: ${a.generatorVersion}\n- Input revision: ${a.inputRevision}\n- Status: ${a.status}\n\n${a.text}\n`).join("\n"):"No material drafts have been generated yet."}\n`;
}
function notebookDownloadPack(c){if(!c)return;download(`${notebookFileName(c)}-notebooklm-source-pack.md`,notebookSourcePack(c),"text/markdown");notify("NotebookLM source pack downloaded. Upload it to your notebook.")}
function notebookOpen(){const opened=window.open(STUDIO_CONFIG.notebookLmUrl,"_blank","noopener,noreferrer");if(opened)opened.opener=null}
function notebookLMModal(c){
 if(!c){openModal("NotebookLM bridge",`<p>Create or select a course first. The source pack will then include its capability contract, source claims, and current drafts.</p><button class="btn primary" data-action="new">${icon("plus")}Create a course</button>`);return}
 openModal("NotebookLM bridge",`<p>Move a clean source pack into NotebookLM, then bring generated notes back for manual source review.</p><div class="steps"><div><strong>1. Download the course pack</strong><p>Markdown includes the capability contract, source provenance, and current drafts.</p><button class="btn primary" data-action="notebook-pack">${icon("download")}Download source pack</button></div><div><strong>2. Add it to NotebookLM</strong><p>Open NotebookLM and upload the downloaded Markdown file as a source.</p><button class="btn" data-action="notebook-open">Open NotebookLM ${icon("arrow")}</button></div><div><strong>3. Import notes for review</strong><p>Paste a note or choose an exported .md/.txt file. Imports stay unreviewed until you verify them.</p><button class="btn" data-action="notebook-import">Import a NotebookLM note</button></div></div><div class="alert">${icon("info")}<span>Personal NotebookLM has no official public API. Direct API syncing requires Gemini Notebook Enterprise and its licenses. <a href="${STUDIO_CONFIG.notebookLmEnterpriseDocs}" target="_blank" rel="noopener noreferrer">Enterprise API documentation ↗</a></span></div>`,true);
}
function notebookImportModal(c){
 if(!c)return;
 openModal("Import a NotebookLM note",`<p>The note enters the source registry as <strong>unreviewed</strong>. Check its claims and original citations before approving it for course use.</p><form id="notebookImportForm"><div class="form-grid">
 ${inputField("Note title","title","","NotebookLM note or source topic","text",true)}
 ${areaField("Citation / original source location","citation","","Name the NotebookLM notebook and the original source citations. Do not treat NotebookLM itself as the primary evidence.",true)}
 ${inputField("Section / note reference","section","","Generated note")}
 ${areaField("NotebookLM note","noteContent","","Paste the note here, or choose a Markdown/text file below.",true)}
 <div class="field full"><label for="notebookFile">Optional .md or .txt export</label><input id="notebookFile" type="file" accept=".md,.markdown,.txt,text/markdown,text/plain"><small class="hint">The file is read only in this browser and is not uploaded automatically.</small></div>
 ${areaField("Limitations & verification required","limitations","","AI-generated synthesis; verify every claim and citation against the original sources before approval.",true)}
 ${inputField("Reuse / authorization basis","license","","Review required; no reuse authorization inferred")}
 </div><div class="form-actions"><button class="btn" type="button" data-action="close">Cancel</button><button class="btn primary" type="submit">Import as unreviewed claim</button></div></form>`,true);
}
async function notebookReadFile(file){
 if(!file)return;
 if(file.size>250000)throw new Error("Choose a note smaller than 250 KB, or paste the relevant section.");
 const text=await file.text();if(text.length>12000)throw new Error("Choose a note under 12,000 characters, or paste the relevant section.");
 const field=document.getElementById("f_noteContent");if(field)field.value=text;
}
function notebookImportedClaim(c,v){
 const t=now();
 return {id:uid("CLM"),contract:"SourceClaim",courseId:c.id,courseVersion:c.version,generator:"notebooklm-manual-import",generatorVersion:"1.0.0",owner:c.owner,reviewer:c.reviewer,riskTier:c.risk,created:t,updated:t,supersedes:null,revisionId:uid("CLMREV"),status:"unreviewed",sourceReferences:[v("citation")],title:v("title"),citation:v("citation"),section:v("section"),accessed:today(),claim:v("noteContent"),limitations:v("limitations"),license:v("license"),confidence:"Low",approved:false};
}
