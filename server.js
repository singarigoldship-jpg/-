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
#hd{display:flex;justify-content:space-between;align-items:center;font-size:20px;font-weight:700;min-height:48px;gap:6px;background:#fffdf6;border:3px solid var(--line);border-radius:16px;padding:4px 8px;margin-bottom:6px}.bx{font-size:12px;text-align:center;background:#ffe3c2;border-radius:12px;padding:3px 8px;line-height:1.2}.bx b{font-size:22px;color:#e0666f;margin:0 2px}#hint{flex:1;text-align:center;letter-spacing:2px;font-size:20px}
#main{display:grid;gap:8px}#ans{position:absolute;left:0;right:0;bottom:8%;text-align:center;font-size:34px;font-weight:700;color:#1faa4a;text-shadow:0 0 4px #fff,0 0 4px #fff,0 0 6px #fff;z-index:2;pointer-events:none}
#pls{display:flex;gap:6px;overflow-x:auto;padding:6px 2px;margin-top:6px}.pc{flex:0 0 84px;background:#fffdf6;border:3px solid var(--line);border-radius:14px;padding:4px;text-align:center;font-size:12px;position:relative}
.pc .av{font-size:30px;line-height:1.2}.pc .nm{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pc .pt{background:#fff1c9;border-radius:8px;font-weight:700}
.pc.me{border-color:#e0666f}.pc.dr{background:#ffe3ec}.pc.dr::before{content:"✏️";position:absolute;top:-8px;right:-4px;font-size:18px}.pc.ok{background:#e1f6e5}.pc.ok::after{content:"⭕";position:absolute;top:-8px;left:-4px}
@media(min-width:820px){#app{max-width:980px}#main{grid-template-columns:1fr 300px}#chat{height:360px!important}}
#bo{position:fixed;inset:0;z-index:20;display:none;pointer-events:none;overflow:hidden}
#bo.on{display:block}
#bo.g{background:radial-gradient(ellipse at center,transparent 40%,#27e04dcc 100%);animation:gp .3s ease-in-out infinite alternate}
@keyframes gp{to{background:radial-gradient(ellipse at center,#27e04d33 20%,#27e04dee 100%)}}
#bo.k{background:#000;animation:none}
#bo.o{background:radial-gradient(circle,#fff3a0 0,#ffa31a 45%,#d95a00 100%);animation:none}
#bo.o2{background:#000;transition:background .35s;animation:none}
#bo .bl{position:absolute;left:0;right:0;top:48%;height:5px;background:#4aa8ff;box-shadow:0 0 24px 8px #2f7bff;animation:bl .35s ease-out forwards}
@keyframes bl{0%{transform:scaleX(.1);opacity:1}60%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
#bo .rd{position:absolute;top:14px;width:14px;height:14px;border-radius:50%;background:#ff2a2a;box-shadow:0 0 14px 5px #ff2a2a;animation:fk .5s steps(2) infinite}
@keyframes fk{50%{opacity:.35}}
#bo .st{position:absolute;left:-20%;top:60%;width:140%;height:6px;background:linear-gradient(90deg,transparent,#ffb347,#fff);box-shadow:0 0 14px 4px #ff8a00;transform:rotate(-18deg);animation:stk .3s ease-out forwards}
@keyframes stk{from{transform:rotate(-18deg) translateX(-60%);opacity:1}to{transform:rotate(-18deg) translateX(40%);opacity:0}}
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
<div class="row" style="justify-content:flex-end"><label class="tb" style="border-radius:14px;padding:6px 9px;font-size:13px;font-weight:700">📁 BGMを選ぶ<input type="file" id="bf" accept="audio/*" hidden></label><button id="bgm" class="tb">🎵 BGM:OFF</button></div>
<div class="card" id="wait"><div id="wtxt"></div><div class="sub" id="share"></div>
<div class="sub" style="margin-top:8px">お題を追加（、で区切って複数OK）</div>
<div class="row"><input id="aw" placeholder="例：ぞう、ロケット" style="margin:0"><button id="ab" style="flex:0 0 auto">追加</button></div>
<div class="sub" id="pc"></div>
<label id="ol" class="sub" hidden><input type="checkbox" id="oc" style="width:auto;margin:6px 4px 0 0">追加したお題だけで遊ぶ</label>
<button id="start" style="width:100%;margin-top:8px" hidden>ゲームスタート</button></div>
<div id="play" hidden>
<div id="hd"><div class="bx">のこり<b id="rn">-</b>枚</div><span id="hint"></span><div class="bx">のこり<b id="tm">--</b>秒</div></div>
<div id="main"><div id="left"><div id="stage"><div id="ans" hidden></div><canvas id="cv" width="800" height="600"></canvas></div>
<div id="tools" class="card" hidden>
<div class="pal" id="pal"></div>
<div class="tl" id="tl"></div>
<div class="sl">太さ<input type="range" id="rw" min="2" max="40" value="6">濃さ<input type="range" id="ra" min="10" max="100" value="100"></div></div>
</div><div id="right"><div class="row" id="gbox" hidden><input id="gs" placeholder="答えを入力" style="margin:0"><button id="gb" style="flex:0 0 auto">答える</button></div>
<div class="card" id="chat"></div></div></div></div>
<div id="pls"></div></div></div>
<div id="bo"></div><div id="fx"><b>🎉大当たり！🎉<br><span id="fxn"></span></b></div>
<script>
const TIME=180000,AV=["🐱","🐶","🐰","🐻","🦊","🐼","🐸","🐧","🐯","🐵"];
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
function cuin(t,f){const a=ac();if(!a)return;["sawtooth","sine"].forEach((ty,k)=>{const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=ty;
  o.frequency.setValueAtTime(f*(k?2:1),s);o.frequency.exponentialRampToValueAtTime(f*(k?2:1)*2.6,s+.11);
  g.gain.setValueAtTime(k?.12:.07,s);g.gain.exponentialRampToValueAtTime(.001,s+.16);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.18)})}
function fanfare(){for(let i=0;i<7;i++)cuin(i*.12,420*Math.pow(1.1,i));
  for(let i=0;i<14;i++)tone(2000+Math.random()*2200,.85+i*.045,.12,.07,"triangle");
  tone(1568,.85,.7,.1,"sine");tone(2093,.85,.7,.08,"sine")}
const ML=[262,330,392,330,294,349,440,349,262,330,392,523,494,392,330,294];
setInterval(()=>{if(bgmOn&&AC&&!bgmFile){tone(ML[bi%16],0,.35,.05,"triangle");if(bi%4==0)tone(ML[bi%16]/2,0,.6,.04,"sine");bi++}},320);
const au=new Audio();au.loop=true;au.volume=.5;let bgmFile=false;
$("#bgm").onclick=()=>{ac();bgmOn=!bgmOn;if(bgmFile){if(bgmOn)au.play().catch(()=>{});else au.pause()}$("#bgm").textContent="🎵 BGM:"+(bgmOn?"ON":"OFF")};
$("#bf").onchange=e=>{const f=e.target.files[0];if(!f)return;au.src=URL.createObjectURL(f);bgmFile=true;bgmOn=true;au.play().catch(()=>{});$("#bgm").textContent="🎵 BGM:ON"};
function puchun(){const a=ac();if(!a)return;const t=a.currentTime;
  [[300,80,0,.1,"sine",.35],[700,1500,.13,.06,"square",.12],[220,50,.22,.2,"sine",.35]].forEach(([f0,f1,d,l,ty,v])=>{const o=a.createOscillator(),g=a.createGain();o.type=ty;
    o.frequency.setValueAtTime(f0,t+d);o.frequency.exponentialRampToValueAtTime(f1,t+d+l);g.gain.setValueAtTime(v,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+l+.02);o.connect(g);g.connect(a.destination);o.start(t+d);o.stop(t+d+l+.05)})}
let boBusy=false;const boA=new Audio("/blackout.mp3");boA.preload="auto";
function blackout(n){if(boBusy){jackpot(n);return}boBusy=true;const b=$("#bo");b.textContent="";b.className="on g";
  boA.currentTime=0;boA.play().catch(()=>puchun());
  const T=(f,t)=>setTimeout(f,t);
  T(()=>{b.className="on k";b.innerHTML='<div class="bl"></div>'},1100);
  T(()=>{b.insertAdjacentHTML("beforeend",'<div class="rd" style="left:14px"></div><div class="rd" style="right:14px"></div>')},1250);
  T(()=>{b.textContent="";b.className="on o"},1900);
  T(()=>{b.className="on o2";b.innerHTML='<div class="st"></div>'},2150);
  T(()=>{b.className="";b.textContent="";boBusy=false;jackpot(n)},2650)}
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
  $("#go").disabled=true;$("#err").textContent="つないでいます…";ac();bgmOn=true;$("#bgm").textContent="🎵 BGM:ON";fetch("/bgm.mp3",{method:"HEAD"}).then(r=>{if(r.ok){au.src="/bgm.mp3";bgmFile=true;au.play().catch(()=>{})}}).catch(()=>{});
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
  if(d.ok){r.className="ok";r.textContent="🎉 "+d.n+" が正解！";flow(d.n+" 正解！！",1);blackout(d.n)}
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
  if(pl){const dr=S.dr===me;$("#rn").textContent=Math.max(0,S.tot-S.rd+1);const an=$("#ans");an.hidden=S.ph!=="reveal";an.textContent="正解："+(S.w||"");
    $("#hint").textContent=S.ph==="reveal"?"答え： "+(S.w||""):dr?"お題： "+(myWord||"…"):hintText();
    $("#tools").hidden=!(dr&&S.ph==="draw");
    $("#gbox").hidden=!(!dr&&S.ph==="draw"&&!S.cor.includes(me));
    if(S.ph==="draw"&&!dr&&S.cor.includes(me))$("#hint").textContent="正解！ 🎉"}
  const sc=$("#pls");sc.textContent="";const ents=S?Object.entries(S.sc):[];const mx=Math.max(0,...ents.map(e=>e[1].s));
  ents.forEach(([p,x])=>{const r=document.createElement("div");r.className="pc"+(p===me?" me":"")+(S.ph==="draw"&&S.dr===p?" dr":"")+(S.cor&&S.cor.includes(p)?" ok":"");
    const av=document.createElement("div");av.className="av";av.textContent=AV[(parseInt(p.replace(/\D/g,""))||0)%AV.length];
    const nm=document.createElement("div");nm.className="nm";nm.textContent=(S.ph==="end"&&x.s===mx&&mx>0?"👑":"")+x.n+(S.on&&!S.on.includes(p)?"（退出）":"");
    const pt=document.createElement("div");pt.className="pt";pt.textContent=x.s+"点";r.append(av,nm,pt);sc.appendChild(r)});
  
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
function drawPts(d){
  if(d.a<1){let st=LP[d.s];if(!st)st=LP[d.s]={snap:cx.getImageData(0,0,800,600),p:[]};
    st.p.push(...d.p);cx.putImageData(st.snap,0,0);cx.globalAlpha=d.a;cx.strokeStyle=d.c;cx.fillStyle=d.c;cx.lineWidth=d.w;
    const p=st.p;if(p.length<4){cx.beginPath();cx.arc(p[0],p[1],d.w/2,0,7);cx.fill()}else{cx.beginPath();cx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)cx.lineTo(p[i],p[i+1]);cx.stroke()}
    cx.globalAlpha=1;if(d.e)delete LP[d.s];return}
  cx.globalAlpha=d.a;cx.strokeStyle=d.c;cx.fillStyle=d.c;cx.lineWidth=d.w;let l=LP[d.s];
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
const fs=require("fs"),path=require("path");
const BO=Buffer.from("SUQzBAAAAAABIlRYWFgAAAASAAADbWFqb3JfYnJhbmQAbXA0MgBUWFhYAAAAEQAAA21pbm9yX3ZlcnNpb24AMABUWFhYAAAAHAAAA2NvbXBhdGlibGVfYnJhbmRzAGlzb21tcDQyAFRYWFgAAAAYAAADY29tLmFuZHJvaWQudmVyc2lvbgAxNgBUU1NFAAAADwAAA0xhdmY2MC4xNi4xMDAAAAAAAAAAAAAAAP/zgMAAAAAAAAAAAABJbmZvAAAADwAAAGQAAFJxAAcKDA8RFBYZGx4gIyYoKy0wMjU3Ojw/QURGSUxOUVNWWFtdYGJlZ2psb3J0d3l8foGDhoiLjZCTlZianZ+ipKeprK6xs7a5u77Aw8XIys3P0tTX2dzf4eTm6evu8PP1+Pr9/wAAAABMYXZjNjAuMzEAAAAAAAAAAAAAAAAkAsAAAAAAAABScShYVwUAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAD/84DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//OCxDsAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV
VVVVVVTEFNRTMuMTAwFl0GCG6OhiiRoCxaEz7059U5q8KkD1+z63TdkxESNZAOdYO1UOEcBKk8WI6SwQFzbxz/84LEOwAAA0gAAAAA47004kgEGUKA4obBCDQLgqEWF+GGjznOuP/m9/e9739KPH8fDyJqHHw/vilNXvh/fFKe98P74eUy/f397336U9NZv6QHjyPujyJmHHwr48BWPMsbPZ/HgMETLGzpzzI4eIDzwDBwf//////////EzD8CIiOeAYMj4BgiO8AE8AOtDwAwPbf/R6r/QyMIAo1nZT5aj/rHCAEHhnwYixH8CAqYdBZ1xEmxQlz/MHgFWRPg+ywTGxYEZd//RJL5xA30QTfLLP/zgsT2LooZJWtaeAHWpD//+ULkZItwwuYjYTUM+AI1Kwf//9Hte6lC/UfzLIOMnCwxEUjDQpMFDz////ygDGAAA5jT1K0c0czKkSN0HoyICjQY1MFAgxMMjEw+//////iE4sdl8X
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
/zgsTZJ0wK2jZ6BViwcxTLLo5L2mNhklfPNE5I6b2hWYHMghPVTmP/Ho8YyxOe46yyCiKAaQNOxd7KtWjUtSN+iAAKkTk2k4tsThDPCc4f+lGOyulSNDlsZlxYQLOixbp6je72h/+Em//22CIADhYBARSA+CGOeJcPh8PozYexo79W5CMQJkEQcGPiBT4eFzhxkUYKKgAiAII1EgBRIoTUURr2DoE1UKWQ9dtiEE9JfFEFgmko2lzUTe46A1aHvkymOUUiKEwOsXYJFAHcIWFv//OCxPgvDBLFVHpLrDamZIjtNEzcumxcQNTCdGjcmzZObi5w1gmxRcPGZuWDpMDYPl5iYRSc4mymNkqS3KBfLp1AuJLKZ5ZSWqiovpGJQQRSSqPFQuGDXKjIJoKSZFjdamJ4nCDkyVzyi8aFM4mZlR06m///rQoJFZJNlF9k0DQuFU3KR5UuF8+dJtM1cuolxCYFwuL/+kkfJomBzieROFYnFLRYvK
IIXC+al41MSsSKFQBgCgSpHSC7YrAgJQAgq0dJbknIAA1AnZLmo2l618r/84LE/zfcFsGNT5gA9ULUK5YF0HOiqmMUlY6EHLKNjsStZYNtsNdhQYHeMHbIoYLVruYm8ABERaUyWAadI2WSddDivirZEHbabLWlOW8pKaV2XWlJLxVLwKuieC/Geo/P265mRnIqtFS25Emdu5MfBisdaAoi5DCp2qyNf7gvG/sbZzEZDJXCaduIyGG5VhI4LkMsduExp72uUTWWbTkplNLKmkxmJva0icl0qty2U3rcNRaJQzSKg5JYPt8///5uHXksvPFY+3Kjnd9t4csUMf/zgMTjTSwWrWGZyAB4U/Edo4ap52I2J6VW52Uy2GaahdmEUtDHZjbd4Gzu9/Tyx55fgqld57bEB9lUZsMtfSw8GH3Lfe4PQxN85dWprsqt0v/dppmxS3LcqzpZTGbywEsRCoVNWhFIpaVQoWYIgsCTKwqRStChQtJIqs
B0AsAsaUDYGwfWHIAoAEPiQag1FaKFhZdhY6Q5AFAAh8NBqDUGppQKgFg9ooWFha1JKZtVqGVahmyRVrlVrZlrhm1VvVa2Za4a9Vb1WoYWXZmuSRX/84LEcSaKZmijyUABKgoqEE8CmwU7EVkE/C6Cv//8Vx4KcCu4d/9BWwU0KGZBXQV4L+R3/4LVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==","base64");
const server=http.createServer((q,r)=>{
  if(q.url.split("?")[0]==="/blackout.mp3"){r.writeHead(200,{"Content-Type":"audio/mpeg","Content-Length":BO.length,"Cache-Control":"max-age=86400"});return r.end(BO)}
  if(q.url.split("?")[0]==="/bgm.mp3"){const f=path.join(__dirname,"bgm.mp3");
    if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
    const b=fs.readFileSync(f),m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||"");
    if(m){const st=m[1]?+m[1]:0,en=m[2]?Math.min(+m[2],b.length-1):b.length-1;
      r.writeHead(206,{"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Content-Range":"bytes "+st+"-"+en+"/"+b.length,"Content-Length":en-st+1});return r.end(b.slice(st,en+1))}
    r.writeHead(200,{"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Content-Length":b.length});return r.end(b)}
  r.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});r.end(HTML)});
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
