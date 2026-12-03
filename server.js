const http=require("http");
const {WebSocketServer}=require("ws");
const HTML=String.raw`<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>お絵かきの森</title>
<style>
:root{--bg:#fff4dc;--fg:#5a3d2b;--card:#fffdf6;--line:#e0b97a;--acc:#ff8fa3;--acc2:#7ccf8a;--ok:#2e9d4f}
*{box-sizing:border-box}
html,body{margin:0;color:var(--fg);font-family:"Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif;background:var(--bg) radial-gradient(circle at 20% 10%,#ffe9f0 0,transparent 40%),radial-gradient(circle at 90% 80%,#dff5e1 0,transparent 40%);background-attachment:fixed;-webkit-tap-highlight-color:transparent}
#app{max-width:560px;margin:0 auto;padding:10px 10px 30px}
h1{margin:4px 0 8px;font-size:26px;text-align:center;color:#e0666f;text-shadow:2px 2px 0 #fff}
.card{background:var(--card);border:3px solid var(--line);border-radius:20px;padding:12px;margin:10px 0;box-shadow:0 4px 0 #e0b97a88}
input,textarea{width:100%;font-size:16px;padding:10px;border:3px solid var(--line);border-radius:14px;background:#fff;color:var(--fg);margin:4px 0 8px;font-family:inherit}
button{font-family:inherit;font-size:15px;font-weight:700;border:0;border-radius:14px;padding:10px 14px;background:var(--acc);color:#fff;box-shadow:0 3px 0 #d96b82}
button:active{transform:translateY(2px);box-shadow:0 1px 0 #d96b82}button:disabled{opacity:.4}
.sub{font-size:12px;opacity:.75}.row{display:flex;gap:8px;align-items:center}.row>input{flex:1}
#hd{display:flex;justify-content:space-between;align-items:center;font-size:20px;font-weight:700;min-height:40px;gap:6px}
#tm{background:var(--acc2);color:#fff;border-radius:14px;padding:2px 12px;min-width:64px;text-align:center}
#stage{position:relative;overflow:hidden;border:4px solid #c8955a;border-radius:18px;background:#fff}
#cv{width:100%;aspect-ratio:4/3;display:block;touch-action:none}
.fl{position:absolute;left:100%;white-space:nowrap;font-weight:700;font-size:18px;color:#fff;text-shadow:-1px -1px 0 #555,1px -1px 0 #555,-1px 1px 0 #555,1px 1px 0 #555;animation:fly 7s linear forwards;pointer-events:none}
.fl.ok{font-size:26px;color:#ffe14d}
@keyframes fly{to{left:-70%}}
#tools{margin:8px 0;padding:8px}
.pal{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
.sw{width:28px;height:28px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #c8955a;padding:0}
.sw.on{box-shadow:0 0 0 3px #e0666f;transform:scale(1.15)}
.tl{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
.tb{padding:6px 9px;background:#ffe3c2;color:var(--fg);box-shadow:0 2px 0 #e0b97a;font-size:13px}
.tb.on{background:#e0666f;color:#fff}
.sl{display:flex;align-items:center;gap:6px;font-size:12px}.sl input{margin:0;padding:0;border:0;flex:1}
#chat{height:96px;overflow-y:auto;font-size:14px;line-height:1.5;padding:8px 12px}
#chat .ok{color:var(--ok);font-weight:700}
.pl{display:flex;justify-content:space-between;padding:3px 0;font-size:15px}.pl.me{font-weight:700;color:#e0666f}.pl.dr::after{content:"✏️"}
#fx{position:fixed;inset:0;z-index:9;pointer-events:none;display:none;align-items:center;justify-content:center;overflow:hidden}
#fx.on{display:flex;animation:rb .4s linear infinite}
@keyframes rb{0%{background:#ff5a8044}33%{background:#ffe14d55}66%{background:#5ad0ff44}100%{background:#ff5a8044}}
#fx b{font-size:56px;color:#fff;-webkit-text-stroke:3px #e0245e;text-align:center;line-height:1.1;animation:pop .35s ease-in-out infinite alternate}
@keyframes pop{to{transform:scale(1.25) rotate(-4deg)}}
.cf{position:absolute;top:-40px;font-size:30px;animation:fall 2.4s linear forwards}
@keyframes fall{to{top:110%;transform:rotate(540deg)}}
[hidden]{display:none!important}
</style></head><body>
<div id="app"><h1>🌲 お絵かきの森 🎨</h1>
<div id="lobby" class="card">
<div class="sub">1人がお題の絵を描いて、みんなで当てよう！</div>
<label>なまえ<input id="nm" maxlength="10" placeholder="ニックネーム"></label>
<label>ルームコード（みんな同じにする）<input id="cd" maxlength="8"></label>
<button id="go" style="width:100%">🌳 森にはいる</button><div id="err" class="sub" style="margin-top:8px"></div></div>
<div id="game" hidden>
<div class="row" style="justify-content:flex-end"><button id="bgm" class="tb">🎵 BGM:OFF</button></div>
<div class="card" id="wait"><div id="wtxt"></div><div class="sub" id="share"></div>
<div class="sub" style="margin-top:8px">お題を追加（、で区切って複数OK）</div>
<div class="row"><input id="aw" placeholder="例：ぞう、ロケット" style="margin:0"><button id="ab" style="flex:0 0 auto">追加</button></div>
<div class="sub" id="pc"></div>
<label id="ol" class="sub" hidden><input type="checkbox" id="oc" style="width:auto;margin:6px 4px 0 0">追加したお題だけで遊ぶ</label>
<button id="start" style="width:100%;margin-top:8px" hidden>ゲームスタート</button></div>
<div id="play" hidden>
<div id="hd"><span id="hint"></span><span id="tm">--</span></div>
<div id="stage"><canvas id="cv" width="800" height="600"></canvas></div>
<div id="tools" class="card" hidden>
<div class="pal" id="pal"></div>
<div class="tl" id="tl"></div>
<div class="sl">太さ<input type="range" id="rw" min="2" max="40" value="6">濃さ<input type="range" id="ra" min="10" max="100" value="100"></div></div>
<div class="row" id="gbox" hidden><input id="gs" placeholder="答えを入力" style="margin:0"><button id="gb" style="flex:0 0 auto">答える</button></div>
<div class="card" id="chat"></div></div>
<div class="card"><div class="sub">⭐ スコア</div><div id="sc"></div></div></div></div>
<div id="fx"><b>🎉大当たり！🎉<br><span id="fxn"></span></b></div>
<script>
const TIME=180000;
const WORDS="りんご|リンゴ|林檎,ねこ|猫,いぬ|犬,さかな|魚,くるま|車,ひこうき|飛行機,たいよう|太陽,つき|月,ほし|星,はな|花,き|木,やま|山,うみ|海,いえ|家,でんしゃ|電車,ぞう|象,きりん|キリン,ペンギン,うさぎ|兎,ラーメン,すし|寿司,カレー,ケーキ,ピアノ,ぼうし|帽子,かさ|傘,とけい|時計,めがね|眼鏡,じてんしゃ|自転車,ロケット,おばけ|お化け,にじ|虹,ゆきだるま|雪だるま,ひまわり|向日葵,かに|蟹,バナナ,すいか|西瓜,くつ|靴,ギター,ふね|船".split(",").map(s=>s.split("|"));
const $=s=>document.querySelector(s);
const N=s=>s.normalize("NFKC").trim().toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
let ready=false,R,room,me,isHost=false,H=null,S=null,myWord=null,name,code,hostPeer=null;
const cv=$("#cv"),cx=cv.getContext("2d");cx.lineCap="round";cx.lineJoin="round";
function clearCv(){cx.globalAlpha=1;cx.fillStyle="#fff";cx.fillRect(0,0,800,600)}clearCv();

// 音
let AC=null,bgmOn=false,bi=0;
function ac(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC}
function tone(f,t,d,v,ty){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=ty||"sine";o.frequency.value=f;const s=a.currentTime+t;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+d)}
function fanfare(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i*.11,.25,.2,"square"))}
const ML=[262,330,392,330,294,349,440,349,262,330,392,523,494,392,330,294];
setInterval(()=>{if(bgmOn&&AC){tone(ML[bi%16],0,.35,.05,"triangle");if(bi%4==0)tone(ML[bi%16]/2,0,.6,.04,"sine");bi++}},320);
$("#bgm").onclick=()=>{ac();bgmOn=!bgmOn;$("#bgm").textContent="🎵 BGM:"+(bgmOn?"ON":"OFF")};
// 演出
function flow(t,ok){const e=document.createElement("div");e.className="fl"+(ok?" ok":"");e.textContent=t;e.style.top=(4+Math.random()*80)+"%";$("#stage").appendChild(e);setTimeout(()=>e.remove(),7200)}
function jackpot(n){const f=$("#fx");$("#fxn").textContent=n;f.classList.add("on");fanfare();
  for(let i=0;i<40;i++){const c=document.createElement("span");c.className="cf";c.textContent=["🎊","⭐","🌸","🍀","💎","🎉"][i%6];c.style.left=Math.random()*100+"%";c.style.animationDelay=Math.random()*.8+"s";f.appendChild(c);setTimeout(()=>c.remove(),3500)}
  setTimeout(()=>f.classList.remove("on"),2600)}

// ロビー
const h=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,"");
$("#cd").value=h||Math.random().toString(36).slice(2,6);
try{$("#nm").value=localStorage.getItem("oek-nm")||""}catch(e){}
function connect(rn){return new Promise((res,rej)=>{
  const ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host);
  let myId=null,peers=[],H1={},H2=[],opened=false;
  const api={emit(t,d){ws.readyState===1&&ws.send(JSON.stringify({k:"ev",topic:t,data:d}));return Promise.resolve()},
    on(t,f){(H1[t]=H1[t]||[]).push(f)},
    presence(p){ws.readyState===1&&ws.send(JSON.stringify({k:"pr",patch:p}));return Promise.resolve()},
    peers(){return peers.map(p=>({peer:p.peer,presence:p.presence,sameTab:p.peer===myId}))},
    onPeers(f){H2.push(f)}};
  ws.onopen=()=>ws.send(JSON.stringify({k:"join",room:rn}));
  ws.onerror=()=>{if(!opened)rej({})};
  ws.onclose=()=>{if(!opened)rej({});else $("#wtxt").textContent="接続が切れました。ページを開き直してね"};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
    if(m.k==="hi"){myId=m.id;opened=true;res(api)}
    else if(m.k==="peers"){peers=m.peers;const pp=api.peers();H2.forEach(f=>f({peers:pp,joined:pp.filter(p=>m.joined.includes(p.peer))}))}
    else if(m.k==="ev"){(H1[m.topic]||[]).forEach(f=>f({topic:m.topic,data:m.data,peer:m.peer,sameTab:m.peer===myId}))}};
  setInterval(()=>ws.readyState===1&&ws.send('{"k":"ping"}'),25000)})}
$("#go").onclick=async()=>{
  name=($("#nm").value.trim()||"ゲスト").slice(0,10);
  code=$("#cd").value.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,8);
  if(!code){$("#err").textContent="コードを入れてね";return}
  try{localStorage.setItem("oek-nm",name)}catch(e){}
  $("#go").disabled=true;$("#err").textContent="つないでいます…";ac();
  try{room=await connect("oek-"+code)}catch(e){$("#err").textContent="つながりませんでした。少し待ってもう一度押してね";$("#go").disabled=false;return}
  try{location.hash=code}catch(e){}
  await room.presence({name});
  $("#lobby").hidden=true;$("#game").hidden=false;wire();
  setTimeout(()=>{const ps=room.peers();me=(ps.find(p=>p.sameTab)||{}).peer;
    hostPeer=(ps.find(p=>p.presence.host)||{}).peer||null;
    if(!hostPeer)becomeHost();ready=true;render()},1200)};
function becomeHost(){isHost=true;hostPeer=me;room.presence({host:true});H={ph:"lobby",sc:{},order:[],idx:-1,cor:[],end:0,pool:[],only:false};setInterval(beat,2000);bc()}

function wire(){
  room.onPeers(c=>{const ps=c.peers;me=(ps.find(p=>p.sameTab)||{}).peer||me;
    const hp=ps.find(p=>p.presence.host);hostPeer=hp?hp.peer:null;
    if(isHost&&c.joined.length)bc();
    if(ready&&!hostPeer&&!isHost&&ps.length&&ps[0].peer===me)becomeHost();render()});
  const fh=m=>m.peer===hostPeer;
  room.on("state",m=>{if(!fh(m))return;S=m.data;S.t0=Date.now();if(S.ph!=="draw")myWord=null;render()});
  room.on("word",m=>{if(fh(m)&&m.data&&m.data.to===me){myWord=m.data.w;render()}});
  room.on("clear",m=>{if(fh(m)||m.peer===(S&&S.dr))clearCv()});
  room.on("chat",m=>{if(fh(m))addChat(m.data)});
  room.on("stroke",m=>{if(m.sameTab||!S||m.peer!==S.dr)return;drawPts(m.data)});
  room.on("fill",m=>{if(m.sameTab||!S||m.peer!==S.dr)return;fillAt(m.data.x,m.data.y,m.data.c)});
  room.on("guess",m=>{if(isHost)onGuess(m)});
  room.on("addw",m=>{if(isHost)addWords(m.data&&m.data.t)});
  room.on("only",m=>{if(fh(m)){}});
  setInterval(tick,250)}

// ホスト
const nameOf=p=>{const x=room.peers().find(q=>q.peer===p);return x?x.presence.name||"?":"?"};
function addWords(t){String(t||"").split(/[,、\n]/).map(s=>s.trim().slice(0,12)).filter(Boolean).forEach(w=>{if(H.pool.length<100&&!H.pool.includes(w))H.pool.push(w)});bc()}
function bc(){if(!isHost)return;
  room.peers().forEach(p=>{if(!H.sc[p.peer])H.sc[p.peer]={n:p.presence.name||"?",s:0};else H.sc[p.peer].n=p.presence.name||H.sc[p.peer].n});
  room.emit("state",{ph:H.ph,dr:H.dr||null,len:H.len||0,fc:H.fc||"",rem:Math.max(0,H.end-Date.now()),sc:H.sc,cor:H.cor,rd:H.idx+1,tot:H.order.length,w:H.ph==="draw"?null:(H.word||null),on:room.peers().map(p=>p.peer),pc:H.pool.length,oc:H.only})}
function beat(){if(H.ph==="draw"&&!room.peers().some(p=>p.peer===H.dr))endTurn();bc()}
function startGame(){H.order=room.peers().map(p=>p.peer).sort();H.idx=-1;Object.values(H.sc).forEach(x=>x.s=0);nextTurn()}
function nextTurn(){clearTimeout(H.tm);
  do{H.idx++}while(H.idx<H.order.length&&!room.peers().some(p=>p.peer===H.order[H.idx]));
  if(H.idx>=H.order.length){H.ph="end";H.dr=null;bc();return}
  const pl=H.only&&H.pool.length?H.pool.map(w=>[w]):H.pool.map(w=>[w]).concat(WORDS);
  const v=pl[Math.floor(Math.random()*pl.length)];
  H.dr=H.order[H.idx];H.v=v.map(N);H.word=v[0];H.len=N(v[0]).length;H.fc=v[0][0];H.cor=[];H.ph="draw";H.end=Date.now()+TIME;
  room.emit("clear");room.emit("word",{to:H.dr,w:v[0]});bc();H.tm=setTimeout(endTurn,TIME)}
function endTurn(){if(H.ph!=="draw")return;clearTimeout(H.tm);H.ph="reveal";H.end=Date.now()+5000;bc();H.tm=setTimeout(nextTurn,5000)}
function onGuess(m){if(H.ph!=="draw"||m.peer===H.dr||H.cor.includes(m.peer))return;
  const t=String((m.data&&m.data.t)||"").slice(0,30);if(!t)return;const n=nameOf(m.peer);
  if(H.v.includes(N(t))){H.cor.push(m.peer);const b=Math.ceil(Math.max(0,H.end-Date.now())/3000);
    (H.sc[m.peer]||(H.sc[m.peer]={n,s:0})).s+=50+b;if(H.sc[H.dr])H.sc[H.dr].s+=30;
    room.emit("chat",{n,ok:1});
    if(H.cor.length>=room.peers().filter(p=>p.peer!==H.dr).length)endTurn();else bc()}
  else room.emit("chat",{n,t})}

// 表示
function addChat(d){const el=$("#chat"),r=document.createElement("div");
  if(d.ok){r.className="ok";r.textContent="🎉 "+d.n+" が正解！";flow(d.n+" 正解！！",1);jackpot(d.n)}
  else if(d.sys){r.className="sub";r.textContent=d.sys}else{r.textContent=d.n+"： "+d.t;flow(d.t)}
  el.appendChild(r);el.scrollTop=el.scrollHeight}
let lastRd="";
function hintText(){const left=Math.ceil((S.t0+S.rem-Date.now())/1000);
  if(left>60)return "？？？";const a=[...("○".repeat(S.len))];if(left<=20&&a.length)a[0]=S.fc;return a.join("")+"（"+S.len+"もじ）"}
function render(){if(!room)return;const ps=room.peers();
  const pl=S&&S.ph!=="lobby"&&S.ph!=="end";$("#play").hidden=!pl;$("#wait").hidden=pl;
  if(!pl){const end=S&&S.ph==="end";
    $("#wtxt").textContent=(end?"🏆 おしまい！ スコアを見てね":"ともだちを待っています… "+ps.length+" 人")+(hostPeer?"":"（ホスト不在）");
    $("#share").textContent="ルームコード： "+code;
    $("#pc").textContent=S&&S.pc?"追加されたお題： "+S.pc+" こ":"";
    $("#ol").hidden=!isHost;
    const b=$("#start");b.hidden=!isHost;b.disabled=ps.length<2;b.textContent=end?"もういちど遊ぶ":(ps.length<2?"2人以上で開始できます":"ゲームスタート")}
  if(pl){const dr=S.dr===me;
    $("#hint").textContent=S.ph==="reveal"?"答え： "+(S.w||""):dr?"お題： "+(myWord||"…"):hintText();
    $("#tools").hidden=!(dr&&S.ph==="draw");
    $("#gbox").hidden=!(!dr&&S.ph==="draw"&&!S.cor.includes(me));
    if(S.ph==="draw"&&!dr&&S.cor.includes(me))$("#hint").textContent="正解！ 🎉"}
  const sc=$("#sc");sc.textContent="";
  (S?Object.entries(S.sc):[]).sort((a,b)=>b[1].s-a[1].s).forEach(([p,x],i)=>{
    const r=document.createElement("div");r.className="pl"+(p===me?" me":"")+(S.ph==="draw"&&S.dr===p?" dr":"");
    const a=document.createElement("span"),c=document.createElement("span");
    a.textContent=(S.ph==="end"?(i+1)+"位 ":"")+x.n+(S.on&&!S.on.includes(p)?"（退出）":"");c.textContent=x.s;r.append(a,c);sc.appendChild(r)});
  if(S&&pl&&S.ph==="draw"&&lastRd!==S.rd+"d"){lastRd=S.rd+"d";addChat({sys:"第"+S.rd+"ラウンド： "+(S.sc[S.dr]?S.sc[S.dr].n:"?")+" さんが描くよ！"});clearCv()}}
function tick(){if(!S||S.ph==="lobby"||S.ph==="end"){$("#tm").textContent="--";return}
  $("#tm").textContent=Math.max(0,Math.ceil((S.t0+S.rem-Date.now())/1000));
  if(S.ph==="draw"&&S.dr!==me&&!S.cor.includes(me))$("#hint").textContent=hintText()}
$("#start").onclick=()=>{if(isHost){H.only=$("#oc").checked;startGame()}};
$("#ab").onclick=()=>{const t=$("#aw").value;if(t.trim()){room.emit("addw",{t});$("#aw").value="";addChat({sys:"お題を追加したよ"})}};
function sendGuess(){const t=$("#gs").value.trim();if(!t)return;$("#gs").value="";room.emit("guess",{t})}
$("#gb").onclick=sendGuess;$("#gs").addEventListener("keydown",e=>{if(e.key==="Enter")sendGuess()});

// お絵かき
const COL="#222222,#8d6e63,#e53935,#ff7043,#fb8c00,#fdd835,#c6e03b,#43a047,#00897b,#29b6f6,#1e88e5,#3949ab,#8e24aa,#ec407a,#ffcdd2,#ffffff".split(",");
let col=COL[0],tool="p";
const TL=[["p","✏️ペン"],["m","🖍マーカー"],["c","📏えんぴつ"],["l","➖直線"],["f","🪣塗りつぶし"],["e","🧽消しゴム"]];
(function(){const P=$("#pal"),T=$("#tl");
  COL.forEach(c=>{const b=document.createElement("button");b.className="sw";b.style.background=c;b.onclick=()=>{col=c;if(tool==="e")tool="p";sync()};P.appendChild(b)});
  const ci=document.createElement("input");ci.type="color";ci.style.cssText="width:34px;height:30px;padding:0;margin:0;border:0";ci.oninput=()=>{col=ci.value;if(tool==="e")tool="p";sync()};P.appendChild(ci);
  TL.forEach(([k,l])=>{const b=document.createElement("button");b.className="tb";b.dataset.k=k;b.textContent=l;b.onclick=()=>{tool=k;sync()};T.appendChild(b)});
  const k=document.createElement("button");k.className="tb";k.textContent="🗑全消し";k.onclick=()=>{clearCv();room.emit("clear")};T.appendChild(k);
  window.sync=()=>{P.querySelectorAll(".sw").forEach((b,i)=>b.classList.toggle("on",tool!=="e"&&COL[i]===col));T.querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===tool))};sync()})();
const LP={};
function drawPts(d){cx.globalAlpha=d.a;cx.strokeStyle=d.c;cx.fillStyle=d.c;cx.lineWidth=d.w;let l=LP[d.s];
  for(let i=0;i<d.p.length;i+=2){const x=d.p[i],y=d.p[i+1];
    if(l){cx.beginPath();cx.moveTo(l[0],l[1]);cx.lineTo(x,y);cx.stroke()}else{cx.beginPath();cx.arc(x,y,d.w/2,0,7);cx.fill()}l=[x,y]}
  LP[d.s]=d.e?null:l;cx.globalAlpha=1}
function fillAt(x,y,hex){const im=cx.getImageData(0,0,800,600),d=im.data,i0=(y*800+x)*4,t=[d[i0],d[i0+1],d[i0+2]];
  const c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;if(t[0]===r&&t[1]===g&&t[2]===b)return;
  const v=new Uint8Array(480000),st=[x,y];
  while(st.length){const yy=st.pop(),xx=st.pop();if(xx<0||yy<0||xx>=800||yy>=600)continue;const p=yy*800+xx;if(v[p])continue;const i=p*4;
    if(Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])>90)continue;
    v[p]=1;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;st.push(xx+1,yy,xx-1,yy,xx,yy+1,xx,yy-1)}
  cx.putImageData(im,0,0)}
let cur=null,buf=[],ft=null,sid=0,snap=null,p0=null;
const can=()=>S&&S.ph==="draw"&&S.dr===me;
function pt(e){const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(799,Math.round((e.clientX-r.left)/r.width*800))),Math.max(0,Math.min(599,Math.round((e.clientY-r.top)/r.height*600)))]}
function flush(end){if(!cur)return;
  if(cur.k!=="l"&&(buf.length||end)){const d={s:cur.s,c:cur.c,w:cur.w,a:cur.a,p:buf,e:end?1:0};buf=[];room.emit("stroke",d)}
  if(end){clearInterval(ft);cur=null}}
function style(){const w=+$("#rw").value,a=+$("#ra").value/100;
  if(tool==="m")return{c:col,w:w*2,a:a*.4};if(tool==="c")return{c:col,w:Math.min(w,3),a:a};
  if(tool==="e")return{c:"#ffffff",w:w*3,a:1};return{c:col,w:w,a:a}}
cv.addEventListener("pointerdown",e=>{if(!can())return;const[x,y]=pt(e);
  if(tool==="f"){fillAt(x,y,col);room.emit("fill",{x,y,c:col});return}
  cv.setPointerCapture(e.pointerId);const s=style();cur={s:me+"-"+(++sid),k:tool,...s};
  if(tool==="l"){snap=cx.getImageData(0,0,800,600);p0=[x,y];return}
  drawPts({s:cur.s,c:cur.c,w:cur.w,a:cur.a,p:[x,y],e:0});buf.push(x,y);ft=setInterval(()=>flush(false),90)});
cv.addEventListener("pointermove",e=>{if(!cur)return;const[x,y]=pt(e);
  if(cur.k==="l"){cx.putImageData(snap,0,0);cx.globalAlpha=cur.a;cx.strokeStyle=cur.c;cx.lineWidth=cur.w;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(x,y);cx.stroke();cx.globalAlpha=1;cur.q=[x,y];return}
  drawPts({s:cur.s,c:cur.c,w:cur.w,a:cur.a,p:[x,y],e:0});buf.push(x,y);if(buf.length>300)flush(false)});
["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,()=>{if(!cur)return;
  if(cur.k==="l"){if(cur.q){const s=cur.s;room.emit("stroke",{s,c:cur.c,w:cur.w,a:cur.a,p:[p0[0],p0[1],cur.q[0],cur.q[1]],e:1})}cur=null;return}
  drawPts({s:cur.s,c:cur.c,w:cur.w,a:cur.a,p:[],e:1});flush(true)}));
</script></body></html>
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
