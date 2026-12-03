const http=require("http");
const {WebSocketServer}=require("ws");
const HTML=String.raw`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>お絵かきの森</title>
<style>
:root{--bg:#f3f8ef;--fg:#2d3b2a;--card:#fff;--line:#cfd9ca;--acc:#4f9d5d;--ok:#2e7d32;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#1c2419;--fg:#e6efe2;--card:#263022;--line:#3a4636;--acc:#7cc38a;--ok:#9be3a4}}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--fg);font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif}
#app{max-width:520px;margin:0 auto;padding:10px 12px 24px}
h1{margin:6px 0;font-size:22px;text-align:center}
.card{background:var(--card);border:2px solid var(--line);border-radius:14px;padding:12px;margin:10px 0}
input{width:100%;font-size:16px;padding:10px;border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);margin:4px 0 8px}
button{font-size:15px;border:0;border-radius:10px;padding:10px 14px;background:var(--acc);color:#fff}
button:disabled{opacity:.4}
.sub{font-size:12px;opacity:.7}
.row{display:flex;gap:8px;align-items:center}
.row>*{flex:1}
#cv{width:100%;aspect-ratio:4/3;background:#fff;border:2px solid var(--line);border-radius:12px;touch-action:none;display:block}
#hd{display:flex;justify-content:space-between;align-items:center;font-size:18px;font-weight:700;min-height:34px}
#tm{background:var(--acc);color:#fff;border-radius:10px;padding:2px 10px}
#tools{display:flex;gap:6px;margin:8px 0;flex-wrap:wrap;align-items:center}
.sw{width:30px;height:30px;border-radius:50%;border:3px solid transparent;padding:0}
.sw.on{border-color:var(--fg)}
.tb{padding:6px 10px;background:var(--line);color:var(--fg)}
.tb.on{background:var(--fg);color:var(--bg)}
#chat{height:130px;overflow-y:auto;font-size:14px;line-height:1.5}
#chat .ok{color:var(--ok);font-weight:700}
.pl{display:flex;justify-content:space-between;padding:3px 0;font-size:15px}
.pl.me{font-weight:700}
.pl.dr::after{content:"✏️"}
[hidden]{display:none!important}
</style>
</head>
<body>
<div id="app">
<h1>🌲 お絵かきの森</h1>

<div id="lobby" class="card">
  <div class="sub">1人がお題の絵を描いて、みんなが当てるゲーム</div>
  <label>ニックネーム<input id="nm" maxlength="10" placeholder="なまえ"></label>
  <label>ルームコード（友だちと同じにする）<input id="cd" maxlength="8" placeholder="abcd"></label>
  <button id="go" style="width:100%">入る</button>
  <div id="err" class="sub" style="margin-top:8px"></div>
</div>

<div id="game" hidden>
  <div class="card" id="wait">
    <div id="wtxt"></div>
    <div class="sub" id="share"></div>
    <button id="start" style="width:100%;margin-top:8px" hidden>ゲームスタート</button>
  </div>
  <div id="play" hidden>
    <div id="hd"><span id="hint"></span><span id="tm">--</span></div>
    <canvas id="cv" width="800" height="600"></canvas>
    <div id="tools" hidden></div>
    <div class="row" id="gbox" hidden><input id="gs" placeholder="答えを入力" style="margin:0"><button id="gb" style="flex:0 0 auto">答える</button></div>
    <div class="card" id="chat"></div>
  </div>
  <div class="card"><div class="sub">スコア</div><div id="sc"></div></div>
</div>
</div>
<script>
const WORDS="りんご|リンゴ|林檎,ねこ|猫,いぬ|犬,さかな|魚,くるま|車,ひこうき|飛行機,たいよう|太陽,つき|月,ほし|星,はな|花,き|木,やま|山,うみ|海,いえ|家,でんしゃ|電車,ぞう|象,きりん|キリン,ペンギン,うさぎ|兎,ラーメン,すし|寿司,カレー,ケーキ,ピアノ,ぼうし|帽子,かさ|傘,とけい|時計,めがね|眼鏡,じてんしゃ|自転車,ロケット,おばけ|お化け,にじ|虹,ゆきだるま|雪だるま,ひまわり|向日葵,かに|蟹,バナナ,すいか|西瓜,くつ|靴,ギター,ふね|船".split(",").map(s=>s.split("|"));
const $=s=>document.querySelector(s);
const N=s=>s.normalize("NFKC").trim().toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
let ready=false,R,room,me,isHost=false,H=null,S=null,myWord=null,name,code,hostPeer=null;
const cv=$("#cv"),cx=cv.getContext("2d");
cx.lineCap="round";cx.lineJoin="round";
function clearCv(){cx.fillStyle="#fff";cx.fillRect(0,0,800,600)}clearCv();


// ---- 通信（WebSocket）
function connect(name){return new Promise((res,rej)=>{
  const ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host);
  let myId=null,peers=[],H1={},H2=[],opened=false;
  const api={
    emit(t,d){ws.readyState===1&&ws.send(JSON.stringify({k:"ev",topic:t,data:d}));return Promise.resolve()},
    on(t,f){(H1[t]=H1[t]||[]).push(f)},
    presence(p){ws.readyState===1&&ws.send(JSON.stringify({k:"pr",patch:p}));return Promise.resolve()},
    peers(){return peers.map(p=>({peer:p.peer,presence:p.presence,sameTab:p.peer===myId}))},
    onPeers(f){H2.push(f)}
  };
  ws.onopen=()=>ws.send(JSON.stringify({k:"join",room:name}));
  ws.onerror=()=>{if(!opened)rej({})};
  ws.onclose=()=>{if(!opened)rej({});else{const e=document.getElementById("wtxt");if(e)e.textContent="接続が切れました。ページを開き直してね"}};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
    if(m.k==="hi"){myId=m.id;opened=true;res(api)}
    else if(m.k==="peers"){peers=m.peers;const pp=api.peers();H2.forEach(f=>f({peers:pp,joined:pp.filter(p=>m.joined.includes(p.peer)),left:[],updated:[]}))}
    else if(m.k==="ev"){(H1[m.topic]||[]).forEach(f=>f({topic:m.topic,data:m.data,peer:m.peer,sameTab:m.peer===myId,isMe:m.peer===myId}))}};
  setInterval(()=>ws.readyState===1&&ws.send('{"k":"ping"}'),25000);
})}

// ---- lobby
const h=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,"");
$("#cd").value=h||Math.random().toString(36).slice(2,6);
try{$("#nm").value=localStorage.getItem("oek-nm")||""}catch(e){}
$("#go").onclick=async()=>{
  name=($("#nm").value.trim()||"ゲスト").slice(0,10);
  code=$("#cd").value.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,8);
  if(!code){$("#err").textContent="コードを入力してね";return}
  try{localStorage.setItem("oek-nm",name)}catch(e){}
  $("#go").disabled=true;$("#err").textContent="つないでいます…";
  R={join:connect};
  try{room=await R.join("oek-"+code)}catch(e){$("#err").textContent="つながりませんでした。少し待ってもう一度押してね";$("#go").disabled=false;return}
  try{location.hash=code}catch(e){}
  await room.presence({name});
  $("#lobby").hidden=true;$("#game").hidden=false;
  wire();
  setTimeout(()=>{
    const ps=room.peers();me=(ps.find(p=>p.sameTab)||{}).peer;
    hostPeer=(ps.find(p=>p.presence.host)||{}).peer||null;
    if(!hostPeer){isHost=true;hostPeer=me;room.presence({host:true});H={ph:"lobby",sc:{},order:[],idx:-1,cor:[],end:0};setInterval(beat,2000);bc()}
    ready=true;render();
  },1200);
};

// ---- wiring
function wire(){
  room.onPeers(c=>{
    const ps=c.peers;me=(ps.find(p=>p.sameTab)||{}).peer||me;
    const hp=ps.find(p=>p.presence.host);hostPeer=hp?hp.peer:null;
    if(isHost&&c.joined.length)bc();
    if(ready&&!hostPeer&&!isHost&&ps.length&&ps[0].peer===me){isHost=true;hostPeer=me;room.presence({host:true});H={ph:"lobby",sc:{},order:[],idx:-1,cor:[],end:0};setInterval(beat,2000);bc()}
    render();
  });
  const fromHost=m=>m.peer===hostPeer;
  room.on("state",m=>{if(!fromHost(m))return;S=m.data;S.t0=Date.now();if(S.ph!=="draw")myWord=null;render()});
  room.on("word",m=>{if(fromHost(m)&&m.data&&m.data.to===me){myWord=m.data.w;render()}});
  room.on("clear",m=>{if(fromHost(m)||m.peer===(S&&S.dr))clearCv()});
  room.on("chat",m=>{if(fromHost(m))addChat(m.data)});
  room.on("stroke",m=>{if(m.sameTab||!S||m.peer!==S.dr)return;drawPts(m.data)});
  room.on("guess",m=>{if(isHost)onGuess(m)});
  setInterval(tick,250);
}

// ---- host logic
const nameOf=p=>{const x=room.peers().find(q=>q.peer===p);return x?x.presence.name||"?":"?"};
function bc(){
  if(!isHost)return;
  room.peers().forEach(p=>{if(!H.sc[p.peer])H.sc[p.peer]={n:p.presence.name||"?",s:0};else H.sc[p.peer].n=p.presence.name||H.sc[p.peer].n});
  room.emit("state",{ph:H.ph,dr:H.dr||null,len:H.len||0,rem:Math.max(0,H.end-Date.now()),sc:H.sc,cor:H.cor,rd:H.idx+1,tot:H.order.length,w:H.ph==="draw"?null:(H.word||null),on:room.peers().map(p=>p.peer)});
}
function beat(){
  if(H.ph==="draw"&&!room.peers().some(p=>p.peer===H.dr))endTurn();
  bc();
}
function startGame(){
  H.order=room.peers().map(p=>p.peer).sort();H.idx=-1;
  Object.values(H.sc).forEach(x=>x.s=0);nextTurn();
}
function nextTurn(){
  clearTimeout(H.tm);
  do{H.idx++}while(H.idx<H.order.length&&!room.peers().some(p=>p.peer===H.order[H.idx]));
  if(H.idx>=H.order.length){H.ph="end";H.dr=null;bc();return}
  const v=WORDS[Math.floor(Math.random()*WORDS.length)];
  H.dr=H.order[H.idx];H.v=v.map(N);H.word=v[0];H.len=N(v[0]).length;H.cor=[];H.ph="draw";H.end=Date.now()+75000;
  room.emit("clear");room.emit("word",{to:H.dr,w:v[0]});bc();
  H.tm=setTimeout(endTurn,75000);
}
function endTurn(){
  if(H.ph!=="draw")return;
  clearTimeout(H.tm);H.ph="reveal";H.end=Date.now()+5000;bc();
  H.tm=setTimeout(nextTurn,5000);
}
function onGuess(m){
  if(H.ph!=="draw"||m.peer===H.dr||H.cor.includes(m.peer))return;
  const t=String((m.data&&m.data.t)||"").slice(0,30);if(!t)return;
  const n=nameOf(m.peer);
  if(H.v.includes(N(t))){
    H.cor.push(m.peer);
    const bonus=Math.ceil(Math.max(0,H.end-Date.now())/1000);
    (H.sc[m.peer]||(H.sc[m.peer]={n,s:0})).s+=50+bonus;
    if(H.sc[H.dr])H.sc[H.dr].s+=30;
    room.emit("chat",{n,ok:1});
    const others=room.peers().filter(p=>p.peer!==H.dr).length;
    if(H.cor.length>=others)endTurn();else bc();
  }else room.emit("chat",{n,t});
}

// ---- render
function addChat(d){
  const el=$("#chat"),r=document.createElement("div");
  if(d.ok){r.className="ok";r.textContent="🎉 "+d.n+" が正解！"}else if(d.sys){r.className="sub";r.textContent=d.sys}else r.textContent=d.n+"： "+d.t;
  el.appendChild(r);el.scrollTop=el.scrollHeight;
}
function render(){
  if(!room)return;
  const ps=room.peers();
  const playing=S&&S.ph!=="lobby"&&S.ph!=="end";
  $("#play").hidden=!playing;
  $("#wait").hidden=playing;
  if(!playing){
    const end=S&&S.ph==="end";
    $("#wtxt").textContent=(end?"🏆 おしまい！ スコアを見てね。":"ともだちを待っています… 現在 "+ps.length+" 人")+(hostPeer?"":"（ホスト不在）");
    $("#share").textContent="ルームコード： "+code+"　（リンクをコピーして送ってね）";
    const b=$("#start");b.hidden=!isHost;b.disabled=ps.length<2;b.textContent=end?"もういちど遊ぶ":(ps.length<2?"2人以上で開始できます":"ゲームスタート");
  }
  if(playing){
    const isDr=S.dr===me;
    $("#hint").textContent=S.ph==="reveal"?"答え： "+(S.w||""):isDr?"お題： "+(myWord||"…"):"○".repeat(S.len)+"（"+S.len+"もじ）";
    const tools=$("#tools");tools.hidden=!(isDr&&S.ph==="draw");
    const guessOK=!isDr&&S.ph==="draw"&&!S.cor.includes(me);
    $("#gbox").hidden=!guessOK;
    if(S.ph==="draw"&&!isDr&&S.cor.includes(me))$("#hint").textContent="正解！ 🎉";
  }
  const sc=$("#sc");sc.textContent="";
  const live=S?Object.entries(S.sc):[];
  live.sort((a,b)=>b[1].s-a[1].s).forEach(([p,x],i)=>{
    const r=document.createElement("div");r.className="pl"+(p===me?" me":"")+(S.ph==="draw"&&S.dr===p?" dr":"");
    const a=document.createElement("span"),c=document.createElement("span");
    a.textContent=(S.ph==="end"?(i+1)+"位 ":"")+x.n+(S.on&&!S.on.includes(p)?"（退出）":"");c.textContent=x.s;
    r.append(a,c);sc.appendChild(r)});
  if(S&&playing&&S.ph==="draw"&&lastRd!==S.rd+"d"){lastRd=S.rd+"d";addChat({sys:"第"+S.rd+"ラウンド： "+(S.sc[S.dr]?S.sc[S.dr].n:"?")+" さんが描くよ！"});clearCv()}
}
let lastRd="";
function tick(){
  if(!S||S.ph==="lobby"||S.ph==="end"){$("#tm").textContent="--";return}
  $("#tm").textContent=Math.max(0,Math.ceil((S.t0+S.rem-Date.now())/1000));
}
$("#start").onclick=()=>{if(isHost)startGame()};
function sendGuess(){const t=$("#gs").value.trim();if(!t)return;$("#gs").value="";room.emit("guess",{t})}
$("#gb").onclick=sendGuess;$("#gs").addEventListener("keydown",e=>{if(e.key==="Enter")sendGuess()});

// ---- drawing
const COL=["#222222","#e53935","#fb8c00","#fdd835","#43a047","#1e88e5","#8e24aa","#795548"];
let col=COL[0],wd=5,eras=false;
(function(){const t=$("#tools");
  COL.forEach(c=>{const b=document.createElement("button");b.className="sw"+(c===col?" on":"");b.style.background=c;b.onclick=()=>{col=c;eras=false;sync()};t.appendChild(b)});
  [[5,"細"],[12,"太"]].forEach(([w,l])=>{const b=document.createElement("button");b.className="tb";b.textContent=l;b.dataset.w=w;b.onclick=()=>{wd=w;sync()};t.appendChild(b)});
  const e=document.createElement("button");e.className="tb";e.id="er";e.textContent="消しゴム";e.onclick=()=>{eras=!eras;sync()};t.appendChild(e);
  const k=document.createElement("button");k.className="tb";k.textContent="全消し";k.onclick=()=>{clearCv();room.emit("clear")};t.appendChild(k);
  function sync(){t.querySelectorAll(".sw").forEach((b,i)=>b.classList.toggle("on",!eras&&COL[i]===col));t.querySelectorAll("[data-w]").forEach(b=>b.classList.toggle("on",+b.dataset.w===wd));$("#er").classList.toggle("on",eras)}
  sync();
})();
const LP={};
function drawPts(d){
  cx.strokeStyle=d.c;cx.fillStyle=d.c;cx.lineWidth=d.w;
  let l=LP[d.s];
  for(let i=0;i<d.p.length;i+=2){const x=d.p[i],y=d.p[i+1];
    if(l){cx.beginPath();cx.moveTo(l[0],l[1]);cx.lineTo(x,y);cx.stroke()}
    else{cx.beginPath();cx.arc(x,y,d.w/2,0,7);cx.fill()}
    l=[x,y]}
  LP[d.s]=d.e?null:l;
}
let cur=null,buf=[],ft=null,sid=0;
const can=()=>S&&S.ph==="draw"&&S.dr===me;
function pt(e){const r=cv.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*800),Math.round((e.clientY-r.top)/r.height*600)]}
function flush(end){
  if(!cur)return;
  if(buf.length||end){const d={s:cur.s,c:cur.c,w:cur.w,p:buf,e:end?1:0};buf=[];room.emit("stroke",d)}
  if(end){clearInterval(ft);cur=null}
}
cv.addEventListener("pointerdown",e=>{
  if(!can())return;cv.setPointerCapture(e.pointerId);
  const[x,y]=pt(e);cur={s:me+"-"+(++sid),c:eras?"#ffffff":col,w:eras?22:wd};
  drawPts({s:cur.s,c:cur.c,w:cur.w,p:[x,y],e:0});buf.push(x,y);ft=setInterval(()=>flush(false),90);
});
cv.addEventListener("pointermove",e=>{
  if(!cur)return;const[x,y]=pt(e);
  drawPts({s:cur.s,c:cur.c,w:cur.w,p:[x,y],e:0});buf.push(x,y);if(buf.length>300)flush(false);
});
["pointerup","pointercancel","pointerleave"].forEach(t=>cv.addEventListener(t,()=>{if(cur){drawPts({s:cur.s,c:cur.c,w:cur.w,p:[],e:1});flush(true)}}));
</script>
</body>
</html>
`;
const server=http.createServer((q,r)=>{r.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});r.end(HTML)});
const wss=new WebSocketServer({server});
const rooms=new Map();let seq=0;
function send(w,o){if(w.readyState===1)w.send(JSON.stringify(o))}
function pushPeers(rm,joined){const list=[...rm].map(w=>({peer:w.id,presence:w.pr}));rm.forEach(w=>send(w,{k:"peers",peers:list,joined:joined||[]}))}
wss.on("connection",ws=>{
  ws.id="p"+(++seq);ws.pr={};ws.rm=null;
  ws.on("message",raw=>{
    let m;try{m=JSON.parse(raw)}catch(e){return}
    if(m.k==="join"&&!ws.rm){
      const code=String(m.room||"").slice(0,24);
      if(!rooms.has(code))rooms.set(code,new Set());
      ws.rm=rooms.get(code);ws.code=code;ws.rm.add(ws);
      send(ws,{k:"hi",id:ws.id});pushPeers(ws.rm,[ws.id]);
    }else if(m.k==="pr"&&ws.rm&&m.patch){
      for(const k in m.patch){if(m.patch[k]===null)delete ws.pr[k];else ws.pr[k]=m.patch[k]}
      pushPeers(ws.rm,[]);
    }else if(m.k==="ev"&&ws.rm&&typeof m.topic==="string"){
      const o={k:"ev",topic:m.topic,data:m.data,peer:ws.id};
      ws.rm.forEach(w=>send(w,o));
    }
  });
  ws.on("close",()=>{if(ws.rm){ws.rm.delete(ws);if(ws.rm.size===0)rooms.delete(ws.code);else pushPeers(ws.rm,[])}});
});
server.listen(process.env.PORT||3000);
