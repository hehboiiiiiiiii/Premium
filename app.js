const $ = (s) => document.querySelector(s);
const state = { videos: [], current: null, page: "Home", query: "popular videos", history: read("premium-history", []), later: read("premium-later", []), liked: read("premium-liked", []), theme: read("premium-theme", "dark") };
function read(k, fallback){try{return JSON.parse(localStorage.getItem(k)) ?? fallback}catch{return fallback}}
function save(k,v){localStorage.setItem(k,JSON.stringify(v))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function setTheme(){document.body.classList.toggle("light",state.theme==="light");save("premium-theme",state.theme)}
setTheme();

async function searchVideos(q){
  state.query=q; $("#pageTitle").textContent=q==="popular videos"?"Recommended for you":`Results for “${q}”`;
  $("#pageSubtitle").textContent="Videos discovered through the official YouTube Data API.";
  $("#notice").classList.add("hidden"); $("#emptyState").classList.add("hidden");
  $("#videoGrid").innerHTML='<p class="loading">Loading videos…</p>';
  try{
    const res=await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    const data=await res.json();
    if(!res.ok) throw new Error(data.error || "Search is unavailable.");
    state.videos=data.items||[]; render(state.videos);
  }catch(e){
    $("#videoGrid").innerHTML="";
    $("#notice").textContent=e.message+" Add your YouTube API key as a Cloudflare Pages secret named YOUTUBE_API_KEY, then redeploy.";
    $("#notice").classList.remove("hidden"); $("#emptyState").classList.remove("hidden");
  }
}
function render(items){
  const grid=$("#videoGrid"); grid.innerHTML="";
  if(!items.length){$("#emptyState").classList.remove("hidden");return}
  $("#emptyState").classList.add("hidden");
  for(const v of items){
    const id=v.id, title=v.title||"Untitled video", channel=v.channelTitle||"YouTube creator";
    const card=document.createElement("article"); card.className="video-card";
    card.innerHTML=`<div class="thumb-wrap"><img loading="lazy" src="${escapeHTML(v.thumbnail||`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`)}" alt="${escapeHTML(title)}"></div><div class="video-meta"><div class="channel-dot">${escapeHTML(channel.slice(0,1).toUpperCase())}</div><div><p class="video-title">${escapeHTML(title)}</p><p class="video-channel">${escapeHTML(channel)}</p><p class="video-stats">${escapeHTML(new Date(v.publishedAt||Date.now()).toLocaleDateString())}</p></div></div>`;
    card.addEventListener("click",()=>openPlayer(v)); grid.appendChild(card);
  }
}
function openPlayer(v){
  state.current=v; $("#playerTitle").textContent=v.title; $("#playerChannel").textContent=v.channelTitle;
  $("#playerFrame").src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0`;
  $("#playerOverlay").classList.remove("hidden");
  state.history=[v,...state.history.filter(x=>x.id!==v.id)].slice(0,100);save("premium-history",state.history);
  updatePlayerButtons();
}
function closePlayer(){$("#playerFrame").src="";$("#playerOverlay").classList.add("hidden")}
function updatePlayerButtons(){const id=state.current?.id;$("#likeBtn").textContent=state.liked.some(v=>v.id===id)?"♥ Liked":"♡ Like";$("#laterBtn").textContent=state.later.some(v=>v.id===id)?"✓ Saved":"◷ Watch later"}
function addTo(list,key){if(!state.current)return;const id=state.current.id;const exists=list.some(v=>v.id===id);const next=exists?list.filter(v=>v.id!==id):[state.current,...list];if(key==="liked"){state.liked=next;save("premium-liked",next)}else{state.later=next;save("premium-later",next)}updatePlayerButtons();toast(exists?"Removed":"Saved")}
function showPage(page){
  state.page=page;$("#pageTitle").textContent=page;$("#pageSubtitle").textContent="";
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  $("#sidebar").classList.remove("open");$("#chips").classList.toggle("hidden",!["Home","Trending","Music","Gaming"].includes(page));
  if(page==="Home")searchVideos("popular videos");
  else if(page==="Trending")searchVideos("trending videos");
  else if(page==="Music")searchVideos("popular music videos");
  else if(page==="Gaming")searchVideos("popular gaming videos");
  else if(page==="Shorts")searchVideos("YouTube shorts");
  else if(page==="History")renderLocal(state.history);
  else if(page==="Watch Later")renderLocal(state.later);
  else if(page==="Liked Videos")renderLocal(state.liked);
  else if(page==="Subscriptions"||page==="Playlists"||page==="Your Videos") {$("#videoGrid").innerHTML="";$("#emptyState").classList.remove("hidden");$("#emptyState").textContent=page==="Subscriptions"?"Channel subscriptions require a connected YouTube account and supported OAuth setup.":"This feature needs an account or creator integration; local video saving is available now."}
  else if(page==="Settings") {$("#videoGrid").innerHTML='<div class="settings-card"><h3>Settings</h3><p>Theme: '+state.theme+'</p><button class="action-btn" id="settingsTheme">Toggle light/dark theme</button><p>Saved videos and history are stored on this device.</p><h3>Install Premium on your phone</h3><p><b>iPhone:</b> Open this website in Safari, tap the Share button, scroll down and choose <b>Add to Home Screen</b>. Turn on <b>Open as Web App</b> if shown, then tap Add.</p><p><b>Android:</b> Open the website in Chrome, tap the three-dot menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p><p>After installation, Premium opens in its own app-style window. An internet connection is still needed for video search and streaming.</p><button class="action-btn" id="clearHistory">Clear watch history</button></div>';$("#emptyState").classList.add("hidden");$("#settingsTheme").onclick=toggleTheme;$("#clearHistory").onclick=()=>{state.history=[];save("premium-history",[]);toast("History cleared")}}
}
function renderLocal(items){$("#videoGrid").innerHTML="";$("#pageSubtitle").textContent="Saved on this device.";render(items)}
function toggleTheme(){state.theme=state.theme==="dark"?"light":"dark";setTheme()}
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();const q=$("#searchInput").value.trim();if(q)showSearch(q)});
function showSearch(q){$("#chips").classList.add("hidden");$("#pageTitle").textContent=`Results for “${q}”`;$("#pageSubtitle").textContent="Search results";$("#sidebar").classList.remove("open");searchVideos(q)}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll(".brand").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();showPage("Home")}));
document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");searchVideos(b.dataset.query)}));
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
$("#themeBtn").onclick=toggleTheme;$("#profileBtn").onclick=()=>toast("For private accounts, protect this site with Cloudflare Access.");
$("#refreshBtn").onclick=()=>searchVideos(state.query);
$("#closePlayer").onclick=closePlayer;$("#playerOverlay").addEventListener("click",e=>{if(e.target.id==="playerOverlay")closePlayer()});
$("#likeBtn").onclick=()=>addTo(state.liked,"liked");$("#laterBtn").onclick=()=>addTo(state.later,"later");
$("#shareBtn").onclick=async()=>{if(!state.current)return;const url=`https://www.youtube.com/watch?v=${state.current.id}`;if(navigator.share){try{await navigator.share({title:state.current.title,url})}catch{}}else{await navigator.clipboard.writeText(url);toast("Link copied")}};
$("#copyBtn").onclick=async()=>{if(!state.current)return;await navigator.clipboard.writeText(`https://www.youtube.com/watch?v=${state.current.id}`);toast("Video link copied")};
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePlayer()});
showPage("Home");