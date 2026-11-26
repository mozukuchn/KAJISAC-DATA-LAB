const HANDLE="kajisac";
const $=id=>document.getElementById(id);
let videos=[];
let channelStats=null;
const demo=[
 {id:"d1",title:"【感動】家族で大切な報告があります",date:"2025-11-20",views:1250000,likes:42000,comments:3200,thumb:""},
 {id:"d2",title:"【爆笑】家族で１日お出かけしたら楽しすぎた",date:"2025-11-12",views:980000,likes:31500,comments:2100,thumb:""},
 {id:"d3",title:"カジサック家に新しい仲間がやってきました",date:"2025-10-30",views:870000,likes:28700,comments:1900,thumb:""},
 {id:"d4",title:"【ドッキリ】子どもたちにサプライズ！",date:"2025-10-21",views:760000,likes:25100,comments:1600,thumb:""},
 {id:"d5",title:"ヨメサックと久しぶりの夫婦デート",date:"2025-10-10",views:690000,likes:22800,comments:1450,thumb:""},
 {id:"d6",title:"【豪華】人気YouTuberと本音トーク",date:"2025-09-29",views:610000,likes:19800,comments:1200,thumb:""},
 {id:"d7",title:"子どもたちの成長に思わず感動…",date:"2025-09-15",views:540000,likes:18100,comments:980,thumb:""},
 {id:"d8",title:"【大食い】家族でチャレンジしてみた",date:"2025-09-02",views:480000,likes:15900,comments:870,thumb:""}
];
const fmt=n=>Number(n||0).toLocaleString("ja-JP");
const compact=n=>{n=Number(n||0);if(n>=1e8)return (n/1e8).toFixed(2).replace(/\.?0+$/,"")+"億";if(n>=1e4)return (n/1e4).toFixed(1).replace(/\.0$/,"")+"万";return fmt(n)};
function setMode(real){$("statusDot").classList.toggle("connected",real);$("statusText").textContent=real?"YouTube API 接続中":"サンプルデータ表示中";$("dataLabel").textContent=real?"YouTube Data APIから取得した公開データ":"デモ表示 — API接続で実データに切替";$("dataMode").textContent=real?"LIVE API":"DEMO";$("updatedAt").textContent=real?"UPDATED "+new Date().toLocaleString("ja-JP"):"DEMO DATA";}
const rate=(n,v)=>n==null||!v?null:n/v*100;
const rateText=(n,v)=>rate(n,v)==null?"—":rate(n,v).toFixed(2)+"%";
function filtered(){const q=$("searchVideo").value.trim().toLowerCase(),days=+$("period").value;return videos.filter(v=>v.title.toLowerCase().includes(q)&&(!days||new Date(v.date)>=Date.now()-days*86400000));}
function render(){
 const sorted=filtered().sort((a,b)=>{const s=$("sortSelect").value;return s==="likeRate"?(rate(b.likes,b.views)??-1)-(rate(a.likes,a.views)??-1):s==="commentRate"?(rate(b.comments,b.views)??-1)-(rate(a.comments,a.views)??-1):s==="date"?new Date(b.date)-new Date(a.date):s==="likes"?b.likes-a.likes:s==="comments"?b.comments-a.comments:b.views-a.views});
 $("videoRows").innerHTML=sorted.map((v,i)=>`<tr><td class="rank">${String(i+1).padStart(2,"0")}</td><td><div class="video-cell"><img class="thumb" src="${v.thumb||'https://placehold.co/148x86/23334d/eaf2ff?text=VIDEO'}" alt=""><b class="video-title">${esc(v.title)}</b></div></td><td>${v.date||"—"}</td><td><b>${fmt(v.views)}</b></td><td>${v.likes!=null?fmt(v.likes):"非公開"}</td><td>${v.comments!=null?fmt(v.comments):"非公開"}</td><td>${rateText(v.likes,v.views)}</td><td>${rateText(v.comments,v.views)}</td></tr>`).join("");
 $("fetchedCount").textContent=videos.length+"本";$("tableFoot").textContent=`${sorted.length} / ${videos.length}本の動画を表示中 · 公開されていない指標は取得できません`;
 const top= [...sorted].sort((a,b)=>b.views-a.views).slice(0,8);
 const avg=videos.length?Math.round(videos.reduce((s,v)=>s+v.views,0)/videos.length):0;
 $("avgViews").textContent=compact(avg);drawChart(top);
 if(!top.length)$("insight").textContent="条件に一致する動画がありません。";
 if(top[0])$("insight").textContent=`取得した動画の中で最も再生されている動画は「${top[0].title}」。再生回数は${fmt(top[0].views)}回です。`;
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function drawChart(items){
 const c=$("viewsChart"),ctx=c.getContext("2d"),w=c.clientWidth,h=c.clientHeight,dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const left=42,right=8,top=12,bottom=37,chartW=w-left-right,chartH=h-top-bottom,max=Math.max(1,...items.map(v=>v.views))*1.12;
 ctx.font="10px DM Sans";ctx.textAlign="right";ctx.textBaseline="middle";
 for(let i=0;i<=4;i++){let y=top+chartH*i/4;ctx.strokeStyle="#263449";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();ctx.fillStyle="#7889a1";ctx.fillText(compact(max*(1-i/4)),left-8,y);}
 const gap=9,bw=(chartW-gap*(items.length-1))/Math.max(items.length,1);
 items.forEach((v,i)=>{let bh=v.views/max*chartH,x=left+i*(bw+gap),y=top+chartH-bh;let grad=ctx.createLinearGradient(0,y,0,top+chartH);grad.addColorStop(0,"#73baff");grad.addColorStop(1,"#4267d5");ctx.fillStyle=grad;roundRect(ctx,x,y,bw,bh,4);ctx.fill();ctx.fillStyle="#8998ae";ctx.textAlign="center";ctx.textBaseline="top";ctx.fillText("#"+(i+1),x+bw/2,top+chartH+10);});
}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,Math.max(0,w),Math.max(0,h),[r,r,0,0]);}
function showDemo(){videos=demo;channelStats=null;$("subs").textContent="—";$("views").textContent="—";$("videoCount").textContent="—";$("channelId").textContent="API未接続";$("createdAt").textContent="—";$("channelAvatar").textContent="K";setMode(false);render();}
async function fetchApi(){
 const key=localStorage.getItem("kajisac_youtube_key");if(!key){showDemo();return;}
 $("errorMsg").textContent="";$("refreshBtn").disabled=true;$("saveKey").disabled=true;$("fetchStatus").textContent="取得中…";
 try{
  const base="https://www.googleapis.com/youtube/v3/";
  const cr=await fetch(`${base}channels?part=snippet,statistics,contentDetails&forHandle=${HANDLE}&key=${encodeURIComponent(key)}`);
  const cj=await cr.json();if(!cr.ok)throw new Error(cj.error?.message||"チャンネル情報を取得できませんでした");
  if(!cj.items?.length)throw new Error("チャンネルが見つかりません。APIキーとチャンネル名を確認してください。");
  const ch=cj.items[0],st=ch.statistics,sn=ch.snippet,uploads=ch.contentDetails.relatedPlaylists.uploads;
  channelStats=ch;$("subs").textContent=st.hiddenSubscriberCount?"非公開":compact(st.subscriberCount);$("views").textContent=compact(st.viewCount);$("videoCount").textContent=compact(st.videoCount);$("channelId").textContent=ch.id;$("createdAt").textContent=new Date(sn.publishedAt).toLocaleDateString("ja-JP");$("channelTitle").textContent=sn.title;$("channelAvatar").innerHTML=sn.thumbnails?.default?.url?`<img src="${sn.thumbnails.default.url}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:"K";
  const ids=[];let token="";const limit=+$("limit").value;
  do {const pr=await fetch(`${base}playlistItems?part=snippet&playlistId=${uploads}&maxResults=50&pageToken=${encodeURIComponent(token)}&key=${encodeURIComponent(key)}`),pj=await pr.json();if(!pr.ok)throw new Error(pj.error?.message||"動画一覧を取得できませんでした");ids.push(...(pj.items||[]).map(x=>x.snippet.resourceId.videoId).filter(Boolean));token=pj.nextPageToken||"";$("fetchStatus").textContent=`動画一覧取得中: ${ids.length}本`; }while(token&&ids.length<limit);
  const unique=[...new Set(ids)].slice(0,limit),result=[];
  for(let i=0;i<unique.length;i+=50){const vr=await fetch(`${base}videos?part=snippet,statistics&id=${unique.slice(i,i+50).join(",")}&key=${encodeURIComponent(key)}`),vj=await vr.json();if(!vr.ok)throw new Error(vj.error?.message||"動画統計を取得できませんでした");result.push(...(vj.items||[]).map(v=>({id:v.id,title:v.snippet.title,date:v.snippet.publishedAt.slice(0,10),views:+(v.statistics.viewCount||0),likes:v.statistics.likeCount==null?null:+v.statistics.likeCount,comments:v.statistics.commentCount==null?null:+v.statistics.commentCount,thumb:v.snippet.thumbnails?.medium?.url||v.snippet.thumbnails?.default?.url||""})));$("fetchStatus").textContent=`統計取得中: ${result.length}本`;}
  videos=result;$("fetchStatus").textContent=`取得完了: ${videos.length}本`;
  setMode(true);render();$("settingsModal").hidden=true;
 }catch(e){$("errorMsg").textContent="取得エラー："+e.message+"。APIが有効か、キーの制限設定を確認してください。";$("fetchStatus").textContent=$("errorMsg").textContent;}finally{$("refreshBtn").disabled=false;$("saveKey").disabled=false;}
}
$("openSettings").onclick=()=>{$("apiKey").value=localStorage.getItem("kajisac_youtube_key")||"";$("settingsModal").hidden=false;};
$("closeSettings").onclick=()=>$("settingsModal").hidden=true;
$("saveKey").onclick=()=>{const k=$("apiKey").value.trim();if(!k){$("errorMsg").textContent="APIキーを入力してください。";return;}localStorage.setItem("kajisac_youtube_key",k);fetchApi();};
$("clearKey").onclick=()=>{localStorage.removeItem("kajisac_youtube_key");$("settingsModal").hidden=true;showDemo();};
$("refreshBtn").onclick=()=>fetchApi();$("sortSelect").onchange=render;
window.addEventListener("resize",()=>drawChart(filtered().sort((a,b)=>b.views-a.views).slice(0,8)));
$("searchVideo").oninput=render;$("period").onchange=render;$("limit").onchange=()=>{if(localStorage.getItem("kajisac_youtube_key"))fetchApi();};
$("exportCsv").onclick=()=>{const cell=x=>'"'+String(x??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const rows=[["データ種別","動画タイトル","公開日","再生数","高評価","コメント","高評価率","コメント率"],...filtered().map(v=>[channelStats?"API":"DEMO",v.title,v.date,v.views,v.likes,v.comments,rateText(v.likes,v.views),rateText(v.comments,v.views)])];const url=URL.createObjectURL(new Blob(["\uFEFF"+rows.map(r=>r.map(cell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="kajisac_videos.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
showDemo();if(localStorage.getItem("kajisac_youtube_key"))fetchApi();
