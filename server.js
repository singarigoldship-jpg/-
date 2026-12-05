const http=require("http");
const {WebSocketServer}=require("ws");
const HTML=String.raw`<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>お絵描きの林</title>
<meta name="description" content="みんなで描いて、みんなで当てる！ お絵かきチャットゲーム「お絵描きの林」">
<meta property="og:type" content="website"><meta property="og:site_name" content="お絵描きの林">
<meta property="og:title" content="あつまれ！お絵描きの林"><meta property="og:description" content="みんなで描いて、みんなで当てる！ お絵かきチャットゲーム">
<meta property="og:image" content="__ORIGIN__/ogp.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="__ORIGIN__/">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="あつまれ！お絵描きの林"><meta name="twitter:description" content="みんなで描いて、みんなで当てる！ お絵かきチャットゲーム"><meta name="twitter:image" content="__ORIGIN__/ogp.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Mochiy+Pop+One&family=M+PLUS+Rounded+1c:wght@700;800&display=swap" rel="stylesheet">
<style>
:root{--ui:"Mochiy Pop One","M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif;--bg:#fff4dc;--fg:#5a3d2b;--card:#fffdf6;--line:#e0b97a;--acc:#ff8fa3;--acc2:#7ccf8a;--ok:#2e9d4f}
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
@media(min-width:820px){#main{grid-template-columns:1fr 320px}#chat{height:55vh!important}#stage{max-width:calc((100dvh - 190px)*1.5)}}
#avs img{width:100%;aspect-ratio:1;border-radius:50%;object-fit:cover;border:3px solid transparent;background:#eee}#avs img.on{border-color:#e0666f;transform:scale(1.1)}.pc .av img{width:44px;height:44px;border-radius:50%;object-fit:cover}
h1,button,select,.bx,.bx b,#hint,.sub,.tb,.ft,.fs,#ans,.fl.ok,#fx b,.pt,#wtxt,#share,.fc{font-family:var(--ui)}
.pc.off{opacity:.45}#zin{position:relative;transform-origin:0 0}
#cdn{position:fixed;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;pointer-events:none;font-family:var(--ui);font-size:42vmin;color:#fff;-webkit-text-stroke:6px #e0245e;opacity:0}
#cdn.on{animation:cdp .9s ease-out forwards}@keyframes cdp{0%{opacity:.95;transform:scale(1.6)}100%{opacity:0;transform:scale(.8)}}
.rare{background:linear-gradient(90deg,#ff3b3b,#ffa500,#ffe600,#2ecc40,#1e90ff,#8e44ad,#ff3b3b);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:rbw 1.5s linear infinite;font-weight:700;font-size:20px;font-family:var(--ui);-webkit-text-stroke:.5px #fff8}
@keyframes rbw{to{background-position:200% 0}}
.gem{position:fixed;left:50%;top:50%;z-index:19;pointer-events:none;width:150px;height:190px;margin:-95px 0 0 -75px;border-radius:50%/62% 62% 38% 38%;background:radial-gradient(circle at 35% 30%,#fff9 0,#b388ff55 40%,#6a1b9a66 100%);border:5px solid #e6c6ff;box-shadow:0 0 30px 10px #c58cff,inset 0 0 25px #fff8;display:flex;align-items:center;justify-content:center;font-family:var(--ui);font-size:34px;color:#fff;text-shadow:0 0 10px #a64dff;animation:gemup 3s ease-out forwards}
@keyframes gemup{0%{opacity:0;transform:translateY(60px) scale(.6)}25%{opacity:1;transform:translateY(0) scale(1)}80%{opacity:1;transform:translateY(-40px) scale(1.05)}100%{opacity:0;transform:translateY(-110px) scale(1.1)}}
#ag{position:fixed;inset:0;z-index:25;background:#000;overflow:hidden}#ag[hidden]{display:none}
#ag video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ag img{position:absolute;left:50%;top:50%;width:min(70vw,640px);border:6px solid #fff;border-radius:12px;box-shadow:0 0 40px #fff;transform:translate(-50%,-50%) scale(.5);opacity:0}
#ag .agt{position:absolute;left:0;right:0;bottom:10%;text-align:center;font-family:var(--ui);font-size:12vmin;color:#fff;-webkit-text-stroke:3px #e0245e;text-shadow:0 0 25px #ffd54a;opacity:0}.rxb{padding:2px 8px;font-size:18px;background:#fff;box-shadow:0 3px 0 #d9a15f;border:2px solid #d9a15f;border-radius:12px}.rxe{position:absolute;bottom:4%;font-size:26px;animation:rise 2.2s ease-out forwards;pointer-events:none;z-index:3}@keyframes rise{to{transform:translateY(-90px);opacity:0}}
#fin{position:fixed;inset:0;z-index:15;background:linear-gradient(160deg,#cdeeb8,#9ad8a8 60%,#7cc7b0);display:flex;flex-direction:column;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));gap:8px;overflow:hidden}
#fin[hidden]{display:none}
.ft{font-size:17px;text-align:center;color:#fff;background:linear-gradient(#d9a15f,#b87a3b);border:3px solid #7a4a22;border-radius:14px;padding:6px 8px;text-shadow:1px 1px 0 #7a4a22}
.fg{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;align-content:center;align-items:start}
.fg.w{grid-template-columns:repeat(auto-fit,minmax(0,520px));justify-content:center}
.fi{position:relative;background:#fff;border:3px solid #d9a15f;border-radius:10px;overflow:hidden}
.fi img{width:100%;display:block;aspect-ratio:3/2;object-fit:cover}
.fi.lk{border-color:#ff4f79;box-shadow:0 0 12px #ff4f79}.fi.own{opacity:.5}
.fh{position:absolute;right:2px;top:0;font-size:22px}
.fc{font-size:11px;text-align:center;background:#fff7e0;padding:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fs{text-align:center;font-size:14px}.fs b{font-size:20px;color:#e0666f}
.fg.w .fc{font-size:16px}
.rk{background:#fffdf6;border:3px solid #d9a15f;border-radius:12px;padding:6px 10px;font-weight:700;line-height:1.6;font-size:14px}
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
.ly{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}#cv{width:100%;aspect-ratio:3/2;display:block;touch-action:none}
.fl{position:absolute;left:100%;white-space:nowrap;font-weight:700;font-size:18px;color:#000;text-shadow:-1px -1px 0 #fff,1px -1px 0 #fff,-1px 1px 0 #fff,1px 1px 0 #fff,0 0 4px #fff;animation:fly 7s linear forwards;pointer-events:none}
.fl.ok{font-size:26px;color:#ff2d6f}
@keyframes fly{to{left:-70%}}
#tools{margin:0;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));border-radius:0;border-left:0;border-right:0;max-height:46vh;overflow:auto}
#tools.stk{position:sticky;bottom:0;z-index:6}
.pal{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
.sw{width:24px;height:24px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #c8955a;padding:0}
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
<div class="sub">アバターをえらぶ</div><div id="avs" style="display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:4px 0 10px"></div><button id="go" style="width:100%">🌳 林にはいる</button><div id="err" class="sub" style="margin-top:8px"></div></div>
<div id="game" hidden>
<div class="row" style="justify-content:flex-end;padding:6px 8px 0"><select id="bs" class="tb" style="flex:0 1 auto;min-width:0"><option value="0" selected>🎵 BGMなし</option><option value="1">🎵 Hopes and Dreams</option><option value="2">🎵 Only My Railgun</option><option value="3">🎵 Flower Dance</option><option value="s">🎵 内蔵メロディ</option><option value="f">📁 自分のファイル…</option></select><span style="font-size:18px;flex:0 0 auto">🔊</span><input type="range" id="vl" min="0" max="100" value="70" style="flex:0 0 56px;width:56px;min-width:0;margin:0;padding:0"><input type="file" id="bf" accept="audio/*" hidden></div>
<div class="card" id="wait"><div id="wtxt"></div><div id="rank" style="font-size:18px;font-weight:700;line-height:1.8"></div><div id="sv"></div><div class="sub" id="share"></div>
<div class="sub" style="margin-top:8px">お題を追加（、で区切って複数OK）</div>
<div class="row"><input id="aw" placeholder="例：ぞう、ロケット" style="margin:0"><button id="ab" style="flex:0 0 auto">追加</button></div>
<div class="sub" id="pc"></div>
<label id="ol" class="sub" hidden><input type="checkbox" id="oc" style="width:auto;margin:6px 4px 0 0">追加したお題だけで遊ぶ</label>
<label id="tl2" class="sub" hidden>制限時間 <input type="range" id="tr" min="60" max="600" step="30" value="180" style="width:55%;margin:0;padding:0;vertical-align:middle"> <b id="tv">180</b>秒（最大600秒）</label><div class="sub" id="ttx"></div>
<button id="start" style="width:100%;margin-top:8px" hidden>ゲームスタート</button></div>
<div id="play">
<div id="hd"><div class="bx">のこり<b id="rn">-</b>枚</div><span id="hint"></span><span id="rare" class="rare" hidden>✨レア✨</span><div class="bx">のこり<b id="tm">--</b>秒</div></div>
<div id="main"><div id="left"><div id="stage"><div id="ans" hidden></div><div id="zin"><canvas id="cv" width="1200" height="800"></canvas><canvas id="cv1" class="ly" width="1200" height="800"></canvas><canvas id="cv2" class="ly" width="1200" height="800"></canvas></div></div>

</div><div id="right"><div id="rx" style="display:flex;flex-wrap:wrap;gap:4px;padding:2px 0 6px" hidden></div><div class="row" id="gbox" hidden><input id="gs" placeholder="答えを入力" style="margin:0"><input type="color" id="fc" value="#000000" title="文字の色" style="flex:0 0 44px;height:42px;padding:0;margin:0"><input type="range" id="fz" min="14" max="40" value="18" title="流れる文字の大きさ" style="flex:0 0 60px;margin:0;padding:0"><button id="gb" style="flex:0 0 auto">答える</button></div>
<div class="card" id="chat"></div></div></div></div>
<div id="tools" class="card" hidden>
<div class="pal" id="pal"></div>
<div class="tl" id="tl"></div>
<div class="sl">太さ<input type="range" id="rw" min="0.5" max="40" step="0.5" value="6">濃さ<input type="range" id="ra" min="10" max="100" value="100"></div></div><div id="pls"></div></div></div>
<div id="cdn"></div><div id="ag" hidden></div><div id="fin" hidden></div><div id="bo"></div><div id="fx"><b>🎉大当たり！🎉<br><span id="fxn"></span></b></div>
<script>
const TIME=180000,AV=["🐱","🐶","🐰","🐻","🦊","🐼","🐸","🐧","🐯","🐵"];
const WORDS="りんご|リンゴ|林檎,ねこ|猫,いぬ|犬,さかな|魚,くるま|車,ひこうき|飛行機,たいよう|太陽,つき|月,ほし|星,はな|花,き|木,やま|山,うみ|海,いえ|家,でんしゃ|電車,ぞう|象,きりん|キリン,ペンギン,うさぎ|兎,ラーメン,すし|寿司,カレー,ケーキ,ピアノ,ぼうし|帽子,かさ|傘,とけい|時計,めがね|眼鏡,じてんしゃ|自転車,ロケット,おばけ|お化け,にじ|虹,ゆきだるま|雪だるま,ひまわり|向日葵,かに|蟹,バナナ,すいか|西瓜,くつ|靴,ギター,ふね|船".split(",").map(s=>s.split("|"));
const $=s=>document.querySelector(s);
const N=s=>s.normalize("NFKC").trim().toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
let ready=false,R,room,me,isHost=false,H=null,S=null,myWord=null,name,code,hostPeer=null;
const GW=1200,GH=800,LC=[$("#cv"),$("#cv1"),$("#cv2")],LX=LC.map(c=>c.getContext("2d")),TC=document.createElement("canvas");TC.width=GW;TC.height=GH;
let seRev=0,seWinOn=false;
function se(n){const T={join:[[660,0,.1,.12],[880,.09,.14,.12]],start:[[523,0,.14,.15],[659,.12,.14,.15],[784,.24,.14,.15],[1047,.36,.3,.18]],turn:[[784,0,.1,.12],[988,.1,.18,.12]],reveal:[[880,0,.12,.14],[660,.12,.12,.14],[523,.24,.25,.14]],like:[[1175,0,.08,.14],[1568,.07,.14,.14]],win:[[523,0,.15,.16],[659,.15,.15,.16],[784,.3,.15,.16],[1047,.45,.15,.16],[1319,.6,.4,.18]],pop:[[1400,0,.07,.07]]}[n];if(T)T.forEach(([f,t,d,v])=>tone(f,t,d,v,"triangle"))}
function seCheck(){if(!S)return;if(S.ph==="reveal"&&seRev!==S.rd){seRev=S.rd;se("reveal")}if(S.ph==="win"){if(!seWinOn){seWinOn=true;se("win")}}else seWinOn=false}
const RX=["👍🏻","👏","🔞","🙇","🤫","😍","🤔","🤏","🥹","🤬","💩","🤑"];let rxT=0;
(function(){const r=$("#rx");RX.forEach(e=>{const b=document.createElement("button");b.className="rxb";b.textContent=e;b.onclick=()=>{const n=Date.now();if(n-rxT<400)return;rxT=n;room.emit("react",{e})};r.appendChild(b)})})();
let gal={},galK="",galKey=0,finK="",svK=-1,lastTick=0,lastBig=0,agOn=false,agRaf=0,prevP=new Map(),myAv=Math.floor(Math.random()*16)+1;
function clearLayer(l){const x=LX[l];x.globalAlpha=1;if(l===0){x.fillStyle="#fff";x.fillRect(0,0,GW,GH)}else x.clearRect(0,0,GW,GH)}
function clearCv(){clearLayer(0);clearLayer(1);clearLayer(2)}clearCv();

// 音
let AC=null,bgmOn=false,bi=0,MG=null,vol=.7;try{vol=+(localStorage.getItem("oek-vol")||70)/100}catch(e){}
function mg(){if(!MG){MG=AC.createGain();MG.gain.value=vol;MG.connect(AC.destination)}return MG}
function ac(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC}
function tone(f,t,d,v,ty){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=ty||"sine";o.frequency.value=f;const s=a.currentTime+t;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(mg());o.start(s);o.stop(s+d)}
function cuin(t,f){const a=ac();if(!a)return;["sawtooth","sine"].forEach((ty,k)=>{const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=ty;
  o.frequency.setValueAtTime(f*(k?2:1),s);o.frequency.exponentialRampToValueAtTime(f*(k?2:1)*2.6,s+.11);
  g.gain.setValueAtTime(k?.12:.07,s);g.gain.exponentialRampToValueAtTime(.001,s+.16);o.connect(g);g.connect(mg());o.start(s);o.stop(s+.18)})}
function fanfare(){for(let i=0;i<7;i++)cuin(i*.12,420*Math.pow(1.1,i));
  for(let i=0;i<14;i++)tone(2000+Math.random()*2200,.85+i*.045,.12,.07,"triangle");
  tone(1568,.85,.7,.1,"sine");tone(2093,.85,.7,.08,"sine")}
const ML=[262,330,392,330,294,349,440,349,262,330,392,523,494,392,330,294];
setInterval(()=>{if(bgmOn&&AC){tone(ML[bi%16],0,.35,.05,"triangle");if(bi%4==0)tone(ML[bi%16]/2,0,.6,.04,"sine");bi++}},320);
const au=new Audio();au.loop=true;au.volume=.5;let bgmMode="1";
function setBgm(v){bgmMode=v;au.pause();bgmOn=false;
  if(v==="s")bgmOn=true;else if(v==="f"){$("#bf").click()}else if(v!=="0"){au.src="/bgm"+v+".mp3";au.play().catch(()=>{})}}
au.onerror=()=>{if(bgmMode!=="f"&&bgmMode!=="0"&&bgmMode!=="s"){bgmMode="s";bgmOn=true;$("#bs").value="s"}};
function applyVol(){if(MG)MG.gain.value=vol;au.volume=.5*vol;boA.volume=vol}
$("#vl").value=Math.round(vol*100);$("#vl").oninput=e=>{vol=e.target.value/100;applyVol();try{localStorage.setItem("oek-vol",e.target.value)}catch(x){}};
$("#bs").onchange=e=>{ac();setBgm(e.target.value)};
$("#bf").onchange=e=>{const f=e.target.files[0];if(!f)return;au.src=URL.createObjectURL(f);bgmMode="f";bgmOn=false;au.play().catch(()=>{})};
function puchun(){const a=ac();if(!a)return;const t=a.currentTime;
  [[300,80,0,.1,"sine",.35],[700,1500,.13,.06,"square",.12],[220,50,.22,.2,"sine",.35]].forEach(([f0,f1,d,l,ty,v])=>{const o=a.createOscillator(),g=a.createGain();o.type=ty;
    o.frequency.setValueAtTime(f0,t+d);o.frequency.exponentialRampToValueAtTime(f1,t+d+l);g.gain.setValueAtTime(v,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+l+.02);o.connect(g);g.connect(mg());o.start(t+d);o.stop(t+d+l+.05)})}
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
function flow(t,ok,c,z){const e=document.createElement("div");e.className="fl"+(ok?" ok":"");if(!ok&&c)e.style.color=c;if(!ok&&z)e.style.fontSize=z+"px";e.textContent=t;e.style.top=(4+Math.random()*80)+"%";$("#stage").appendChild(e);setTimeout(()=>e.remove(),7200)}
function jackpot(n){const f=$("#fx");$("#fxn").textContent=n;f.classList.add("on");fanfare();
  for(let i=0;i<40;i++){const c=document.createElement("span");c.className="cf";c.textContent=["🎊","⭐","🌸","🍀","💎","🎉"][i%6];c.style.left=Math.random()*100+"%";c.style.animationDelay=Math.random()*.8+"s";f.appendChild(c);setTimeout(()=>c.remove(),3500)}
  setTimeout(()=>f.classList.remove("on"),2600)}

// ロビー
(function(){const g=$("#avs");for(let i=1;i<=16;i++){const im=document.createElement("img");im.src="/av"+i+".jpg";im.onclick=()=>{myAv=i;g.querySelectorAll("img").forEach((e,k)=>e.classList.toggle("on",k+1===i))};if(i===myAv)im.className="on";g.appendChild(im)}})();
const h=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,"");
$("#cd").value=h||Math.random().toString(36).slice(2,6);
try{$("#nm").value=localStorage.getItem("oek-nm")||""}catch(e){}
function connect(rn){return new Promise((res,rej)=>{
  let ws=null,myId=null,peers=[],H1={},H2=[],opened=false,pres={},uid="";
  try{uid=sessionStorage.getItem("oek-uid")||""}catch(e){}
  if(!/^[a-z0-9]{6,24}$/.test(uid)){uid=Math.random().toString(36).slice(2,12).replace(/[^a-z0-9]/g,"a")+"x";try{sessionStorage.setItem("oek-uid",uid)}catch(e){}}
  const api={emit(t,d){ws&&ws.readyState===1&&ws.send(JSON.stringify({k:"ev",topic:t,data:d}));return Promise.resolve()},
    on(t,f){(H1[t]=H1[t]||[]).push(f)},
    presence(p){Object.assign(pres,p);ws&&ws.readyState===1&&ws.send(JSON.stringify({k:"pr",patch:p}));return Promise.resolve()},
    peers(){return peers.map(p=>({peer:p.peer,presence:p.presence,off:p.off,sameTab:p.peer===myId}))},
    onPeers(f){H2.push(f)}};
  function open(){if(ws&&ws.readyState<=1)return;const w=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host);ws=w;
    w.onopen=()=>w.send(JSON.stringify({k:"join",room:rn,uid}));
    w.onerror=()=>{if(!opened)rej({})};
    w.onclose=()=>{if(w!==ws)return;if(!opened){rej({});return}setTimeout(open,1500)};
    w.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
      if(m.k==="hi"){myId=m.id;if(!opened){opened=true;res(api)}else if(Object.keys(pres).length)w.send(JSON.stringify({k:"pr",patch:pres}))}
      else if(m.k==="peers"){peers=m.peers;const pp=api.peers();H2.forEach(f=>f({peers:pp,joined:pp.filter(p=>m.joined.includes(p.peer))}))}
      else if(m.k==="ev"){(H1[m.topic]||[]).forEach(f=>f({topic:m.topic,data:m.data,peer:m.peer,sameTab:m.peer===myId}))}}}
  function force(){if(!opened)return;try{const o=ws;ws=null;o.close()}catch(e){}open()}
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)force()});
  addEventListener("online",force);
  open();setInterval(()=>ws&&ws.readyState===1&&ws.send('{"k":"ping"}'),20000)})}
$("#go").onclick=async()=>{
  name=($("#nm").value.trim()||"ゲスト").slice(0,10);
  code=$("#cd").value.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,8);
  if(!code){$("#err").textContent="コードを入れてね";return}
  try{localStorage.setItem("oek-nm",name)}catch(e){}
  $("#go").disabled=true;$("#err").textContent="つないでいます…";ac();applyVol();setBgm($("#bs").value);
  try{room=await connect("oek-"+code)}catch(e){$("#err").textContent="つながりませんでした。少し待ってもう一度押してね";$("#go").disabled=false;return}
  try{location.hash=code}catch(e){}
  await room.presence({name,av:myAv});
  $("#lobby").hidden=true;$("#game").hidden=false;document.querySelector("h1").hidden=true;wire();
  setTimeout(()=>{const ps=room.peers();me=(ps.find(p=>p.sameTab)||{}).peer;
    hostPeer=(ps.find(p=>p.presence.host)||{}).peer||null;
    if(!hostPeer)becomeHost();ready=true;render()},1200)};
function loadWords(){fetch("/words.txt").then(r=>r.ok?r.text():"").then(t=>{const a=t.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>l.split("|"));if(a.length>20){H.words=a.map(x=>{if(x[0][0]==="★"){x[0]=x[0].slice(1);x.rare=true}return x})}}).catch(()=>{})}
function becomeHost(){isHost=true;hostPeer=me;room.presence({host:true});H={ph:"lobby",sc:{},order:[],idx:-1,cor:[],end:0,pool:[],only:false,vt:{},rv:false,dw:[],time:180000};setInterval(beat,2000);loadWords();bc()}

function wire(){
  room.onPeers(c=>{const ps=c.peers;
    const nowIds=new Set(ps.map(p=>p.peer));prevP.forEach((n,id)=>{if(!nowIds.has(id))addChat({sys:n+"さんが退出しました。"})});
    if(c.joined.length)setTimeout(()=>{se("join");c.joined.forEach(p=>addChat({sys:nameOf(p.peer)+"さんが入室しました。"}))},500);
    prevP=new Map(ps.map(p=>[p.peer,p.presence.name||"?"]));me=(ps.find(p=>p.sameTab)||{}).peer||me;
    const hp=ps.find(p=>p.presence.host);hostPeer=hp?hp.peer:null;
    if(isHost&&c.joined.length)bc();
    if(ready&&!hostPeer&&!isHost&&ps.length&&ps[0].peer===me)becomeHost();render()});
  const fh=m=>m.peer===hostPeer;
  room.on("state",m=>{if(!fh(m))return;S=m.data;S.t0=Date.now();if(S.ph!=="draw")myWord=null;render()});
  room.on("word",m=>{if(m.data&&m.data.to===me){myWord=m.data.w;render()}});
  room.on("clear",m=>{const u=m.data&&m.data.u;if(u&&m.sameTab)return;if(!(fh(m)||free()||isDr(m.peer)))return;if(u){opAdd({t:"c",id:m.data.id||("c"+(++rc)),owner:m.peer,l:m.data.l||0,u:false});const url=m.data.fx?snapImg():null;clearLayer(m.data.l||0);if(url)slashFx(url)}else{ops=[];opMap={};redo=[];clearCv()}});
  room.on("undo",m=>{if(m.sameTab)return;const o=opMap[m.data&&m.data.id];if(!o||o.owner!==m.peer)return;o.u=true;replay()});
  room.on("redo",m=>{if(m.sameTab)return;const o=opMap[m.data&&m.data.id];if(!o||o.owner!==m.peer)return;o.u=false;replay()});
  room.on("chat",m=>{if(fh(m))addChat(m.data)});
  room.on("stroke",m=>{if(m.sameTab)return;if(!free()&&(!S||!isDr(m.peer)))return;opStroke(m.data.s,m.peer,m.data);drawPts(m.data)});
  room.on("fill",m=>{if(m.sameTab)return;if(!free()&&(!S||!isDr(m.peer)))return;opAdd({t:"f",id:m.data.id||("f"+(++rc)),owner:m.peer,x:m.data.x,y:m.data.y,c:m.data.c,l:m.data.l||0,a:m.data.a==null?1:m.data.a,u:false});fillAt(m.data.x,m.data.y,m.data.c,m.data.l,m.data.a)});
  room.on("guess",m=>{if(isHost)onGuess(m)});
  room.on("react",m=>{const e=m.data&&m.data.e;if(!RX.includes(e))return;const d=document.createElement("div");d.className="rxe";d.textContent=e;d.style.left=(5+Math.random()*85)+"%";$("#stage").appendChild(d);se("pop");setTimeout(()=>d.remove(),2300)});
  room.on("extra",m=>{if(fh(m))playExtra()});
  room.on("msg",m=>{const t=String((m.data&&m.data.t)||"").slice(0,40);if(!t)return;addChat({n:nameOf(m.peer),t,c:/^#[0-9a-f]{6}$/i.test((m.data||{}).c)?m.data.c:"#000000",z:Math.max(12,Math.min(48,+(m.data||{}).z||18))})});
  room.on("vote",m=>{if(!isHost||H.ph!=="end"||H.rv)return;const k=m.data&&+m.data.k;if(!(k>=0&&k<7)||(H.dw[k]||[]).includes(m.peer))return;H.vt[m.peer]=k;const ps=room.peers().map(p=>p.peer);if(ps.every(p=>p in H.vt))finishVote();else bc()});
  room.on("addw",m=>{if(isHost)addWords(m.data&&m.data.t)});
  room.on("only",m=>{if(fh(m)){}});
  setInterval(tick,250)}

// ホスト
const nameOf=p=>{const x=room.peers().find(q=>q.peer===p);return x?x.presence.name||"?":"?"};
function addWords(t){String(t||"").split(/[,、\n]/).map(s=>s.trim().slice(0,12)).filter(Boolean).forEach(w=>{if(H.pool.length<100&&!H.pool.includes(w))H.pool.push(w)});bc()}
function bc(){if(!isHost)return;
  room.peers().forEach(p=>{const av=Math.max(0,Math.min(16,+p.presence.av||0));if(!H.sc[p.peer])H.sc[p.peer]={n:p.presence.name||"?",s:0,av};else{H.sc[p.peer].n=p.presence.name||H.sc[p.peer].n;H.sc[p.peer].av=av||H.sc[p.peer].av}});
  room.emit("state",{ph:H.ph,dr:H.dr||null,drs:H.drs||null,rare:H.isRare?1:0,tid:H.tid||0,ag:H.ag==null?-1:H.ag,len:H.len||0,fc:H.fc||"",rem:Math.max(0,H.end-Date.now()),sc:H.sc,cor:H.cor,rd:H.idx+1,tot:7,w:H.ph==="draw"?null:(H.word||null),on:room.peers().map(p=>p.peer),pc:H.pool.length,oc:H.only,vt:H.vt,rv:H.rv,x:H.ext?1:0,tt:H.time,of:room.peers().filter(p=>p.off).map(p=>p.peer)})}
function beat(){if(H.ph==="draw"){if(!(H.drs||[H.dr]).some(d=>room.peers().some(p=>p.peer===d)))endTurn();else (H.drs||[H.dr]).forEach(d=>room.emit("word",{to:d,w:H.word}))}bc()}
function startGame(){H.order=room.peers().map(p=>p.peer).sort();H.idx=-1;H.vt={};H.rv=false;H.dw=[];H.done=[];H.cnt={};H.lastDr=null;Object.values(H.sc).forEach(x=>x.s=0);nextTurn()}
function nextTurn(){clearTimeout(H.tm);
  const present=room.peers().map(p=>p.peer);H.idx++;
  if(H.idx>=7||!present.length){H.ph="end";H.dr=null;H.vt={};H.rv=false;H.end=Date.now()+45000;bc();H.tm=setTimeout(finishVote,45000);return}
  let cands=present.filter(p=>!(H.done||[]).includes(p));
  if(!cands.length){H.done=[];cands=present.filter(p=>p!==H.lastDr);if(!cands.length)cands=present}
  const pri=cands.filter(p=>!((H.cnt||{})[p])),pool0=pri.length?pri:cands,pick=pool0[Math.floor(Math.random()*pool0.length)];
  const pl=H.only&&H.pool.length?H.pool.map(w=>[w]):H.pool.map(w=>[w]).concat(H.words||WORDS);
  const v=pl[Math.floor(Math.random()*pl.length)];H.isRare=!!v.rare;
  H.dr=pick;H.drs=[H.dr];const np=room.peers().length;if(H.idx===6&&np>=4){const pp=room.peers().map(p=>p.peer).sort((a,b)=>((H.sc[a]||{}).s||0)-((H.sc[b]||{}).s||0)).slice(0,Math.floor(np/2));H.drs=pp;H.dr=pp[0]}H.dw[H.idx]=H.drs;H.drs.forEach(d=>{H.done.push(d);H.cnt[d]=(H.cnt[d]||0)+1});H.lastDr=H.dr;const kn=v.find(x=>/^[ぁ-ゖー・ゔ]+$/.test(x))||v[0];H.v=v.map(N);H.word=v[0];H.len=N(kn).length;H.fc=kn[0];H.cor=[];H.ph="draw";H.ext=false;H.tid=(H.tid||0)+1;H.end=Date.now()+H.time;
  room.emit("clear");H.drs.forEach(d=>room.emit("word",{to:d,w:v[0]}));bc();H.tm=setTimeout(timeUp,H.time)}
function timeUp(){if(H.ph!=="draw")return;if(!H.ext&&Math.random()<0.2)extraTime();else endTurn()}
function extraTime(){if(H.ph!=="draw")return;H.ext=true;clearTimeout(H.tm);H.end=Date.now();room.emit("extra");bc();
  H.tm=setTimeout(()=>{if(H.ph!=="draw")return;H.end=Date.now()+60000;bc();H.tm=setTimeout(endTurn,60000)},21800)}
function toLobby(){H.ph="lobby";H.dr=null;H.drs=null;H.cor=[];H.ag=-1;room.emit("clear");bc()}
function finishVote(){if(H.ph!=="end")return;clearTimeout(H.tm);H.ph="win";H.rv=true;H.end=Date.now()+8000;H.ag=-1;
  const cnt={};Object.values(H.vt).forEach(k=>cnt[k]=(cnt[k]||0)+1);const n=room.peers().length;
  for(let k=0;k<7;k++){const o=n-(H.dw[k]||[]).length;if(o>=2&&cnt[k]===o){H.ag=k;break}}
  bc();H.tm=setTimeout(()=>{if(H.ag>=0){H.ph="allgood";H.end=Date.now()+33000;bc();H.tm=setTimeout(toLobby,33000)}else toLobby()},8000)}
function endTurn(){if(H.ph!=="draw")return;clearTimeout(H.tm);clearTimeout(H.xt);H.ph="reveal";H.end=Date.now()+6000;bc();H.tm=setTimeout(nextTurn,6000)}
function onGuess(m){if(H.ph!=="draw"||(H.drs||[H.dr]).includes(m.peer)||H.cor.includes(m.peer))return;
  const t=String((m.data&&m.data.t)||"").slice(0,30);if(!t)return;const n=nameOf(m.peer);
  if(H.v.includes(N(t))){H.cor.push(m.peer);const b=Math.ceil(Math.max(0,H.end-Date.now())/3000);
    (H.sc[m.peer]||(H.sc[m.peer]={n,s:0})).s+=50+b;(H.drs||[H.dr]).forEach(d=>{if(H.sc[d])H.sc[d].s+=30});
    room.emit("chat",{n,ok:1});
    endTurn()}
  else room.emit("chat",{n,t,c:/^#[0-9a-f]{6}$/i.test((m.data||{}).c)?m.data.c:"#000000",z:Math.max(12,Math.min(48,+(m.data||{}).z||18))})}

// 表示
function addChat(d){const el=$("#chat"),r=document.createElement("div");
  if(d.ok){r.className="ok";r.textContent="🎉 "+d.n+" が正解！";flow(d.n+" 正解！！",1);blackout(d.n)}
  else if(d.sys){r.className="sub";r.textContent=d.sys}else{r.textContent=d.n+"： "+d.t;flow(d.t,0,d.c,d.z)}
  el.appendChild(r);el.scrollTop=el.scrollHeight}
let lastRd="";
function hintText(){const left=S.x?0:Math.ceil((S.t0+S.rem-Date.now())/1000);
  if(left>60)return "？？？";const a=[...("○".repeat(S.len))];if(left<=20&&a.length)a[0]=S.fc;return a.join("")+"（"+S.len+"もじ）"}
function snapImg(){const t=document.createElement("canvas");t.width=960;t.height=640;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,960,640);LC.forEach(c=>x.drawImage(c,0,0,960,640));return t.toDataURL("image/jpeg",.85)}
function dl(u,n){const a=document.createElement("a");a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove()}
function saveAll(){const ks=Object.keys(gal).map(Number).sort((a,b)=>a-b);if(!ks.length)return;
  Promise.all(ks.map(k=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.src=gal[k].img}))).then(ims=>{
    const t=document.createElement("canvas"),cols=4,rows=Math.ceil(ims.length/cols);t.width=cols*480;t.height=rows*320;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,t.width,t.height);
    ims.forEach((im,i)=>x.drawImage(im,(i%cols)*480,((i/cols)|0)*320,480,320));dl(t.toDataURL("image/png"),"oekaki-all.png")})}
const mk=(c,t)=>{const e=document.createElement("div");e.className=c;if(t)e.textContent=t;return e};
const btn=t=>{const b=document.createElement("button");b.textContent=t;b.style.width="100%";return b};
function buildSv(){const ks=Object.keys(gal).map(Number).sort((a,b)=>a-b),key=ks.join(",");if(key===svK)return;svK=key;const g=$("#sv");g.textContent="";if(!ks.length)return;
  const t=mk("sub","📥 絵をタップすると、1枚ずつ保存できるよ"),grid=mk("");grid.style.cssText="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:4px 0";
  ks.forEach(k=>{const im=document.createElement("img");im.src=gal[k].img;im.style.cssText="width:100%;border:2px solid #d9a15f;border-radius:6px";im.onclick=()=>dl(gal[k].img,"oekaki-"+(k+1)+".jpg");grid.appendChild(im)});
  const b=btn("🖼 ぜんぶ1枚で保存");b.onclick=saveAll;g.append(t,grid,b)}
function buildFin(){const f=$("#fin"),ph=S&&S.ph;
  if(ph!=="end"&&ph!=="win"){if(!f.hidden){f.hidden=true;f.textContent="";finK=""}return}
  const key=JSON.stringify([ph,S.vt,Object.keys(gal),S.on]);if(key===finK)return;finK=key;f.hidden=false;f.textContent="";
  const vt=S.vt||{},cnt={};Object.values(vt).forEach(k=>cnt[k]=(cnt[k]||0)+1);const mx=Math.max(0,...Object.values(cnt));
  const ks=Object.keys(gal).map(Number).sort((a,b)=>a-b),h=mk("ft");f.appendChild(h);
  if(ph==="end"){h.textContent="🎊 ゲーム終了！ 好きな絵に「いいね！」してね";
    const grid=mk("fg");ks.forEach(k=>{const e=gal[k],box=mk("fi"+(vt[me]===k?" lk":"")+((e.drs||[e.dr]).includes(me)?" own":""));const im=document.createElement("img");im.src=e.img;box.append(im,mk("fc",e.n));
      if(vt[me]===k)box.appendChild(mk("fh","❤️"));const sv=document.createElement("button");sv.textContent="💾";sv.style.cssText="position:absolute;left:2px;top:2px;padding:0 6px;font-size:14px";sv.onclick=ev=>{ev.stopPropagation();dl(e.img,"oekaki-"+(k+1)+".jpg")};box.appendChild(sv);if(!(e.drs||[e.dr]).includes(me))box.onclick=()=>{se("like");room.emit("vote",{k})};grid.appendChild(box)});f.appendChild(grid);
    const sm=mk("fs");sm.innerHTML=(me in vt?"✅ いいね済み！ みんなを待っているよ（":"絵をタップして「いいね！」（自分の絵はえらべないよ）（")+Object.keys(vt).length+"/"+(S.on||[]).length+"人）　あと<b id=\"fin-t\">-</b>秒";f.appendChild(sm);
    if(isHost){const b=btn("いいねを締め切る");b.onclick=()=>finishVote();f.appendChild(b)}
  }else{h.textContent=mx?"🏆 いいね！がいちばん多かった絵":"いいね！はありませんでした";
    const wins=ks.filter(k=>mx&&cnt[k]===mx),grid=mk("fg w");
    wins.forEach(k=>{const e=gal[k],box=mk("fi lk"),im=document.createElement("img");im.src=e.img;box.append(im,mk("fc",e.n+"さんの『"+e.w+"』　❤️ "+cnt[k]+"いいね！"));grid.appendChild(box)});f.appendChild(grid);
    const rk=mk("rk");rk.appendChild(mk("","🏅 ランキング"));Object.values(S.sc).sort((a,b)=>b.s-a.s).slice(0,6).forEach((x,i)=>rk.appendChild(mk("",(["🥇","🥈","🥉"][i]||(i+1)+"位")+" "+x.n+"　"+x.s+"点")));f.appendChild(rk);
    const sm=mk("fs");sm.innerHTML="あと<b id=\"fin-t\">8</b>秒でスタート画面にもどるよ";f.appendChild(sm);
    const row=mk("row");if(wins.length){const b=btn("🏆 優勝の絵を保存");b.onclick=()=>dl(gal[wins[0]].img,"oekaki-best.jpg");row.appendChild(b)}const b2=btn("🖼 ぜんぶ1枚で保存");b2.onclick=saveAll;row.appendChild(b2);f.appendChild(row)}}
function slashSnd(){const a=ac();if(!a)return;const t=a.currentTime,n=Math.floor(a.sampleRate*.35),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type="highpass";f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(7000,t+.25);
  const g=a.createGain();g.gain.value=.5;s.connect(f);f.connect(g);g.connect(mg());s.start(t);tone(2400,.02,.4,.08,"triangle");tone(1200,.22,.5,.1,"sawtooth")}
function slashFx(url){const st=$("#stage");slashSnd();
  const A=document.createElement("div"),B=document.createElement("div"),L=document.createElement("div"),F=document.createElement("div");
  const base="position:absolute;inset:0;z-index:9;pointer-events:none;background:url("+url+") center/100% 100%;transition:transform .6s cubic-bezier(.2,.7,.3,1),opacity .6s;";
  A.style.cssText=base+"clip-path:polygon(0 0,100% 0,100% 35%,0 75%)";B.style.cssText=base+"clip-path:polygon(0 75%,100% 35%,100% 100%,0 100%)";
  const ang=Math.atan2(-.4*st.clientHeight,st.clientWidth)*180/Math.PI;
  L.style.cssText="position:absolute;left:-10%;width:120%;top:55%;height:7px;z-index:10;pointer-events:none;background:linear-gradient(90deg,transparent,#ff3df2,#fff,#ff3df2,transparent);box-shadow:0 0 22px 8px #ff3df2;transform:rotate("+ang+"deg) scaleX(0);transition:transform .16s ease-out,opacity .3s";
  F.style.cssText="position:absolute;inset:0;z-index:11;pointer-events:none;background:#fff;opacity:0;transition:opacity .5s";
  st.append(A,B,L,F);
  setTimeout(()=>{L.style.transform="rotate("+ang+"deg) scaleX(1)"},20);
  setTimeout(()=>{F.style.transition="none";F.style.opacity=.9;requestAnimationFrame(()=>{F.style.transition="opacity .5s";F.style.opacity=0});
    A.style.transform="translate(-4%,-14%) rotate(-5deg)";A.style.opacity=0;B.style.transform="translate(4%,14%) rotate(5deg)";B.style.opacity=0;L.style.opacity=0},230);
  setTimeout(()=>[A,B,L,F].forEach(e=>e.remove()),1000)}
function showGem(){const g=document.createElement("div");g.className="gem";g.textContent="+60秒";document.body.appendChild(g);setTimeout(()=>g.remove(),3200)}
function playExtra(){const v=document.createElement("video");v.src="/extra.mp4";v.playsInline=true;v.volume=vol;let done=false;
  v.style.cssText="position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:18;pointer-events:none;opacity:.12;transition:opacity 3s linear;background:#000";document.body.appendChild(v);
  const end=()=>{if(done)return;done=true;v.style.transition="opacity .5s";v.style.opacity=0;setTimeout(()=>v.remove(),600);showGem()};v.onended=end;v.onerror=end;
  v.play().then(()=>requestAnimationFrame(()=>{v.style.opacity=1})).catch(end)}
function myTurnSnd(){try{const a=new Audio("/myturn.mp3");a.volume=Math.min(1,.8*vol);a.play().catch(()=>{})}catch(e){}}
function startSnd(){try{const a=new Audio("/start.mp3");a.volume=Math.min(1,.3*vol);a.play().catch(()=>{})}catch(e){}}
function buildAg(){const f=$("#ag");
  if(!(S&&S.ph==="allgood")){if(agOn){agOn=false;cancelAnimationFrame(agRaf);f.hidden=true;f.textContent="";f.style.cssText=""}return}
  if(agOn)return;agOn=true;f.hidden=false;f.textContent="";
  const v=document.createElement("video");v.src="/allgood.mp4";v.playsInline=true;v.volume=vol;f.appendChild(v);
  const e=gal[S.ag],im=document.createElement("img");if(e)im.src=e.img;f.appendChild(im);
  const tx=document.createElement("div");tx.className="agt";tx.textContent="ALL GOOD";f.appendChild(tx);
  v.play().catch(()=>{});const t0=performance.now();
  const loop=()=>{const t=(performance.now()-t0)/1000;let o=0,sc=.5;
    if(t>=10.5){const p=Math.min(1,(t-10.5)/13.17);o=.08+.92*p;sc=.5+.5*p}
    im.style.opacity=e?o:0;im.style.transform="translate(-50%,-50%) scale("+sc+")";
    tx.style.opacity=t>=23.67?Math.min(1,(t-23.67)/.8):0;
    if(t>=28.67)f.style.background="radial-gradient(circle,#3a2600,#000)";
    if(t>=30.5)f.style.opacity=Math.max(0,1-(t-30.5)/2);
    agRaf=requestAnimationFrame(loop)};loop()}
function render(){if(!room)return;
  if(S&&S.ph==="reveal"&&galKey!==S.rd){galKey=S.rd;gal[S.rd-1]={img:snapImg(),w:S.w,dr:S.dr,drs:S.drs||[S.dr],n:(S.drs||[S.dr]).map(p=>(S.sc[p]||{}).n||"?").join("＆")}}
  buildFin();buildAg();rareSnd();seCheck();const ps=room.peers();const an=$("#ans");an.hidden=!(S&&S.ph==="reveal");an.textContent="正解："+((S&&S.w)||"");
  const pl=S&&S.ph!=="lobby"&&S.ph!=="end"&&S.ph!=="win"&&S.ph!=="allgood";$("#wait").hidden=pl;$("#hd").hidden=!pl;$("#right").hidden=false;$("#gs").placeholder=free()?"メッセージを入力":"答えを入力";$("#gb").textContent=free()?"送信":"答える";$("#tools").hidden=!(free()||(pl&&isDr(me)&&S.ph==="draw"));const dt=!free()&&!$("#tools").hidden;$("#tools").classList.toggle("stk",dt);$("#pls").hidden=dt;
  if(!pl){$("#gbox").hidden=false;$("#rx").hidden=true;$("#tl2").hidden=!isHost;$("#ttx").textContent=isHost?"":"制限時間： "+(((S&&S.tt)||180000)/1000)+"秒";const end=S&&S.ph==="end";buildSv();
    $("#wtxt").textContent=(end?"🏆 おしまい！ スコアを見てね":"ともだちを待っています… "+ps.length+" 人（待っている間は、下でみんなで自由に描けるよ）")+(hostPeer?"":"（ホスト不在）");
    $("#share").textContent="ルームコード： "+code;
    $("#pc").textContent=S&&S.pc?"追加されたお題： "+S.pc+" こ":"";
    $("#ol").hidden=!isHost;
    const b=$("#start");b.hidden=!isHost;b.disabled=ps.length<2;b.textContent=end?"もういちど遊ぶ":(ps.length<2?"2人以上で開始できます":"ゲームスタート")}
  if(pl){const dr=isDr(me);$("#rx").hidden=dr;$("#rare").hidden=!S.rare;$("#rn").textContent=Math.max(0,S.tot-S.rd+1);
    $("#hint").textContent=S.ph==="reveal"?"答え： "+(S.w||""):dr?"お題： "+(myWord||"…"):hintText();
    $("#gbox").hidden=false;$("#gs").placeholder=canGuess()?"答えを入力":"チャット";$("#gb").textContent=canGuess()?"答える":"送信";
    if(S.ph==="draw"&&!dr&&S.cor.includes(me))$("#hint").textContent="正解！ 🎉"}
  const sc=$("#pls");sc.textContent="";const ents=S?Object.entries(S.sc).filter(([p])=>!S.on||S.on.includes(p)):[];const mx=Math.max(0,...ents.map(e=>e[1].s));
  ents.forEach(([p,x])=>{const r=document.createElement("div");r.className="pc"+(p===me?" me":"")+(S.ph==="draw"&&isDr(p)?" dr":"")+(S.cor&&S.cor.includes(p)?" ok":"")+(S.of&&S.of.includes(p)?" off":"");
    const av=document.createElement("div");av.className="av";const fb=AV[(parseInt(p.replace(/\D/g,""))||0)%AV.length];if(x.av){const im=document.createElement("img");im.src="/av"+x.av+".jpg";im.onerror=()=>{im.remove();av.textContent=fb};av.appendChild(im)}else av.textContent=fb;
    const nm=document.createElement("div");nm.className="nm";nm.textContent=(S.ph==="end"&&x.s===mx&&mx>0?"👑":"")+x.n+(S.on&&!S.on.includes(p)?"（退出）":(S.of&&S.of.includes(p)?"（離席中）":""));
    const pt=document.createElement("div");pt.className="pt";pt.textContent=x.s+"点";r.append(av,nm,pt);sc.appendChild(r)});
  
  if(S&&pl&&S.ph==="draw"&&lastRd!==S.rd+"d"){lastRd=S.rd+"d";ops=[];opMap={};redo=[];if(S.rd===1){gal={};galKey=0}setZoom(1);if(isDr(me))myTurnSnd();else se(S.rd===1?"start":"turn");addChat({sys:"第"+S.rd+"ラウンド： "+(S.drs&&S.drs.length>1?"🤝協力プレイ！ "+S.drs.map(p=>(S.sc[p]||{}).n||"?").join("＆")+" が1枚の絵を描くよ！":(S.sc[S.dr]?S.sc[S.dr].n:"?")+" さんが描くよ！")+(S.rare?" ✨レアお題！":"")});clearCv()}}
function tick(){if(!S||S.ph==="lobby"){$("#tm").textContent="--";return}
  $("#tm").textContent=Math.max(0,Math.ceil((S.t0+S.rem-Date.now())/1000));
  if(S.ph==="draw"&&!isDr(me)&&!S.cor.includes(me))$("#hint").textContent=hintText();const lf=Math.ceil((S.t0+S.rem-Date.now())/1000);if(S.ph==="draw"&&lf<=20&&lf>0&&lf!==lastTick){lastTick=lf;tone(lf<=5?1320:880,0,.12,lf<=5?.5:.3,"square")}if(S.ph==="draw"&&lf<=5&&lf>0&&lf!==lastBig){lastBig=lf;const c=$("#cdn");c.textContent=lf;c.classList.remove("on");void c.offsetWidth;c.classList.add("on")}const ft=$("#fin-t");if(ft)ft.textContent=Math.max(0,lf)}
$("#tr").oninput=e=>{if(isHost){H.time=+e.target.value*1000;$("#tv").textContent=e.target.value;bc()}};
$("#start").onclick=()=>{if(isHost){H.only=$("#oc").checked;startGame()}};
$("#ab").onclick=()=>{const t=$("#aw").value;if(t.trim()){room.emit("addw",{t});$("#aw").value="";addChat({sys:"お題を追加したよ"})}};
function sendGuess(){const t=$("#gs").value.trim();if(!t)return;$("#gs").value="";room.emit(canGuess()?"guess":"msg",{t,c:$("#fc").value,z:+$("#fz").value})}
$("#gb").onclick=sendGuess;$("#gs").addEventListener("keydown",e=>{if(e.key==="Enter")sendGuess()});

// お絵かき
const COL="#222222,#8d6e63,#e53935,#ff7043,#fb8c00,#fdd835,#c6e03b,#43a047,#00897b,#29b6f6,#1e88e5,#3949ab,#8e24aa,#ec407a,#ffcdd2,#ffffff".split(",");
let col=COL[0],tool="p",layer=0,pressOn=true,pressSeen=false;
const TL=[["h","✋移動"],["p","✏️ペン"],["m","🖍マーカー"],["l","➖直線"],["f","🪣塗りつぶし"],["e","🧽消しゴム"]];
(function(){const P=$("#pal"),T=$("#tl");
  COL.forEach(c=>{const b=document.createElement("button");b.className="sw";b.style.background=c;b.onclick=()=>{col=c;if(tool==="e")tool="p";sync()};P.appendChild(b)});
  const ci=document.createElement("input");ci.type="color";ci.style.cssText="width:34px;height:30px;padding:0;margin:0;border:0";ci.oninput=()=>{col=ci.value;if(tool==="e")tool="p";sync()};P.appendChild(ci);
  TL.forEach(([k,l])=>{const b=document.createElement("button");b.className="tb";b.dataset.k=k;b.textContent=l;b.onclick=()=>{tool=k;sync()};T.appendChild(b)});
  [1,2,3].forEach(z=>{const b=document.createElement("button");b.className="tb";b.textContent="🔍×"+z;b.onclick=()=>setZoom(z);T.appendChild(b)});
  const k=document.createElement("button");k.className="tb";k.textContent="🗑この層を消す";k.onclick=()=>{const id=me+"-c"+(++sid);opAdd({t:"c",id,owner:me,l:layer,u:false});redo=[];const fx=Math.random()<0.1,url=fx?snapImg():null;clearLayer(layer);room.emit("clear",{u:1,l:layer,fx:fx?1:0,id});if(url)slashFx(url)};T.appendChild(k);
  
  ["下","中","上"].forEach((n,i)=>{const b=document.createElement("button");b.className="tb";b.dataset.l=i;b.textContent="🗂"+n+"層";b.onclick=()=>{layer=i;sync()};T.appendChild(b)});
  const u=document.createElement("button");u.className="tb";u.textContent="↩️ 一手戻る";u.onclick=undo;T.insertBefore(u,T.firstChild);const ry=document.createElement("button");ry.className="tb";ry.textContent="↪️ やり直し";ry.onclick=redoOp;T.insertBefore(ry,u.nextSibling);
  window.sync=()=>{P.querySelectorAll(".sw").forEach((b,i)=>b.classList.toggle("on",tool!=="e"&&COL[i]===col));T.querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===tool));T.querySelectorAll("[data-l]").forEach(b=>b.classList.toggle("on",+b.dataset.l===layer))};sync()})();
const LP={};
let lastRareTid=-1;
function rareSnd(){if(S&&S.ph==="draw"&&S.rare&&S.tid!==lastRareTid&&S.rem>=(S.tt||180000)-6000){lastRareTid=S.tid;startSnd()}}
const free=()=>!S||S.ph==="lobby"||S.ph==="end"||S.ph==="win"||S.ph==="allgood";
const isDr=p=>!!S&&(S.drs?S.drs.includes(p):S.dr===p);
const canGuess=()=>!free()&&!!S&&S.ph==="draw"&&!isDr(me)&&!S.cor.includes(me);
const can=()=>free()||(S&&S.ph==="draw"&&isDr(me));
let stk=[],ops=[],opMap={},redo=[],rc=0;
function pushSnap(){}
function opAdd(o){ops.push(o);opMap[o.id]=o}
function opStroke(id,owner,d){let o=opMap[id];if(!o){o={t:"s",id,owner,c:d.c,w:d.w,a:d.a,l:d.y||0,er:d.er||0,k:d.k,pa:d.pa,p:[],q:[],u:false,live:true};opAdd(o)}
  for(let i=0;i<d.p.length;i+=2){o.p.push(d.p[i],d.p[i+1]);o.q.push(d.q&&d.q[i/2]?d.q[i/2]:d.w)}
  if(d.e)o.live=false;return o}
function replay(){for(const k in LP)delete LP[k];clearCv();
  for(const o of ops){if(o.u)continue;
    if(o.t==="s"&&o.p.length)drawPts({s:"R"+(++rc),c:o.c,w:o.w,a:o.a,y:o.l,er:o.er,k:o.k,pa:o.pa,p:o.p,q:o.q,e:1});
    else if(o.t==="f")fillAt(o.x,o.y,o.c,o.l,o.a);
    else if(o.t==="c")clearLayer(o.l)}
  for(const o of ops){if(o.t==="s"&&o.live&&!o.u&&o.a>=1&&o.p.length)LP[o.id]=[o.p[o.p.length-2],o.p[o.p.length-1]]}}
function undo(){if(!can())return;for(let i=ops.length-1;i>=0;i--){const o=ops[i];if(o.owner===me&&!o.u){o.u=true;redo.push(o.id);replay();room.emit("undo",{id:o.id});return}}}
function redoOp(){if(!can()||!redo.length)return;const id=redo.pop(),o=opMap[id];if(!o)return;o.u=false;replay();room.emit("redo",{id})}
addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||""))return;const k=e.key.toLowerCase();if(k==="z"&&!e.shiftKey){e.preventDefault();undo()}else if(k==="y"||(k==="z"&&e.shiftKey)){e.preventDefault();redoOp()}});
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("button,label.tb")){tone(700,0,.06,.07,"square");if(navigator.vibrate)navigator.vibrate(12)}});
function hueOf(h){const c=parseInt(h.slice(1),16),r=(c>>16)/255,g=(c>>8&255)/255,b=(c&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<.08)return 60;let H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;H=Math.round(H*60);return H<0?H+360:H}
function drawPts(d){const l=d.y||0,x=LX[l];x.save();x.lineCap="round";x.lineJoin="round";
  x.globalCompositeOperation=(d.er&&l>0)?"destination-out":"source-over";
  if(d.a<1){let st=LP[d.s];if(!st){st=LP[d.s]={snap:x.getImageData(0,0,GW,GH),p:[]};}
    st.p.push(...d.p);x.putImageData(st.snap,0,0);x.globalAlpha=d.a;x.strokeStyle=d.c;x.fillStyle=d.c;x.lineWidth=d.w;
    if(d.k==="m"){const hh=hueOf(d.c),g=x.createLinearGradient(0,0,GW,GH);[[0,75],[.25,50],[.5,85],[.75,48],[1,75]].forEach(([o,l])=>g.addColorStop(o,"hsl("+hh+",100%,"+l+"%)"));x.strokeStyle=g;x.fillStyle=g;x.shadowColor="hsl("+hh+",100%,60%)";x.shadowBlur=12}
    const p=st.p;if(p.length<4){x.beginPath();x.arc(p[0],p[1],d.w/2,0,7);x.fill()}else{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()}
    x.restore();if(d.e)delete LP[d.s];return}
  if(LP[d.s]===undefined)pushSnap(l);
  x.globalAlpha=d.a;x.strokeStyle=d.c;x.fillStyle=d.c;x.lineWidth=d.w;let q=LP[d.s];
  for(let i=0;i<d.p.length;i+=2){const px=d.p[i],py=d.p[i+1],wi=(d.q&&d.q[i/2])||d.w;x.lineWidth=wi;
    if(d.k==="c"){const pa=d.pa||1;x.globalAlpha=pa*.85;x.lineWidth=Math.max(1.5,wi*.7);if(q){x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(px,py);x.stroke()}else{x.beginPath();x.arc(px,py,Math.max(.8,wi*.35),0,7);x.fill()}}
    else if(q){x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(px,py);x.stroke()}else{x.beginPath();x.arc(px,py,wi/2,0,7);x.fill()}q=[px,py]}
  LP[d.s]=d.e?null:q;x.restore()}
function fillAt(x,y,hex,l,al){l=l||0;al=al==null?1:Math.max(.05,Math.min(1,+al||1));pushSnap(l);
  const tc=TC.getContext("2d");tc.clearRect(0,0,GW,GH);LC.forEach(c=>tc.drawImage(c,0,0));
  const d=tc.getImageData(0,0,GW,GH).data,i0=(y*GW+x)*4,t=[d[i0],d[i0+1],d[i0+2]];
  const c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;
  const v=new Uint8Array(GW*GH),st=[x,y];
  while(st.length){const yy=st.pop(),xx=st.pop();if(xx<0||yy<0||xx>=GW||yy>=GH)continue;const p=yy*GW+xx;if(v[p])continue;const i=p*4;
    if(Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])>90)continue;
    v[p]=1;st.push(xx+1,yy,xx-1,yy,xx,yy+1,xx,yy-1)}
  for(let it=0;it<3;it++){const add=[];for(let p=0;p<GW*GH;p++){if(v[p])continue;const xx=p%GW,yy=(p/GW)|0;
    if((xx>0&&v[p-1])||(xx<GW-1&&v[p+1])||(yy>0&&v[p-GW])||(yy<GH-1&&v[p+GW])){const i=p*4;if(d[i]+d[i+1]+d[i+2]>330)add.push(p)}}
    add.forEach(p=>{v[p]=1})}
  const lx=LX[l],la=lx.getImageData(0,0,GW,GH),da=la.data;
  for(let p=0;p<GW*GH;p++)if(v[p]){const i=p*4,ea=da[i+3]/255,oa=al+ea*(1-al);
    da[i]=(r*al+da[i]*ea*(1-al))/oa;da[i+1]=(g*al+da[i+1]*ea*(1-al))/oa;da[i+2]=(b*al+da[i+2]*ea*(1-al))/oa;da[i+3]=oa*255}
  lx.putImageData(la,0,0)}
let zm=1,zx=0,zy=0,pan=null;
function applyZ(){const W=$("#stage").clientWidth,Hh=W/1.5;zx=Math.min(0,Math.max(W-W*zm,zx));zy=Math.min(0,Math.max(Hh-Hh*zm,zy));$("#zin").style.transform="translate("+zx+"px,"+zy+"px) scale("+zm+")"}
function setZoom(z){const W=$("#stage").clientWidth,Hh=W/1.5,cx0=(W/2-zx)/zm,cy0=(Hh/2-zy)/zm;zm=z;zx=W/2-cx0*z;zy=Hh/2-cy0*z;applyZ()}
let cur=null,buf=[],ft=null,sid=0,snap=null,p0=null;
const cv=LC[0];
function pt(e){const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(GW-1,Math.round((e.clientX-r.left)/r.width*GW))),Math.max(0,Math.min(GH-1,Math.round((e.clientY-r.top)/r.height*GH)))]}
function flush(end){if(!cur)return;
  if(cur.k!=="l"&&(buf.length||end)){const d={s:cur.s,c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,p:buf,e:end?1:0};if(cur.a>=1&&cur.q.some(v=>v!==cur.w))d.q=cur.q.map(v=>Math.round(v*10)/10);cur.q=[];buf=[];room.emit("stroke",d)}
  if(end){clearInterval(ft);cur=null}}
const pfn=()=>1;
function style(){const w=+$("#rw").value,a=+$("#ra").value/100;
  if(tool==="m")return{c:col,w:w*2.4,a:a*.5};if(tool==="c")return{c:col,w:Math.max(1,w*.9),a:1,pa:a};
  if(tool==="e")return{c:"#ffffff",w:w*3,a:1};return{c:col,w:w,a:a}}
cv.addEventListener("pointerdown",e=>{if(!can())return;if(tool==="h"){pan={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);return}const[x,y]=pt(e);
  if(tool==="f"){const al=+$("#ra").value/100,id=me+"-f"+(++sid);opAdd({t:"f",id,owner:me,x,y,c:col,l:layer,a:al,u:false});redo=[];fillAt(x,y,col,layer,al);room.emit("fill",{x,y,c:col,l:layer,a:al,id});return}
  cv.setPointerCapture(e.pointerId);const s=style();cur={s:me+"-"+(++sid),k:tool,pen:e.pointerType==="pen",q:[],l:layer,er:tool==="e"?1:0,...s};
  if(tool==="l"){snap=LX[layer].getImageData(0,0,GW,GH);p0=[x,y];return}
  const w0=cur.a>=1?cur.w*pfn(e):cur.w;cur.q=[w0];opStroke(cur.s,me,{c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,p:[x,y],q:[w0],e:0});redo=[];drawPts({s:cur.s,c:cur.c,w:w0,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,p:[x,y],e:0});buf.push(x,y);ft=setInterval(()=>flush(false),90)});
cv.addEventListener("pointermove",e=>{if(pan){zx+=e.clientX-pan.x;zy+=e.clientY-pan.y;pan={x:e.clientX,y:e.clientY};applyZ();return}if(!cur)return;const[x,y]=pt(e);
  if(cur.k==="l"){const lx=LX[cur.l];lx.putImageData(snap,0,0);lx.save();lx.globalAlpha=cur.a;lx.strokeStyle=cur.c;lx.lineWidth=cur.w;lx.lineCap="round";lx.beginPath();lx.moveTo(p0[0],p0[1]);lx.lineTo(x,y);lx.stroke();lx.restore();cur.lq=[x,y];return}
  const w1=cur.a>=1?cur.w*pfn(e):cur.w;cur.q.push(w1);opStroke(cur.s,me,{c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,p:[x,y],q:[w1],e:0});
  drawPts({s:cur.s,c:cur.c,w:w1,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,p:[x,y],e:0});buf.push(x,y);if(buf.length>300)flush(false)});
["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,()=>{pan=null;if(!cur)return;
  if(cur.k==="l"){if(cur.lq){opStroke(cur.s,me,{c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:0,p:[p0[0],p0[1],cur.lq[0],cur.lq[1]],e:1});redo=[];room.emit("stroke",{s:cur.s,c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:0,p:[p0[0],p0[1],cur.lq[0],cur.lq[1]],e:1})}cur=null;return}
  drawPts({s:cur.s,c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,p:[],e:1});if(opMap[cur.s])opMap[cur.s].live=false;flush(true)}));
</script></body></html>
`;
const fs=require("fs"),path=require("path");
const BF=path.join(__dirname,"blackout.mp3");
const server=http.createServer((q,r)=>{
  if(q.url.split("?")[0]==="/blackout.mp3"){if(!fs.existsSync(BF)){r.writeHead(404);return r.end()}const b=fs.readFileSync(BF);r.writeHead(200,{"Content-Type":"audio/mpeg","Content-Length":b.length});return r.end(b)}
  const pu=q.url.split("?")[0];if(/^\/(bgm[123]\.mp3|extra\.mp4|words\.txt|allgood\.mp4|start\.mp3|ogp\.jpg|myturn\.mp3)$/.test(pu)){const f=path.join(__dirname,pu.slice(1));
    if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
    const ct=pu.endsWith(".mp4")?"video/mp4":pu.endsWith(".txt")?"text/plain; charset=utf-8":pu.endsWith(".jpg")?"image/jpeg":"audio/mpeg",b=fs.readFileSync(f),m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||"");
    if(m){const st=m[1]?+m[1]:0,en=m[2]?Math.min(+m[2],b.length-1):b.length-1;
      r.writeHead(206,{"Content-Type":ct,"Accept-Ranges":"bytes","Content-Range":"bytes "+st+"-"+en+"/"+b.length,"Content-Length":en-st+1});return r.end(b.slice(st,en+1))}
    r.writeHead(200,{"Content-Type":ct,"Accept-Ranges":"bytes","Content-Length":b.length});return r.end(b)}
  if(/^\/av([1-9]|1[0-6])\.jpg$/.test(pu)){const f=path.join(__dirname,pu.slice(1));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}const b=fs.readFileSync(f);r.writeHead(200,{"Content-Type":"image/jpeg","Content-Length":b.length,"Cache-Control":"max-age=86400"});return r.end(b)}
  const origin=String(q.headers["x-forwarded-proto"]||"http").split(",")[0].trim()+"://"+String(q.headers.host||"localhost");
  r.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});r.end(HTML.split("__ORIGIN__").join(origin))});
