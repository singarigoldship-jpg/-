const http=require("http");
const {WebSocketServer}=require("ws");
const HTML=String.raw`<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>お絵描きの林</title>
<style>
:root{--bg:#fff4dc;--fg:#5a3d2b;--card:#fffdf6;--line:#e0b97a;--acc:#ff8fa3;--acc2:#7ccf8a;--ok:#2e9d4f}
*{box-sizing:border-box}
html,body{margin:0;color:var(--fg);font-family:"Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif;background:#9ad8a8;-webkit-tap-highlight-color:transparent}
#app{max-width:none;margin:0;padding:0}#lobby{max-width:520px;margin:12px auto;width:calc(100% - 24px)}#game{display:flex;flex-direction:column;min-height:100dvh}#play{flex:1}#wait{margin:8px}#left{min-width:0}
h1{margin:4px auto 10px;font-size:26px;text-align:center;color:#fff;text-shadow:0 2px 0 #7a4a22,2px 2px 0 #7a4a22,-2px 2px 0 #7a4a22;background:linear-gradient(#d9a15f,#b87a3b);border:4px solid #7a4a22;border-radius:18px;padding:6px 10px;max-width:420px;box-shadow:0 5px 0 #7a4a22,inset 0 3px 0 #ecc48d}
body{background:radial-gradient(circle at 12px 12px,#fff8 3px,transparent 4px),radial-gradient(circle at 36px 36px,#fff6 2px,transparent 3px),linear-gradient(160deg,#cdeeb8,#9ad8a8 60%,#7cc7b0) fixed;background-size:48px 48px,48px 48px,auto;min-height:100dvh}
.card{background:linear-gradient(#fffdf6,#fff6e0);border:4px solid #d9a15f;border-radius:22px;padding:12px;margin:10px 0;box-shadow:0 5px 0 #b87a3b,inset 0 0 0 3px #fff}
input,textarea{width:100%;font-size:16px;padding:10px;border:3px solid var(--line);border-radius:14px;background:#fff;color:var(--fg);margin:4px 0 8px;font-family:inherit}
button{font-family:inherit;font-size:16px;font-weight:700;border:0;border-radius:16px;padding:11px 16px;background:linear-gradient(#ffa7b6,#ff7f98);color:#fff;text-shadow:0 1px 0 #c94a68;box-shadow:0 5px 0 #d96b82,inset 0 2px 0 #ffd0d8;transition:transform .05s}
button:active,label.tb:active{transform:translateY(4px) scale(.96);box-shadow:0 1px 0 #d96b82;filter:brightness(1.1)}button:disabled{opacity:.4}
.sub{font-size:12px;opacity:.75}.row{display:flex;gap:8px;align-items:center}.row>input{flex:1}
#hd{display:flex;justify-content:space-between;align-items:center;font-size:20px;font-weight:700;min-height:48px;gap:6px;background:#fffdf6;border:0;border-bottom:4px solid #b87a3b;border-radius:0;padding:4px 10px;margin:0}.bx{font-size:12px;text-align:center;background:#ffe3c2;border-radius:12px;padding:3px 8px;line-height:1.2}.bx b{font-size:22px;color:#e0666f;margin:0 2px}#hint{flex:1;text-align:center;letter-spacing:2px;font-size:20px}
#main{display:grid;gap:0}#right{padding:6px}#ans{position:absolute;left:0;right:0;bottom:8%;text-align:center;font-size:34px;font-weight:700;color:#1faa4a;text-shadow:0 0 4px #fff,0 0 4px #fff,0 0 6px #fff;z-index:2;pointer-events:none}
#pls{display:flex;gap:6px;overflow-x:auto;padding:8px 6px calc(10px + env(safe-area-inset-bottom,0px));margin:0;position:sticky;bottom:0;z-index:5;background:linear-gradient(#e9c28a,#c98f4f);border-top:4px solid #7a4a22}.pc{flex:0 0 88px;background:linear-gradient(#fffdf6,#ffeccb);border:3px solid #d9a15f;box-shadow:0 3px 0 #b87a3b;border-radius:14px;padding:4px;text-align:center;font-size:12px;position:relative}
.pc .av{font-size:30px;line-height:1.2}.pc .nm{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pc .pt{background:#fff1c9;border-radius:8px;font-weight:700}
.pc.me{border-color:#e0666f}.pc.dr{background:#ffe3ec}.pc.dr::before{content:"✏️";position:absolute;top:-8px;right:-4px;font-size:18px}.pc.ok{background:#e1f6e5}.pc.ok::after{content:"⭕";position:absolute;top:-8px;left:-4px}
@media(min-width:820px){#main{grid-template-columns:1fr 320px}#chat{height:55vh!important}#stage{max-width:calc(100dvh - 190px)}}
select.tb{border:0;border-radius:12px;font-family:inherit;font-weight:700;padding:6px}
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
#stage{position:relative;overflow:hidden;border:0;border-radius:0;background:#fff;width:100%;margin:0 auto}
#cv{width:100%;aspect-ratio:1;display:block;touch-action:none}
.fl{position:absolute;left:100%;white-space:nowrap;font-weight:700;font-size:18px;color:#000;text-shadow:-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff,1px 1px 0 #fff,0 0 4px #fff;animation:fly 7s linear forwards;pointer-events:none}
.fl.ok{font-size:26px;color:#ff2d6f}
@keyframes fly{to{left:-70%}}
#tools{margin:0;padding:6px;border-radius:0;border-left:0;border-right:0}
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
<div id="app"><h1>🌳 お絵描きの林 🎨</h1>
<div id="lobby" class="card">
<div class="sub">1人がお題の絵を描いて、みんなで当てよう！</div>
<label>なまえ<input id="nm" maxlength="10" placeholder="ニックネーム"></label>
<label>ルームコード（みんな同じにする）<input id="cd" maxlength="8"></label>
<button id="go" style="width:100%">🌳 森にはいる</button><div id="err" class="sub" style="margin-top:8px"></div></div>
<div id="game" hidden>
<div class="row" style="justify-content:flex-end;padding:6px 8px 0"><select id="bs" class="tb"><option value="0">🎵 BGMなし</option><option value="1" selected>🎵 Hopes and Dreams</option><option value="2">🎵 Only My Railgun</option><option value="3">🎵 BGM 3</option><option value="s">🎵 内蔵メロディ</option><option value="f">📁 自分のファイル…</option></select><input type="file" id="bf" accept="audio/*" hidden></div>
<div class="card" id="wait"><div id="wtxt"></div><div id="rank" style="font-size:18px;font-weight:700;line-height:1.8"></div><div class="sub" id="share"></div>
<div class="sub" style="margin-top:8px">お題を追加（、で区切って複数OK）</div>
<div class="row"><input id="aw" placeholder="例：ぞう、ロケット" style="margin:0"><button id="ab" style="flex:0 0 auto">追加</button></div>
<div class="sub" id="pc"></div>
<label id="ol" class="sub" hidden><input type="checkbox" id="oc" style="width:auto;margin:6px 4px 0 0">追加したお題だけで遊ぶ</label>
<button id="start" style="width:100%;margin-top:8px" hidden>ゲームスタート</button></div>
<div id="play">
<div id="hd"><div class="bx">のこり<b id="rn">-</b>枚</div><span id="hint"></span><div class="bx">のこり<b id="tm">--</b>秒</div></div>
<div id="main"><div id="left"><div id="stage"><div id="ans" hidden></div><canvas id="cv" width="800" height="800"></canvas></div>
<div id="tools" class="card" hidden>
<div class="pal" id="pal"></div>
<div class="tl" id="tl"></div>
<div class="sl">太さ<input type="range" id="rw" min="2" max="40" value="6">濃さ<input type="range" id="ra" min="10" max="100" value="100"></div></div>
</div><div id="right"><div class="row" id="gbox" hidden><input id="gs" placeholder="答えを入力" style="margin:0"><input type="color" id="fc" value="#000000" title="文字の色" style="flex:0 0 44px;height:42px;padding:0;margin:0"><button id="gb" style="flex:0 0 auto">答える</button></div>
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
function clearCv(){cx.globalAlpha=1;cx.fillStyle="#fff";cx.fillRect(0,0,800,800)}clearCv();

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
setInterval(()=>{if(bgmOn&&AC){tone(ML[bi%16],0,.35,.05,"triangle");if(bi%4==0)tone(ML[bi%16]/2,0,.6,.04,"sine");bi++}},320);
const au=new Audio();au.loop=true;au.volume=.5;let bgmMode="1";
function setBgm(v){bgmMode=v;au.pause();bgmOn=false;
  if(v==="s")bgmOn=true;else if(v==="f"){$("#bf").click()}else if(v!=="0"){au.src="/bgm"+v+".mp3";au.play().catch(()=>{})}}
au.onerror=()=>{if(bgmMode!=="f"&&bgmMode!=="0"&&bgmMode!=="s"){bgmMode="s";bgmOn=true;$("#bs").value="s"}};
$("#bs").onchange=e=>{ac();setBgm(e.target.value)};
$("#bf").onchange=e=>{const f=e.target.files[0];if(!f)return;au.src=URL.createObjectURL(f);bgmMode="f";bgmOn=false;au.play().catch(()=>{})};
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
function flow(t,ok,c){const e=document.createElement("div");e.className="fl"+(ok?" ok":"");if(!ok&&c)e.style.color=c;e.textContent=t;e.style.top=(4+Math.random()*80)+"%";$("#stage").appendChild(e);setTimeout(()=>e.remove(),7200)}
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
  $("#go").disabled=true;$("#err").textContent="つないでいます…";ac();setBgm($("#bs").value);
  try{room=await connect("oek-"+code)}catch(e){$("#err").textContent="つながりませんでした。少し待ってもう一度押してね";$("#go").disabled=false;return}
  try{location.hash=code}catch(e){}
  await room.presence({name});
  $("#lobby").hidden=true;$("#game").hidden=false;document.querySelector("h1").hidden=true;wire();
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
  room.on("clear",m=>{const u=m.data&&m.data.u;if(u&&m.sameTab)return;if(!(fh(m)||free()||m.peer===(S&&S.dr)))return;if(u)pushSnap();clearCv()});
  room.on("undo",m=>{if(m.sameTab)return;if(!free()&&(!S||m.peer!==S.dr))return;if(stk.length)cx.putImageData(stk.pop(),0,0)});
  room.on("chat",m=>{if(fh(m))addChat(m.data)});
  room.on("stroke",m=>{if(m.sameTab)return;if(!free()&&(!S||m.peer!==S.dr))return;drawPts(m.data)});
  room.on("fill",m=>{if(m.sameTab)return;if(!free()&&(!S||m.peer!==S.dr))return;fillAt(m.data.x,m.data.y,m.data.c)});
  room.on("guess",m=>{if(isHost)onGuess(m)});
  room.on("addw",m=>{if(isHost)addWords(m.data&&m.data.t)});
  room.on("only",m=>{if(fh(m)){}});
  setInterval(tick,250)}

// ホスト
const nameOf=p=>{const x=room.peers().find(q=>q.peer===p);return x?x.presence.name||"?":"?"};
function addWords(t){String(t||"").split(/[,、\n]/).map(s=>s.trim().slice(0,12)).filter(Boolean).forEach(w=>{if(H.pool.length<100&&!H.pool.includes(w))H.pool.push(w)});bc()}
function bc(){if(!isHost)return;
  room.peers().forEach(p=>{if(!H.sc[p.peer])H.sc[p.peer]={n:p.presence.name||"?",s:0};else H.sc[p.peer].n=p.presence.name||H.sc[p.peer].n});
  room.emit("state",{ph:H.ph,dr:H.dr||null,len:H.len||0,fc:H.fc||"",rem:Math.max(0,H.end-Date.now()),sc:H.sc,cor:H.cor,rd:H.idx+1,tot:7,w:H.ph==="draw"?null:(H.word||null),on:room.peers().map(p=>p.peer),pc:H.pool.length,oc:H.only})}
function beat(){if(H.ph==="draw"&&!room.peers().some(p=>p.peer===H.dr))endTurn();bc()}
function startGame(){H.order=room.peers().map(p=>p.peer).sort();H.idx=-1;Object.values(H.sc).forEach(x=>x.s=0);nextTurn()}
function nextTurn(){clearTimeout(H.tm);
  const here=i=>room.peers().some(p=>p.peer===H.order[i%H.order.length]);
  H.idx++;let k=0;while(H.idx<7&&k<H.order.length&&!here(H.idx)){H.idx++;k++}
  if(H.idx>=7||!here(H.idx)){H.ph="end";H.dr=null;bc();return}
  const pl=H.only&&H.pool.length?H.pool.map(w=>[w]):H.pool.map(w=>[w]).concat(WORDS);
  const v=pl[Math.floor(Math.random()*pl.length)];
  H.dr=H.order[H.idx%H.order.length];H.v=v.map(N);H.word=v[0];H.len=N(v[0]).length;H.fc=v[0][0];H.cor=[];H.ph="draw";H.end=Date.now()+TIME;
  room.emit("clear");room.emit("word",{to:H.dr,w:v[0]});bc();H.tm=setTimeout(endTurn,TIME)}
function endTurn(){if(H.ph!=="draw")return;clearTimeout(H.tm);H.ph="reveal";H.end=Date.now()+6000;bc();H.tm=setTimeout(nextTurn,6000)}
function onGuess(m){if(H.ph!=="draw"||m.peer===H.dr||H.cor.includes(m.peer))return;
  const t=String((m.data&&m.data.t)||"").slice(0,30);if(!t)return;const n=nameOf(m.peer);
  if(H.v.includes(N(t))){H.cor.push(m.peer);const b=Math.ceil(Math.max(0,H.end-Date.now())/3000);
    (H.sc[m.peer]||(H.sc[m.peer]={n,s:0})).s+=50+b;if(H.sc[H.dr])H.sc[H.dr].s+=30;
    room.emit("chat",{n,ok:1});
    endTurn()}
  else room.emit("chat",{n,t,c:/^#[0-9a-f]{6}$/i.test((m.data||{}).c)?m.data.c:"#000000"})}

// 表示
function addChat(d){const el=$("#chat"),r=document.createElement("div");
  if(d.ok){r.className="ok";r.textContent="🎉 "+d.n+" が正解！";flow(d.n+" 正解！！",1);blackout(d.n)}
  else if(d.sys){r.className="sub";r.textContent=d.sys}else{r.textContent=d.n+"： "+d.t;flow(d.t,0,d.c)}
  el.appendChild(r);el.scrollTop=el.scrollHeight}
let lastRd="";
function hintText(){const left=Math.ceil((S.t0+S.rem-Date.now())/1000);
  if(left>60)return "？？？";const a=[...("○".repeat(S.len))];if(left<=20&&a.length)a[0]=S.fc;return a.join("")+"（"+S.len+"もじ）"}
function render(){if(!room)return;const ps=room.peers();const an=$("#ans");an.hidden=!(S&&S.ph==="reveal");an.textContent="正解："+((S&&S.w)||"");
  const pl=S&&S.ph!=="lobby"&&S.ph!=="end";$("#wait").hidden=pl;$("#hd").hidden=!pl;$("#right").hidden=!pl;$("#tools").hidden=!(free()||(pl&&S.dr===me&&S.ph==="draw"));
  if(!pl){const end=S&&S.ph==="end";const rk=$("#rank");rk.textContent="";if(end)Object.values(S.sc).sort((a,b)=>b.s-a.s).forEach((x,i)=>{const d=document.createElement("div");d.textContent=(["🥇","🥈","🥉"][i]||(i+1)+"位")+" "+x.n+"　"+x.s+"点";rk.appendChild(d)});
    $("#wtxt").textContent=(end?"🏆 おしまい！ スコアを見てね":"ともだちを待っています… "+ps.length+" 人（待っている間は、下でみんなで自由に描けるよ）")+(hostPeer?"":"（ホスト不在）");
    $("#share").textContent="ルームコード： "+code;
    $("#pc").textContent=S&&S.pc?"追加されたお題： "+S.pc+" こ":"";
    $("#ol").hidden=!isHost;
    const b=$("#start");b.hidden=!isHost;b.disabled=ps.length<2;b.textContent=end?"もういちど遊ぶ":(ps.length<2?"2人以上で開始できます":"ゲームスタート")}
  if(pl){const dr=S.dr===me;$("#rn").textContent=Math.max(0,S.tot-S.rd+1);
    $("#hint").textContent=S.ph==="reveal"?"答え： "+(S.w||""):dr?"お題： "+(myWord||"…"):hintText();
    $("#tools").hidden=!(dr&&S.ph==="draw");
    $("#gbox").hidden=!(!dr&&S.ph==="draw"&&!S.cor.includes(me));
    if(S.ph==="draw"&&!dr&&S.cor.includes(me))$("#hint").textContent="正解！ 🎉"}
  const sc=$("#pls");sc.textContent="";const ents=S?Object.entries(S.sc):[];const mx=Math.max(0,...ents.map(e=>e[1].s));
  ents.forEach(([p,x])=>{const r=document.createElement("div");r.className="pc"+(p===me?" me":"")+(S.ph==="draw"&&S.dr===p?" dr":"")+(S.cor&&S.cor.includes(p)?" ok":"");
    const av=document.createElement("div");av.className="av";av.textContent=AV[(parseInt(p.replace(/\D/g,""))||0)%AV.length];
    const nm=document.createElement("div");nm.className="nm";nm.textContent=(S.ph==="end"&&x.s===mx&&mx>0?"👑":"")+x.n+(S.on&&!S.on.includes(p)?"（退出）":"");
    const pt=document.createElement("div");pt.className="pt";pt.textContent=x.s+"点";r.append(av,nm,pt);sc.appendChild(r)});
  
  if(S&&pl&&S.ph==="draw"&&lastRd!==S.rd+"d"){lastRd=S.rd+"d";stk=[];addChat({sys:"第"+S.rd+"ラウンド： "+(S.sc[S.dr]?S.sc[S.dr].n:"?")+" さんが描くよ！"});clearCv()}}
function tick(){if(!S||S.ph==="lobby"||S.ph==="end"){$("#tm").textContent="--";return}
  $("#tm").textContent=Math.max(0,Math.ceil((S.t0+S.rem-Date.now())/1000));
  if(S.ph==="draw"&&S.dr!==me&&!S.cor.includes(me))$("#hint").textContent=hintText()}
$("#start").onclick=()=>{if(isHost){H.only=$("#oc").checked;startGame()}};
$("#ab").onclick=()=>{const t=$("#aw").value;if(t.trim()){room.emit("addw",{t});$("#aw").value="";addChat({sys:"お題を追加したよ"})}};
function sendGuess(){const t=$("#gs").value.trim();if(!t)return;$("#gs").value="";room.emit("guess",{t,c:$("#fc").value})}
$("#gb").onclick=sendGuess;$("#gs").addEventListener("keydown",e=>{if(e.key==="Enter")sendGuess()});

// お絵かき
const COL="#222222,#8d6e63,#e53935,#ff7043,#fb8c00,#fdd835,#c6e03b,#43a047,#00897b,#29b6f6,#1e88e5,#3949ab,#8e24aa,#ec407a,#ffcdd2,#ffffff".split(",");
let col=COL[0],tool="p";
const TL=[["p","✏️ペン"],["m","🖍マーカー"],["c","📏えんぴつ"],["l","➖直線"],["f","🪣塗りつぶし"],["e","🧽消しゴム"]];
(function(){const P=$("#pal"),T=$("#tl");
  COL.forEach(c=>{const b=document.createElement("button");b.className="sw";b.style.background=c;b.onclick=()=>{col=c;if(tool==="e")tool="p";sync()};P.appendChild(b)});
  const ci=document.createElement("input");ci.type="color";ci.style.cssText="width:34px;height:30px;padding:0;margin:0;border:0";ci.oninput=()=>{col=ci.value;if(tool==="e")tool="p";sync()};P.appendChild(ci);
  TL.forEach(([k,l])=>{const b=document.createElement("button");b.className="tb";b.dataset.k=k;b.textContent=l;b.onclick=()=>{tool=k;sync()};T.appendChild(b)});
  const k=document.createElement("button");k.className="tb";k.textContent="🗑全消し";k.onclick=()=>{pushSnap();clearCv();room.emit("clear",{u:1})};T.appendChild(k);
  const u=document.createElement("button");u.className="tb";u.textContent="↩️ 一手戻る";u.onclick=undo;T.insertBefore(u,T.firstChild);
  window.sync=()=>{P.querySelectorAll(".sw").forEach((b,i)=>b.classList.toggle("on",tool!=="e"&&COL[i]===col));T.querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===tool))};sync()})();
const LP={};
function drawPts(d){
  if(d.a<1){let st=LP[d.s];if(!st){st=LP[d.s]={snap:cx.getImageData(0,0,800,800),p:[]};stk.push(st.snap);if(stk.length>30)stk.shift()}
    st.p.push(...d.p);cx.putImageData(st.snap,0,0);cx.globalAlpha=d.a;cx.strokeStyle=d.c;cx.fillStyle=d.c;cx.lineWidth=d.w;
    const p=st.p;if(p.length<4){cx.beginPath();cx.arc(p[0],p[1],d.w/2,0,7);cx.fill()}else{cx.beginPath();cx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)cx.lineTo(p[i],p[i+1]);cx.stroke()}
    cx.globalAlpha=1;if(d.e)delete LP[d.s];return}
  if(LP[d.s]===undefined)pushSnap();cx.globalAlpha=d.a;cx.strokeStyle=d.c;cx.fillStyle=d.c;cx.lineWidth=d.w;let l=LP[d.s];
  for(let i=0;i<d.p.length;i+=2){const x=d.p[i],y=d.p[i+1];
    if(l){cx.beginPath();cx.moveTo(l[0],l[1]);cx.lineTo(x,y);cx.stroke()}else{cx.beginPath();cx.arc(x,y,d.w/2,0,7);cx.fill()}l=[x,y]}
  LP[d.s]=d.e?null:l;cx.globalAlpha=1}
function fillAt(x,y,hex){pushSnap();const im=cx.getImageData(0,0,800,800),d=im.data,i0=(y*800+x)*4,t=[d[i0],d[i0+1],d[i0+2]];
  const c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;if(t[0]===r&&t[1]===g&&t[2]===b)return;
  const v=new Uint8Array(640000),st=[x,y];
  while(st.length){const yy=st.pop(),xx=st.pop();if(xx<0||yy<0||xx>=800||yy>=800)continue;const p=yy*800+xx;if(v[p])continue;const i=p*4;
    if(Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])>90)continue;
    v[p]=1;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;st.push(xx+1,yy,xx-1,yy,xx,yy+1,xx,yy-1)}
  cx.putImageData(im,0,0)}
let cur=null,buf=[],ft=null,sid=0,snap=null,p0=null;
const free=()=>!S||S.ph==="lobby"||S.ph==="end";
const can=()=>free()||(S&&S.ph==="draw"&&S.dr===me);
let stk=[];function pushSnap(){stk.push(cx.getImageData(0,0,800,800));if(stk.length>30)stk.shift()}
function undo(){if(!can()||!stk.length)return;cx.putImageData(stk.pop(),0,0);room.emit("undo")}
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||"")){e.preventDefault();undo()}});
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("button,label.tb")){tone(700,0,.06,.07,"square");if(navigator.vibrate)navigator.vibrate(12)}});
function pt(e){const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(799,Math.round((e.clientX-r.left)/r.width*800))),Math.max(0,Math.min(799,Math.round((e.clientY-r.top)/r.height*800)))]}
function flush(end){if(!cur)return;
  if(cur.k!=="l"&&(buf.length||end)){const pw=cur.pw&&cur.pw.length?cur.pw.reduce((a,b)=>a+b,0)/cur.pw.length:1;cur.pw=[];const d={s:cur.s,c:cur.c,w:cur.w*pw,a:cur.a,p:buf,e:end?1:0};buf=[];room.emit("stroke",d)}
  if(end){clearInterval(ft);cur=null}}
function style(){const w=+$("#rw").value,a=+$("#ra").value/100;
  if(tool==="m")return{c:col,w:w*2,a:a*.4};if(tool==="c")return{c:col,w:Math.min(w,3),a:a};
  if(tool==="e")return{c:"#ffffff",w:w*3,a:1};return{c:col,w:w,a:a}}
cv.addEventListener("pointerdown",e=>{if(!can())return;const[x,y]=pt(e);
  if(tool==="f"){fillAt(x,y,col);room.emit("fill",{x,y,c:col});return}
  cv.setPointerCapture(e.pointerId);const s=style();cur={s:me+"-"+(++sid),k:tool,pen:e.pointerType==="pen",pw:[],...s};
  if(tool==="l"){snap=cx.getImageData(0,0,800,800);p0=[x,y];stk.push(snap);if(stk.length>30)stk.shift();return}
  drawPts({s:cur.s,c:cur.c,w:cur.w,a:cur.a,p:[x,y],e:0});buf.push(x,y);ft=setInterval(()=>flush(false),90)});
cv.addEventListener("pointermove",e=>{if(!cur)return;const[x,y]=pt(e);
  if(cur.k==="l"){cx.putImageData(snap,0,0);cx.globalAlpha=cur.a;cx.strokeStyle=cur.c;cx.lineWidth=cur.w;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(x,y);cx.stroke();cx.globalAlpha=1;cur.q=[x,y];return}
  const pf=cur.pen&&cur.a>=1?.25+1.5*e.pressure:1;cur.pw.push(pf);drawPts({s:cur.s,c:cur.c,w:cur.w*pf,a:cur.a,p:[x,y],e:0});buf.push(x,y);if(buf.length>300)flush(false)});
["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,()=>{if(!cur)return;
  if(cur.k==="l"){if(cur.q){const s=cur.s;room.emit("stroke",{s,c:cur.c,w:cur.w,a:cur.a,p:[p0[0],p0[1],cur.q[0],cur.q[1]],e:1})}cur=null;return}
  drawPts({s:cur.s,c:cur.c,w:cur.w,a:cur.a,p:[],e:1});flush(true)}));
</script></body></html>
`;
const fs=require("fs"),path=require("path");
const BF=path.join(__dirname,"blackout.mp3");
const server=http.createServer((q,r)=>{
  if(q.url.split("?")[0]==="/blackout.mp3"){if(!fs.existsSync(BF)){r.writeHead(404);return r.end()}const b=fs.readFileSync(BF);r.writeHead(200,{"Content-Type":"audio/mpeg","Content-Length":b.length});return r.end(b)}
  const pu=q.url.split("?")[0];if(/^\/bgm[123]\.mp3$/.test(pu)){const f=path.join(__dirname,pu.slice(1));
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
