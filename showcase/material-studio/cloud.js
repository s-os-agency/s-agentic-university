"use strict";
const CLOUD_SESSION_KEY="su-studio-cloud-session-v1";
let cloudSession=null,cloudUser=null,cloudRevision=0,cloudUpdatedAt=null,cloudSaveTimer=null,cloudBusy=false,cloudQueued=false,cloudReady=false,cloudSuppress=false;
function cloudText(message){const el=document.getElementById("cloudStatus");if(el)el.innerHTML='<span class="dot"></span>'+esc(message)}
function cloudProblem(message){cloudText("Cloud needs attention");const el=document.getElementById("runtimeNotice");if(el)el.textContent=message+" Your local work is unaffected."}
function cloudError(error){return error?.message||"The cloud request failed."}
async function cloudResponse(response){
 const text=await response.text();let data=null;if(text){try{data=JSON.parse(text)}catch{data=text}}
 if(!response.ok){const message=data?.error_description||data?.msg||data?.message||data?.error||`Cloud request failed (${response.status}).`;const error=new Error(message);error.status=response.status;throw error}
 return data;
}
function cloudSaveSession(session){
 cloudSession=session;
 try{if(session)localStorage.setItem(CLOUD_SESSION_KEY,JSON.stringify(session));else localStorage.removeItem(CLOUD_SESSION_KEY)}catch{}
}
function cloudReadSession(){
 try{const raw=localStorage.getItem(CLOUD_SESSION_KEY);cloudSession=raw?JSON.parse(raw):null}catch{cloudSession=null}
 const params=new URLSearchParams(location.hash.replace(/^#/,""));
 if(params.get("access_token")){
  const expiresIn=Number(params.get("expires_in"))||3600;
  cloudSaveSession({access_token:params.get("access_token"),refresh_token:params.get("refresh_token"),expires_at:Math.floor(Date.now()/1000)+expiresIn,token_type:params.get("token_type")||"bearer"});
  history.replaceState(null,"",location.pathname+location.search);
 }
}
async function cloudRefresh(){
 if(!cloudSession?.refresh_token)throw new Error("Your cloud session has expired. Sign in again.");
 const response=await fetch(`${STUDIO_CONFIG.supabaseUrl}/auth/v1/token?grant_type=refresh_token`,{method:"POST",headers:{apikey:STUDIO_CONFIG.supabasePublishableKey,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:cloudSession.refresh_token})});
 const data=await cloudResponse(response);
 cloudSaveSession({access_token:data.access_token,refresh_token:data.refresh_token||cloudSession.refresh_token,expires_at:Math.floor(Date.now()/1000)+(Number(data.expires_in)||3600),token_type:data.token_type||"bearer"});
}
async function cloudRequest(path,options={},canRetry=true){
 if(cloudSession&&cloudSession.expires_at&&cloudSession.expires_at<=Math.floor(Date.now()/1000)+30)await cloudRefresh();
 const headers={apikey:STUDIO_CONFIG.supabasePublishableKey,"Content-Type":"application/json",...(options.headers||{})};
 if(cloudSession?.access_token)headers.Authorization=`Bearer ${cloudSession.access_token}`;
 let response=await fetch(`${STUDIO_CONFIG.supabaseUrl}${path}`,{...options,headers});
 if(response.status===401&&canRetry&&cloudSession?.refresh_token){await cloudRefresh();return cloudRequest(path,options,false)}
 return cloudResponse(response);
}
async function cloudRemote(){
 const rows=await cloudRequest(`/rest/v1/university_material_studio_workspaces?select=user_id,workspace,revision,updated_at&user_id=eq.${encodeURIComponent(cloudUser.id)}&limit=1`);
 return Array.isArray(rows)&&rows.length?rows[0]:null;
}
function cloudValidWorkspace(workspace){return workspace&&workspace.schema===state.schema&&Array.isArray(workspace.courses)}
function cloudFingerprint(value){
 if(Array.isArray(value))return "["+value.map(cloudFingerprint).join(",")+"]";
 if(value&&typeof value==="object")return "{"+Object.keys(value).sort().map(key=>JSON.stringify(key)+":"+cloudFingerprint(value[key])).join(",")+"}";
 return JSON.stringify(value);
}
function cloudApplyRemote(row){
 if(!cloudValidWorkspace(row.workspace))throw new Error("The cloud workspace has an incompatible format. Your local copy was not changed.");
 cloudSuppress=true;state=row.workspace;persist();cloudSuppress=false;
 cloudRevision=Number(row.revision)||0;cloudUpdatedAt=row.updated_at||null;cloudReady=true;render();cloudText("Cloud synced");
}
function cloudConflict(row){
 openModal("Choose which workspace to keep",`<p>The cloud has a newer or different workspace. Nothing has been overwritten.</p><div class="connection-grid"><section class="panel"><h3>This browser</h3><p class="panel-intro">${state.courses.length} course${state.courses.length===1?"":"s"}. Keep this copy and replace the cloud revision.</p><button class="btn" data-action="cloud-use-local">Keep this browser</button></section><section class="panel"><h3>Cloud revision ${esc(row.revision)}</h3><p class="panel-intro">${row.workspace?.courses?.length||0} course${row.workspace?.courses?.length===1?"":"s"} · Updated ${row.updated_at?fmt(row.updated_at):"recently"}. Replace this browser's workspace.</p><button class="btn primary" data-action="cloud-use-remote">Use cloud copy</button></section></div>`,true);
}
async function cloudSave(force=false){
 if(!cloudUser||cloudSuppress||!cloudReady)return false;
 if(cloudBusy){cloudQueued=true;return false}
 cloudBusy=true;cloudText("Saving to cloud…");
 try{
  if(!force){
   const remote=await cloudRemote();
   if(remote&&Number(remote.revision)>cloudRevision){cloudRevision=Number(remote.revision)||0;cloudUpdatedAt=remote.updated_at;cloudReady=false;cloudQueued=false;cloudConflict(remote);cloudText("Review cloud changes");return false}
  }
  const next=cloudRevision+1,updated=new Date().toISOString();
  const rows=await cloudRequest("/rest/v1/university_material_studio_workspaces?on_conflict=user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=representation"},body:JSON.stringify({user_id:cloudUser.id,workspace:state,revision:next,updated_at:updated})});
  const saved=Array.isArray(rows)?rows[0]:rows;cloudRevision=Number(saved?.revision)||next;cloudUpdatedAt=saved?.updated_at||updated;cloudText("Cloud synced");
  const notice=document.getElementById("runtimeNotice");if(notice)notice.textContent="";return true;
 }catch(error){cloudProblem(cloudError(error));return false}
 finally{cloudBusy=false;if(cloudQueued){cloudQueued=false;cloudScheduleSave()}}
}
function cloudScheduleSave(){
 if(!cloudUser||cloudSuppress||!cloudReady)return;
 clearTimeout(cloudSaveTimer);cloudText("Changes pending");cloudSaveTimer=setTimeout(()=>cloudSave(),1200);
}
async function cloudInitialRestore(){
 if(!cloudUser)return;
 cloudText("Checking cloud…");
 try{
  const row=await cloudRemote();
  if(!row){cloudReady=true;cloudText("Cloud connected");if(state.courses.length)await cloudSave();return}
  cloudRevision=Number(row.revision)||0;cloudUpdatedAt=row.updated_at||null;cloudReady=true;
  if(!state.courses.length&&row.workspace?.courses?.length){cloudApplyRemote(row);return}
  if(cloudFingerprint(row.workspace)!==cloudFingerprint(state)){cloudReady=false;cloudConflict(row);cloudText("Review cloud changes");return}
  cloudText("Cloud synced");
 }catch(error){cloudReady=false;cloudProblem(cloudError(error))}
}
async function cloudBootstrap(){
 cloudReadSession();
 if(!cloudSession){cloudText("Local · Cloud off");return}
 try{
  cloudUser=await cloudRequest("/auth/v1/user");cloudText("Cloud connected");await cloudInitialRestore();
 }catch(error){
  cloudUser=null;cloudReady=false;
  if(error.status===400||error.status===401){cloudSaveSession(null);cloudProblem("Your cloud session has expired. Sign in again when you are ready.")}
  else cloudProblem("Cloud is unavailable right now. Your sign-in session is kept for the next visit.");
 }
}
async function cloudSendMagicLink(email){
 const response=await fetch(`${STUDIO_CONFIG.supabaseUrl}/auth/v1/otp`,{method:"POST",headers:{apikey:STUDIO_CONFIG.supabasePublishableKey,"Content-Type":"application/json"},body:JSON.stringify({email,options:{emailRedirectTo:location.href.split("#")[0]}})});
 return cloudResponse(response);
}
function cloudModal(){
 if(!cloudUser){
  openModal("Connect your cloud workspace",`<p>Use an email magic link to sync this workspace across devices. Guests can keep working locally without signing in.</p><div class="alert info">${icon("lock")}<span>Your courses stay private to your account. No anonymous read access is allowed.</span></div><form id="cloudSignInForm"><div class="field full"><label for="cloudEmail">Email address</label><input id="cloudEmail" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"></div><div class="form-actions"><button class="btn" type="button" data-action="close">Not now</button><button class="btn primary" type="submit">Email me a sign-in link ${icon("arrow")}</button></div></form><p class="hint">Cloud availability depends on the S/Agency Supabase project. Local drafts and exports do not require it.</p>`);
  return;
 }
 openModal("Cloud workspace",`<p>Signed in as <strong>${esc(cloudUser.email||"your account")}</strong>. Local changes sync automatically after a short pause.</p><div class="connection-status"><span class="dot"></span><div><strong>${cloudUpdatedAt?"Last cloud save "+fmt(cloudUpdatedAt):"Cloud connected"}</strong><small>Revision ${cloudRevision} · Only this account can read or change the workspace.</small></div></div><div class="inline-actions"><button class="btn primary" data-action="cloud-sync">${icon("check")}Sync now</button><button class="btn" data-action="cloud-download">Download cloud copy</button><button class="btn" data-action="cloud-signout">Sign out</button></div><details><summary>Cloud storage controls</summary><div><p class="panel-intro">Deleting the cloud copy does not delete this browser's workspace. Export a backup first if you need one.</p><button class="btn danger" data-action="cloud-delete">Delete cloud copy</button></div></details>`);
}
async function cloudSyncNow(){if(!cloudReady)await cloudInitialRestore();else await cloudSave();if(cloudReady)cloudModal()}
async function cloudDownloadLatest(){
 try{const row=await cloudRemote();if(!row)return notify("No cloud workspace exists yet.","info");if(state.courses.length&&!confirm("Replace this browser's workspace with the cloud copy? Export first if you need the local version."))return;cloudApplyRemote(row);closeModal();saved("Cloud workspace downloaded.")}catch(error){cloudProblem(cloudError(error))}
}
async function cloudUseRemote(){try{const row=await cloudRemote();if(!row)throw new Error("The cloud copy is no longer available.");cloudApplyRemote(row);closeModal();saved("Cloud workspace restored.")}catch(error){cloudProblem(cloudError(error))}}
async function cloudUseLocal(){closeModal();cloudReady=true;const savedToCloud=await cloudSave(true);saved(savedToCloud?"This browser's workspace is now the current cloud copy.":"This browser's workspace is unchanged. The cloud save is still pending.")}
async function cloudSignOut(){try{await cloudRequest("/auth/v1/logout",{method:"POST"})}catch{}clearTimeout(cloudSaveTimer);cloudUser=null;cloudReady=false;cloudSaveSession(null);closeModal();cloudText("Local · Cloud off");notify("Signed out of cloud sync. Your local workspace is unchanged.")}
async function cloudDeleteCopy(){
 if(!confirm("Delete only the cloud workspace? This browser's copy will remain."))return;
 try{await cloudRequest(`/rest/v1/university_material_studio_workspaces?user_id=eq.${encodeURIComponent(cloudUser.id)}`,{method:"DELETE"});clearTimeout(cloudSaveTimer);cloudRevision=0;cloudUpdatedAt=null;cloudReady=false;cloudText("Cloud copy deleted");closeModal();notify("Cloud copy deleted. Local work is unchanged. Sync now if you want to create a new cloud copy.")}catch(error){cloudProblem(cloudError(error))}
}