const wss=new WebSocketServer({server});
const rooms=new Map();let seq=0;
function send(w,o){if(w.readyState===1)w.send(JSON.stringify(o))}
function pushPeers(rm,joined){const list=[...rm].map(w=>({peer:w.id,presence:w.pr,off:w.readyState!==1}));rm.forEach(w=>send(w,{k:"peers",peers:list,joined:joined||[]}))}
wss.on("connection",ws=>{
  ws.id="p"+(++seq);ws.pr={};ws.rm=null;
  ws.on("message",raw=>{
    let m;try{m=JSON.parse(raw)}catch(e){return}
    if(m.k==="join"&&!ws.rm){
      const code=String(m.room||"").slice(0,24);
      if(!rooms.has(code))rooms.set(code,new Set());
      const rm=rooms.get(code);ws.rm=rm;ws.code=code;let again=false;
      if(/^[a-z0-9]{6,24}$/.test(String(m.uid||""))){ws.id="p"+m.uid;
        for(const o of [...rm]){if(o.id===ws.id&&o!==ws){again=true;ws.pr=o.pr;clearTimeout(o.gc);o.replaced=true;rm.delete(o);try{o.terminate()}catch(e){}}}}
      rm.add(ws);send(ws,{k:"hi",id:ws.id});pushPeers(rm,again?[]:[ws.id]);
    }else if(m.k==="pr"&&ws.rm&&m.patch){
      for(const k in m.patch){if(m.patch[k]===null)delete ws.pr[k];else ws.pr[k]=m.patch[k]}
      pushPeers(ws.rm,[]);
    }else if(m.k==="ev"&&ws.rm&&typeof m.topic==="string"){
      const o={k:"ev",topic:m.topic,data:m.data,peer:ws.id};
      ws.rm.forEach(w=>send(w,o));
    }
  });
  ws.on("close",()=>{if(!ws.rm||ws.replaced)return;
    pushPeers(ws.rm,[]);
    ws.gc=setTimeout(()=>{ws.rm.delete(ws);if(ws.rm.size===0)rooms.delete(ws.code);else pushPeers(ws.rm,[])},90000)});
});
server.listen(process.env.PORT||3000);
