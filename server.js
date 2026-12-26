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
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Mochiy+Pop+One&family=M+PLUS+Rounded+1c:wght@700;800&family=Shippori+Mincho:wght@600;800&display=swap" rel="stylesheet">
<style>
:root{--ui:"Mochiy Pop One","M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif;--bg:#fff4dc;--fg:#5a3d2b;--card:#fffdf6;--line:#e0b97a;--acc:#ff8fa3;--acc2:#7ccf8a;--ok:#2e9d4f}
*{box-sizing:border-box}
html,body{margin:0;color:var(--fg);font-family:"Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif;background:#9ad8a8;-webkit-tap-highlight-color:transparent}
#wall{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}#wall img{position:absolute;mix-blend-mode:multiply;opacity:.5;border-radius:6px}
#app{max-width:none;margin:0;padding:0;position:relative;z-index:1}#lobby{max-width:520px;margin:12px auto;width:calc(100% - 24px)}#game{display:flex;flex-direction:column;min-height:100dvh}#play{flex:1}#wait{margin:8px}#left{min-width:0}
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
@media(min-width:820px){#main{grid-template-columns:1fr 320px}#right{display:flex;flex-direction:column;min-height:0;overflow:hidden}#chat{flex:1 1 0;height:auto!important;min-height:60px}#stage{max-width:calc((100dvh - 190px)*1.5)}}
#avs img{width:100%;aspect-ratio:1;border-radius:50%;object-fit:cover;border:3px solid transparent;background:#eee}#avs img.on{border-color:#e0666f;transform:scale(1.1)}.pc .av img{width:44px;height:44px;border-radius:50%;object-fit:cover}
h1,button,select,.bx,.bx b,#hint,.sub,.tb,.ft,.fs,#ans,.fl.ok,#fx b,.pt,#wtxt,#share,.fc{font-family:var(--ui)}
.pc.off{opacity:.45}
.cif{display:flex;align-items:center;justify-content:center;font-family:var(--ui);font-size:min(7vw,6vh);color:#fff;text-shadow:0 2px 0 #7a0014;background:linear-gradient(#e0334f,#a30d27);border:3px solid #fff;border-radius:10px;padding:12px;max-height:none}
#rkov{position:fixed;inset:0;z-index:40;background:#000a;display:flex;align-items:center;justify-content:center}#rkov[hidden]{display:none}
.rkcard{background:#fffdf6;border:4px solid #d9a15f;border-radius:16px;padding:12px;max-width:620px;width:calc(100% - 24px);max-height:92vh;overflow:auto}
.rkgrid,.rkbody{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:520px){.rkgrid,.rkbody{grid-template-columns:1fr}}
.rkh{font-family:var(--ui);font-size:13px;margin:6px 0 4px}
.rkr{display:flex;align-items:center;gap:6px;font-size:13px;padding:2px 0;border-bottom:1px dashed #e0b97a;min-height:30px}
.rkr b{width:32px;font-family:var(--ui);flex:0 0 32px}.rka{flex:0 0 26px;height:26px}.rka img{width:26px;height:26px;border-radius:50%;object-fit:cover;display:block}
.rkn{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rkv{font-family:var(--ui);color:#e0666f;flex:0 0 auto}
.ci{position:absolute;top:18%;width:50%;max-height:70%;object-fit:contain;pointer-events:none;z-index:7;filter:drop-shadow(0 4px 10px #000a)}
.ci.l{left:0;animation:ciL 3.4s ease-in-out forwards}.ci.r{right:0;animation:ciR 3.4s ease-in-out forwards}
@keyframes ciL{0%{transform:translateX(-115%)}12%{transform:translateX(0)}86%{transform:translateX(0)}100%{transform:translateX(-115%)}}
@keyframes ciR{0%{transform:translateX(115%)}12%{transform:translateX(0)}86%{transform:translateX(0)}100%{transform:translateX(115%)}}
#tsb{text-align:center;background:#222;color:#ffd54a;font-size:12px;padding:2px;font-family:var(--ui)}
#tsb[hidden]{display:none}
#crb{text-align:center;font-family:var(--ui);padding:3px;font-size:15px}
#crb.cr{background:linear-gradient(90deg,#b8860b,#ffd54a,#b8860b);color:#5a3a00}#crb.rush{background:#111}#crb small{color:#fff;margin-left:8px}
#crfx{position:fixed;inset:0;z-index:30;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:var(--ui);text-align:center;padding:16px;overflow:hidden}#crfx[hidden]{display:none}
.fxt{font-size:min(8vw,11vh);line-height:1.3;font-weight:700;animation:fxin .5s ease-out;text-wrap:balance}
.fxt.gold{background:linear-gradient(#fffbd0,#ffd54a 45%,#ff9800);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:min(13vw,24vh);filter:drop-shadow(0 3px 0 #7a4a00) drop-shadow(0 0 14px #ffb300)}
.fxt.rainbow{background:linear-gradient(90deg,#ff3b3b,#ffa500,#ffe600,#2ecc40,#1e90ff,#8e44ad,#ff3b3b);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;font-size:min(11.5vw,20vh);filter:drop-shadow(0 0 4px #fff) drop-shadow(0 0 12px #ffffff99);animation:fxin .5s ease-out,rbw 1.2s linear infinite}
.fxs{font-size:min(5vw,6vh);margin-top:14px}
.fxn{font-size:45vmin;font-weight:700;color:#fff;animation:fxpop 1.4s ease-out}
.fxg{position:absolute;inset:0;background:radial-gradient(circle,#4a3300 0,#000 70%);animation:fxg 1s ease-in-out infinite alternate}
@keyframes fxin{from{transform:scale(1.4);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes fxpop{0%{transform:scale(1.25);opacity:0}15%{opacity:1}100%{transform:scale(.9);opacity:.85}}
@keyframes fxg{to{opacity:.4}}
.cur{position:absolute;transition:left .09s linear,top .09s linear;transform:translate(8px,10px);font-size:10px;background:#000a;color:#fff;border-radius:6px;padding:0 4px;pointer-events:none;white-space:nowrap;z-index:5;display:none}
#coopb{text-align:center;font-family:var(--ui);background:#fff3c4;border-bottom:3px solid #e0b97a;padding:3px;font-size:14px}
.sl input.nm2{flex:0 0 54px;width:54px;border:1px solid var(--line);padding:2px;font-size:12px;background:#fff;border-radius:6px}#zin{position:relative;transform-origin:0 0}
#cdn{position:fixed;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;pointer-events:none;font-family:var(--ui);font-size:42vmin;color:#fff;-webkit-text-stroke:6px #e0245e;opacity:0}
#cdn.on{animation:cdp .9s ease-out forwards}@keyframes cdp{0%{opacity:.95;transform:scale(1.6)}100%{opacity:0;transform:scale(.8)}}
.rare{background:linear-gradient(90deg,#ff3b3b,#ffa500,#ffe600,#2ecc40,#1e90ff,#8e44ad,#ff3b3b);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:rbw 1.5s linear infinite;font-weight:700;font-size:20px;font-family:var(--ui);-webkit-text-stroke:.5px #fff8}
@keyframes rbw{to{background-position:200% 0}}
.gem{position:fixed;left:50%;top:50%;z-index:19;pointer-events:none;width:150px;height:190px;margin:-95px 0 0 -75px;border-radius:50%/62% 62% 38% 38%;background:radial-gradient(circle at 35% 30%,#fff9 0,#b388ff55 40%,#6a1b9a66 100%);border:5px solid #e6c6ff;box-shadow:0 0 30px 10px #c58cff,inset 0 0 25px #fff8;display:flex;align-items:center;justify-content:center;font-family:var(--ui);font-size:34px;color:#fff;text-shadow:0 0 10px #a64dff;animation:gemup 3s ease-out forwards}
@keyframes gemup{0%{opacity:0;transform:translateY(60px) scale(.6)}25%{opacity:1;transform:translateY(0) scale(1)}80%{opacity:1;transform:translateY(-40px) scale(1.05)}100%{opacity:0;transform:translateY(-110px) scale(1.1)}}
#ag{position:fixed;inset:0;z-index:25;background:#000;overflow:hidden}#ag[hidden]{display:none}
#ag video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ag img{position:absolute;left:50%;top:50%;width:min(70vw,640px);border:6px solid #fff;border-radius:12px;box-shadow:0 0 40px #fff;transform:translate(-50%,-50%) scale(.5);opacity:0}
#ag .agt{position:absolute;left:0;right:0;bottom:10%;text-align:center;font-family:var(--ui);font-size:12vmin;color:#fff;-webkit-text-stroke:3px #e0245e;text-shadow:0 0 25px #ffd54a;opacity:0}.rxb{padding:2px 8px;font-size:18px;background:#fff;box-shadow:0 3px 0 #d9a15f;border:2px solid #d9a15f;border-radius:12px}.rxe{position:absolute;bottom:4%;font-size:26px;animation:rise 2.2s ease-out forwards;pointer-events:none;z-index:3}@keyframes rise{to{transform:translateY(-90px);opacity:0}}#stage,#stage *,#skr,#skr *{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#stage canvas,#skr img{-webkit-user-drag:none}#cv{cursor:crosshair}.skb{padding:2px;background:#fff;border:2px solid #d9a15f;border-radius:12px;box-shadow:0 3px 0 #d9a15f;line-height:0;cursor:pointer}.skb img{height:44px;width:auto;display:block;pointer-events:none}.skb:active{transform:translateY(2px);box-shadow:0 1px 0 #d9a15f}.stkp{position:absolute;pointer-events:none;z-index:4;max-width:none;filter:drop-shadow(0 3px 6px rgba(0,0,0,.28));animation:stkin .3s cubic-bezier(.2,1.4,.4,1) both,stkout .45s ease-in 2.5s forwards}@keyframes stkin{from{transform:scale(.2) rotate(var(--r));opacity:0}to{transform:scale(1) rotate(var(--r));opacity:1}}@keyframes stkout{to{opacity:0;transform:scale(.9) rotate(var(--r))}}
#fin{position:fixed;inset:0;z-index:15;background:linear-gradient(160deg,#cdeeb8,#9ad8a8 60%,#7cc7b0);display:flex;flex-direction:column;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));gap:8px;overflow-y:auto}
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
#dock{position:sticky;bottom:0;z-index:6}#dock #pls{position:static}
#pls.mini{padding:3px 6px calc(4px + env(safe-area-inset-bottom,0px))}#pls.mini .pc{flex:0 0 62px;padding:2px;font-size:10px}#pls.mini .pc .av img{width:26px;height:26px}#pls.mini .pc .av{font-size:20px;line-height:1.1}#pls.mini .pc .pt{font-size:10px}#pls.mini .pc .nm{font-size:10px}
.pal{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
.sw{width:24px;height:24px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #c8955a;padding:0}
.sw.on{box-shadow:0 0 0 3px #e0666f;transform:scale(1.15)}
.tl{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
.tb{padding:6px 9px;background:#ffe3c2;color:var(--fg);box-shadow:0 2px 0 #e0b97a;font-size:13px}
.tb.on{background:#e0666f;color:#fff}
.sl{display:flex;align-items:center;gap:6px;font-size:12px;flex-wrap:wrap}.sl input{margin:0;padding:0;border:0;flex:1}.sl input[type=range]{flex:0 1 150px;max-width:150px;min-width:70px}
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

body.horror{--fg:#e6dada;--bg:#0b090c;--card:#17131a;--line:#5a1a24;--acc:#a3121f;--ui:"Shippori Mincho","Yu Mincho","Hiragino Mincho ProN",serif;font-family:"Shippori Mincho","Yu Mincho","Hiragino Mincho ProN",serif;color:var(--fg);background:radial-gradient(ellipse at 50% 0,#2a0a10 0,#0b090c 62%) fixed;background-size:auto}
body.horror::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at center,transparent 52%,rgba(0,0,0,.72))}
body.horror h1{background:linear-gradient(#2a0d12,#12060a);border-color:#7a1018;color:#d4202f;text-shadow:0 0 10px #a3121f,0 2px 0 #000;box-shadow:0 5px 0 #000,inset 0 2px 0 #4a1018;letter-spacing:.25em}
body.horror .card{background:linear-gradient(#1a151c,#110d13);border-color:#5a1a24;box-shadow:0 5px 0 #000,inset 0 0 0 2px #2a0d12;color:var(--fg)}
body.horror input,body.horror textarea{background:#0e0b10;color:#eee;border-color:#5a1a24}
body.horror button{background:linear-gradient(#a3121f,#5a0b14);color:#fbeaea;text-shadow:0 1px 0 #000;box-shadow:0 5px 0 #240308,inset 0 2px 0 #c2323f}
body.horror button:disabled{opacity:.35}
body.horror .tb,body.horror select.tb{background:#2a2026;color:#e6dada;box-shadow:0 2px 0 #000;text-shadow:none}
body.horror .tb.on{background:#a3121f;color:#fff}
body.horror select.tb option{background:#17131a;color:#e6dada}
body.horror .sw{border-color:#0b090c;box-shadow:0 0 0 2px #5a1a24}body.horror .sw.on{box-shadow:0 0 0 3px #e03a47}
body.horror #hd{background:#120d14;border-bottom-color:#7a1018}
body.horror .bx{background:#2a1a1e}body.horror .bx b{color:#e03a47}
body.horror #tm{color:#fff}
body.horror #pls{background:linear-gradient(#1c1418,#0d0709);border-top-color:#7a1018}
body.horror .pc{background:linear-gradient(#241a20,#150f13);border-color:#5a1a24;box-shadow:0 3px 0 #000;color:var(--fg)}
body.horror .pc .pt{background:#3a1218;color:#ffd9d9}
body.horror .pc.dr{background:#3a1018}body.horror .pc.ok{background:#16301c}body.horror .pc.me{border-color:#e03a47}
body.horror #coopb{background:#2a1014;border-bottom-color:#7a1018;color:#ffd9d9}
body.horror #stage{box-shadow:0 0 0 3px #5a1a24,0 0 30px #a3121f66}
body.horror #fin{background:linear-gradient(160deg,#120a0e,#1b0a10 60%,#0a0608)}
body.horror .ft{background:linear-gradient(#3a0d14,#1b0509);border-color:#7a1018;text-shadow:0 0 8px #a3121f}
body.horror .fi{background:#1a151c;border-color:#5a1a24}body.horror .fc{background:#241a20;color:var(--fg)}
body.horror .fs b{color:#e03a47}
body.horror .rk,body.horror .rkcard{background:#17131a;border-color:#5a1a24;color:var(--fg)}
body.horror .rkr{border-bottom-color:#3a1218}body.horror .rkv{color:#e03a47}
body.horror .sl input.nm2{background:#0e0b10;color:#eee;border-color:#5a1a24}
body.horror #wall img{filter:invert(1);mix-blend-mode:screen;opacity:.16}
body.horror .sub{color:#cdb8b8}
body.horror #rkov{background:#000c}
#ito{position:fixed;inset:0;z-index:14;display:flex;flex-direction:column;background:linear-gradient(160deg,#cdeeb8,#9ad8a8 60%,#7cc7b0);padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));gap:6px}
#itob{flex:1;overflow-y:auto;min-height:0}#itob .card{margin:6px 0}#itob>button{margin-top:6px}
#itoc{flex:0 0 auto}#itol{height:72px;overflow-y:auto;font-size:13px;line-height:1.4;background:#fffdf6;border:3px solid #d9a15f;border-radius:12px;padding:4px 8px;margin-bottom:4px}
.itr{display:flex;align-items:center;gap:6px;background:#fff;border:3px solid #d9a15f;border-radius:12px;padding:6px 8px;margin:5px 0}
.itr.me{border-color:#e0666f}.itr.bad{background:#ffd9d9;border-color:#e53935}
.itr .nu{font-family:var(--ui);font-size:20px;min-width:46px;text-align:center;color:#e0666f}
.itr .tx{flex:1;min-width:0;word-break:break-all;font-weight:700}.itr .tx small{display:block;opacity:.7;font-size:11px;font-weight:400}
.itr button{flex:0 0 auto;padding:4px 10px;font-size:14px;box-shadow:0 3px 0 #d96b82}
body.itoon #fx,body.zion #fx,body.eson #fx,body.wdon #fx,body.wfon #fx{z-index:16}
#fm{position:fixed;inset:0;z-index:14;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 30%,#3a1d3e,#140b16 70%);padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));gap:6px}
#fmb{flex:1;overflow-y:auto;min-height:0}
.fmw{position:relative;width:100%;max-width:960px;margin:8px auto;aspect-ratio:1888/1080;overflow:hidden;border-radius:12px;background:#000}
.fmi{position:absolute;left:0;top:0;width:100%;aspect-ratio:1888/1080}.fmi img{width:100%;height:100%;display:block;user-select:none;-webkit-user-drag:none}
@media(max-width:700px){.fmw{aspect-ratio:1/1}.fmi{width:178.6%;left:-39.3%;top:-1.1%}}
#fm .fmh{all:unset;position:absolute;box-sizing:border-box;border-radius:14px;border:3px dashed transparent;cursor:pointer;-webkit-tap-highlight-color:transparent}
#fm .fmh:disabled{cursor:default}
#fm .fmh.on{border-color:#ffffffd0;background:#ffffff22;animation:fmp 1s ease-in-out infinite alternate}
#fm .fmh.sel{border:3px solid #ffd54a;background:#ffd54a66;box-shadow:0 0 24px #ffd54a}
#fm .fmh.dim{background:#000b;border:0}
@keyframes fmp{to{background:#ffffff66}}
#fmbanner{font-family:var(--ui);font-size:24px;text-align:center;margin:6px 0}
.fmtag{position:absolute;text-align:center;font-size:12px;font-weight:700;color:#fff;background:#2e7d32cc;border-radius:8px;padding:2px 0;pointer-events:none}.fmtag.c{background:#8e24aacc}

#wf{position:fixed;left:0;right:0;bottom:0;z-index:14;background:#fff8e6;border-top:4px solid #d9a15f;border-radius:16px 16px 0 0;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));max-height:42vh;display:flex;flex-direction:column;gap:6px}
#wf.full{top:0;max-height:none;border:0;border-radius:0;background:linear-gradient(160deg,#d8d4ff,#b9c4ee 60%,#e9b7c9)}
#wfb{flex:1;overflow-y:auto;min-height:0}#wf.full #wfb .card{margin:6px 0}
#wfc{flex:0 0 auto}#wfl{height:56px;overflow-y:auto;font-size:13px;line-height:1.4;background:#fffdf6;border:3px solid #d9a15f;border-radius:12px;padding:4px 8px;margin-bottom:4px}
.wfg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}
#wfb .wfg button{width:100%;margin:0;padding:8px 4px;font-size:15px}
.zc.sel{border-color:#f5a700;background:#fff3c4}
#wfb .wfg button.sel{background:linear-gradient(#ffd54a,#f5a700);box-shadow:0 5px 0 #b87a00}
body.horror #wf.full{background:linear-gradient(160deg,#120a0e,#1b0a10 60%,#0a0608)}body.horror #wf{background:#1a151c;border-color:#5a1a24}

#wd{position:fixed;inset:0;z-index:14;display:flex;flex-direction:column;background:linear-gradient(160deg,#cfe9ff,#e6d4ff 60%,#ffd6ec);padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));gap:6px}
#wdb{flex:1;overflow-y:auto;min-height:0}#wdb .card{margin:6px 0}#wdb>button{margin-top:6px}
#wdc{flex:0 0 auto}#wdl{height:72px;overflow-y:auto;font-size:13px;line-height:1.4;background:#fffdf6;border:3px solid #d9a15f;border-radius:12px;padding:4px 8px;margin-bottom:4px}
.zc.bad{border-color:#e53935;background:#ffd9d9}
body.horror #wd{background:linear-gradient(160deg,#120a0e,#1b0a10 60%,#0a0608)}

#es{position:fixed;inset:0;z-index:14;display:flex;flex-direction:column;background:linear-gradient(160deg,#d4f1c0,#ffe9a8 60%,#ffd0b8);padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));gap:6px}
#esb{flex:1;overflow-y:auto;min-height:0}#esb .card{margin:6px 0}#esb>button{margin-top:6px}
#esc{flex:0 0 auto}#esl{height:72px;overflow-y:auto;font-size:13px;line-height:1.4;background:#fffdf6;border:3px solid #d9a15f;border-radius:12px;padding:4px 8px;margin-bottom:4px}
.esth{width:96px;flex:0 0 auto;border-radius:8px;background:#eee;aspect-ratio:3/2;display:flex;align-items:center;justify-content:center;font-family:var(--ui);font-size:22px;object-fit:contain}
#espn{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;min-width:0}
#espn img{height:46px;width:auto;border-radius:6px;background:#fff;border:2px solid #d9a15f;flex:0 0 auto}
#espn button{padding:3px 8px;font-size:12px}
body.horror #es{background:linear-gradient(160deg,#120a0e,#1b0a10 60%,#0a0608)}

#zi{position:fixed;inset:0;z-index:14;display:flex;flex-direction:column;background:linear-gradient(160deg,#ffe6b8,#ffc9d6 60%,#d9c8ff);padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));gap:6px}
#zib{flex:1;overflow-y:auto;min-height:0}#zib .card{margin:6px 0}#zib>button{margin-top:6px}
#zic{flex:0 0 auto}#zil{height:72px;overflow-y:auto;font-size:13px;line-height:1.4;background:#fffdf6;border:3px solid #d9a15f;border-radius:12px;padding:4px 8px;margin-bottom:4px}
.zg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}.zc{background:#fff;border:3px solid #d9a15f;border-radius:12px;padding:4px;text-align:center;font-size:13px;font-weight:700}
.zc img{width:100%;border-radius:8px;display:block;background:#fff}.zc.hid{opacity:.55}.zc .zq{aspect-ratio:3/2;display:flex;align-items:center;justify-content:center;font-size:30px;background:#eee;border-radius:8px;font-family:var(--ui)}
.zr{text-align:left;font-size:14px;line-height:1.7;font-weight:700}.zr li{margin:4px 0}
#xbar{display:flex;align-items:center;gap:8px;padding:4px 8px;background:#fffdf6;border-bottom:3px solid #d9a15f}#xbar button{width:auto;flex:0 0 auto;padding:6px 14px;font-size:15px;margin:0}
#zz{position:fixed;inset:0;z-index:17;background:#000d;display:flex;align-items:center;justify-content:center}#zz img{max-width:96%;max-height:96%;background:#fff;border-radius:8px}
.zsad{position:fixed;inset:0;z-index:25;pointer-events:none;background:rgba(20,30,70,.55);overflow:hidden;animation:zsf 3.4s ease forwards}
.zsad .zst{position:absolute;top:38%;left:0;right:0;text-align:center;font-family:var(--ui);font-size:13vmin;color:#cfd8ff;text-shadow:0 0 14px #223}
.zsad span{position:absolute;top:-12%;font-size:7vmin;animation:zdrop 2.4s linear forwards}
@keyframes zdrop{to{transform:translateY(125vh)}}@keyframes zsf{0%{opacity:0}10%,80%{opacity:1}100%{opacity:0}}
body.zgray #app{filter:grayscale(1) brightness(.8);transition:filter .5s}
body.horror #zi{background:linear-gradient(160deg,#120a0e,#1b0a10 60%,#0a0608)}

.hdl{flex:0 0 auto;font-size:24px;line-height:1;padding:8px 6px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;color:#b87a3b}
.itr.drag{opacity:.9;box-shadow:0 8px 16px #0005;transform:scale(1.02);position:relative;z-index:2}.itr.hk{background:#fff8c9;border-color:#e6b800}
body.horror #ito{background:linear-gradient(160deg,#120a0e,#1b0a10 60%,#0a0608)}body.horror .itr{background:#1a151c;border-color:#5a1a24}body.horror .itr.bad{background:#3a1018}body.horror #itol{background:#17131a;border-color:#5a1a24}
#intro{position:fixed;inset:0;z-index:100;background:#000;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
#intro video{width:100%;height:100%;object-fit:contain;display:block}
#introh{position:absolute;left:0;right:0;bottom:12%;text-align:center;color:#fff;font-weight:700;font-size:20px;text-shadow:0 2px 8px #000}
</style></head><body>
<div id="intro"><video id="introv" src="/intro.mp4" playsinline webkit-playsinline preload="auto"></video><div id="introh" hidden>タップではじめる</div></div>
<div id="wall"></div><div id="app"><h1>🌳 お絵描きの林 🎨</h1>
<div id="lobby" class="card">
<div class="sub">1人がお題の絵を描いて、みんなで当てよう！</div>
<label>なまえ<input id="nm" maxlength="10" placeholder="ニックネーム"></label>
<label>ルームコード（みんな同じにする）<input id="cd" maxlength="8"></label>
<div class="sub">アバターをえらぶ</div><div id="avs" style="display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:4px 0 10px"></div><button id="go" style="width:100%">🌳 林にはいる</button><div id="err" class="sub" style="margin-top:8px"></div></div>
<div id="game" hidden>
<div class="row" style="justify-content:flex-end;flex-wrap:wrap;padding:6px 8px 0"><button id="rkb" class="tb" style="flex:0 0 auto">🏆ランキング</button><button id="pt" class="tb" style="flex:0 0 auto">👥アバター:ON</button><button id="sk" class="tb" style="flex:0 0 auto">🚽描き手拒否:OFF</button><button id="nmT" class="tb" style="flex:0 0 auto">🏷名前:ON</button><select id="bs" class="tb" style="flex:0 1 auto;min-width:0"><option value="0" selected>🎵 BGMなし</option><option value="1">🎵 Hopes and Dreams</option><option value="2">🎵 Only My Railgun</option><option value="3">🎵 Flower Dance</option><option value="s">🎵 内蔵メロディ</option><option value="f">📁 自分のファイル…</option></select><span style="font-size:18px;flex:0 0 auto">🔊</span><input type="range" id="vl" min="0" max="100" value="70" style="flex:0 0 56px;width:56px;min-width:0;margin:0;padding:0"><input type="file" id="bf" accept="audio/*" hidden></div>
<div class="card" id="wait"><div id="wtxt"></div><div id="rank" style="font-size:18px;font-weight:700;line-height:1.8"></div><div id="sv"></div><div class="sub" id="share"></div>
<div class="row" id="otx" hidden style="margin-top:6px"><select id="ots" class="tb" style="flex:1 1 auto;min-width:0"></select><button id="otb" style="flex:0 0 auto">🔑オーナーを譲る</button></div>
<div class="sub" style="margin-top:8px">お題を追加（、で区切って複数OK）</div>
<div class="row"><input id="aw" placeholder="例：ぞう、ロケット" style="margin:0"><button id="ab" style="flex:0 0 auto">追加</button></div>
<div class="sub" id="pc"></div>
<label id="ol" class="sub" hidden><input type="checkbox" id="oc" style="width:auto;margin:6px 4px 0 0">追加したお題だけで遊ぶ</label>
<label id="mdl" class="sub" hidden style="display:block;margin-top:6px">モード <select id="md" class="tb"><option value="n">通常</option><option value="cr">🎰 CRおえ林</option><option value="ito">🃏 ito（数字カード）</option><option value="zi">🎨 全員一致</option><option value="es">✏️ 絵しりとり</option><option value="wd">🕵️ 誰の絵</option><option value="wf">🐺 人狼</option><option value="ch">🌀 混沌お題</option><option value="fm">🥃 ファム</option></select></label>
<label id="gnl" class="sub" hidden style="display:block;margin-top:6px">お題のジャンル： <label style="display:inline"><input type="checkbox" id="gp" checked style="width:auto;margin:0 3px">人物</label> <label style="display:inline"><input type="checkbox" id="gl" checked style="width:auto;margin:0 3px">場所</label></label>
<label id="tsl" class="sub" hidden style="display:block;margin-top:6px"><input type="checkbox" id="ts" style="width:auto;margin:0 4px 0 0">🧪 テストモード（ランキングに載りません）</label>
<label id="stl" class="sub" hidden style="display:block;margin-top:6px"><input type="checkbox" id="stm" style="width:auto;margin:0 4px 0 0">📺 配信モード</label>
<label id="tl2" class="sub" hidden>制限時間 <input type="range" id="tr" min="60" max="600" step="30" value="180" style="width:55%;margin:0;padding:0;vertical-align:middle"> <b id="tv">180</b>秒（最大600秒）</label><div class="sub" id="ttx"></div>
<button id="start" style="width:100%;margin-top:8px" hidden>ゲームスタート</button></div>
<div id="play">
<div id="hd"><div class="bx">のこり<b id="rn">-</b>枚</div><span id="hint"></span><span id="rare" class="rare" hidden>✨レア✨</span><div class="bx">のこり<b id="tm">--</b>秒</div></div>
<div id="xbar" hidden><div id="espn" hidden></div><span style="flex:1"></span><button id="zdone" hidden>✅ 完成！</button><button id="esdone" hidden>✅ 描き終わった！</button><button id="wddone" hidden>✅ 完成！</button><button id="wfdone" hidden>✅ 描き終わった！</button><button id="fmskip" hidden>⏭ 動画をスキップ（オーナー用）</button></div>
<div id="tsb" hidden>🧪 テストモード中（ランキングに載りません）</div><div id="crb" hidden></div><div id="coopb" hidden></div><div id="main"><div id="left"><div id="stage"><div id="ans" hidden></div><div id="zin"><canvas id="cv" width="1200" height="800"></canvas><canvas id="cv1" class="ly" width="1200" height="800"></canvas><canvas id="cv2" class="ly" width="1200" height="800"></canvas></div></div>

</div><div id="right"><button id="rr" class="tb" hidden style="margin:2px 0 6px">🎲 お題を変える（1回だけ）</button><div id="skr" style="display:flex;flex-wrap:wrap;gap:4px;padding:2px 0 6px"></div><div id="rx" style="display:flex;flex-wrap:wrap;gap:4px;padding:2px 0 6px" hidden></div><div class="row" id="gbox" hidden><input id="gs" placeholder="答えを入力" style="margin:0"><input type="color" id="fc" value="#000000" title="文字の色" style="flex:0 0 44px;height:42px;padding:0;margin:0"><input type="range" id="fz" min="14" max="40" value="18" title="流れる文字の大きさ" style="flex:0 0 60px;margin:0;padding:0"><button id="gb" style="flex:0 0 auto">答える</button></div>
<div class="card" id="chat"></div></div></div></div>
<div id="tools" class="card" hidden>
<div class="pal" id="pal"></div>
<div class="tl" id="tl"></div>
<div class="sl"><span id="rwl">太さ</span><input type="range" id="rw" min="0" max="1000" step="1" value="264"><input type="number" id="rwn" class="nm2" min="0.5" max="300" step="0.5" value="6">濃さ<input type="range" id="ra" min="10" max="100" value="100"><input type="number" id="ran" class="nm2" min="10" max="100" step="1" value="100">%</div></div><div id="dock"><div id="pls"></div></div></div></div>
<div id="ito" hidden><div id="itob"></div><div id="itoc"><div id="itol"></div><div class="row"><input id="itoi" maxlength="40" placeholder="チャット（話し合い用）" style="margin:0"><button id="itos" style="flex:0 0 auto">送信</button></div></div></div>
<div id="fm" hidden><div id="fmb"></div></div>
<div id="wf" hidden><div id="wfb"></div><div id="wfc"><div id="wfl"></div><div class="row"><input id="wfi" maxlength="40" placeholder="チャット（話し合い用）" style="margin:0"><button id="wfs" style="flex:0 0 auto">送信</button></div></div></div>
<div id="wd" hidden><div id="wdb"></div><div id="wdc"><div id="wdl"></div><div class="row"><input id="wdi" maxlength="40" placeholder="チャット" style="margin:0"><button id="wds" style="flex:0 0 auto">送信</button></div></div></div>
<div id="es" hidden><div id="esb"></div><div id="esc"><div id="esl"></div><div class="row"><input id="esi" maxlength="40" placeholder="チャット" style="margin:0"><button id="ess" style="flex:0 0 auto">送信</button></div></div></div>
<div id="zi" hidden><div id="zib"></div><div id="zic"><div id="zil"></div><div class="row"><input id="zii" maxlength="40" placeholder="チャット" style="margin:0"><button id="zis" style="flex:0 0 auto">送信</button></div></div></div>
<div id="crfx" hidden></div><div id="rkov" hidden><div class="rkcard"><div class="rkbody"></div><button id="rkx" style="width:100%;margin-top:10px">閉じる</button></div></div><div id="cdn"></div><div id="ag" hidden></div><div id="fin" hidden></div><div id="bo"></div><div id="fx"><b>🎉大当たり！🎉<br><span id="fxn"></span></b></div>
<script>
const TIME=180000,AV=["🐱","🐶","🐰","🐻","🦊","🐼","🐸","🐧","🐯","🐵"];
const WORDS="りんご|リンゴ|林檎,ねこ|猫,いぬ|犬,さかな|魚,くるま|車,ひこうき|飛行機,たいよう|太陽,つき|月,ほし|星,はな|花,き|木,やま|山,うみ|海,いえ|家,でんしゃ|電車,ぞう|象,きりん|キリン,ペンギン,うさぎ|兎,ラーメン,すし|寿司,カレー,ケーキ,ピアノ,ぼうし|帽子,かさ|傘,とけい|時計,めがね|眼鏡,じてんしゃ|自転車,ロケット,おばけ|お化け,にじ|虹,ゆきだるま|雪だるま,ひまわり|向日葵,かに|蟹,バナナ,すいか|西瓜,くつ|靴,ギター,ふね|船".split(",").map(s=>s.split("|"));
const $=s=>document.querySelector(s);
// 起動ムービー：タップ（クリック）で次へ。最後のフレームには「Tap to start」が入っているので、再生が終わったらそのまま止める
(function(){const el=$("#intro"),v=$("#introv"),h=$("#introh");if(!el||!v)return;let gone=false;
  const go=()=>{if(gone)return;gone=true;try{v.pause()}catch(e){}el.style.transition="opacity .35s";el.style.opacity="0";setTimeout(()=>el.remove(),380)};
  el.addEventListener("click",go);addEventListener("keydown",e=>{if(!gone&&(e.key==="Enter"||e.key===" "))go()});
  v.addEventListener("error",()=>{h.hidden=false});
  v.muted=false;const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;const p2=v.play();if(p2&&p2.catch)p2.catch(()=>{h.hidden=false})});
  setTimeout(()=>{if(!gone&&v.paused&&!v.ended)h.hidden=false},2000)})();
const N=s=>s.normalize("NFKC").trim().toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
let ready=false,R,room,me,isHost=false,H=null,S=null,myWord=null,name,code,hostPeer=null;
const GW=1200,GH=800,LC=[$("#cv"),$("#cv1"),$("#cv2")],LX=LC.map(c=>c.getContext("2d")),TC=document.createElement("canvas");TC.width=GW;TC.height=GH;
let seRev=0,seWinOn=false;
function se(n){const T={join:[[660,0,.1,.12],[880,.09,.14,.12]],start:[[523,0,.14,.15],[659,.12,.14,.15],[784,.24,.14,.15],[1047,.36,.3,.18]],turn:[[784,0,.1,.12],[988,.1,.18,.12]],reveal:[[880,0,.12,.14],[660,.12,.12,.14],[523,.24,.25,.14]],like:[[1175,0,.08,.14],[1568,.07,.14,.14]],win:[[523,0,.15,.16],[659,.15,.15,.16],[784,.3,.15,.16],[1047,.45,.15,.16],[1319,.6,.4,.18]],pop:[[1400,0,.07,.07]],sad:[[392,0,.28,.16],[349,.28,.28,.16],[311,.56,.28,.16],[262,.84,.7,.18]]}[n];if(T)T.forEach(([f,t,d,v])=>tone(f,t,d,v,"triangle"))}
function seCheck(){if(!S)return;if(S.ph==="reveal"&&seRev!==S.rd){seRev=S.rd;se("reveal");if(S.cor&&!S.cor.length)addChat({sys:"⏰ 時間切れ！ 答えは「"+(S.w||"?")+"」"})}if(S.ph==="win"){if(!seWinOn){seWinOn=true;se("win")}}else seWinOn=false}
let fxKey=-1,fxMedia=null,lastGn=0;
const GC={};
function genCutin(n){if(GC[n])return GC[n];const c=document.createElement("canvas");c.width=560;c.height=310;const x=c.getContext("2d");
  const P={1:["#6b000e","#ff3b4a","チャンス!!"],2:["#232b38","#e8eef8","チャンス!!"],3:["#6b4300","#ffd54a","チャンス!!"],4:["#4a0006","#ff1f35","キター!!"]}[n]||["#222","#fff","!!"];
  const g=x.createRadialGradient(280,155,10,280,155,340);g.addColorStop(0,P[1]);g.addColorStop(1,P[0]);x.fillStyle=g;x.fillRect(0,0,560,310);
  x.save();x.translate(280,155);for(let i=0;i<30;i++){x.rotate(Math.PI*2/30);x.fillStyle="rgba(255,255,255,"+(i%2?.09:.22)+")";x.beginPath();x.moveTo(0,0);x.lineTo(520,-24);x.lineTo(520,24);x.closePath();x.fill()}x.restore();
  for(let i=0;i<14;i++){const px=(i*97+40)%540,py=(i*53+20)%290;x.fillStyle="rgba(255,255,255,.75)";x.beginPath();x.moveTo(px,py-9);x.lineTo(px+3,py-3);x.lineTo(px+9,py);x.lineTo(px+3,py+3);x.lineTo(px,py+9);x.lineTo(px-3,py+3);x.lineTo(px-9,py);x.lineTo(px-3,py-3);x.closePath();x.fill()}
  x.save();x.translate(280,160);x.rotate(-.12);x.fillStyle="rgba(0,0,0,.55)";x.fillRect(-340,-62,680,124);x.strokeStyle=P[1];x.lineWidth=5;x.strokeRect(-340,-62,680,124);
  x.font="900 92px 'Mochiy Pop One','Hiragino Sans','Yu Gothic',sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.lineWidth=14;x.strokeStyle="#000";x.strokeText(P[2],0,4);
  const tg=x.createLinearGradient(0,-48,0,48);tg.addColorStop(0,"#fff");tg.addColorStop(1,P[1]);x.fillStyle=tg;x.fillText(P[2],0,4);x.restore();
  return GC[n]=c.toDataURL("image/png")}
function cutSE(f){const n=f[0]==="g"?+f[1]:+f.charAt(2);
  if(n<=4){tone(110,0,.35,.35,"sine");tone(70,.02,.4,.3,"sine");[784,988,1319].forEach((q,i)=>tone(q,.12+i*.07,.3,.12,"triangle"));slashSnd()}
  else if(n<=7){slashSnd();tone(90,.05,.4,.3,"sine");tone(1760,.2,.4,.1,"sawtooth")}
  else{[1319,1568,2093,2637].forEach((q,i)=>tone(q,i*.09,.35,.1,"triangle"))}}
function showCutin(f){const gm=/^g([1-4])$/.exec(f);if(!gm&&!/^ci[1-8]\.(jpg|png|gif)$/.test(f))return;const side=Math.random()<.5?"l":"r";cutSE(f);
  const im=document.createElement("img");im.className="ci "+side;
  im.onerror=()=>{const d=document.createElement("div");d.className="ci "+side+" cif";const n=f[0]==="g"?+f[1]:+f.charAt(2);d.textContent=n<=4?"CHANCE!!":(n<=7?"⚡":"✨");im.replaceWith(d);setTimeout(()=>d.remove(),3300)};
  im.src=gm?genCutin(+gm[1]):"/"+f;$("#stage").appendChild(im);setTimeout(()=>im.remove(),3500)}
function boost(v,g){try{const c=ac();if(!c)throw 0;if(c.state==="suspended")c.resume();const sr=c.createMediaElementSource(v),gn=c.createGain(),k=c.createDynamicsCompressor();gn.gain.value=g*vol;sr.connect(gn);gn.connect(k);k.connect(c.destination);v.volume=1}catch(e){v.volume=vol}}
function fxStop(){if(fxMedia){try{fxMedia.pause()}catch(e){}fxMedia=null}}
function buildCrFx(){const f=$("#crfx");
  if(!(S&&S.ph==="fx"&&S.fx)){if(!f.hidden){fxStop();f.hidden=true;f.textContent=""}fxKey=-1;return}
  const x=S.fx;if(x.id===fxKey)return;fxKey=x.id;fxStop();f.textContent="";f.hidden=false;
  if(x.t==="v"){const v=document.createElement("video");v.src="/"+x.f;v.playsInline=true;v.style.cssText="width:100%;height:100%;object-fit:"+(innerWidth>innerHeight?"cover":"contain")+";background:#000";f.appendChild(v);fxMedia=v;if(/^cr(09|1\d)\.mp4$/.test(x.f))boost(v,3.5);else v.volume=vol;
    v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});
    if(x.fo){const k=document.createElement("div");k.style.cssText="position:absolute;inset:0;background:#000;opacity:0;transition:opacity "+x.fo+"ms linear;pointer-events:none";f.appendChild(k);setTimeout(()=>{k.style.opacity=1},x.vd)}}
  else if(x.t==="a"){const a=new Audio("/"+x.f);a.volume=vol;a.play().catch(()=>{});fxMedia=a;f.appendChild(mk("fxg"))}
  else if(x.t==="txt"){f.appendChild(mk("fxt "+(x.k||"white"),x.s));if(x.s2)f.appendChild(mk("fxs",x.s2))}
  else if(x.t==="cnt"){f.appendChild(mk("fxn",String(x.n)))}}
let WL=[];
function wallLoad(){try{WL=JSON.parse(localStorage.getItem("oek-wall")||"[]")}catch(e){WL=[]}}
function wallSave(){for(;;){try{localStorage.setItem("oek-wall",JSON.stringify(WL));return}catch(e){if(WL.length<=5)return;WL.shift()}}}
function hsh(t){let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function wallRender(){const w=$("#wall");if(!w)return;w.textContent="";const W=innerWidth,H=innerHeight,base=W<600?90:130,span=W<600?60:90;
  WL.forEach((x,i)=>{const h=hsh(x.id),r1=(h%1000)/1000,r2=((h>>10)%1000)/1000,r3=((h>>20)%1000)/1000,gx=(i*0.6180339+r1*0.25)%1,gy=(i*0.4142136+r2*0.25)%1,sz=base+r3*span;
    const im=document.createElement("img");im.src=x.d;im.style.cssText="width:"+sz+"px;left:"+(gx*(W-sz*0.6)-sz*0.2)+"px;top:"+(gy*(H-sz*0.6)-sz*0.2)+"px;transform:rotate("+((r3-.5)*30)+"deg)";w.appendChild(im)})}
function wallSync(){fetch("/wall.json").then(r=>r.json()).then(async ids=>{const have=new Set(WL.map(x=>x.id)),sids=new Set(ids.map(x=>x.id));
  for(const x of ids){if(have.has(x.id))continue;try{const bl=await fetch("/wall/"+x.id+".jpg").then(r=>r.blob()),d=await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(bl)});WL.push({id:x.id,t:x.t,d})}catch(e){}}
  for(const x of WL){if(!sids.has(x.id))fetch("/wall",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:x.id,t:x.t,d:x.d})}).catch(()=>{})}
  WL.sort((a,b)=>a.t-b.t);WL=WL.slice(-60);wallSave();wallRender()}).catch(()=>{})}
function wallAdd(k){const e=gal[k];if(!e||!e.img)return;const im=new Image();im.onload=()=>{
  const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
  let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++){const i=(y*c.width+xx)*4;if(d[i]<235||d[i+1]<235||d[i+2]<235){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<0||x1-x0<20||y1-y0<20)return;const pad=10;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(c.width-1,x1+pad);y1=Math.min(c.height-1,y1+pad);
  const w=x1-x0+1,h=y1-y0+1,sc=Math.min(1,360/Math.max(w,h)),o=document.createElement("canvas");o.width=Math.round(w*sc);o.height=Math.round(h*sc);o.getContext("2d").drawImage(c,x0,y0,w,h,0,0,o.width,o.height);
  const du=o.toDataURL("image/jpeg",.78);if(du.length>140000)return;const id=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
  fetch("/wall",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,t:Date.now(),d:du})}).then(()=>{if(room)room.emit("wall");wallSync()}).catch(()=>{})};im.src=e.img}
let RK={score:[],streak:[],epoch:0};
function rkMergeL(a,b){const m=new Map();[...(a||[]),...(b||[])].forEach(x=>{if(!x||typeof x.n!=="string"||!(x.v>=0))return;if(!m.has(x.n)||m.get(x.n).v<x.v)m.set(x.n,x)});return [...m.values()].sort((p,q)=>q.v-p.v).slice(0,5)}
function rkLoad(){try{const j=JSON.parse(localStorage.getItem("oek-rank")||"{}");RK.score=rkMergeL(j.score,[]);RK.streak=rkMergeL(j.streak,[]);RK.epoch=j.epoch|0}catch(e){}}
function rkSave(){try{localStorage.setItem("oek-rank",JSON.stringify(RK))}catch(e){}}
function rkApply(j){if(!j)return;const ep=j.epoch|0;if(ep>(RK.epoch|0)){RK.score=[];RK.streak=[];RK.epoch=ep}if(ep===(RK.epoch|0)){RK.score=rkMergeL(RK.score,j.score);RK.streak=rkMergeL(RK.streak,j.streak)}rkSave();rkRender()}
function rkSync(post){fetch(post?"/rank":"/rank.json",post?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(RK)}:undefined).then(r=>r.json()).then(rkApply).catch(()=>{})}
function rkPost(d){fetch("/rank",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({epoch:RK.epoch|0},d))}).then(r=>r.json()).then(j=>{rkApply(j);if(room)room.emit("rank")}).catch(()=>{})}
function rkTable(list,unit){const t=document.createElement("div");
  for(let i=0;i<5;i++){const x=list[i],r=document.createElement("div");r.className="rkr";const no=document.createElement("b");no.textContent=(i+1)+"位";r.appendChild(no);
    if(x){const av=document.createElement("span");av.className="rka";if(x.av){const im=document.createElement("img");im.src="/av"+x.av+".jpg"+"?v=3";im.onerror=()=>im.remove();av.appendChild(im)}
      const nm=document.createElement("span");nm.className="rkn";nm.textContent=x.n;const v=document.createElement("span");v.className="rkv";v.textContent=Number(x.v).toLocaleString()+unit;r.append(av,nm,v)}
    else{const e=document.createElement("span");e.className="rkn";e.style.opacity=".4";e.textContent="---";r.appendChild(e)}t.appendChild(r)}return t}
function rkFill(el){el.textContent="";
  const a=document.createElement("div"),b=document.createElement("div"),h1=document.createElement("div"),h2=document.createElement("div");h1.className=h2.className="rkh";h1.textContent="🏆 最大得点ランキング";h2.textContent="🔥 最大継続ランキング";
  a.append(h1,rkTable(RK.score,"pt"));b.append(h2,rkTable(RK.streak,"回"));el.append(a,b)}
function rkRender(){["#rkw","#rkov .rkbody"].forEach(sel=>{const el=document.querySelector(sel);if(el)rkFill(el)})}

// ===== スタンプ（全モード共通）=====
// 表示先は #stage（どのキャンバスの親でもある）。自分専用キャンバスのモード中でも、描き手でも、全員に見える。
const STK=5,stkImg=[],stkT={};let stkMy=0;
for(let i=1;i<=STK;i++){const im=new Image();im.decoding="async";im.src="/stk"+i+".png";stkImg.push(im)}
(function(){const r=$("#skr");stkImg.forEach((im,i)=>{const b=document.createElement("button");b.className="skb";b.title="スタンプ"+(i+1);b.setAttribute("aria-label","スタンプ"+(i+1));const t=document.createElement("img");t.src=im.src;t.alt="";b.appendChild(t);
  b.onclick=()=>{const n=Date.now();if(n-stkMy<1200)return;stkMy=n;room.emit("sticker",{i})};r.appendChild(b)})})();
function stkShow(i){const st=$("#stage"),im=stkImg[i];if(!st||!im)return;
  const W=st.clientWidth,Hs=st.clientHeight;if(W<50||Hs<50)return;
  const ar=(im.naturalWidth&&im.naturalHeight)?im.naturalHeight/im.naturalWidth:1;
  const s=Math.max(100,Math.min(320,Math.min(W,Hs)*.45)),w=Math.round(ar>1?s/ar:s),h=Math.round(ar>1?s:s*ar),m=Math.min(12,W*.02);
  const e=new Image();e.src=im.src;e.alt="";e.className="stkp";e.draggable=false;
  // 傾き(±10°)を先に決め、回転後の外接矩形がキャンバスからはみ出さない範囲で位置を選ぶ
  const th=Math.random()*20-10,rd=Math.abs(th)*Math.PI/180,bw=w*Math.cos(rd)+h*Math.sin(rd),bh=h*Math.cos(rd)+w*Math.sin(rd),ex2=(bw-w)/2,ey2=(bh-h)/2;
  e.style.width=w+"px";e.style.height=h+"px";
  e.style.left=Math.round(m+ex2+Math.random()*Math.max(0,W-bw-2*m))+"px";e.style.top=Math.round(m+ey2+Math.random()*Math.max(0,Hs-bh-2*m))+"px";
  e.style.setProperty("--r",th.toFixed(1)+"deg");
  const ex=st.querySelectorAll(".stkp");if(ex.length>=10)ex[0].remove();
  st.appendChild(e);setTimeout(()=>e.remove(),3050)}
const RX=["👍🏻","👏","🔞","🙇","🤫","😍","🤔","🤏","🥹","🤬","💩","🤑"];let rxT=0;
(function(){const r=$("#rx");RX.forEach(e=>{const b=document.createElement("button");b.className="rxb";b.textContent=e;b.onclick=()=>{const n=Date.now();if(n-rxT<400)return;rxT=n;room.emit("react",{e})};r.appendChild(b)})})();
let gal={},galVer=0,cardKey="",beatT=0,xfer=null,plsOff=false,skipMe=false,showNames=true,cvRect=null,galK="",galKey=0,finK="",svK=-1,lastTick=0,lastBig=0,agOn=false,agRaf=0,prevP=new Map(),myAv=Math.floor(Math.random()*16)+1;
function clearLayer(l){const x=LX[l];x.globalAlpha=1;if(l===0){x.fillStyle="#fff";x.fillRect(0,0,GW,GH);if(wdBase&&wdBase.complete)x.drawImage(wdBase,0,0,GW,GH)}else x.clearRect(0,0,GW,GH)}
function clearCv(){clearLayer(0);clearLayer(1);clearLayer(2);if(typeof dropLive==="function")dropLive()}clearCv();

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
(function(){const g=$("#avs");for(let i=1;i<=16;i++){const im=document.createElement("img");im.src="/av"+i+".jpg"+"?v=3";im.onclick=()=>{myAv=i;g.querySelectorAll("img").forEach((e,k)=>e.classList.toggle("on",k+1===i))};if(i===myAv)im.className="on";g.appendChild(im)}})();
const h=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,"");
$("#cd").value=h||Math.random().toString(36).slice(2,6);
try{$("#nm").value=localStorage.getItem("oek-nm")||""}catch(e){}
function connect(rn){return new Promise((res,rej)=>{
  let ws=null,myId=null,peers=[],H1={},H2=[],opened=false,pres={},uid="";
  try{uid=sessionStorage.getItem("oek-uid")||""}catch(e){}
  if(!/^[a-z0-9]{6,24}$/.test(uid)){uid=Math.random().toString(36).slice(2,12).replace(/[^a-z0-9]/g,"a")+"x";try{sessionStorage.setItem("oek-uid",uid)}catch(e){}}
  const api={emit(t,d){if((t==="stroke"||t==="fill"||t==="stamp"||t==="undo"||t==="redo"||t==="clear")&&typeof zPriv==="function"&&(zPriv()||wdPriv()))return Promise.resolve();ws&&ws.readyState===1&&ws.send(JSON.stringify({k:"ev",topic:t,data:d}));return Promise.resolve()},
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
    if(!hostPeer)becomeHost();ready=true;render();if(isHost)setTimeout(checkAssets,1500)},1200)};
function checkAssets(){const L=[];for(let i=1;i<=8;i++)L.push("ci"+i+(i<=4?".jpg":i<=7?".png":".gif"));for(let i=1;i<=19;i++)L.push("cr"+(i<10?"0":"")+i+".mp4");
  L.push("cr20.mp3","start.mp3","myturn.mp3","allgood.mp4","extra.mp4","blackout.mp3","bgm1.mp3","bgm2.mp3","bgm3.mp3","words.txt","chaos.txt","intro.mp4","stamp.png","femme_cups.jpg","femme_normal.mp4","femme_chaos.mp4","ogp.jpg");for(let i=1;i<=16;i++)L.push("av"+i+".jpg");
  const miss=[];Promise.all(L.map(f=>fetch("/"+f,{method:"HEAD"}).then(r=>{if(!r.ok)miss.push(f)}).catch(()=>miss.push(f)))).then(()=>{if(miss.length){miss.sort();addChat({sys:"⚠ サーバーに見つからないファイル（GitHubに追加してください）： "+miss.slice(0,14).join("、")+(miss.length>14?" ほか"+(miss.length-14)+"個":"")})}})}
function loadWords(){fetch("/words.txt").then(r=>r.ok?r.text():"").then(t=>{const a=t.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{const p=l.split("\t"),x=p[0].split("|");if(p[1])x.g=p[1];return x});if(a.length>20){H.words=a.map(x=>{if(x[0][0]==="★"){x[0]=x[0].slice(1);x.rare=true}return x})}}).catch(()=>{})}
function becomeHost(){isHost=true;hostPeer=me;room.presence({host:true});H={ph:"lobby",sc:{},order:[],idx:-1,cor:[],end:0,pool:[],only:false,vt:{},rv:false,dw:[],time:180000,mode:"n"};beatT=setInterval(beat,2000);loadWords();loadChaos();bc()}

function wire(){
  room.onPeers(c=>{const ps=c.peers;
    const nowIds=new Set(ps.map(p=>p.peer));prevP.forEach((n,id)=>{if(!nowIds.has(id))addChat({sys:n+"さんが退出しました。"})});
    if(c.joined.length)setTimeout(()=>{se("join");c.joined.forEach(p=>addChat({sys:nameOf(p.peer)+"さんが入室しました。"}))},500);
    prevP=new Map(ps.map(p=>[p.peer,p.presence.name||"?"]));me=(ps.find(p=>p.sameTab)||{}).peer||me;
    const hp=ps.find(p=>p.presence.host);hostPeer=hp?hp.peer:null;
    if(isHost&&c.joined.length)bc();
    if(ready&&!hostPeer&&!isHost&&ps.length&&ps[0].peer===me)becomeHost();render()});
  const fh=m=>m.peer===hostPeer;
  room.on("state",m=>{if(!fh(m)){if(m.data&&m.data.ow===m.peer&&!isHost)hostPeer=m.peer;else return}S=m.data;S.t0=Date.now();if(S.ph!=="draw")myWord=null;if(S.ph!=="ito")myIto=[];render()});
  room.on("word",m=>{if(m.data&&m.data.to===me){myWord=m.data.w;render()}});
  room.on("clear",m=>{const u=m.data&&m.data.u;if(u&&m.sameTab)return;if(!(fh(m)||free()||isDr(m.peer)))return;if(u){opAdd({t:"c",id:m.data.id||("c"+(++rc)),owner:m.peer,l:m.data.l||0,u:false});const url=m.data.fx?snapImg():null;clearLayer(m.data.l||0);if(url)slashFx(url)}else{ops=[];opMap={};redo=[];clearCv()}});
  room.on("undo",m=>{if(m.sameTab)return;const o=opMap[m.data&&m.data.id];if(!o||o.owner!==m.peer)return;o.u=true;replay()});
  room.on("redo",m=>{if(m.sameTab)return;const o=opMap[m.data&&m.data.id];if(!o||o.owner!==m.peer)return;o.u=false;replay()});
  room.on("chat",m=>{if(fh(m))addChat(m.data)});
  room.on("stroke",m=>{if(m.sameTab)return;if(!free()&&(!S||!isDr(m.peer)))return;const d=cleanStroke(m.data);if(!d)return;opStroke(d.s,m.peer,d);curLabel(m.peer,d)});
  room.on("stamp",m=>{if(m.sameTab)return;if(!free()&&(!S||!isDr(m.peer)))return;const d=m.data||{},x=+d.x,y=+d.y,w=Math.min(2000,Math.max(8,+d.w)),l=Math.max(0,Math.min(2,d.l|0)),a=d.a==null?1:Math.max(.05,Math.min(1,+d.a));
    if(!(isFinite(x)&&isFinite(y)&&isFinite(w))||!/^#[0-9a-f]{6}$/i.test(d.c||""))return;opAdd({t:"t",id:d.id||("t"+(++rc)),owner:m.peer,x,y,w,c:d.c,l,a,u:false});stampAt(x,y,w,d.c,l,a)});
  room.on("fill",m=>{if(m.sameTab)return;if(!free()&&(!S||!isDr(m.peer)))return;opAdd({t:"f",id:m.data.id||("f"+(++rc)),owner:m.peer,x:m.data.x,y:m.data.y,c:m.data.c,l:m.data.l||0,a:m.data.a==null?1:m.data.a,u:false});fillAt(m.data.x,m.data.y,m.data.c,m.data.l,m.data.a)});
  room.on("guess",m=>{if(isHost)onGuess(m)});
  room.on("reroll",m=>{if(!isHost||H.ph!=="draw"||H.rerolled||!(H.drs||[H.dr]).includes(m.peer))return;H.rerolled=true;const v=pickWord();(H.drs||[H.dr]).forEach(d=>room.emit("word",{to:d,w:v[0]}));bc();room.emit("chat",{sys:"🎲 お題が変わったよ！"})});
  room.on("newhost",m=>{if(!fh(m))return;const d=m.data||{};if(d.to!==me)return;becomeHost();Object.assign(H,{sc:d.sc||{},pool:d.pool||[],only:!!d.only,time:d.time||180000,mode:d.mode||"n",noP:!!d.noP,noL:!!d.noL,test:!!d.test,stream:!!d.stream});$("#tr").value=Math.round(H.time/1000);$("#tv").textContent=Math.round(H.time/1000);room.emit("hostack");bc();addChat({sys:"🔑 あなたがオーナーになりました。"})});
  room.on("cutin",m=>{if(fh(m)&&m.data)showCutin(String(m.data.f||""))});
  room.on("rank",m=>{if(!m.sameTab)rkSync(false)});
  room.on("wall",m=>{if(!m.sameTab)wallSync()});
  room.on("hostack",m=>{if(xfer&&m.peer===xfer){xfer=null;room.presence({host:false})}});
  room.on("sticker",m=>{const i=m.data&&m.data.i;if(!Number.isInteger(i)||i<0||i>=STK)return;const n=Date.now(),p=m.peer||"";if(n-(stkT[p]||0)<500)return;stkT[p]=n;stkShow(i);if(typeof se==="function")se("pop")});
  room.on("react",m=>{const e=m.data&&m.data.e;if(!RX.includes(e))return;const d=document.createElement("div");d.className="rxe";d.textContent=e;d.style.left=(5+Math.random()*85)+"%";$("#stage").appendChild(d);se("pop");setTimeout(()=>d.remove(),2300)});
  room.on("extra",m=>{if(fh(m))playExtra()});
  room.on("msg",m=>{const t=String((m.data&&m.data.t)||"").slice(0,40);if(!t)return;addChat({n:nameOf(m.peer),t,c:/^#[0-9a-f]{6}$/i.test((m.data||{}).c)?m.data.c:"#000000",z:Math.max(12,Math.min(48,+(m.data||{}).z||18))})});
  room.on("vote",m=>{if(!isHost||H.ph!=="end"||H.rv)return;const k=m.data&&+m.data.k;if(!(k>=0&&k<7)||(H.dw[k]||[]).includes(m.peer))return;H.vt[m.peer]=k;const ps=room.peers().map(p=>p.peer);if(ps.every(p=>p in H.vt))finishVote();else bc()});
  room.on("addw",m=>{if(isHost)addWords(m.data&&m.data.t)});
  room.on("itonum",m=>{if(fh(m)&&m.data&&m.data.to===me){myIto=Array.isArray(m.data.c)?m.data.c:[];render()}});
  room.on("itotheme",m=>{if(!isHost||H.ph!=="ito"||!H.ito||H.ito.st!=="theme"||m.peer!==H.ito.tp)return;
    if(m.data&&m.data.rnd)itoSetTheme(itoRnd());else{const t=String((m.data&&m.data.t)||"").trim().slice(0,40);if(t)itoSetTheme(t)}});
  room.on("itohint",m=>{if(!isHost||H.ph!=="ito"||!H.ito)return;const I=H.ito,k=+(m.data&&m.data.id),t=String((m.data&&m.data.t)||"").trim().slice(0,30),c=I.cards[k];
    if(!c||c.o!==m.peer||!t||(I.st!=="talk"&&I.st!=="place"))return;c.h=t;if(I.st==="talk"){if(!I.board.includes(k))I.board.push(k);const here=itoHere();if(I.cards.every(x=>x.h||!here.has(x.o))){itoPlace();return}}else I.rd={};bc()});
  room.on("itomove",m=>{if(!isHost||H.ph!=="ito"||!H.ito||H.ito.st!=="place")return;const I=H.ito,k=+(m.data&&m.data.id),i=I.board.indexOf(k);
    let to=Math.floor(+(m.data&&m.data.to));if(i<0||!(to>=0))return;to=Math.min(to,I.board.length-1);if(to===i)return;I.board.splice(i,1);I.board.splice(to,0,k);I.rd={};bc()});
  room.on("itoready",m=>{if(!isHost||H.ph!=="ito"||!H.ito||H.ito.st!=="place")return;const I=H.ito;if(!I.cards.some(c=>c.o===m.peer))return;I.rd[m.peer]=!I.rd[m.peer];
    const here=itoHere(),ps=[...new Set(I.cards.map(c=>c.o))].filter(p=>here.has(p));if(ps.length&&ps.every(p=>I.rd[p]))itoReveal();else bc()});
  room.on("zitheme",m=>{if(!isHost||H.ph!=="zi"||!H.zi||H.zi.st!=="theme"||m.peer!==H.zi.tp)return;const t=String((m.data&&m.data.t)||"").trim().slice(0,40);if(t)ziSetTheme(t)});
  room.on("zimg",m=>{if(isHost&&H.ph==="zi")ziGot(m.peer,m.data&&m.data.d)});
  room.on("zreq",m=>{if(fh(m)&&zPriv()&&!zSub)zSend()});
  room.on("zshow",m=>{if(fh(m)&&m.data&&m.data.p){zGal[m.data.p]=m.data.d||"";zK="";render()}});
  room.on("esch",m=>{if(fh(m)&&m.data&&m.data.to===me){myCh=String(m.data.c||"");render()}});
  room.on("esdone",m=>{if(isHost&&H.ph==="es"&&H.es&&H.es.st==="draw"&&m.peer===H.es.dr)esDrawEnd()});
  room.on("esans",m=>{const d=m.data||{};
    if(S&&S.ph==="es"&&S.es&&m.peer===S.es.dr&&d.i===S.es.i&&typeof d.d==="string"&&d.d.indexOf("data:image/jpeg;base64,")===0&&d.d.length<250000){eImg[S.es.i]=d.d;esK="";esPk=""}
    if(isHost&&H.ph==="es"&&H.es&&H.es.st==="ans"&&d.i===H.es.i){const dd=(typeof d.d==="string"&&d.d.indexOf("data:image/jpeg;base64,")===0&&d.d.length<250000)?d.d:"";esAnswer(m.peer,d.a,dd)}});
  room.on("wdtheme",m=>{if(!isHost||H.ph!=="wd"||!H.wd||H.wd.st!=="theme"||m.peer!==H.wd.tp)return;const t=String((m.data&&m.data.t)||"").trim().slice(0,40);if(t)wdSetTheme(t)});
  room.on("wdimg",m=>{if(isHost&&H.ph==="wd")wdGot(m.peer,m.data&&m.data.d)});
  room.on("wdguess",m=>{if(isHost&&H.ph==="wd")wdGuess(m.peer,m.data&&m.data.g)});
  room.on("wdreq",m=>{if(fh(m)&&wdPriv()&&!wdSub)wdSend()});
  room.on("wdshow",m=>{if(fh(m)&&m.data&&typeof m.data.i==="number"){wdGal[m.data.i]=m.data.d||"";wdK="";render()}});
  room.on("wdfree",m=>{if(fh(m)&&m.data&&m.data.to===me&&typeof m.data.d==="string")wdFreeD=m.data.d});
  room.on("wdfin",m=>{if(fh(m)&&m.data&&typeof m.data.d==="string"){wdFinImg=m.data.d;wdK="";render()}});
  room.on("wfrole",m=>{if(fh(m)&&m.data&&m.data.to===me){myRole={wolf:!!m.data.wolf,w:String(m.data.w||"")};wfK="";render()}});
  room.on("wfshow",m=>{if(fh(m)&&m.data&&m.data.p){wfGal[m.data.p]=m.data.d||"";wfK="";render()}});
  room.on("wfready",m=>{if(!isHost||H.ph!=="wf"||!H.wf||H.wf.st!=="role"||!H.wf.ps.includes(m.peer))return;const I=H.wf;I.rd[m.peer]=true;const here=wfHere();if(I.ps.filter(p=>here.has(p)).every(p=>I.rd[p]))wfDrawStart();else bc()});
  room.on("wfdone",m=>{if(isHost&&H.ph==="wf"&&H.wf&&H.wf.st==="draw"&&m.peer===H.wf.dr)wfEndTurn()});
  room.on("wfvote",m=>{if(!isHost||H.ph!=="wf"||!H.wf||H.wf.st!=="vote")return;const I=H.wf,t=m.data&&m.data.t;if(!I.ps.includes(m.peer)||!I.ps.includes(t)||t===m.peer)return;I.votes[m.peer]=t;
    const here=wfHere();if(I.ps.filter(p=>here.has(p)).every(p=>I.votes[p]))wfTally();else bc()});
  room.on("fmpick",m=>{if(!isHost||H.ph!=="fm"||!H.fm||H.fm.st!=="choose"||m.peer!==H.fm.dr)return;const i=+(m.data&&m.data.i);if(i>=0&&i<3)fmPick(i)});
  room.on("wfhint",m=>{if(!isHost||H.ph!=="wf"||!H.wf)return;const I=H.wf,k=m.data&&m.data.k;if(I.st!=="guess"||m.peer!==I.wolf||I.hk||(k!=="first"&&k!=="len"))return;
    I.hk=k;I.hint=k==="first"?"頭文字は「"+I.fc+"」":"文字数は"+I.len+"文字";bc()});
  room.on("wfguess",m=>{if(isHost&&H.ph==="wf")wfGuess(m.peer,m.data&&m.data.t)});
  room.on("only",m=>{if(fh(m)){}});
  setInterval(tick,250)}

// ホスト
const nameOf=p=>{const x=room.peers().find(q=>q.peer===p);return x?x.presence.name||"?":"?"};
function addWords(t){String(t||"").split(/[,、\n]/).map(s=>s.trim().slice(0,12)).filter(Boolean).forEach(w=>{if(H.pool.length<100&&!H.pool.includes(w))H.pool.push(w)});bc()}
function bc(){if(!isHost)return;
  room.peers().forEach(p=>{const av=Math.max(0,Math.min(16,+p.presence.av||0));if(!H.sc[p.peer])H.sc[p.peer]={n:p.presence.name||"?",s:0,av};else{H.sc[p.peer].n=p.presence.name||H.sc[p.peer].n;H.sc[p.peer].av=av||H.sc[p.peer].av}});
  room.emit("state",{ph:H.ph,dr:H.dr||null,drs:H.drs||null,ow:me,md:H.mode||"n",ito:(H.ph==="ito"&&H.ito)?itoPub():null,zi:(H.ph==="zi"&&H.zi)?ziPub():null,es:(H.ph==="es"&&H.es)?esPub():null,wd:(H.ph==="wd"&&H.wd)?wdPub():null,wf:(H.ph==="wf"&&H.wf)?wfPub():null,fm:(H.ph==="fm"&&H.fm)?fmPub():null,np:H.noP?1:0,nl:H.noL?1:0,ts:H.test?1:0,sm:H.stream?1:0,rush:H.rush?1:0,streak:H.streak||0,gn:H.gn||0,fx:H.ph==="fx"?H.fx:null,rr:H.rerolled?1:0,sk:room.peers().filter(p=>p.presence.skip).map(p=>p.peer),rare:H.isRare?1:0,tid:H.tid||0,ag:H.ag==null?-1:H.ag,len:H.len||0,fc:H.fc||"",hs:(H.ph==="draw"&&chOn())?chHs():null,rem:Math.max(0,H.end-Date.now()),sc:H.sc,cor:H.cor,rd:H.idx+1,tot:H.mode==="fm"?(H.fmN||7):(((H.ph==="zi"||H.ph==="es"||H.ph==="wd"||H.ph==="wf")&&H.tot)?H.tot:7),w:H.ph==="draw"?null:(H.word||null),on:room.peers().map(p=>p.peer),pc:H.pool.length,oc:H.only,vt:H.vt,rv:H.rv,x:H.ext?1:0,tt:H.time,of:room.peers().filter(p=>p.off).map(p=>p.peer)})}
function beat(){if(H.ph==="draw"){if(!(H.drs||[H.dr]).some(d=>room.peers().some(p=>p.peer===d)))endTurn();else (H.drs||[H.dr]).forEach(d=>room.emit("word",{to:d,w:H.word}))}else if(H.ph==="ito"&&H.ito&&H.ito.st!=="fin")itoSend();else if(H.ph==="es"&&H.es)esBeat();else if(H.ph==="wd"&&H.wd)wdBeat();else if(H.ph==="wf"&&H.wf)wfBeat();else if(H.ph==="fm"&&H.fm)fmBeat();bc()}
function startGame(){H.order=room.peers().map(p=>p.peer).sort();H.idx=-1;H.vt={};H.rv=false;H.dw=[];H.done=[];H.cnt={};H.lastDr=null;H.rush=false;H.streak=0;H.gn=(H.gn||0)+1;clearTimeout(H.fxT);Object.values(H.sc).forEach(x=>x.s=0);nextTurn()}
function pickWord(){if(H.mode==="fm"&&H.fmPre){const r=H.fmPre;H.fmPre=null;return r}if(H.mode==="fm"&&H.fmCat==="c"&&H.chaos&&H.chaos.length)return chPick();if(H.mode==="ch"&&H.chaos&&H.chaos.length)return chPick();let ws=H.words||WORDS;if(H.noP||H.noL)ws=ws.filter(x=>!(H.noP&&x.g==="P")&&!(H.noL&&x.g==="L"));let pl=H.only&&H.pool.length?H.pool.map(w=>[w]):H.pool.map(w=>[w]).concat(ws);if(!pl.length)pl=WORDS;const v=pl[Math.floor(Math.random()*pl.length)];H.isRare=!!v.rare;const kn=v.find(x=>/^[ぁ-ゖー・ゔ]+$/.test(x))||v[0];H.v=v.map(N);H.word=v[0];H.len=N(kn).length;H.fc=kn[0];return v}
function nextTurn(){clearTimeout(H.tm);
  const present=room.peers().map(p=>p.peer);H.idx++;const skipped=new Set(room.peers().filter(p=>p.presence.skip).map(p=>p.peer)),av0=present.filter(p=>!skipped.has(p)),base=av0.length?av0:present;
  if(H.idx>=(H.mode==="fm"?(H.fmN||7):7)||!present.length){H.ph="end";H.dr=null;H.vt={};H.rv=false;H.end=Date.now()+45000;if(!H.test)rkPost({score:Object.values(H.sc).map(x=>({n:x.n,av:x.av||0,v:x.s,t:Date.now()}))});bc();H.tm=setTimeout(finishVote,45000);return}
  startTurn(false)}
function startTurn(rush){const present=room.peers().map(p=>p.peer),skipped=new Set(room.peers().filter(p=>p.presence.skip).map(p=>p.peer)),av0=present.filter(p=>!skipped.has(p)),base=av0.length?av0:present;if(!present.length)return;
  let cands=base.filter(p=>!(H.done||[]).includes(p));
  if(!cands.length){H.done=[];cands=base.filter(p=>p!==H.lastDr);if(!cands.length)cands=base}
  const pri=cands.filter(p=>!((H.cnt||{})[p])),pool0=pri.length?pri:cands,pick0=pool0[Math.floor(Math.random()*pool0.length)];let pick=(rush&&H.rushDr&&present.includes(H.rushDr))?H.rushDr:pick0;if(H.mode==="fm"&&!rush){if(H.fmGo&&H.fmDr&&present.includes(H.fmDr)){pick=H.fmDr;H.fmGo=false}else{fmBegin(pick);return}}
  const v=pickWord();
  H.dr=pick;H.drs=[H.dr];const np=base.length;if(!rush&&H.mode!=="cr"&&H.mode!=="fm"&&H.idx===6&&np>=4){const pp=base.slice().sort((a,b)=>((H.sc[a]||{}).s||0)-((H.sc[b]||{}).s||0)).slice(0,Math.floor(np/2));H.drs=pp;H.dr=pp[0]}if(!rush)H.dw[H.idx]=H.drs;if(!rush){H.drs.forEach(d=>{H.done.push(d);H.cnt[d]=(H.cnt[d]||0)+1});H.lastDr=H.dr}H.cor=[];H.rerolled=false;H.ph="draw";H.ext=false;H.rush=!!rush;if(!rush)H.jp=H.mode==="cr"&&crRand()<0.05;H.tid=(H.tid||0)+1;const T=rush?80000:H.time;H.T=T;H.end=Date.now()+T;
  room.emit("clear");H.drs.forEach(d=>room.emit("word",{to:d,w:v[0]}));bc();H.tm=setTimeout(timeUp,T);if(chOn())chTickStart();if(H.mode==="cr")crCutins(T,rush?true:!!H.jp)}
function timeUp(){if(H.ph!=="draw")return;if(!H.ext&&!H.rush&&Math.random()<0.2)extraTime();else endTurn()}
function extraTime(){if(H.ph!=="draw")return;H.ext=true;clearTimeout(H.tm);H.end=Date.now();room.emit("extra");bc();
  H.tm=setTimeout(()=>{if(H.ph!=="draw")return;H.end=Date.now()+60000;bc();H.tm=setTimeout(endTurn,60000)},21800)}
function toLobby(){clearTimeout(H.fxT);clearInterval(H.chI);H.fm=null;H.fmCat="";H.fmGo=false;H.fmDr=null;H.fmPre=null;H.rush=false;H.ph="lobby";H.dr=null;H.drs=null;H.cor=[];H.ag=-1;room.emit("clear");bc()}
function finishVote(){if(H.ph!=="end")return;clearTimeout(H.tm);H.ph="win";H.rv=true;H.end=Date.now()+8000;H.ag=-1;
  const cnt={};Object.values(H.vt).forEach(k=>cnt[k]=(cnt[k]||0)+1);const n=room.peers().length;
  if(!H.test){const best=Math.max(0,...Object.values(cnt));if(best>0)Object.keys(cnt).filter(k=>cnt[k]===best).slice(0,3).forEach(k=>wallAdd(+k))}
  for(let k=0;k<7;k++){const o=n-(H.dw[k]||[]).length;if(o>=2&&cnt[k]===o){H.ag=k;break}}
  bc();H.tm=setTimeout(()=>{if(H.ag>=0){H.ph="allgood";H.end=Date.now()+33000;bc();H.tm=setTimeout(toLobby,33000)}else toLobby()},8000)}
const CRD={"1": 149.08, "2": 34.64, "3": 48.69, "4": 91.0, "5": 36.62, "6": 14.81, "7": 16.0, "8": 44.21, "9": 6.12, "10": 5.21, "11": 8.12, "12": 3.17, "13": 1.92, "14": 33.3, "15": 17.42, "16": 12.46, "17": 36.64, "18": 10.89, "19": 8.33, "20": 10.27};
const CRJ=[1,2,3,4,5,6],CRM=[7,8],CRC=[9,10,11,12,13],CRS=[14,15,16,17,18,19];
const crRand=()=>window.__rnd?window.__rnd():Math.random();
const crPick=a=>a[Math.floor(crRand()*a.length)];
const crFile=n=>"cr"+(n<10?"0":"")+n+".mp4";
function crV(n,fo){const vd=Math.ceil((CRD[n]||6)*1000)+300;return{t:"v",f:crFile(n),vd,fo:fo||0,d:vd+(fo||0)}}
function rushEnd(){const d=H.sc[H.rushDr];if(!H.test&&d&&H.streak>0)rkPost({streak:[{n:d.n,av:d.av||0,v:H.streak,t:Date.now()}]});H.rush=false}
function fxSeq(steps,then){clearTimeout(H.fxT);let i=0;const run=()=>{if(i>=steps.length){if(then)then();return}const st=steps[i++];H.ph="fx";H.fxId=(H.fxId||0)+1;H.fx=Object.assign({id:H.fxId},st);H.end=Date.now()+(st.d||0);bc();H.fxT=setTimeout(run,st.d||0)};run()}
function afterReveal(){if(H.mode!=="cr"){nextTurn();return}
  if(H.rush){if(H.cor.length)crCount();else fxSeq([{t:"txt",s:"ラッシュ終了",k:"white",d:2500}],()=>{rushEnd();nextTurn()});return}
  if(H.jp){crJackpot();return}
  if(crRand()<0.10)fxSeq([crV(crPick(CRM),3000),{t:"txt",s:"はずれ",k:"white",d:2500}],nextTurn);else nextTurn()}
function crJackpot(){const first=crRand()<0.25?{t:"a",f:"cr20.mp3",d:Math.ceil((CRD[20]||10)*1000)+300}:crV(crPick(CRJ));
  fxSeq([first,{t:"txt",s:"大当たり！",k:"gold",d:3000},{t:"txt",s:"ラッシュ突入！",k:"rainbow",d:3500}],()=>{H.rush=true;H.rushDr=H.dr;H.streak=1;startTurn(true)})}
function crCont(n){H.streak=(H.streak||1)+1;fxSeq([crV(n),{t:"txt",s:"ラッシュ継続！",s2:"現在の継続数： "+H.streak,k:"gold",d:3500}],()=>startTurn(true))}
function crCount(){fxSeq([{t:"txt",s:"10秒以内に演出発生でラッシュ継続！？",k:"white",d:3000}],()=>crTick(10))}
function crTick(n){if(n<=0){fxSeq([{t:"txt",s:"ラッシュ終了",k:"white",d:2500}],()=>{if(crRand()<0.5)crCont(crPick(CRS));else{rushEnd();nextTurn()}});return}
  H.ph="fx";H.fxId=(H.fxId||0)+1;H.fx={id:H.fxId,t:"cnt",n,d:1400};H.end=Date.now()+1400;bc();
  H.fxT=setTimeout(()=>{if(crRand()<0.10)crCont(crPick(CRC));else crTick(n-1)},1400)}
function crCutins(T,hit){clearTimeout(H.c1);clearTimeout(H.c2);clearTimeout(H.c3);
  if(T>100000&&hit)H.c3=setTimeout(()=>{if(H.ph==="draw"&&crRand()<0.10)room.emit("cutin",{f:"ci8.gif"})},T-100000);
  if(T>60000)H.c1=setTimeout(()=>{if(H.ph!=="draw")return;const tb=hit?[40,20,25,15]:[35,60,5,0];let r=crRand()*100,i=0;while(i<3&&r>=tb[i]){r-=tb[i];i++}room.emit("cutin",{f:H.stream?"g"+(i+1):"ci"+(i+1)+".jpg"})},T-60000);
  if(T>20000)H.c2=setTimeout(()=>{if(H.ph!=="draw")return;if(crRand()<(hit?0.30:0.10)){const n=5+Math.floor(crRand()*3);room.emit("cutin",{f:"ci"+n+".png"})}},T-20000)}
function endTurn(){if(H.ph!=="draw")return;clearTimeout(H.tm);clearTimeout(H.xt);clearTimeout(H.c1);clearTimeout(H.c2);clearTimeout(H.c3);H.ph="reveal";H.end=Date.now()+6000;bc();H.tm=setTimeout(afterReveal,6000)}
function onGuess(m){if(H.ph!=="draw"||(H.drs||[H.dr]).includes(m.peer)||H.cor.includes(m.peer))return;
  const t=String((m.data&&m.data.t)||"").slice(0,30);if(!t)return;const n=nameOf(m.peer);
  if(H.v.includes(N(t))){H.cor.push(m.peer);const secs=Math.ceil(Math.max(0,H.end-Date.now())/1000),pts=1000+secs*10;
    (H.sc[m.peer]||(H.sc[m.peer]={n,s:0})).s+=pts;(H.drs||[H.dr]).forEach(d=>{if(H.sc[d])H.sc[d].s+=pts});
    room.emit("chat",{n,ok:1,w:H.word});
    endTurn()}
  else room.emit("chat",{cl:(chOn()&&chClose(N(t)))?1:0,n,t,c:/^#[0-9a-f]{6}$/i.test((m.data||{}).c)?m.data.c:"#000000",z:Math.max(12,Math.min(48,+(m.data||{}).z||18))})}

// ===== 混沌お題モード =====
const CH_LAST=20000;
function loadChaos(){fetch("/chaos.txt").then(r=>r.ok?r.text():"").then(t=>{const a=t.split("\n").map(l=>l.trim()).filter(Boolean);if(a.length>20)H.chaos=a}).catch(()=>{})}
function chPick(){const w=H.chaos[Math.floor(Math.random()*H.chaos.length)],nw=N(w),cs=[...nw];
  H.isRare=false;H.word=w;H.kn=nw;H.len=cs.length;H.fc=cs[0]||"";H.v=[...new Set([nw,nw.replace(/ー/g,"")])].filter(Boolean);
  const mid=[];for(let i=1;i<cs.length-1;i++)mid.push(i);
  for(let i=mid.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=mid[i];mid[i]=mid[j];mid[j]=x}
  H.hord=mid;return[w]}
// 最初・最後の文字は最初から公開。残りはランダムに1文字ずつ増え、残り20秒でちょうど文字数の半分が公開される
const chOn=()=>H.mode==="ch"||(H.mode==="fm"&&H.fmCat==="c");
function chHs(){if(!chOn()||!H.kn)return null;const cs=[...H.kn],L=cs.length;if(!L)return null;
  const base=L>1?[0,L-1]:[0],target=Math.max(base.length,Math.ceil(L/2));let n=target;
  if(!H.ext){const T=H.T||H.time||180000,el=Date.now()-(H.end-T),f=Math.min(1,Math.max(0,el/Math.max(1,T-CH_LAST)));n=base.length+Math.floor((target-base.length)*f)}
  const idx=base.concat((H.hord||[]).slice(0,Math.max(0,n-base.length))),o={};idx.forEach(i=>{o[i]=cs[i]});return o}
function chTickStart(){clearInterval(H.chI);H.chK=Object.keys(chHs()||{}).length;
  H.chI=setInterval(()=>{if(H.ph!=="draw"||!chOn()){clearInterval(H.chI);return}const k=Object.keys(chHs()||{}).length;if(k!==H.chK){H.chK=k;bc()}},500)}
function chLcs(a,b){const A=[...a],B=[...b];let best=0,prev=new Array(B.length+1).fill(0);
  for(let i=1;i<=A.length;i++){const cur=new Array(B.length+1).fill(0);for(let j=1;j<=B.length;j++){if(A[i-1]===B[j-1]){cur[j]=prev[j-1]+1;if(cur[j]>best)best=cur[j]}}prev=cur}return best}
// 正解と連続して被っていたら「惜しい！」（正解が4文字以上なら2文字以上、3文字以下なら1文字でもOK）
function chClose(g){if(!g||!H.v)return false;const xs=[...H.v,H.kn].filter(Boolean);return xs.some(x=>chLcs(g,x)>=([...x].length<=3?1:2))}

// ===== ファムモード =====
const FM_DUR={n:4300,c:3100},FM_T={pick:5500,choose:30000,pad:1200};
let fmV=null,fmSig="",fmK="";
const FM_CAT={n:"通常",c:"混沌"};
function fmSnap(r){return{r,word:H.word,v:H.v,len:H.len,fc:H.fc,isRare:H.isRare,kn:H.kn,hord:H.hord}}
function fmRestore(c){H.word=c.word;H.v=c.v;H.len=c.len;H.fc=c.fc;H.isRare=c.isRare;H.kn=c.kn;H.hord=c.hord}
function fmPub(){const F=H.fm;return{st:F.st,dr:F.dr,i:F.i,sel:F.sel,cat:F.cat,vk:F.vk,rv:(F.st==="pick"||F.st==="video")?F.cands.map((c,k)=>({cat:c.cat,w:k===F.sel?"":c.word})):null}}
// コップ3つに「通常1・混沌2」のお題を割り振って（位置はランダム）、えらぶターンへ
function fmBegin(dr){clearTimeout(H.tm);H.fmDr=dr;H.fmCat="";H.fmGo=false;H.fmPre=null;
  H.kn=undefined;H.hord=undefined;const cands=[{cat:"n",...fmSnap(pickWord())}],seen=new Set([H.word]);
  for(let k=0;k<2;k++){let r,t=0;do{r=chPick();t++}while(seen.has(H.word)&&t<30);seen.add(H.word);cands.push({cat:"c",...fmSnap(r)})}
  for(let i=cands.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=cands[i];cands[i]=cands[j];cands[j]=x}
  H.fm={st:"choose",dr,i:H.idx,sel:-1,cat:"",vk:"",cands};H.dr=null;H.drs=null;H.cor=[];H.ph="fm";H.end=Date.now()+FM_T.choose;bc();
  H.tm=setTimeout(()=>{if(H.fm&&H.fm.st==="choose")fmPick(Math.floor(Math.random()*3))},FM_T.choose)}
function fmPick(i){const F=H.fm;if(!F||F.st!=="choose"||!(i>=0&&i<F.cands.length))return;clearTimeout(H.tm);F.sel=i;F.cat=F.cands[i].cat;F.st="pick";H.end=Date.now()+FM_T.pick+500;bc();H.tm=setTimeout(fmVideo,FM_T.pick)}
function fmVideo(){const F=H.fm;if(!F||F.st!=="pick")return;clearTimeout(H.tm);F.st="video";F.vk=F.cat;const d=FM_DUR[F.cat]+FM_T.pad;H.end=Date.now()+d;bc();H.tm=setTimeout(fmDone,d)}
function fmDone(){const F=H.fm;if(!F||(F.st!=="video"&&F.st!=="pick"))return;clearTimeout(H.tm);const c=F.cands[F.sel];fmRestore(c);H.fmCat=F.cat;H.fmPre=c.r;H.fmGo=true;H.fm=null;startTurn(false)}
function fmBeat(){const F=H.fm;if(!F)return;const here=new Set(room.peers().map(p=>p.peer));if(!here.has(F.dr)){clearTimeout(H.tm);H.fm=null;H.fmDr=null;H.fmGo=false;startTurn(false)}}

// ファムモード 表示
function fmEnsureV(){if(fmV)return;fmV={};[["n","/femme_normal.mp4"],["c","/femme_chaos.mp4"]].forEach(([k,u])=>{const v=document.createElement("video");v.src=u;v.preload="auto";v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");
  v.style.cssText="display:none;position:fixed;z-index:13;background:#fff;object-fit:contain";document.body.appendChild(v);fmV[k]=v})}
function fmPlace(v){const r=$("#stage").getBoundingClientRect();v.style.left=r.left+"px";v.style.top=r.top+"px";v.style.width=r.width+"px";v.style.height=r.height+"px"}
function fmStop(){if(!fmV)return;Object.values(fmV).forEach(v=>{try{v.pause()}catch(e){}v.style.display="none"})}
function fmHint(){const I=S.fm;if(!I)return"🥃 ファムモード";const nm=(S.sc[I.dr]||{}).n||"?";
  if(I.st==="choose")return I.dr===me?"コップを1つえらんでね！ 中身はお題だよ":nm+" さんがコップをえらんでいます…";
  if(I.st==="pick")return"選ばれたお題は「"+FM_CAT[I.cat]+"」！";return"🥃 お題が出るよ…"}
addEventListener("resize",()=>{if(S&&S.ph==="fm"&&S.fm&&S.fm.st==="video"&&fmV&&fmV[S.fm.vk])fmPlace(fmV[S.fm.vk])});
$("#fmskip").onclick=()=>{if(isHost)fmDone()};
function buildFm(){const f=$("#fm"),sk=$("#fmskip"),I=S&&S.ph==="fm"&&S.fm;
  if(!I){if(!f.hidden){f.hidden=true;$("#fmb").textContent=""}sk.hidden=true;fmStop();fmSig="";fmK="";return}
  fmEnsureV();
  const sig=I.i+I.st+I.sel;if(sig!==fmSig){fmSig=sig;
    if(I.st==="choose")se("start");else if(I.st==="pick")se("like");
    else if(I.st==="video"){Object.keys(fmV).forEach(k=>{if(k!==I.vk){try{fmV[k].pause()}catch(e){}fmV[k].style.display="none"}});const v=fmV[I.vk];if(v){fmPlace(v);v.style.display="block";try{v.currentTime=0}catch(e){}v.muted=false;const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;v.play().catch(()=>{})})}}}
  if(I.st==="video"){f.hidden=true;sk.hidden=!isHost;const v=fmV[I.vk];if(v)fmPlace(v);return}
  fmStop();sk.hidden=true;f.hidden=false;
  const key=JSON.stringify([I,me]);if(key===fmK)return;fmK=key;
  const b=$("#fmb"),nm=p=>(S.sc[p]||{}).n||"?";b.textContent="";
  b.appendChild(mk("ft","🥃 ファムモード　"+(I.i+1)+"/"+S.tot+"人目"));
  if(I.st==="choose"){const c=mk("card");c.style.textAlign="center";c.textContent=I.dr===me?"あなたの番！ コップを1つえらんでね（お題は「通常」か「混沌」…）":nm(I.dr)+" さんがコップをえらんでいます…";b.appendChild(c)}
  else{const c=mk("");c.id="fmbanner";c.style.color=I.cat==="c"?"#d98cff":"#8fe3a8";c.textContent="選ばれたお題は「"+FM_CAT[I.cat]+"」！";b.appendChild(c)}
  const w=mk("fmw"),inner=mk("fmi"),im=document.createElement("img");im.src="/femme_cups.jpg";im.draggable=false;inner.appendChild(im);
  [40.5,51.0,61.4].forEach((cx,k)=>{const h=document.createElement("button");h.className="fmh"+(I.st==="pick"?(I.sel===k?" sel":" dim"):(I.dr===me?" on":""));
    h.style.cssText="left:"+(cx-5)+"%;top:62%;width:10%;height:25%";h.setAttribute("aria-label","コップ"+(k+1));
    if(I.st==="choose"&&I.dr===me)h.onclick=()=>{se("like");room.emit("fmpick",{i:k})};else h.disabled=true;inner.appendChild(h);
    if(I.rv&&I.rv[k]){const tg=document.createElement("div");tg.className="fmtag"+(I.rv[k].cat==="c"?" c":"");tg.textContent=FM_CAT[I.rv[k].cat];tg.style.cssText="left:"+(cx-5)+"%;top:55%;width:10%";inner.appendChild(tg)}});
  w.appendChild(inner);b.appendChild(w);
  if(I.rv){const l=mk("card");l.appendChild(mk("sub","コップの中身はこうでした"));
    ["左","まんなか","右"].forEach((pos,k)=>{const x=I.rv[k];if(!x)return;const r=mk("itr"+(k===I.sel?" me":"")),tx=mk("tx"),sm=document.createElement("small");
      sm.textContent=pos+"のコップ"+(k===I.sel?"　👈 えらばれたお題":"");tx.append(sm,document.createTextNode(k===I.sel?"？？？（お題は描く人だけが知っているよ）":x.w));
      const nu=mk("nu",FM_CAT[x.cat]);nu.style.color=x.cat==="c"?"#8e24aa":"#2e7d32";nu.style.minWidth="54px";r.append(nu,tx);l.appendChild(r)});b.appendChild(l)}}

// ===== itoモード =====
const ITO_TH=["お絵かきの森、野良のクソチャット","あってほしいお絵かきの森の新機能","好きなお絵かきの森のお題","エロゲーのタイトル","アニメのキャラの人気","ありそうなアニメのタイトル","ロリの語尾","あってほしい最新エロゲーの新機能","れくれなと一緒にやりたいこと","ハンゲーム｢重大なお知らせ｣中身は？","現実にいそうなキャラの名前","アニメの名言","ゲームの人気","強いキャラクター","人気のロリ","宝箱に入ってたら嬉しいもの","強そうな5文字","どうしてもこれだけはゆるせない事","レベルの高い変態","描くのが難しいキャラ","絵を描く時に必要な機能","よく使う色","黒いもの","見た目が子供に戻ったらしたいこと","うっかり信じてしまいそうなウソ","かわいいキャラ","キャラクターの性格","子供に人気のもの","言われたら嬉しい言葉","便利なアプリ","ほしいアニメの能力"];
const ITO_CP=[1,2,2];
const itoHere=()=>new Set(room.peers().map(p=>p.peer));
function itoSend(){const I=H.ito;if(!I||!I.cards||!I.cards.length)return;I.ps.forEach(p=>room.emit("itonum",{to:p,c:I.cards.map((c,k)=>c.o===p?{id:k,n:c.n}:null).filter(x=>x)}))}
function itoPub(){const I=H.ito,sh={};(I.board||[]).slice(0,I.shown).forEach(k=>{sh[k]=I.cards[k].n});if(I.hk!=null&&I.cards[I.hk])sh[I.hk]=I.cards[I.hk].n;
  return{st:I.st,lv:I.lv,max:I.max,clr:I.clr,th:I.th,tp:I.tp,cards:(I.cards||[]).map(c=>({o:c.o,h:c.h})),board:I.board||[],rd:I.rd||{},sh:I.shown,nums:sh,hk:I.hk==null?-1:I.hk,hu:!!I.hu,res:I.res,last:!!I.last,win:!!I.win}}
function itoStart(){const ps=room.peers().map(p=>p.peer);if(ps.length<2)return;clearTimeout(H.itT);clearTimeout(H.tm);H.gn=(H.gn||0)+1;
  H.ito={lv:0,max:3,clr:0,used:[],tpu:[]};Object.values(H.sc).forEach(x=>{x.s=0});itoRound()}
function itoRound(){const I=H.ito;clearTimeout(H.itT);const ps=room.peers().map(p=>p.peer).sort();
  if(ps.length<2){H.ito=null;toLobby();return}
  I.lv++;I.ps=ps;I.cards=[];I.board=[];I.rd={};I.shown=0;I.res=null;I.last=false;I.win=false;I.hk=null;I.hu=false;I.th="";
  let pool=ps.filter(p=>!I.tpu.includes(p));if(!pool.length){I.tpu=[];pool=ps}I.tp=pool[Math.floor(Math.random()*pool.length)];I.tpu.push(I.tp);
  I.st="theme";H.ph="ito";H.dr=null;H.drs=null;H.cor=[];H.rv=false;H.end=Date.now()+600000;bc()}
function itoRnd(){const I=H.ito;if(I.used.length>=ITO_TH.length)I.used=[];let t;do{t=ITO_TH[Math.floor(Math.random()*ITO_TH.length)]}while(I.used.includes(t));I.used.push(t);return t}
function itoSetTheme(t){const I=H.ito;if(!I||I.st!=="theme")return;I.th=t;
  const nums=[];for(let i=1;i<=100;i++)nums.push(i);
  for(let i=nums.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=nums[i];nums[i]=nums[j];nums[j]=x}
  const n=ITO_CP[I.lv-1]||2;I.cards=[];I.ps.forEach(p=>{for(let i=0;i<n;i++)I.cards.push({o:p,n:nums.pop(),h:""})});
  I.st="talk";itoSend();bc()}
function itoPlace(){const I=H.ito;if(!I||I.st!=="talk")return;I.cards.forEach((c,k)=>{if(!I.board.includes(k))I.board.push(k)});I.st="place";I.rd={};bc()}
function itoReveal(){const I=H.ito;if(!I||I.st!=="place")return;I.st="rev";I.shown=0;I.rd={};bc()}
function itoStep(){const I=H.ito;if(!isHost||!I||I.st!=="rev")return;I.shown++;if(I.shown>=I.board.length)itoResult();else bc()}
function itoResult(){const I=H.ito,b=I.board;const ok=b.every((k,i)=>i===0||I.cards[b[i-1]].n<I.cards[k].n);
  I.res=ok?"ok":"ng";if(ok)I.clr++;Object.values(H.sc).forEach(x=>{x.s=I.clr});
  I.st="res";I.last=!ok||I.lv>=I.max;I.win=ok&&I.lv>=I.max;H.end=Date.now()+30000;bc();H.itT=setTimeout(itoNext,30000)}
function itoNext(){const I=H.ito;if(!I||H.ph!=="ito")return;clearTimeout(H.itT);
  if(I.st==="res"){if(I.last){I.st="fin";H.end=Date.now()+20000;bc();H.itT=setTimeout(itoNext,20000)}else itoRound()}
  else if(I.st==="fin"){H.ito=null;toLobby()}}
function itoForce(){const I=H.ito;if(!isHost||!I)return;if(I.st==="talk")itoPlace();else if(I.st==="place")itoReveal()}
function itoHint(){const I=H.ito;if(!isHost||!I||I.hu||(I.st!=="talk"&&I.st!=="place"))return;
  const idx=I.cards.map((c,k)=>k).sort((a,b)=>I.cards[a].n-I.cards[b].n);I.hk=idx[Math.floor((idx.length-1)/2)];I.hu=true;bc()}

// itoモード 表示
let myIto=[],itoK="",itoSig="",itoSh=-1,itoDrag=false,itoDragT=0;
function itoDragInit(h,row,l,k){
  h.addEventListener("pointerdown",e=>{if(itoDrag)return;e.preventDefault();itoDrag=true;itoDragT=Date.now();row.classList.add("drag");
    const sc=$("#itob");
    const mv=ev=>{ev.preventDefault();const y=ev.clientY,rows=[...l.querySelectorAll(".itr")].filter(x=>x!==row);let ref=null;
      for(const x of rows){const r=x.getBoundingClientRect();if(y<r.top+r.height/2){ref=x;break}}
      if(ref!==row.nextElementSibling)l.insertBefore(row,ref);
      const sr=sc.getBoundingClientRect();if(y<sr.top+50)sc.scrollTop-=12;else if(y>sr.bottom-50)sc.scrollTop+=12};
    const up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);
      itoDrag=false;row.classList.remove("drag");const to=[...l.querySelectorAll(".itr")].indexOf(row);se("pop");room.emit("itomove",{id:k,to})};
    addEventListener("pointermove",mv,{passive:false});addEventListener("pointerup",up);addEventListener("pointercancel",up)})}
function buildIto(){const f=$("#ito"),I=S&&S.ph==="ito"&&S.ito;
  if(!I){if(!f.hidden){f.hidden=true;$("#itob").textContent="";$("#itol").textContent="";itoK="";itoSig="";itoSh=-1;itoDrag=false;document.body.classList.remove("itoon")}return}
  f.hidden=false;document.body.classList.add("itoon");
  const sig=I.lv+I.st;if(sig!==itoSig){itoSig=sig;
    if(I.st==="res"&&I.res==="ok")blackout("🎉 成功！");else if(I.st==="res")se("reveal");else if(I.st==="talk")se("start");else if(I.st!=="fin")se("turn")}
  if(I.st==="rev"&&I.sh>0&&I.sh!==itoSh)se("like");itoSh=I.st==="rev"?I.sh:-1;
  if(itoDrag){if(Date.now()-itoDragT<30000)return;itoDrag=false}
  const key=JSON.stringify([I,myIto,me]);if(key===itoK)return;itoK=key;
  const b=$("#itob"),keep={},ae=document.activeElement,fk=ae&&ae.dataset?ae.dataset.k:null;
  b.querySelectorAll("input[data-k]").forEach(i=>{keep[i.dataset.k]=i.value});b.textContent="";
  const nm=p=>(S.sc[p]||{}).n||"?",mine=k=>I.cards[k].o===me,mc=k=>myIto.find(x=>x.id===k);
  b.appendChild(mk("ft","🃏 itoモード　ラウンド "+I.lv+"/"+I.max+"　クリア "+I.clr));
  const th=mk("card");th.style.textAlign="center";
  if(I.st==="theme"){th.appendChild(mk("sub","ラウンド"+I.lv+"のお題を決めます"));
    if(I.tp===me){const inp=document.createElement("input");inp.dataset.k="theme";inp.maxLength=40;inp.placeholder="お題を入力（例：強いキャラクター）";inp.value=keep.theme||"";
      const ok=btn("このお題で決定");const send=()=>{const t=inp.value.trim();if(t){se("like");room.emit("itotheme",{t})}};ok.onclick=send;inp.addEventListener("keydown",e=>{if(e.key==="Enter")send()});
      const rb=btn("🎲 ランダムお題で挑戦");rb.onclick=()=>{se("like");room.emit("itotheme",{rnd:1})};
      const tt=mk("","あなたがお題を決める番です！");tt.style.cssText="font-family:var(--ui);font-size:20px;margin:6px 0";th.append(tt,inp,ok,rb)}
    else{const tt=mk("",nm(I.tp)+" さんがお題を考え中…");tt.style.cssText="font-family:var(--ui);font-size:20px;margin:8px 0";th.appendChild(tt);
      if(isHost){const rb=btn("🎲 ランダムお題にする（オーナー用）");rb.onclick=()=>itoSetTheme(itoRnd());th.appendChild(rb)}}}
  else{const t2=mk("","");t2.style.cssText="font-family:var(--ui);font-size:22px;margin:4px 0";t2.textContent=I.th;
    th.append(mk("sub","今回のお題（出題：ラウンド"+I.lv+"）"),t2,mk("sub","数字が大きいほど、お題にあてはまる度合いが高いとして、数字を言わずに例えよう！"))}
  b.appendChild(th);
  const my=myIto.filter(c=>I.cards[c.id]);
  if((I.st==="talk"||I.st==="place")&&my.length){const box=mk("card");box.appendChild(mk("sub","あなたのカード（ほかの人には見えないよ）"));
    my.forEach(c=>{const row=mk("row");row.style.margin="4px 0";const n=mk("");n.style.cssText="font-family:var(--ui);font-size:34px;color:#e0666f;flex:0 0 64px;text-align:center";n.textContent=c.n;
      const inp=document.createElement("input");inp.dataset.k="h"+c.id;inp.maxLength=30;inp.placeholder="例え（数字は禁止）";inp.style.margin="0";inp.value=keep["h"+c.id]!=null?keep["h"+c.id]:(I.cards[c.id].h||"");
      const ok=document.createElement("button");ok.textContent="決定";ok.style.flex="0 0 auto";
      const send=()=>{const t=inp.value.trim();if(t){se("like");room.emit("itohint",{id:c.id,t})}};ok.onclick=send;inp.addEventListener("keydown",e=>{if(e.key==="Enter")send()});
      row.append(n,inp,ok);box.appendChild(row)});b.appendChild(box)}
  if(isHost&&(I.st==="talk"||I.st==="place")){const hb=btn(I.hu?"🔍 ヒント使用済み":"🔍 ヒント（中間の数字のカードを1枚公開）");hb.disabled=I.hu;hb.onclick=()=>itoHint();b.appendChild(hb)}
  if(I.st==="talk"){const l=mk("card");l.appendChild(mk("sub","みんなのヒント（"+I.cards.filter(c=>c.h).length+"/"+I.cards.length+"）　全員そろうと並べかえに進むよ"));
    I.cards.forEach((c,k)=>{const r=mk("itr"+(c.o===me?" me":"")+(k===I.hk?" hk":"")),tx=mk("tx"),sm=document.createElement("small");sm.textContent=nm(c.o)+(k===I.hk?"　🔍"+I.nums[k]:"");tx.append(sm,document.createTextNode(c.h||"考え中…"));r.appendChild(tx);l.appendChild(r)});b.appendChild(l);
    if(isHost){const g=btn("ヒントを待たずに並べる");g.onclick=()=>itoForce();b.appendChild(g)}}
  else if(I.st!=="theme"){const l=mk("card"),hh={place:"上＝小さい(1)　↓　下＝大きい(100)。☰をドラッグして、みんなで並べかえよう！（誰でも動かせるよ）",rev:"オーナーが1枚ずつめくります…"}[I.st];if(hh)l.appendChild(mk("sub",hh));
    I.board.forEach((k,i)=>{const c=I.cards[k],known=I.nums[k]!=null,rvd=I.st==="res"||I.st==="fin"||i<I.sh,pv=i>0?I.nums[I.board[i-1]]:null,bad=rvd&&known&&pv!=null&&pv>=I.nums[k],m1=mc(k),hk=k===I.hk;
      const r=mk("itr"+(mine(k)?" me":"")+(bad?" bad":"")+(hk?" hk":"")),nu=mk("nu",known?String(I.nums[k]):(mine(k)&&m1?"("+m1.n+")":"？")),tx=mk("tx"),sm=document.createElement("small");
      sm.textContent=nm(c.o)+(mine(k)?"（あなた）":"")+(hk?"　🔍ヒント公開":"");tx.append(sm,document.createTextNode(c.h||"（ヒントなし）"));r.append(nu,tx);
      if(I.st==="place"){const h=mk("hdl","☰");itoDragInit(h,r,l,k);r.appendChild(h)}
      l.appendChild(r)});b.appendChild(l)}
  if(I.st==="place"){const here=itoHere(),ps=[...new Set(I.cards.map(c=>c.o))].filter(p=>here.has(p)),n=ps.filter(p=>I.rd[p]).length;
    const g=btn(I.rd[me]?"✅ 決定済み（取り消す）　"+n+"/"+ps.length+"人":"これで決定！　"+n+"/"+ps.length+"人");g.onclick=()=>room.emit("itoready");b.appendChild(g);
    b.appendChild(mk("sub","全員が決定すると答え合わせに進むよ。並びを変えると決定はリセットされます。"));
    if(isHost){const f2=btn("いますぐ答え合わせ（オーナー用）");f2.onclick=()=>itoForce();b.appendChild(f2)}}
  if(I.st==="rev"){if(isHost){const g=btn("▶ つぎのカードをめくる　"+I.sh+"/"+I.board.length);g.onclick=()=>itoStep();b.appendChild(g)}else b.appendChild(mk("sub","めくった枚数　"+I.sh+"/"+I.board.length))}
  if(I.st==="res"||I.st==="fin"){const r=mk("card");r.style.cssText="text-align:center;font-family:var(--ui);font-size:22px;line-height:1.4";
    r.textContent=I.st==="fin"?(I.win?"🎉 ゲームクリア！ 全ラウンド完璧！":"💀 ゲームオーバー… ラウンド"+I.lv+"で失敗"):(I.res==="ok"?"🎉 成功！ ちゃんと並んだよ！":"💥 失敗… ゲームオーバー");b.appendChild(r);
    if(isHost){const g=btn(I.st==="fin"?"ロビーにもどる":(I.last?"けっかを見る":"つぎのラウンドへ"));g.onclick=()=>itoNext();b.appendChild(g)}
    else b.appendChild(mk("sub","オーナーが進めるのを待っているよ（しばらくすると自動で進みます）"))}
  if(fk){const e=b.querySelector('input[data-k="'+fk+'"]');if(e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}}}
function itoChat(){const i=$("#itoi"),t=i.value.trim();if(!t)return;i.value="";room.emit("msg",{t,c:"#000000",z:18})}
$("#itos").onclick=itoChat;$("#itoi").addEventListener("keydown",e=>{if(e.key==="Enter")itoChat()});

// ===== 全員一致モード =====
const ziHere=()=>new Set(room.peers().map(p=>p.peer));
const ziNm=p=>(H.sc[p]||{}).n||"?";
function shufArr(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=a[i];a[i]=a[j];a[j]=x}return a}
function ziPub(){const I=H.zi;return{st:I.st,i:I.i,n:I.order.length,tp:I.tp||null,th:I.th||"",ps:I.ps||[],dd:Object.keys(I.imgs),sh:I.sh,res:I.res||null,mt:I.mt,log:I.log,col:!!I.col}}
function ziStart(){const ps=room.peers().map(p=>p.peer);if(ps.length<2)return;clearTimeout(H.zT);clearTimeout(H.tm);H.gn=(H.gn||0)+1;
  const order=ps.slice();for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=order[i];order[i]=order[j];order[j]=x}
  H.zi={st:"rule",order,i:-1,mt:0,log:[],imgs:{},sh:[],ps:[],th:"",tp:null};Object.values(H.sc).forEach(x=>{x.s=0});
  H.ph="zi";H.dr=null;H.drs=null;H.cor=[];H.rv=false;H.tot=order.length;H.idx=-1;H.end=Date.now()+60000;bc();H.zT=setTimeout(ziNextTheme,60000)}
function ziNextTheme(){const I=H.zi;if(!I||H.ph!=="zi")return;clearTimeout(H.zT);const here=ziHere();
  I.i++;while(I.i<I.order.length&&!here.has(I.order[I.i]))I.i++;
  if(I.i>=I.order.length||here.size<2){ziFin();return}
  I.tp=I.order[I.i];I.ps=shufArr([...here]);I.th="";I.imgs={};I.sh=[];I.res=null;I.col=false;I.st="theme";H.idx=I.i;H.end=Date.now()+120000;bc();H.zT=setTimeout(ziNextTheme,120000)}
function ziSetTheme(t){const I=H.zi;if(!I||I.st!=="theme")return;clearTimeout(H.zT);I.th=t;I.st="draw";const T=H.time||180000;H.end=Date.now()+T;bc();H.zT=setTimeout(ziTimeUp,T)}
function ziTimeUp(){const I=H.zi;if(!I||I.st!=="draw")return;clearTimeout(H.zT);I.col=true;room.emit("zreq");bc();H.zT=setTimeout(ziShowStart,4500)}
function ziShowStart(){const I=H.zi;if(!I||I.st!=="draw")return;clearTimeout(H.zT);I.st="show";I.sh=[];H.end=Date.now()+600000;bc()}
function ziGot(peer,d){const I=H.zi;if(!I||I.st!=="draw"||!I.ps.includes(peer))return;
  if(typeof d!=="string"||d.indexOf("data:image/jpeg;base64,")!==0||d.length>250000)return;I.imgs[peer]=d;
  const here=ziHere();if(I.ps.filter(p=>here.has(p)).every(p=>I.imgs[p]))ziShowStart();else bc()}
function ziRevealOne(){const I=H.zi,p=I.ps.find(x=>!I.sh.includes(x));if(!p)return;I.sh.push(p);room.emit("zshow",{p,d:I.imgs[p]||""})}
function ziNext(){const I=H.zi;if(!isHost||!I||I.st!=="show")return;ziRevealOne();if(I.sh.length>=I.ps.length)I.st="judge";bc()}
function ziAll(){const I=H.zi;if(!isHost||!I||I.st!=="show")return;while(I.sh.length<I.ps.length)ziRevealOne();I.st="judge";bc()}
function ziJudge(ok){const I=H.zi;if(!isHost||!I||I.st!=="judge")return;I.res=ok?"ok":"ng";if(ok)I.mt++;Object.values(H.sc).forEach(x=>{x.s=I.mt});
  I.log.push({n:ziNm(I.tp),th:I.th,ok:!!ok});I.st="res";H.end=Date.now()+30000;bc();H.zT=setTimeout(ziNextTheme,30000)}
function ziFin(){const I=H.zi;if(!I)return;clearTimeout(H.zT);I.st="fin";I.tp=null;H.end=Date.now()+25000;bc();H.zT=setTimeout(ziClose,25000)}
function ziClose(){clearTimeout(H.zT);H.zi=null;toLobby()}
function ziSkip(){if(isHost&&H.zi&&H.zi.st==="theme")ziNextTheme()}

// 全員一致モード 表示
let zSub=false,zSig="",zK="",zGal={},zShN=0;
const ZI_RULES=["順番に1人ずつお題を出します（全員が1回ずつ出題）。","お題が決まったら、出題した人も含めて全員が同時に、そのお題で思い浮かぶ絵を描きます。描いている間はほかの人の絵は見えません。","時間がきたら（全員が「完成！」を押したら早めに）、オーナーが絵を1人ずつ、または一斉に公開します。","みんなの絵が一致していたらオーナーが「一致」、バラバラなら「不一致」を選びます。","全員が出題し終わったらゲーム終了。何回一致できたかがけっかです。"];
function zPriv(){return !!(S&&S.ph==="zi"&&S.zi&&S.zi.st==="draw"&&S.zi.ps.includes(me))}
function zSnap(){const t=document.createElement("canvas");t.width=640;t.height=427;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,640,427);drawAllLayers(x,640,427);return t.toDataURL("image/jpeg",.72)}
function zSend(){if(zSub||!zPriv())return;zSub=true;room.emit("zimg",{d:zSnap()});render()}
function zHint(){const I=S.zi;if(!I)return"🎨 全員一致モード";if(I.st==="draw"&&I.ps.includes(me))return zSub?"✅ 提出ずみ！ みんなを待っています "+I.dd.length+"/"+I.ps.length:"お題： "+I.th+"　（完成 "+I.dd.length+"/"+I.ps.length+"）";return"🎨 全員一致モード"}
function zZoom(src){const d=document.createElement("div");d.id="zz";const im=document.createElement("img");im.src=src;d.appendChild(im);d.onclick=()=>d.remove();document.body.appendChild(d)}
function zSad(){se("sad");const d=document.createElement("div");d.className="zsad";const t=document.createElement("div");t.className="zst";t.textContent="😢 残念…";d.appendChild(t);
  for(let i=0;i<24;i++){const e=document.createElement("span");e.textContent=["💧","😢","☔","🥀"][i%4];e.style.left=Math.random()*100+"%";e.style.animationDelay=Math.random()*1.2+"s";d.appendChild(e)}
  document.body.appendChild(d);document.body.classList.add("zgray");setTimeout(()=>{d.remove();document.body.classList.remove("zgray")},3400)}
function buildZi(){const f=$("#zi"),dn=$("#zdone"),I=S&&S.ph==="zi"&&S.zi;
  if(!I){if(!f.hidden){f.hidden=true;$("#zib").textContent="";$("#zil").textContent=""}dn.hidden=true;zSub=false;zSig="";zK="";zGal={};zShN=0;document.body.classList.remove("zion");return}
  const sig=I.i+I.st;if(sig!==zSig){zSig=sig;
    if(I.st==="theme"){zGal={};zSub=false;zShN=0;se("turn")}
    else if(I.st==="draw"){zSub=false;ops=[];opMap={};redo=[];setZoom(1);clearCv();se("start")}
    else if(I.st==="res"){if(I.res==="ok")blackout("🎉 全員一致！");else zSad()}
    else if(I.st==="rule")se("start")}
  if(I.st==="show"&&I.sh.length>zShN)se("like");zShN=I.sh.length;
  dn.hidden=!(zPriv()&&!zSub);
  const mineDraw=I.st==="draw"&&I.ps.includes(me);f.hidden=mineDraw;document.body.classList.toggle("zion",!mineDraw);
  if(mineDraw)return;
  const key=JSON.stringify([I,Object.keys(zGal),me,zSub]);if(key===zK)return;zK=key;
  const b=$("#zib"),keep={},ae=document.activeElement,fk=ae&&ae.dataset?ae.dataset.k:null;
  b.querySelectorAll("input[data-k]").forEach(i=>{keep[i.dataset.k]=i.value});b.textContent="";
  const nm=p=>(S.sc[p]||{}).n||"?";
  b.appendChild(mk("ft","🎨 全員一致モード　"+(I.st==="rule"?"ルール説明":I.st==="fin"?"けっか":(I.i+1)+"/"+I.n+"人目")+"　一致 "+I.mt+"回"));
  if(I.st==="rule"){const c=mk("card");c.appendChild(mk("sub","ルール説明"));const ol=document.createElement("ol");ol.className="zr";ZI_RULES.forEach(t=>{const li=document.createElement("li");li.textContent=t;ol.appendChild(li)});c.appendChild(ol);b.appendChild(c);
    if(isHost){const g=btn("はじめる！");g.onclick=()=>ziNextTheme();b.appendChild(g)}else b.appendChild(mk("sub","オーナーが始めるのを待っています…"))}
  else if(I.st==="theme"){const c=mk("card");c.style.textAlign="center";
    if(I.tp===me){c.appendChild(mk("","あなたがお題を出す番です！")).style.cssText="font-family:var(--ui);font-size:20px;margin:6px 0";
      const inp=document.createElement("input");inp.dataset.k="zth";inp.maxLength=40;inp.placeholder="お題を入力（例：ねこ）";inp.value=keep.zth||"";
      const ok=btn("このお題で決定");const send=()=>{const t=inp.value.trim();if(t){se("like");room.emit("zitheme",{t})}};ok.onclick=send;inp.addEventListener("keydown",e=>{if(e.key==="Enter")send()});c.append(inp,ok)}
    else c.appendChild(mk("","")).textContent=nm(I.tp)+" さんがお題を考え中…",c.lastChild.style.cssText="font-family:var(--ui);font-size:20px;margin:8px 0";
    b.appendChild(c);if(isHost){const g=btn("この人をスキップ（オーナー用）");g.onclick=()=>ziSkip();b.appendChild(g)}}
  else if(I.st==="draw"){const c=mk("card");c.style.textAlign="center";c.appendChild(mk("sub","お題： "+I.th));c.appendChild(mk("","みんなが描いています…（完成 "+I.dd.length+"/"+I.ps.length+"）")).style.cssText="font-family:var(--ui);font-size:18px;margin:8px 0";b.appendChild(c)}
  else if(I.st==="show"||I.st==="judge"||I.st==="res"){
    const c=mk("card");c.style.textAlign="center";c.appendChild(mk("sub","お題（出題： "+nm(I.tp)+"）"));c.appendChild(mk("","")).textContent=I.th;c.lastChild.style.cssText="font-family:var(--ui);font-size:24px;margin:4px 0";b.appendChild(c);
    const g=mk("zg");I.ps.forEach(p=>{const sh=I.sh.includes(p),c2=mk("zc"+(sh?"":" hid"));
      if(sh&&zGal[p]){const im=document.createElement("img");im.src=zGal[p];im.onclick=()=>zZoom(zGal[p]);c2.appendChild(im)}
      else c2.appendChild(mk("zq",sh?(I.dd.includes(p)?"…":"未提出"):"？"));
      c2.appendChild(document.createTextNode(nm(p)+(p===I.tp?"（出題）":"")));g.appendChild(c2)});b.appendChild(g);
    if(I.st==="show"){if(isHost){const a=btn("▶ つぎの絵を公開　"+I.sh.length+"/"+I.ps.length);a.onclick=()=>ziNext();const a2=btn("⚡ 一斉に公開");a2.onclick=()=>ziAll();b.append(a,a2)}else b.appendChild(mk("sub","オーナーが絵を公開しています…　"+I.sh.length+"/"+I.ps.length))}
    if(I.st==="judge"){b.appendChild(mk("sub","みんなの絵は一致していたかな？（タップで拡大できるよ）"));
      if(isHost){const y=btn("⭕ 一致！");y.onclick=()=>ziJudge(true);const n=btn("❌ 不一致…");n.onclick=()=>ziJudge(false);n.style.background="linear-gradient(#9aa6c8,#6f7ba3)";n.style.boxShadow="0 5px 0 #4d5880";b.append(y,n)}else b.appendChild(mk("sub","オーナーが判定しています…"))}
    if(I.st==="res"){const r=mk("card");r.style.cssText="text-align:center;font-family:var(--ui);font-size:22px;line-height:1.4";r.textContent=I.res==="ok"?"🎉 全員一致！":"😢 残念… 不一致";b.appendChild(r);
      if(isHost){const g2=btn("つぎへ");g2.onclick=()=>ziNextTheme();b.appendChild(g2)}else b.appendChild(mk("sub","オーナーが進めるのを待っているよ（しばらくすると自動で進みます）"))}}
  else if(I.st==="fin"){const c=mk("card");c.style.textAlign="center";c.appendChild(mk("","")).textContent="全員一致 "+I.mt+" / "+I.log.length+" 回";c.lastChild.style.cssText="font-family:var(--ui);font-size:26px;margin:6px 0";
    I.log.forEach(x=>{const r=mk("itr"+(x.ok?"":" bad")),tx=mk("tx"),sm=document.createElement("small");sm.textContent="出題： "+x.n;tx.append(sm,document.createTextNode(x.th));r.append(mk("nu",x.ok?"⭕":"❌"),tx);c.appendChild(r)});b.appendChild(c);
    if(isHost){const g=btn("ロビーにもどる");g.onclick=()=>ziClose();b.appendChild(g)}else b.appendChild(mk("sub","オーナーがロビーにもどすのを待っているよ"))}
  if(fk){const e=b.querySelector('input[data-k="'+fk+'"]');if(e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}}}
function ziChat(){const i=$("#zii"),t=i.value.trim();if(!t)return;i.value="";room.emit("msg",{t,c:"#000000",z:18})}
$("#zis").onclick=ziChat;$("#zii").addEventListener("keydown",e=>{if(e.key==="Enter")ziChat()});$("#zdone").onclick=()=>zSend();

// ===== 絵しりとりモード =====
const ES_START="あいうえおかきくけこさしすせそたちつてとなにのはひふへほまみむめもやゆよらりるれろわ".split("");
const ES_SM={"ぁ":"あ","ぃ":"い","ぅ":"う","ぇ":"え","ぉ":"お","ゃ":"や","ゅ":"ゆ","ょ":"よ","ゎ":"わ","っ":"つ"};
const esKana=s=>String(s||"").replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s　]/g,"");
const esFirst=a=>{const c=a[0]||"";return ES_SM[c]||c};
const esLast=a=>{const t=a.replace(/ー+$/,"");const c=t[t.length-1]||"";return ES_SM[c]||c};
function esPub(){const I=H.es,rv=I.st==="rev"||I.st==="res";return{st:I.st,i:I.i,n:I.n,dr:I.dr||null,len:I.len||0,rv:I.rv,sch:rv?I.sc:"",win:!!I.win,lk:I.lk||0}}
function esStart(){const ps=room.peers().map(p=>p.peer);if(ps.length<2)return;clearTimeout(H.zT);clearTimeout(H.tm);H.gn=(H.gn||0)+1;
  const order=ps.slice();for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=order[i];order[i]=order[j];order[j]=x}
  const n=7,seq=[];for(let i=0;i<n;i++)seq.push(order[i%order.length]);
  H.es={st:"draw",i:-1,n,seq,items:[],rv:[],sc:ES_START[Math.floor(Math.random()*ES_START.length)],win:false,lk:0,len:0,dr:null};
  Object.values(H.sc).forEach(x=>{x.s=0});H.ph="es";H.cor=[];H.rv=false;H.tot=n;esTurn()}
function esSendCh(){const I=H.es;if(I&&I.i===0&&I.dr&&(I.st==="draw"||I.st==="ans"))room.emit("esch",{to:I.dr,c:I.sc})}
function esTurn(){const I=H.es;if(!I)return;clearTimeout(H.zT);I.i++;if(I.i>=I.n){esToRev();return}
  const here=new Set(room.peers().map(p=>p.peer));let d=I.seq[I.i];
  if(!here.has(d)){const pv=I.seq[I.i-1],c=[...here].filter(p=>p!==pv),c2=c.length?c:[...here];d=c2[0];if(!d){esToRev();return}I.seq[I.i]=d}
  I.dr=d;H.dr=d;H.drs=[d];H.idx=I.i;I.st="draw";const pr=I.items[I.i-1];I.len=pr&&pr.a?[...pr.a].length:0;
  room.emit("clear");const T=H.time||180000;H.end=Date.now()+T;esSendCh();bc();H.zT=setTimeout(esDrawEnd,T)}
function esDrawEnd(){const I=H.es;if(!I||I.st!=="draw")return;clearTimeout(H.zT);I.st="ans";H.end=Date.now()+60000;esSendCh();bc();H.zT=setTimeout(()=>{if(H.es===I&&I.st==="ans")esStore("","")},60000)}
function esStore(a,d){const I=H.es;clearTimeout(H.zT);I.items[I.i]={p:I.dr,a,d};esTurn()}
function esAnswer(peer,a,d){const I=H.es;if(!I||I.st!=="ans"||peer!==I.dr)return;a=esKana(a);if(!/^[ぁ-ゖー]{1,20}$/.test(a))return;esStore(a,d)}
function esToRev(){const I=H.es;clearTimeout(H.zT);I.st="rev";I.dr=null;H.dr=null;H.drs=null;I.rv=[];H.end=Date.now()+900000;bc()}
function esRevNext(){const I=H.es;if(!isHost||!I||I.st!=="rev")return;const k=I.rv.length,it=I.items[k]||{a:""},pv=k>0?((I.items[k-1]||{}).a||""):"";
  let ok=!!it.a&&!/ん$/.test(it.a);ok=ok&&(k===0?esFirst(it.a)===I.sc:(!!pv&&esFirst(it.a)===esLast(pv)));
  I.rv.push({a:it.a||"",ok,p:(H.sc[it.p]||{}).n||""});
  if(I.rv.length>=I.n){I.win=I.rv.every(x=>x.ok);I.lk=I.rv.filter(x=>x.ok).length;Object.values(H.sc).forEach(x=>{x.s=I.lk});I.st="res";H.end=Date.now()+45000;bc();H.zT=setTimeout(esClose,45000)}else bc()}
function esClose(){clearTimeout(H.zT);H.es=null;toLobby()}
function esBeat(){const I=H.es;if(!I)return;const here=new Set(room.peers().map(p=>p.peer));
  if((I.st==="draw"||I.st==="ans")&&I.dr&&!here.has(I.dr))esStore("","");else esSendCh()}

// 絵しりとりモード 表示
let eImg={},eMine="",myCh="",esSig="",esK="",esPk="",esHide=false,esShN=0;
function esDraw(){return !!(S&&S.ph==="es"&&S.es&&S.es.st==="draw"&&S.es.dr===me)}
function esHint(){const I=S.es;if(!I)return"✏️ 絵しりとり";if(I.st==="rev"||I.st==="res")return"✏️ 絵しりとり： 答え合わせ";const nmd=(S.sc[I.dr]||{}).n||"?";
  if(I.dr===me){if(I.st==="ans")return"何を描いたか入力してね";if(I.i===0)return"最初の文字は「"+myCh+"」！ これで始まる絵を描こう";return"前の絵（"+I.len+"文字）に続く絵を描こう"}
  return I.st==="ans"?nmd+" さんが答えを入力中…":nmd+" さんが描いています（"+(I.i+1)+"/"+I.n+"）"}
function buildEs(){const f=$("#es"),dn=$("#esdone"),pn=$("#espn"),I=S&&S.ph==="es"&&S.es;
  if(!I){if(!f.hidden){f.hidden=true;$("#esb").textContent="";$("#esl").textContent=""}dn.hidden=true;pn.hidden=true;eImg={};eMine="";myCh="";esSig="";esK="";esPk="";esShN=0;document.body.classList.remove("eson");return}
  const sig=I.i+I.st;if(sig!==esSig){esSig=sig;
    if(I.i===0&&I.st==="draw")eImg={};if(I.i>0)myCh="";
    if(I.st==="draw")se(I.dr===me?"start":"turn");
    else if(I.st==="ans"&&I.dr===me){eMine=zSnap();se("turn")}
    else if(I.st==="res"){if(I.win)blackout("🎉 しりとり成功！");else zSad()}}
  if(I.st==="rev"&&I.rv.length>esShN)se("like");esShN=(I.st==="rev"||I.st==="res")?I.rv.length:0;
  dn.hidden=!(I.st==="draw"&&I.dr===me);
  const ov=(I.st==="ans"&&I.dr===me)||I.st==="rev"||I.st==="res";f.hidden=!ov;document.body.classList.toggle("eson",ov);
  const sp=!ov&&(I.st==="draw"||I.st==="ans")&&I.i>0;pn.hidden=!sp;
  if(sp){const pk=JSON.stringify([I.i,I.len,esHide,!!eImg[I.i-1]]);if(pk!==esPk){esPk=pk;pn.textContent="";
    const tg=btn(esHide?"👁 前の絵を表示":"🙈 隠す");tg.style.cssText="width:auto;padding:3px 8px;font-size:12px;margin:0";tg.onclick=()=>{esHide=!esHide;esPk="";buildEs()};
    if(!esHide){if(eImg[I.i-1]){const im=document.createElement("img");im.src=eImg[I.i-1];im.onclick=()=>zZoom(eImg[I.i-1]);pn.appendChild(im)}pn.appendChild(mk("",(eImg[I.i-1]?"":"（絵なし）　")+"前の絵 "+I.len+"文字"))}
    pn.appendChild(tg)}}
  if(!ov)return;
  const key=JSON.stringify([I,Object.keys(eImg),me]);if(key===esK)return;esK=key;
  const b=$("#esb"),keep={},ae=document.activeElement,fk=ae&&ae.dataset?ae.dataset.k:null;
  b.querySelectorAll("input[data-k]").forEach(i=>{keep[i.dataset.k]=i.value});b.textContent="";
  b.appendChild(mk("ft","✏️ 絵しりとりモード　"+(I.st==="ans"?"答えを入力　"+(I.i+1)+"/"+I.n:"答え合わせ")));
  if(I.st==="ans"){const c=mk("card");c.style.textAlign="center";
    if(eMine){const im=document.createElement("img");im.src=eMine;im.style.cssText="width:100%;max-width:420px;border-radius:8px;background:#fff";c.appendChild(im)}
    c.appendChild(mk("sub","何を描いたか、ひらがなで入力してね（ほかの人には見えないよ）"));
    if(I.i===0&&myCh)c.appendChild(mk("sub","「"+myCh+"」で始まる言葉にしてね"));
    const inp=document.createElement("input");inp.dataset.k="esa";inp.maxLength=20;inp.placeholder="例：ねこ";inp.value=keep.esa||"";
    const er=mk("sub","");er.style.color="#e53935";
    const ok=btn("これで決定");const send=()=>{const v=esKana(inp.value);
      if(!/^[ぁ-ゖー]{1,20}$/.test(v)){er.textContent="ひらがな（カタカナ可）で入力してね";return}
      if(I.i===0&&myCh&&esFirst(v)!==myCh){er.textContent="「"+myCh+"」で始まる言葉にしてね";return}
      se("like");room.emit("esans",{i:I.i,a:v,d:eMine});ok.disabled=true;inp.disabled=true;er.style.color="#222";er.textContent="送信しました！"};
    ok.onclick=send;inp.addEventListener("keydown",e=>{if(e.key==="Enter")send()});c.append(inp,er,ok);b.appendChild(c)}
  else{const c=mk("card");c.style.textAlign="center";c.appendChild(mk("sub","スタートの文字"));
    const bg=mk("","「"+I.sch+"」");bg.style.cssText="font-family:var(--ui);font-size:34px;color:#e0666f";c.appendChild(bg);b.appendChild(c);
    const l=mk("card");
    for(let k=0;k<I.n;k++){const x=I.rv[k],r=mk("itr"+(x&&!x.ok?" bad":"")),tx=mk("tx"),sm=document.createElement("small");
      sm.textContent=(k+1)+"番目"+(x&&x.p?"　"+x.p:"");tx.append(sm,document.createTextNode(x?(x.a||"（なし）"):"？？？"));
      let th;if(x&&eImg[k]){th=document.createElement("img");th.className="esth";th.src=eImg[k];th.onclick=()=>zZoom(eImg[k])}else th=mk("esth",x?"":"？");
      r.append(th,tx,mk("nu",x?(x.ok?"⭕":"❌"):""));l.appendChild(r)}
    b.appendChild(l);
    if(I.st==="rev"){if(isHost){const g=btn("▶ つぎの絵と答えを公開　"+I.rv.length+"/"+I.n);g.onclick=()=>esRevNext();b.appendChild(g)}else b.appendChild(mk("sub","オーナーが公開しています…　"+I.rv.length+"/"+I.n))}
    else{const r=mk("card");r.style.cssText="text-align:center;font-family:var(--ui);font-size:22px;line-height:1.4";r.textContent=I.win?"🎉 しりとり成功！ 全部つながった！":"😢 残念… つながったのは "+I.lk+"/"+I.n;b.appendChild(r);
      if(isHost){const g=btn("ロビーにもどる");g.onclick=()=>esClose();b.appendChild(g)}else b.appendChild(mk("sub","オーナーがロビーにもどすのを待っているよ"))}}
  if(fk){const e=b.querySelector('input[data-k="'+fk+'"]');if(e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}}}
function xbarSync(){const x=$("#xbar"),v=!$("#zdone").hidden||!$("#esdone").hidden||!$("#espn").hidden||!$("#wddone").hidden||!$("#wfdone").hidden||!$("#fmskip").hidden;if(x.hidden===v){x.hidden=!v;try{fitStage()}catch(e){}}}
function esChat(){const i=$("#esi"),t=i.value.trim();if(!t)return;i.value="";room.emit("msg",{t,c:"#000000",z:18})}
$("#ess").onclick=esChat;$("#esi").addEventListener("keydown",e=>{if(e.key==="Enter")esChat()});$("#esdone").onclick=()=>room.emit("esdone");

// ===== 誰の絵モード =====
var wdBase=null;
const wdHere=()=>new Set(room.peers().map(p=>p.peer));
const wdNm=p=>(H.sc[p]||{}).n||"?";
function wdPub(){const I=H.wd,res=I.st==="res";return{st:I.st,i:I.i,n:I.order.length,tp:I.tp||null,th:I.th||"",ps:I.ps||[],dd:Object.keys(I.imgs),k:I.ord?I.ord.length:0,tr:res?I.ord:null,g:res?I.g:null,ok:res?I.ok:null,all:!!I.all,pf:I.pf,log:I.log,col:!!I.col}}
function wdStart(){const ps=room.peers().map(p=>p.peer);if(ps.length<3)return;clearTimeout(H.zT);clearTimeout(H.tm);H.gn=(H.gn||0)+1;
  const order=ps.slice();for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=order[i];order[i]=order[j];order[j]=x}
  H.wd={st:"rule",order,i:-1,pf:0,log:[],imgs:{},free:"",ps:[],th:"",tp:null,ord:null};Object.values(H.sc).forEach(x=>{x.s=0});
  H.ph="wd";H.dr=null;H.drs=null;H.cor=[];H.rv=false;H.tot=order.length;H.idx=-1;H.end=Date.now()+60000;bc();H.zT=setTimeout(wdNextTheme,60000)}
function wdFreeSend(){const I=H.wd;if(I&&I.tp&&I.free)room.emit("wdfree",{to:I.tp,d:I.free})}
function wdNextTheme(){const I=H.wd;if(!I||H.ph!=="wd")return;clearTimeout(H.zT);const here=wdHere();
  I.i++;while(I.i<I.order.length&&!here.has(I.order[I.i]))I.i++;
  if(I.i>=I.order.length||here.size<3){wdFin();return}
  I.tp=I.order[I.i];I.ps=shufArr([...here]);I.th="";I.imgs={};I.ord=null;I.g=null;I.ok=null;I.all=false;I.col=false;I.st="theme";H.idx=I.i;H.end=Date.now()+120000;
  wdFreeSend();bc();H.zT=setTimeout(wdNextTheme,120000)}
function wdSetTheme(t){const I=H.wd;if(!I||I.st!=="theme")return;clearTimeout(H.zT);I.th=t;I.st="draw";const T=H.time||180000;H.end=Date.now()+T;wdFreeSend();bc();H.zT=setTimeout(wdTimeUp,T)}
function wdTimeUp(){const I=H.wd;if(!I||I.st!=="draw")return;clearTimeout(H.zT);I.col=true;room.emit("wdreq");bc();H.zT=setTimeout(wdGuessStart,4500)}
function wdGot(peer,d){const I=H.wd;if(!I||I.st!=="draw"||!I.ps.includes(peer))return;
  if(typeof d!=="string"||d.indexOf("data:image/jpeg;base64,")!==0||d.length>450000)return;I.imgs[peer]=d;
  const here=wdHere();if(I.ps.filter(p=>here.has(p)).every(p=>I.imgs[p]))wdGuessStart();else bc()}
function wdGuessStart(){const I=H.wd;if(!I||I.st!=="draw")return;clearTimeout(H.zT);
  if(I.imgs[I.tp])I.free=I.imgs[I.tp];
  const dr=I.ps.filter(p=>p!==I.tp);if(!dr.length){wdNextTheme();return}
  for(let i=dr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=dr[i];dr[i]=dr[j];dr[j]=x}
  I.ord=dr;I.g=null;I.ok=null;I.st="guess";H.end=Date.now()+600000;
  dr.forEach((p,k)=>room.emit("wdshow",{i:k,d:I.imgs[p]||""}));bc()}
function wdGuess(peer,g){const I=H.wd;if(!I||I.st!=="guess"||peer!==I.tp)return;
  if(!Array.isArray(g)||g.length!==I.ord.length||!g.every(p=>I.ord.includes(p))||new Set(g).size!==g.length)return;
  const ok=I.ord.map((p,k)=>g[k]===p),all=ok.every(x=>x);I.g=g;I.ok=ok;I.all=all;if(all)I.pf++;Object.values(H.sc).forEach(x=>{x.s=I.pf});
  I.log.push({n:wdNm(I.tp),th:I.th,c:ok.filter(x=>x).length,t:ok.length,all});I.st="res";H.end=Date.now()+30000;bc();H.zT=setTimeout(wdNextTheme,30000)}
function wdFin(){const I=H.wd;if(!I)return;clearTimeout(H.zT);I.st="fin";I.tp=null;H.end=Date.now()+60000;room.emit("wdfin",{d:I.free||""});bc();H.zT=setTimeout(wdClose,60000)}
function wdClose(){clearTimeout(H.zT);H.wd=null;toLobby()}
function wdSkip(){if(isHost&&H.wd&&(H.wd.st==="theme"||H.wd.st==="guess"))wdNextTheme()}
function wdBeat(){const I=H.wd;if(!I)return;const here=wdHere();if(I.st==="guess"&&I.tp&&!here.has(I.tp))wdNextTheme()}

// 誰の絵モード 表示
let wdSub=false,wdSig="",wdK="",wdGal={},wdFreeD="",wdFinImg="",wdSel={};
const WD_RULES=["順番に1人ずつ出題者になり、お題を出します（全員が1回ずつ出題）。","出題者以外の全員が、同時にそのお題の絵を描きます。描いている間はほかの人の絵は見えません。","出題者はお題の絵を描かず、自分のフリーキャンバスに自由に絵を描いて待ちます。フリーキャンバスは次の出題者に引き継がれます。","時間がきたら（全員が「完成！」を押したら早めに）、全員の絵がならびます。出題者は、絵の下の選択欄から誰の絵かを全員分えらびます。","全員当たりならエフェクト！ 全員が出題し終わると、みんなで育てたフリーキャンバスを発表して終わります。"];
function wdPriv(){return !!(S&&S.ph==="wd"&&S.wd&&S.wd.st==="draw"&&S.wd.ps.includes(me))}
function wdSnap(){const a=S&&S.wd&&S.wd.tp===me,W=a?960:640,Hh=a?640:427,t=document.createElement("canvas");t.width=W;t.height=Hh;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,Hh);drawAllLayers(x,W,Hh);return t.toDataURL("image/jpeg",a?.8:.72)}
function wdSend(){if(wdSub||!wdPriv())return;wdSub=true;room.emit("wdimg",{d:wdSnap()});render()}
function wdHint(){const I=S.wd;if(!I)return"🕵️ 誰の絵";if(I.st==="draw"&&I.ps.includes(me)){if(wdSub)return"✅ 提出ずみ！ みんなを待っています "+I.dd.length+"/"+I.ps.length;
  return I.tp===me?"出題者： フリーキャンバスに自由に描いて待とう！（完成 "+I.dd.length+"/"+I.ps.length+"）":"お題： "+I.th+"　（完成 "+I.dd.length+"/"+I.ps.length+"）"}return"🕵️ 誰の絵モード"}
function wdChat(){const i=$("#wdi"),t=i.value.trim();if(!t)return;i.value="";room.emit("msg",{t,c:"#000000",z:18})}
$("#wds").onclick=wdChat;$("#wdi").addEventListener("keydown",e=>{if(e.key==="Enter")wdChat()});$("#wddone").onclick=()=>wdSend();
function buildWd(){const f=$("#wd"),dn=$("#wddone"),I=S&&S.ph==="wd"&&S.wd;
  if(!I){if(!f.hidden){f.hidden=true;$("#wdb").textContent="";$("#wdl").textContent=""}dn.hidden=true;if(wdBase){wdBase=null;clearCv()}wdSub=false;wdSig="";wdK="";wdGal={};wdFreeD="";wdFinImg="";wdSel={};document.body.classList.remove("wdon");return}
  const sig=I.i+I.st;if(sig!==wdSig){wdSig=sig;
    if(I.st==="theme"){wdGal={};wdSub=false;wdSel={};se("turn")}
    else if(I.st==="draw"){wdSub=false;ops=[];opMap={};redo=[];setZoom(1);wdBase=null;clearCv();
      if(I.tp===me&&wdFreeD){const im=new Image();im.onload=()=>{wdBase=im;replay()};im.src=wdFreeD}se("start")}
    else if(I.st==="res"){if(I.all)blackout("🎉 全員当たり！");else se("reveal")}
    else if(I.st==="rule")se("start");else if(I.st==="fin")se("win")}
  dn.hidden=!(wdPriv()&&!wdSub);
  const mineDraw=I.st==="draw"&&I.ps.includes(me);f.hidden=mineDraw;document.body.classList.toggle("wdon",!mineDraw);
  if(mineDraw)return;
  const key=JSON.stringify([I,Object.keys(wdGal),me,wdSub,wdFinImg?1:0]);if(key===wdK)return;wdK=key;
  const b=$("#wdb"),keep={},ae=document.activeElement,fk=ae&&ae.dataset?ae.dataset.k:null;
  b.querySelectorAll("input[data-k]").forEach(i=>{keep[i.dataset.k]=i.value});b.textContent="";
  const nm=p=>(S.sc[p]||{}).n||"?";
  b.appendChild(mk("ft","🕵️ 誰の絵モード　"+(I.st==="rule"?"ルール説明":I.st==="fin"?"フリーキャンバス発表":(I.i+1)+"/"+I.n+"人目")+"　全員当たり "+I.pf+"回"));
  if(I.st==="rule"){const c=mk("card");c.appendChild(mk("sub","ルール説明"));const ol=document.createElement("ol");ol.className="zr";WD_RULES.forEach(t=>{const li=document.createElement("li");li.textContent=t;ol.appendChild(li)});c.appendChild(ol);b.appendChild(c);
    if(isHost){const g=btn("はじめる！");g.onclick=()=>wdNextTheme();b.appendChild(g)}else b.appendChild(mk("sub","オーナーが始めるのを待っています…"))}
  else if(I.st==="theme"){const c=mk("card");c.style.textAlign="center";
    if(I.tp===me){const t0=mk("","あなたが出題者です！お題を出してね");t0.style.cssText="font-family:var(--ui);font-size:20px;margin:6px 0";c.appendChild(t0);
      const inp=document.createElement("input");inp.dataset.k="wth";inp.maxLength=40;inp.placeholder="お題を入力（例：ねこ）";inp.value=keep.wth||"";
      const ok=btn("このお題で決定");const send=()=>{const t=inp.value.trim();if(t){se("like");room.emit("wdtheme",{t})}};ok.onclick=send;inp.addEventListener("keydown",e=>{if(e.key==="Enter")send()});c.append(inp,ok)}
    else{const t0=mk("",nm(I.tp)+" さんがお題を考え中…");t0.style.cssText="font-family:var(--ui);font-size:20px;margin:8px 0";c.appendChild(t0)}
    b.appendChild(c);if(isHost){const g=btn("この人をスキップ（オーナー用）");g.onclick=()=>wdSkip();b.appendChild(g)}}
  else if(I.st==="draw"){const c=mk("card");c.style.textAlign="center";c.appendChild(mk("sub","お題： "+I.th+"（出題： "+nm(I.tp)+"）"));const t0=mk("","みんなが描いています…（完成 "+I.dd.length+"/"+I.ps.length+"）");t0.style.cssText="font-family:var(--ui);font-size:18px;margin:8px 0";c.appendChild(t0);b.appendChild(c)}
  else if(I.st==="guess"||I.st==="res"){const res=I.st==="res",ask=I.tp===me,drawers=I.ps.filter(p=>p!==I.tp);
    const c=mk("card");c.style.textAlign="center";c.appendChild(mk("sub","お題（出題者： "+nm(I.tp)+"）"));const t0=mk("","");t0.textContent=I.th;t0.style.cssText="font-family:var(--ui);font-size:24px;margin:4px 0";c.appendChild(t0);b.appendChild(c);
    const g=mk("zg");
    for(let k=0;k<I.k;k++){const c2=mk("zc"+(res&&I.ok&&!I.ok[k]?" bad":""));
      if(wdGal[k]){const im=document.createElement("img");im.src=wdGal[k];im.onclick=()=>zZoom(wdGal[k]);c2.appendChild(im)}else c2.appendChild(mk("zq","…"));
      if(res){c2.appendChild(document.createTextNode((I.ok[k]?"⭕ ":"❌ ")+nm(I.tr[k])));if(!I.ok[k])c2.appendChild(mk("sub","予想： "+nm(I.g[k])))}
      else if(ask){const sel=document.createElement("select");sel.style.cssText="width:100%;margin-top:4px;padding:6px;border-radius:8px;border:2px solid #d9a15f;font-size:14px;background:#fff";
        const o0=document.createElement("option");o0.value="";o0.textContent="だれの絵？";sel.appendChild(o0);
        drawers.forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=nm(p);sel.appendChild(o)});sel.value=wdSel[k]||"";sel.onchange=()=>{wdSel[k]=sel.value};c2.appendChild(sel)}
      g.appendChild(c2)}
    b.appendChild(g);
    if(I.st==="guess"){if(ask){const er=mk("sub","");er.style.color="#e53935";const gb=btn("この答えで決定！");
        gb.onclick=()=>{const v=[];for(let k=0;k<I.k;k++)v.push(wdSel[k]||"");if(v.some(x=>!x)){er.textContent="全員分えらんでね";return}if(new Set(v).size!==v.length){er.textContent="同じ人を2回えらべないよ";return}se("like");room.emit("wdguess",{g:v});gb.disabled=true};
        b.append(mk("sub","絵の下の欄から、誰が描いたかを全員分えらんでね"),er,gb)}
      else b.appendChild(mk("sub",nm(I.tp)+" さんが誰の絵か当てています…（絵をタップで拡大）"));
      if(isHost){const g2=btn("この回をスキップ（オーナー用）");g2.onclick=()=>wdSkip();b.appendChild(g2)}}
    else{const r=mk("card");r.style.cssText="text-align:center;font-family:var(--ui);font-size:22px;line-height:1.4";const cn=I.ok.filter(x=>x).length;
      r.textContent=I.all?"🎉 全員当たり！":"結果： "+cn+" / "+I.ok.length+" 人あたり";b.appendChild(r);
      if(isHost){const g2=btn("つぎへ");g2.onclick=()=>wdNextTheme();b.appendChild(g2)}else b.appendChild(mk("sub","オーナーが進めるのを待っているよ（しばらくすると自動で進みます）"))}}
  else if(I.st==="fin"){const c=mk("card");c.style.textAlign="center";const t0=mk("","🖼 みんなで育てたフリーキャンバス");t0.style.cssText="font-family:var(--ui);font-size:20px;margin:4px 0";c.appendChild(t0);
    if(wdFinImg){const im=document.createElement("img");im.src=wdFinImg;im.style.cssText="width:100%;border-radius:8px;background:#fff;margin-top:4px";im.onclick=()=>zZoom(wdFinImg);c.appendChild(im)}else c.appendChild(mk("sub","（絵はありません）"));b.appendChild(c);
    const l=mk("card");l.appendChild(mk("sub","全員当たりのラウンド "+I.pf+" / "+I.log.length));
    I.log.forEach(x=>{const r=mk("itr"+(x.all?"":" bad")),tx=mk("tx"),sm=document.createElement("small");sm.textContent="出題： "+x.n+"　"+x.c+"/"+x.t+" 人あたり";tx.append(sm,document.createTextNode(x.th));r.append(mk("nu",x.all?"⭕":"❌"),tx);l.appendChild(r)});b.appendChild(l);
    if(isHost){const g=btn("ロビーにもどる");g.onclick=()=>wdClose();b.appendChild(g)}else b.appendChild(mk("sub","オーナーがロビーにもどすのを待っているよ"))}
  if(fk){const e=b.querySelector('input[data-k="'+fk+'"]');if(e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}}}

// ===== 人狼モード =====
const wfHere=()=>new Set(room.peers().map(p=>p.peer));
const wfNm=p=>(H.sc[p]||{}).n||"?";
function wfSnap(){const t=document.createElement("canvas");t.width=720;t.height=480;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,720,480);drawAllLayers(x,720,480);return t.toDataURL("image/jpeg",.75)}
function wfPub(){const I=H.wf,rs=I.st==="res",gs=I.st==="guess"||rs;
  return{st:I.st,k:I.k,n:I.order.length,od:I.order,dr:I.dr||null,ps:I.ps,rd:Object.keys(I.rd),vd:Object.keys(I.votes),ex:gs?I.exp:null,tally:gs?I.tally:null,wolf:rs?I.wolf:null,word:rs?I.word:"",gs:rs?I.gs:"",vt:rs?I.votes:null,win:rs?I.win:null,why:rs?I.why:"",hk:I.hk||"",hint:I.hint||""}}
function wfSend(){const I=H.wf;if(!I||I.st==="rule"||I.st==="res")return;I.ps.forEach(p=>room.emit("wfrole",{to:p,wolf:p===I.wolf,w:p===I.wolf?"":I.word}))}
function wfStart(){const ps=room.peers().map(p=>p.peer);if(ps.length<3)return;clearTimeout(H.zT);clearTimeout(H.tm);H.gn=(H.gn||0)+1;
  const order=ps.slice();for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=order[i];order[i]=order[j];order[j]=x}
  const wolf=ps[Math.floor(Math.random()*ps.length)];pickWord();
  H.wf={st:"rule",order,ps:ps.slice(),wolf,word:H.word,v:(H.v||[]).slice(),k:-1,rd:{},votes:{},exp:null,tally:{},win:null,why:"",gs:"",dr:null,imgs:{},ending:false,fc:H.fc||"",len:H.len||0,hk:"",hint:""};
  Object.values(H.sc).forEach(x=>{x.s=0});H.ph="wf";H.dr=null;H.drs=null;H.cor=[];H.rv=false;H.tot=order.length;H.idx=-1;H.end=Date.now()+60000;
  room.emit("clear");bc();H.zT=setTimeout(wfRole,60000)}
function wfRole(){const I=H.wf;if(!I||I.st!=="rule")return;clearTimeout(H.zT);I.st="role";I.rd={};H.end=Date.now()+45000;wfSend();bc();H.zT=setTimeout(wfDrawStart,45000)}
function wfDrawStart(){const I=H.wf;if(!I||I.st!=="role")return;clearTimeout(H.zT);I.k=-1;wfTurn()}
function wfTurn(){const I=H.wf;if(!I)return;clearTimeout(H.zT);const here=wfHere();I.k++;while(I.k<I.order.length&&!here.has(I.order[I.k]))I.k++;
  if(I.k>=I.order.length){wfVoteStart();return}
  const T=H.time||180000;I.dr=I.order[I.k];H.dr=I.dr;H.drs=[I.dr];H.idx=I.k;I.st="draw";H.end=Date.now()+T;room.emit("clear");bc();H.zT=setTimeout(wfEndTurn,T)}
function wfEndTurn(){const I=H.wf;if(!I||I.st!=="draw"||I.ending)return;I.ending=true;clearTimeout(H.zT);const p=I.dr;
  setTimeout(()=>{if(H.wf!==I)return;const d=wfSnap();I.imgs[p]=d;room.emit("wfshow",{p,d});I.ending=false;wfTurn()},350)}
function wfVoteStart(){const I=H.wf;clearTimeout(H.zT);I.st="vote";I.dr=null;H.dr=null;H.drs=null;I.votes={};H.end=Date.now()+90000;bc();H.zT=setTimeout(wfTally,90000)}
function wfTally(){const I=H.wf;if(!I||I.st!=="vote")return;clearTimeout(H.zT);const t={};Object.values(I.votes).forEach(x=>{t[x]=(t[x]||0)+1});I.tally=t;
  const mx=Math.max(0,...Object.values(t)),top=Object.keys(t).filter(p=>t[p]===mx);I.exp=(mx>0&&top.length===1)?top[0]:null;
  if(I.exp===I.wolf){I.st="guess";H.end=Date.now()+60000;wfSend();bc();H.zT=setTimeout(()=>{if(H.wf===I&&I.st==="guess")wfResult("wrong")},60000)}
  else wfResult(I.exp?"miss":"tie")}
function wfResult(code){const I=H.wf;if(!I)return;clearTimeout(H.zT);I.why=code;I.win=code==="wrong"?"vil":"wolf";wfScore();I.st="res";H.end=Date.now()+90000;bc();H.zT=setTimeout(wfClose,90000)}
function wfScore(){const I=H.wf;Object.keys(H.sc).forEach(p=>{const wolfSide=p===I.wolf;H.sc[p].s=(wolfSide===(I.win==="wolf"))?1:0})}
function wfGuess(peer,t){const I=H.wf;if(!I||I.st!=="guess"||peer!==I.wolf)return;I.gs=String(t||"").trim().slice(0,30);wfResult(I.v.includes(N(I.gs))?"hit":"wrong")}
function wfFlip(){const I=H.wf;if(!isHost||!I||I.st!=="res"||(I.why!=="hit"&&I.why!=="wrong"))return;I.why=I.why==="hit"?"wrong":"hit";I.win=I.why==="wrong"?"vil":"wolf";wfScore();bc()}
function wfClose(){clearTimeout(H.zT);H.wf=null;toLobby()}
function wfBeat(){const I=H.wf;if(!I)return;const here=wfHere();
  if(I.st==="draw"&&I.dr&&!here.has(I.dr))wfEndTurn();
  else if(I.st==="vote"&&I.ps.filter(p=>here.has(p)).every(p=>I.votes[p]))wfTally();
  else if(I.st==="guess"&&!here.has(I.wolf))wfResult("wrong");
  else if(I.st==="role"&&I.ps.filter(p=>here.has(p)).every(p=>I.rd[p]))wfDrawStart();
  else wfSend()}

// 人狼モード 表示
let myRole=null,wfSig="",wfK="",wfSel="",wfGal={};
const WF_RULES=["全員に役割が配られます。村人にはお題が見えますが、人狼（1人）にはお題が見えません。","ランダムな順番で1人ずつ、お題に関連する絵を1枚ずつ完成させます。制限時間はスタート前にロビーで設定した時間です。ほかの人が描いている様子は、みんなに見えます。","人狼はお題を予想して、バレないように描きます。村人は、人狼にお題が伝わりすぎないよう気をつけつつ、お題だとわかる絵を描こう。","全員が描き終わると、全員の絵が並びます。人狼だと思う人の絵に投票します。いちばん票が多い人が追放され、同数なら誰も追放されません。","人狼を追放できたら、人狼はお題を1回だけ予想できます。当たれば人狼の逆転勝利！ 人狼を追放できなければ人狼の勝ちです。"];
const WF_WHY={tie:"投票が同数だったので、誰も追放されませんでした。",hit:"追放されましたが、人狼がお題を的中させました！",wrong:"人狼を追放し、お題も当てられませんでした。"};
function wfDraw(){return !!(S&&S.ph==="wf"&&S.wf&&S.wf.st==="draw"&&S.wf.dr===me)}
function wfHint(){const I=S.wf;if(!I)return"🐺 人狼モード";const nm=p=>(S.sc[p]||{}).n||"?";
  const role=myRole?(myRole.wolf?"🐺人狼！お題を推理して溶け込もう":"お題： "+myRole.w):"";
  if(I.st==="draw")return role+"　｜　"+(I.dr===me?"あなたの番！1枚完成させてね":nm(I.dr)+" さんが描いています（"+(I.k+1)+"/"+I.n+"）");
  if(I.st==="vote")return"投票： 人狼だと思う人の絵をえらんでね";
  if(I.st==="guess")return myRole&&myRole.wolf?"お題を予想して答えてね！":"人狼がお題を予想中…";
  return"🐺 人狼モード"}
function wfChat(){const i=$("#wfi"),t=i.value.trim();if(!t)return;i.value="";room.emit("msg",{t,c:"#000000",z:18})}
$("#wfs").onclick=wfChat;$("#wfi").addEventListener("keydown",e=>{if(e.key==="Enter")wfChat()});
$("#wfdone").onclick=()=>room.emit("wfdone");
function buildWf(){const f=$("#wf"),dn=$("#wfdone"),I=S&&S.ph==="wf"&&S.wf;
  if(!I){if(!f.hidden){f.hidden=true;$("#wfb").textContent="";$("#wfl").textContent=""}dn.hidden=true;myRole=null;wfSig="";wfK="";wfSel="";wfGal={};document.body.classList.remove("wfon");return}
  const sig=I.k+I.st;if(sig!==wfSig){wfSig=sig;wfK="";
    if(I.st==="role"){wfGal={};se("start")}else if(I.st==="draw")se(I.dr===me?"start":"turn");
    else if(I.st==="vote"){wfSel="";se("turn")}else if(I.st==="guess")se("turn");
    else if(I.st==="res"){if(I.why==="hit")blackout("🎉 お題的中！人狼の逆転！");else if(I.win==="vil")blackout("🎉 村人の勝利！");else se("reveal")}}
  dn.hidden=!(I.st==="draw"&&I.dr===me);
  const show=I.st!=="draw";f.hidden=!show;document.body.classList.toggle("wfon",show);
  if(!show)return;
  f.classList.add("full");$("#wfc").style.display=(I.st==="rule"||I.st==="role")?"none":"";
  const key=JSON.stringify([I,myRole,me,wfSel,Object.keys(wfGal)]);if(key===wfK)return;wfK=key;
  const b=$("#wfb"),keep={},ae=document.activeElement,fk=ae&&ae.dataset?ae.dataset.k:null;
  b.querySelectorAll("input[data-k]").forEach(i=>{keep[i.dataset.k]=i.value});b.textContent="";
  const nm=p=>(S.sc[p]||{}).n||"?";
  const gal=mode=>{const g=mk("zg");(I.od||[]).filter(p=>I.ps.includes(p)).forEach(p=>{
      const c=mk("zc"+(mode==="vote"&&wfSel===p?" sel":"")+(mode==="res"&&p===I.wolf?" bad":""));
      if(wfGal[p]){const im=document.createElement("img");im.src=wfGal[p];im.onclick=()=>zZoom(wfGal[p]);c.appendChild(im)}else c.appendChild(mk("zq","…"));
      c.appendChild(document.createTextNode((mode==="res"&&p===I.wolf?"🐺 ":"")+nm(p)+(p===me?"（あなた）":"")));
      if(mode==="vote"&&p!==me){const bt=btn(wfSel===p?"✔ 投票中":"🐺 この人に投票");bt.style.cssText="width:100%;margin:4px 0 0;padding:6px;font-size:14px";bt.onclick=()=>{wfSel=p;se("like");room.emit("wfvote",{t:p})};c.appendChild(bt)}
      if(mode==="res"||(mode==="guess"&&I.ex===p))c.appendChild(mk("sub",((I.tally&&I.tally[p])||0)+"票"));
      g.appendChild(c)});return g};
  b.appendChild(mk("ft","🐺 人狼モード　"+({rule:"ルール説明",role:"役割の確認",vote:"投票",guess:"人狼の逆転チャンス",res:"けっか"}[I.st]||"")));
  if(I.st==="rule"){const c=mk("card");c.appendChild(mk("sub","ルール説明"));const ol=document.createElement("ol");ol.className="zr";WF_RULES.forEach(t=>{const li=document.createElement("li");li.textContent=t;ol.appendChild(li)});c.appendChild(ol);b.appendChild(c);
    if(isHost){const g=btn("はじめる！");g.onclick=()=>{clearTimeout(H.zT);wfRole()};b.appendChild(g)}else b.appendChild(mk("sub","オーナーが始めるのを待っています…"))}
  else if(I.st==="role"){const c=mk("card");c.style.textAlign="center";
    if(myRole&&myRole.wolf){const t1=mk("","🐺 あなたは人狼です！");t1.style.cssText="font-family:var(--ui);font-size:26px;color:#c62828;margin:8px 0";c.append(t1,mk("sub","お題はわかりません。ほかの人の絵からお題を推理して、バレないように描こう。追放されても、お題を的中させれば逆転勝利！"))}
    else if(myRole){const t1=mk("","あなたは村人です");t1.style.cssText="font-family:var(--ui);font-size:22px;margin:6px 0";const t2=mk("","");t2.textContent="お題： "+myRole.w;t2.style.cssText="font-family:var(--ui);font-size:30px;color:#e0666f;margin:6px 0";c.append(t1,t2,mk("sub","人狼にバレすぎないように、でも村人にはお題が伝わるように描こう。"))}
    else c.appendChild(mk("sub","役割を受け取っています…"));
    b.appendChild(c);
    const ok=btn(I.rd.includes(me)?"✅ 確認ずみ　"+I.rd.length+"/"+I.ps.length+"人":"OK（確認した）　"+I.rd.length+"/"+I.ps.length+"人");ok.disabled=I.rd.includes(me);ok.onclick=()=>{se("like");room.emit("wfready")};b.appendChild(ok);
    b.appendChild(mk("sub","ほかの人に画面を見られないように注意！ 全員が確認すると始まります。"));
    if(isHost){const g=btn("いますぐ始める（オーナー用）");g.onclick=()=>wfDrawStart();b.appendChild(g)}}
  else if(I.st==="vote"){
    b.appendChild(mk("sub","全員の絵がそろいました。絵を見ながらチャットで相談して、人狼だと思う人の絵に投票！（投票ずみ "+I.vd.length+"/"+I.ps.length+"人・変更OK／絵をタップで拡大）"));
    b.appendChild(gal("vote"));
    if(isHost){const g2=btn("いますぐ集計（オーナー用）");g2.onclick=()=>wfTally();b.appendChild(g2)}}
  else if(I.st==="guess"){const c=mk("card");c.style.textAlign="center";
    const ex=mk("","");ex.textContent=nm(I.ex)+" さんが追放されました… 人狼でした！";ex.style.cssText="font-family:var(--ui);font-size:20px;margin:6px 0";c.appendChild(ex);b.appendChild(c);
    b.appendChild(gal("guess"));
    if(I.ex===me){const c2=mk("card");c2.style.textAlign="center";c2.appendChild(mk("sub","最後のチャンス！ 村人のお題を1回だけ予想できます"));
      if(I.hk){const ht=mk("sub","💡 ヒント： "+I.hint);ht.style.fontWeight="700";c2.appendChild(ht)}
      else{c2.appendChild(mk("sub","💡 ヒントを1つだけ使えます（どちらか1つ）"));const hb=mk("");hb.style.cssText="display:flex;gap:6px;margin:6px 0";
        const b1=btn("頭文字を見る"),b2=btn("文字数を見る");[b1,b2].forEach(x=>{x.style.cssText="width:auto;flex:1;margin:0;padding:8px 4px;font-size:14px"});
        b1.onclick=()=>{se("like");room.emit("wfhint",{k:"first"})};b2.onclick=()=>{se("like");room.emit("wfhint",{k:"len"})};hb.append(b1,b2);c2.appendChild(hb)}
      const inp=document.createElement("input");inp.dataset.k="wfg";inp.maxLength=30;inp.placeholder="お題はこれだ！";inp.value=keep.wfg||"";
      const ok=btn("これで答える");const send=()=>{const t=inp.value.trim();if(t){ok.disabled=true;inp.disabled=true;room.emit("wfguess",{t})}};ok.onclick=send;inp.addEventListener("keydown",e=>{if(e.key==="Enter")send()});c2.append(inp,ok);b.appendChild(c2)}
    else b.appendChild(mk("sub",I.hk?"💡 人狼がヒントを使用： "+I.hint:"人狼がお題を予想しています…"))}
  else if(I.st==="res"){const c=mk("card");c.style.cssText="text-align:center;font-family:var(--ui);font-size:26px;line-height:1.4";
    c.textContent=I.win==="vil"?"🎉 村人の勝利！":"🐺 人狼の勝利！";b.appendChild(c);
    const why=I.why==="miss"?nm(I.ex)+" さんが追放されましたが、人狼ではありませんでした。":WF_WHY[I.why];
    const c2=mk("card");c2.style.textAlign="center";c2.appendChild(mk("sub",why||""));
    const t1=mk("","");t1.textContent="人狼： "+nm(I.wolf);t1.style.cssText="font-family:var(--ui);font-size:20px;margin:4px 0";
    const t2=mk("","");t2.textContent="お題： "+I.word;t2.style.cssText="font-family:var(--ui);font-size:20px;margin:4px 0";c2.append(t1,t2);
    if(I.gs){const t3=mk("","");t3.textContent="人狼の予想： "+I.gs+(I.why==="hit"?" ⭕":" ❌");t3.style.cssText="font-size:16px;font-weight:700;margin:4px 0";c2.appendChild(t3)}if(I.hint)c2.appendChild(mk("sub","💡 人狼が使ったヒント： "+I.hint));b.appendChild(c2);
    b.appendChild(gal("res"));
    const l=mk("card");l.appendChild(mk("sub","だれが誰に投票した？"));
    I.ps.forEach(p=>{const r=mk("itr"+(p===I.wolf?" bad":"")),tx=mk("tx");tx.textContent=(p===I.wolf?"🐺 ":"")+nm(p)+" → "+(I.vt&&I.vt[p]?nm(I.vt[p]):"（棄権）");r.appendChild(tx);l.appendChild(r)});b.appendChild(l);
    if(isHost){if(I.why==="hit"||I.why==="wrong"){const g1=btn("判定をひっくり返す（オーナー用）");g1.onclick=()=>wfFlip();b.appendChild(g1)}const g=btn("ロビーにもどる");g.onclick=()=>wfClose();b.appendChild(g)}
    else b.appendChild(mk("sub","オーナーがロビーにもどすのを待っているよ"))}
  if(fk){const e=b.querySelector('input[data-k="'+fk+'"]');if(e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}}}

// 表示
function addChat(d){const el=$("#chat"),r=document.createElement("div");
  if(d.ok){r.className="ok";r.textContent="🎉 "+d.n+" が正解！"+(d.w?"　答え： "+d.w:"");flow(d.n+" 正解！！",1);blackout(d.n)}
  else if(d.sys){r.className="sub";r.textContent=d.sys}else{r.textContent=d.n+"： "+d.t+(d.cl?"　惜しい！":"");if(d.cl){r.style.color="#e0666f";r.style.fontWeight="700"}flow(d.t,0,d.c,d.z)}
  el.appendChild(r);el.scrollTop=el.scrollHeight;const il=$("#itol");if(il){il.appendChild(r.cloneNode(true));il.scrollTop=il.scrollHeight}const zl=$("#zil");if(zl){zl.appendChild(r.cloneNode(true));zl.scrollTop=zl.scrollHeight}const el2=$("#esl");if(el2){el2.appendChild(r.cloneNode(true));el2.scrollTop=el2.scrollHeight}const wl=$("#wdl");if(wl){wl.appendChild(r.cloneNode(true));wl.scrollTop=wl.scrollHeight}const fl=$("#wfl");if(fl){fl.appendChild(r.cloneNode(true));fl.scrollTop=fl.scrollHeight}}
let lastRd="";
function hintText(){const left=S.x?0:Math.ceil((S.t0+S.rem-Date.now())/1000);
  if(S.hs){const a=[...("○".repeat(S.len))];Object.keys(S.hs||{}).forEach(i=>{a[i]=S.hs[i]});return a.join("")+"（"+S.len+"もじ）"}if(left>60)return "？？？";const a=[...("○".repeat(S.len))];if(left<=20&&a.length)a[0]=S.fc;return a.join("")+"（"+S.len+"もじ）"}
function snapImg(){const t=document.createElement("canvas");t.width=960;t.height=640;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,960,640);drawAllLayers(x,960,640);return t.toDataURL("image/jpeg",.85)}
function dl(u,n){const a=document.createElement("a");a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove()}
function saveAll(){const ks=Object.keys(gal).map(Number).sort((a,b)=>a-b);if(!ks.length)return;
  Promise.all(ks.map(k=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.src=gal[k].img}))).then(ims=>{
    const t=document.createElement("canvas"),cols=4,rows=Math.ceil(ims.length/cols);t.width=cols*480;t.height=rows*320;const x=t.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,t.width,t.height);
    ims.forEach((im,i)=>x.drawImage(im,(i%cols)*480,((i/cols)|0)*320,480,320));dl(t.toDataURL("image/png"),"oekaki-all.png")})}
const mk=(c,t)=>{const e=document.createElement("div");e.className=c;if(t)e.textContent=t;return e};
const btn=t=>{const b=document.createElement("button");b.textContent=t;b.style.width="100%";return b};
function buildSv(){const ks=Object.keys(gal).map(Number).sort((a,b)=>a-b),key=ks.join(",")+"|"+galVer;if(key===svK)return;svK=key;const g=$("#sv");g.textContent="";if(!ks.length)return;
  const t=mk("sub","📥 絵をタップすると、1枚ずつ保存できるよ"),grid=mk("");grid.style.cssText="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:4px 0";
  ks.forEach(k=>{const im=document.createElement("img");im.src=gal[k].img;im.style.cssText="width:100%;border:2px solid #d9a15f;border-radius:6px";im.onclick=()=>dl(gal[k].img,"oekaki-"+(k+1)+".jpg");grid.appendChild(im)});
  const b=btn("🖼 ぜんぶ1枚で保存");b.onclick=saveAll;g.append(t,grid,b)}
function buildFin(){const f=$("#fin"),ph=S&&S.ph;
  if(ph!=="end"&&ph!=="win"){if(!f.hidden){f.hidden=true;f.textContent="";finK=""}return}
  const key=JSON.stringify([ph,S.vt,Object.keys(gal),S.on,galVer,RK]);if(key===finK)return;finK=key;f.hidden=false;f.textContent="";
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
    const rk=mk("rk");rk.appendChild(mk("","🏅 ランキング"));Object.values(S.sc).sort((a,b)=>b.s-a.s).slice(0,6).forEach((x,i)=>rk.appendChild(mk("",(["🥇","🥈","🥉"][i]||(i+1)+"位")+" "+x.n+"　"+x.s+(S.md==="cr"?"円":"点"))));f.appendChild(rk);const rg=mk("rkgrid");rkFill(rg);f.appendChild(rg);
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
function render(){if(!room)return;document.body.classList.toggle("horror",!!(S&&S.sm));
  if(S&&S.ph==="reveal"&&!S.rush&&galKey!==S.rd){galKey=S.rd;galVer++;gal[S.rd-1]={img:snapImg(),w:S.w,dr:S.dr,drs:S.drs||[S.dr],n:(S.drs||[S.dr]).map(p=>(S.sc[p]||{}).n||"?").join("＆")}}
  buildFin();buildAg();buildCrFx();buildIto();buildZi();buildEs();buildWd();buildWf();buildFm();xbarSync();rareSnd();seCheck();const ps=room.peers();const an=$("#ans");an.hidden=!(S&&S.ph==="reveal");an.textContent="正解："+((S&&S.w)||"");
  const pl=S&&S.ph!=="lobby"&&S.ph!=="end"&&S.ph!=="win"&&S.ph!=="allgood";$("#wait").hidden=pl;$("#hd").hidden=!pl;$("#right").hidden=false;$("#gs").placeholder=free()?"メッセージを入力":"答えを入力";$("#gb").textContent=free()?"送信":"答える";$("#tools").hidden=!(free()||(pl&&isDr(me)&&S.ph==="draw")||(zPriv()&&!zSub)||esDraw()||(wdPriv()&&!wdSub)||wfDraw());const dt=!free()&&!$("#tools").hidden,tlE=$("#tools"),dk=$("#dock"),plE=$("#pls");if(dt){if(tlE.parentNode!==dk)dk.insertBefore(tlE,plE)}else if(tlE.parentNode===dk)dk.parentNode.insertBefore(tlE,dk);plE.classList.toggle("mini",dt);plE.hidden=plsOff;
  if(!pl){$("#gbox").hidden=false;$("#rx").hidden=true;$("#rr").hidden=true;$("#coopb").hidden=true;$("#tl2").hidden=!isHost;$("#mdl").hidden=!isHost;if(isHost&&H)$("#md").value=H.mode||"n";$("#ttx").textContent=isHost?"":"制限時間： "+(((S&&S.tt)||180000)/1000)+"秒"+(S&&S.md==="cr"?"　🎰モード： CRおえ林":"")+(S&&S.md==="ito"?"　🃏モード： ito":"")+(S&&S.md==="zi"?"　🎨モード： 全員一致":"")+(S&&S.md==="es"?"　✏️モード： 絵しりとり":"")+(S&&S.md==="wd"?"　🕵️モード： 誰の絵":"")+(S&&S.md==="wf"?"　🐺モード： 人狼":"")+(S&&S.md==="ch"?"　🌀モード： 混沌お題":"")+(S&&S.md==="fm"?"　🥃モード： ファム":"")+(S&&(S.np||S.nl)?"　ジャンルOFF："+(S.np?"人物 ":"")+(S.nl?"場所":""):"")+(S&&S.ts?"　🧪テストモード（ランキングに載りません）":"")+(S&&S.sm?"　📺配信モード":"");$("#gnl").hidden=!isHost;$("#tsl").hidden=!isHost;if(isHost&&H)$("#ts").checked=!!H.test;$("#stl").hidden=!isHost;if(isHost&&H)$("#stm").checked=!!H.stream;$("#tsb").hidden=true;if(isHost&&H){$("#gp").checked=!H.noP;$("#gl").checked=!H.noL}$("#crb").hidden=true;const end=S&&S.ph==="end";buildSv();
    $("#wtxt").textContent=(end?"🏆 おしまい！ スコアを見てね":"ともだちを待っています… "+ps.length+" 人（待っている間は、下でみんなで自由に描けるよ）")+(hostPeer?"":"（ホスト不在）");
    $("#share").textContent="ルームコード： "+code+(S&&S.ow&&S.sc[S.ow]?"　🔑オーナー： "+S.sc[S.ow].n:"");
    const ow=$("#otx");ow.hidden=!(isHost&&(!S||S.ph==="lobby"));if(!ow.hidden){const others=room.peers().filter(p=>p.peer!==me),k=others.map(p=>p.peer+":"+(p.presence.name||"?")).join("|");if(k!==ow.dataset.k){ow.dataset.k=k;const sel=$("#ots");sel.textContent="";others.forEach(p=>{const o=document.createElement("option");o.value=p.peer;o.textContent=p.presence.name||"?";sel.appendChild(o)})}}
    $("#pc").textContent=S&&S.pc?"追加されたお題： "+S.pc+" こ":"";
    $("#ol").hidden=!isHost;
    const b=$("#start");b.hidden=!isHost;const mn=(S&&(S.md==="wd"||S.md==="wf"))?3:2;b.disabled=ps.length<mn;b.textContent=end?"もういちど遊ぶ":(ps.length<mn?mn+"人以上で開始できます":"ゲームスタート")}
  if(pl){const dr=isDr(me);$("#rx").hidden=dr;$("#rr").hidden=!(dr&&S.ph==="draw"&&!S.rr);const cb=$("#coopb"),co=S.drs&&S.drs.length>1;$("#tsb").hidden=!S.ts;const crb=$("#crb");if(S.md==="cr"&&(S.ph==="draw"||S.ph==="reveal")){crb.hidden=false;if(S.rush){crb.className="rush";crb.innerHTML='<span class="rare">絵を伝えられればラッシュ継続！？</span><small>継続数 '+(S.streak|0)+"</small>"}else{crb.className="cr";crb.textContent="🎰 CRおえ林"}}else crb.hidden=true;
  cb.hidden=!co;if(co)cb.textContent="🤝 協力プレイ： "+S.drs.map(p=>(S.sc[p]||{}).n||"?").join(" ＆ ")+" が描いています";$("#rare").hidden=!S.rare;$("#rn").textContent=Math.max(0,S.tot-S.rd+1);
    $("#hint").textContent=S.ph==="fm"?fmHint():S.ph==="wf"?wfHint():S.ph==="wd"?wdHint():S.ph==="es"?esHint():S.ph==="zi"?zHint():S.ph==="reveal"?"答え： "+(S.w||""):dr?"お題： "+(myWord||"…"):hintText();
    $("#gbox").hidden=false;$("#gs").placeholder=canGuess()?"答えを入力":"チャット";$("#gb").textContent=canGuess()?"答える":"送信";
    if(S.ph==="draw"&&!dr&&S.cor.includes(me))$("#hint").textContent="正解！ 🎉"}
  const sc=$("#pls");const ents=S?Object.entries(S.sc).filter(([p])=>!S.on||S.on.includes(p)):[];const mx=Math.max(0,...ents.map(e=>e[1].s));
  const ck=JSON.stringify([ents.map(([p,x])=>[p,x.n,x.s,x.av]),S&&S.ph,S&&(S.drs||S.dr),S&&S.cor,S&&S.of,S&&S.on,S&&S.ow,S&&S.sk,me,mx]);if(ck!==cardKey){cardKey=ck;sc.textContent="";
  ents.forEach(([p,x])=>{const r=document.createElement("div");r.className="pc"+(p===me?" me":"")+((S.ph==="draw"||S.ph==="es"||S.ph==="wf")&&isDr(p)?" dr":"")+(S.cor&&S.cor.includes(p)?" ok":"")+(S.of&&S.of.includes(p)?" off":"");
    const av=document.createElement("div");av.className="av";const fb=AV[(parseInt(p.replace(/\D/g,""))||0)%AV.length];if(x.av){const im=document.createElement("img");im.src="/av"+x.av+".jpg"+"?v=3";im.onerror=()=>{im.remove();av.textContent=fb};av.appendChild(im)}else av.textContent=fb;
    const nm=document.createElement("div");nm.className="nm";nm.textContent=(S.ph==="end"&&x.s===mx&&mx>0?"👑":"")+x.n+(S.on&&!S.on.includes(p)?"（退出）":(S.of&&S.of.includes(p)?"（離席中）":""));
    const pt=document.createElement("div");pt.className="pt";pt.textContent=x.s+(S.md==="cr"?"円":(S.md==="ito"||S.md==="zi"||S.md==="es"||S.md==="wd")?"回":S.md==="wf"?"勝":"点");r.append(av,nm,pt);
    if(S.ow===p){const o=document.createElement("div");o.className="pt";o.style.cssText="font-size:9px;background:#ffd54a;margin-top:2px";o.textContent="🔑オーナー";r.appendChild(o)}
    if(S.sk&&S.sk.includes(p)){const o=document.createElement("div");o.className="pt";o.style.cssText="font-size:9px;background:#ddd;margin-top:2px";o.textContent="💤描き手拒否";r.appendChild(o)}
    sc.appendChild(r)})}
  
  if(S&&pl&&S.ph==="draw"&&lastRd!==S.tid){lastRd=S.tid;ops=[];opMap={};redo=[];Object.values(curEls).forEach(c=>c.el.style.display="none");if(S.gn!==lastGn){lastGn=S.gn;gal={};galKey=0;galVer++}setZoom(1);if(isDr(me))myTurnSnd();else se(S.rd===1?"start":"turn");addChat({sys:(S.rush?"🎰 ラッシュ（継続数"+S.streak+"）： ":"第"+S.rd+"ラウンド： ")+(S.drs&&S.drs.length>1?"🤝協力プレイ！ "+S.drs.map(p=>(S.sc[p]||{}).n||"?").join("＆")+" が1枚の絵を描くよ！":(S.sc[S.dr]?S.sc[S.dr].n:"?")+" さんが描くよ！")+(S.rare?" ✨レアお題！":"")});clearCv()}
  fitStage()}
function tick(){if(!S||S.ph==="lobby"){$("#tm").textContent="--";return}
  $("#tm").textContent=Math.max(0,Math.ceil((S.t0+S.rem-Date.now())/1000));
  if(S.ph==="draw"&&!isDr(me)&&!S.cor.includes(me))$("#hint").textContent=hintText();const lf=Math.ceil((S.t0+S.rem-Date.now())/1000);if(S.ph==="draw"&&lf<=20&&lf>0&&lf!==lastTick){lastTick=lf;tone(lf<=5?1320:880,0,.12,lf<=5?.5:.3,"square")}if(S.ph==="draw"&&lf<=5&&lf>0&&lf!==lastBig){lastBig=lf;const c=$("#cdn");c.textContent=lf;c.classList.remove("on");void c.offsetWidth;c.classList.add("on")}const ft=$("#fin-t");if(ft)ft.textContent=Math.max(0,lf)}
$("#tr").oninput=e=>{if(isHost){H.time=+e.target.value*1000;$("#tv").textContent=e.target.value;bc()}};
$("#start").onclick=()=>{if(isHost){H.only=$("#oc").checked;if(H.mode==="ito")itoStart();else if(H.mode==="zi")ziStart();else if(H.mode==="es")esStart();else if(H.mode==="wd")wdStart();else if(H.mode==="wf")wfStart();else if(H.mode==="ch"){if(!(H.chaos&&H.chaos.length)){addChat({sys:"⚠ chaos.txt が読み込めていません（GitHubに chaos.txt を追加してください）"});return}startGame()}else if(H.mode==="fm"){if(!(H.chaos&&H.chaos.length)){addChat({sys:"⚠ chaos.txt が読み込めていません（GitHubに chaos.txt を追加してください）"});return}H.fmN=room.peers().length;H.fmGo=false;H.fmDr=null;H.fmCat="";H.fmPre=null;startGame()}else startGame()}};
$("#ab").onclick=()=>{const t=$("#aw").value;if(t.trim()){room.emit("addw",{t});$("#aw").value="";addChat({sys:"お題を追加したよ"})}};
function sendGuess(){const t=$("#gs").value.trim();if(!t)return;$("#gs").value="";room.emit(canGuess()?"guess":"msg",{t,c:$("#fc").value,z:+$("#fz").value})}
$("#gb").onclick=sendGuess;$("#gs").addEventListener("keydown",e=>{if(e.key==="Enter")sendGuess()});

// お絵かき
const COL="#222222,#8d6e63,#e53935,#ff7043,#fb8c00,#fdd835,#c6e03b,#43a047,#00897b,#29b6f6,#1e88e5,#3949ab,#8e24aa,#ec407a,#ffcdd2,#ffffff".split(",");
let col=COL[0],tool="p",layer=1,pressOn=true,pressSeen=false;
const W={p:6,b:14,m:16,l:6,e:24,t:40};
const w2t=w=>Math.round(1000*Math.cbrt(Math.max(0,(w-0.5)/299.5))),t2w=t=>Math.round((0.5+299.5*Math.pow(t/1000,3))*10)/10;
const TL=[["h","✋移動"],["p","✏️ペン"],["b","🖌筆"],["m","🖍マーカー"],["l","➖直線"],["f","🪣塗りつぶし"],["t","🌂スタンプ"],["e","🧽消しゴム"]];
(function(){const P=$("#pal"),T=$("#tl");
  COL.forEach(c=>{const b=document.createElement("button");b.className="sw";b.style.background=c;b.onclick=()=>{col=c;if(tool==="e")tool="p";sync()};P.appendChild(b)});
  const ci=document.createElement("input");ci.type="color";ci.style.cssText="width:34px;height:30px;padding:0;margin:0;border:0";ci.oninput=()=>{col=ci.value;if(tool==="e")tool="p";sync()};P.appendChild(ci);
  TL.forEach(([k,l])=>{const b=document.createElement("button");b.className="tb";b.dataset.k=k;b.textContent=l;b.onclick=()=>{tool=k;sync()};T.appendChild(b)});
  [1,2,3].forEach(z=>{const b=document.createElement("button");b.className="tb";b.textContent="🔍×"+z;b.onclick=()=>setZoom(z);T.appendChild(b)});
  const k=document.createElement("button");k.className="tb";k.textContent="🗑この層を消す";k.onclick=()=>{const id=me+"-c"+(++sid);opAdd({t:"c",id,owner:me,l:layer,u:false});redo=[];const fx=Math.random()<0.1,url=fx?snapImg():null;clearLayer(layer);room.emit("clear",{u:1,l:layer,fx:fx?1:0,id});if(url)slashFx(url)};T.appendChild(k);
  
  ["下","中","上"].forEach((n,i)=>{const b=document.createElement("button");b.className="tb";b.dataset.l=i;b.textContent="🗂"+n+"層";b.onclick=()=>{layer=i;sync()};T.appendChild(b)});
  const u=document.createElement("button");u.className="tb";u.textContent="↩️ 一手戻る";u.onclick=undo;T.insertBefore(u,T.firstChild);const ry=document.createElement("button");ry.className="tb";ry.textContent="↪️ やり直し";ry.onclick=redoOp;T.insertBefore(ry,u.nextSibling);const pb=document.createElement("button");pb.className="tb on";const pbl=()=>{pb.textContent=!pressOn?"✒️筆圧:OFF":pressSeen?"✒️筆圧:ON（検知OK）":"✒️筆圧:ON（ペン待ち）";pb.classList.toggle("on",pressOn)};pbl();window.pbSet=pbl;pb.onclick=()=>{pressOn=!pressOn;pbl()};T.insertBefore(pb,ry.nextSibling);
  window.sync=()=>{P.querySelectorAll(".sw").forEach((b,i)=>b.classList.toggle("on",tool!=="e"&&COL[i]===col));T.querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===tool));T.querySelectorAll("[data-l]").forEach(b=>b.classList.toggle("on",+b.dataset.l===layer));const wt=W[tool]!=null?tool:"p";$("#rw").value=w2t(W[wt]);$("#rwn").value=W[wt];const rl=$("#rwl");if(rl)rl.textContent=tool==="t"?"大きさ":"太さ"};sync()})();
const LP={};
let lastRareTid=-1;
function rareSnd(){if(S&&S.ph==="draw"&&S.rare&&S.tid!==lastRareTid&&S.rem>=(S.tt||180000)-6000){lastRareTid=S.tid;startSnd()}}
const free=()=>!S||S.ph==="lobby"||S.ph==="end"||S.ph==="win"||S.ph==="allgood";
const isDr=p=>!!S&&(S.drs?S.drs.includes(p):S.dr===p);
const canGuess=()=>!free()&&!!S&&S.ph==="draw"&&!isDr(me)&&!S.cor.includes(me);
const can=()=>free()||(S&&S.ph==="draw"&&isDr(me))||(zPriv()&&!zSub)||esDraw()||(wdPriv()&&!wdSub)||wfDraw();
let stk=[],ops=[],opMap={},redo=[],rc=0;
// スタンプ（線画の画像を、いま選んでいる色・濃さ・層で押す。ペンの線と同じ層に描かれるので、消しゴムで消せる）
const STAMP=new Image();let stampOK=false;const STAMP_TINT={};
STAMP.onload=()=>{stampOK=true;if(typeof ops!=="undefined"&&ops.some(o=>o.t==="t"&&!o.u))replay()};STAMP.src="/stamp.png";
function stampTint(hex){if(STAMP_TINT[hex])return STAMP_TINT[hex];const c=document.createElement("canvas");c.width=STAMP.naturalWidth;c.height=STAMP.naturalHeight;
  const x=c.getContext("2d");x.drawImage(STAMP,0,0);x.globalCompositeOperation="source-in";x.fillStyle=hex;x.fillRect(0,0,c.width,c.height);return STAMP_TINT[hex]=c}
function stampAt(x,y,w,hex,l,a){if(!stampOK)return;const h=w*STAMP.naturalHeight/STAMP.naturalWidth,cx=LX[l||0];
  cx.save();cx.globalAlpha=a==null?1:a;cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality="high";cx.drawImage(stampTint(hex),x-w/2,y-h/2,w,h);cx.restore()}
function pushSnap(){}
function opAdd(o){ops.push(o);opMap[o.id]=o}
// ===== 描画エンジン v2（ここから）=====
// 方針: 1ストローク = 滑らかな中心線 + 太さ → 1つの塗りつぶし図形。不透明度はストローク単位で1回だけ合成する。
var LIVE={},PVPOOL=[],PVRAF=0,SCR=null;
const ENGK={stab:0,post:0};
try{ENGK.stab=Math.max(0,Math.min(10,+localStorage.getItem("oek-stab")||0));ENGK.post=Math.max(0,Math.min(10,+localStorage.getItem("oek-post")||0))}catch(e){}
function hash32(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function h2(s,i){let h=Math.imul((i|0)^s,0x9E3779B1);h^=h>>>15;h=Math.imul(h,0x85EBCA6B);h^=h>>>13;return((h>>>0)%10000)/10000}
function vnoise(s,t){const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return h2(s,i)*(1-u)+h2(s,i+1)*u}
function hexRgb(h){const c=parseInt(String(h).slice(1),16)||0;return[c>>16,c>>8&255,c&255]}
function shadeCss(rg,dl){let r=rg[0],g=rg[1],b=rg[2];if(dl>=0){r+=(255-r)*dl;g+=(255-g)*dl;b+=(255-b)*dl}else{const k=1+dl;r*=k;g*=k;b*=k}return"rgb("+(r|0)+","+(g|0)+","+(b|0)+")"}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

// ---- 描画後補正: 弧長ガウシアン平滑（端点固定・鋭角は保持）----
function postSmooth(P,Q,lv){
  const m=P.length>>1;if(m<5||m>9000||!(lv>0))return{P,Q};
  const sg=lv*1.3,R=3*sg,S=new Array(m);S[0]=0;
  for(let i=1;i<m;i++)S[i]=S[i-1]+Math.hypot(P[2*i]-P[2*i-2],P[2*i+1]-P[2*i-1]);
  if(S[m-1]<4)return{P,Q};
  // 鋭角（角）を探して、そこで区切る。窓を広く取り、手の細かな揺れでは反応しないようにする
  const cuts=[0],win=Math.max(10,2*sg);let lastC=-99;
  for(let i=1;i<m-1;i++){if(S[i]<win||S[m-1]-S[i]<win)continue;let a=i,b=i;while(a>0&&S[i]-S[a]<win)a--;while(b<m-1&&S[b]-S[i]<win)b++;
    const ax=P[2*i]-P[2*a],ay=P[2*i+1]-P[2*a+1],bx=P[2*b]-P[2*i],by=P[2*b+1]-P[2*i+1];
    const ang=Math.abs(Math.atan2(ax*by-ay*bx,ax*bx+ay*by));
    if(ang>1.1&&S[i]-lastC>win){
      // 窓内で最も鋭い点を角とする
      let bi=i,ba=ang;for(let j=i+1;j<m-1&&S[j]-S[i]<win;j++){let a2=j,b2=j;while(a2>0&&S[j]-S[a2]<win)a2--;while(b2<m-1&&S[b2]-S[j]<win)b2++;
        const cx=P[2*j]-P[2*a2],cy=P[2*j+1]-P[2*a2+1],dx=P[2*b2]-P[2*j],dy=P[2*b2+1]-P[2*j+1],an=Math.abs(Math.atan2(cx*dy-cy*dx,cx*dx+cy*dy));if(an>ba){ba=an;bi=j}}
      cuts.push(bi);lastC=S[bi];i=bi}}
  cuts.push(m-1);
  const P2=P.slice(),Q2=Q.slice();
  for(let c=0;c<cuts.length-1;c++){const A=cuts[c],B=cuts[c+1];if(B-A<3)continue;
    for(let i=A+1;i<B;i++){let sx=0,sy=0,sq=0,sw=0;
      const add=(x,y,q,d,dw)=>{const w=Math.exp(-d*d/(2*sg*sg))*dw;sx+=x*w;sy+=y*w;sq+=q*w;sw+=w};
      for(let j=i;j>=A;j--){const d=S[i]-S[j];if(d>R)break;const dw=((j<B?S[j+1]:S[j])-(j>A?S[j-1]:S[j]))/2||.5;add(P[2*j],P[2*j+1],Q[j],d,dw)}
      for(let j=i+1;j<=B;j++){const d=S[j]-S[i];if(d>R)break;const dw=((j<B?S[j+1]:S[j])-(j>A?S[j-1]:S[j]))/2||.5;add(P[2*j],P[2*j+1],Q[j],d,dw)}
      // 端点まわりは点対称に折り返して、端点を動かさず形を保つ
      if(S[i]-S[A]<R){for(let j=A+1;j<=B;j++){const d=(S[i]-S[A])+(S[j]-S[A]);if(d>R)break;const dw=((j<B?S[j+1]:S[j])-(j>A?S[j-1]:S[j]))/2||.5;add(2*P[2*A]-P[2*j],2*P[2*A+1]-P[2*j+1],Q[j],d,dw)}}
      if(S[B]-S[i]<R){for(let j=B-1;j>=A;j--){const d=(S[B]-S[i])+(S[B]-S[j]);if(d>R)break;const dw=((j<B?S[j+1]:S[j])-(j>A?S[j-1]:S[j]))/2||.5;add(2*P[2*B]-P[2*j],2*P[2*B+1]-P[2*j+1],Q[j],d,dw)}}
      if(sw>0){P2[2*i]=sx/sw;P2[2*i+1]=sy/sw;Q2[i]=sq/sw}}}
  return{P:P2,Q:Q2}}

// ---- 中心線の補間（Hermite）と太さ → 密なサンプル列 ----
function hasPress(o){const q=o.q,w=o.w;for(let i=0;i<q.length;i++)if(q[i]!==w)return true;return false}
function geoOf(o,final){
  let P=o.p,Q=o.q;
  if(final&&o.ps>0&&o.k!=="l"&&!(o.er&&o.l>0)){const r=postSmooth(P,Q,o.ps);P=r.P;Q=r.Q}
  const cx=[],cy=[],cw=[];for(let i=0;i<P.length;i+=2){cx.push(P[i]);cy.push(P[i+1]);cw.push(Q[i>>1]||o.w)}
  const pred=!final&&o._pred;if(pred)for(const q of pred){cx.push(q[0]);cy.push(q[1]);cw.push(q[2])}
  const m=cx.length;if(!m)return null;
  const ds=o.k==="b"?1.5:1,X=[],Y=[],Wd=[],seg=[];
  if(m===1){X.push(cx[0]);Y.push(cy[0]);Wd.push(cw[0]);seg.push(0)}
  else{
    for(let i=0;i<m-1;i++){
      const i0=i>0?i-1:i,i3=i+2<m?i+2:i+1;
      const x1=cx[i],y1=cy[i],x2=cx[i+1],y2=cy[i+1];
      const L12=Math.hypot(x2-x1,y2-y1);seg.push(X.length);
      if(L12<1e-6)continue;
      const L01=Math.hypot(x1-cx[i0],y1-cy[i0])||L12,L23=Math.hypot(cx[i3]-x2,cy[i3]-y2)||L12;
      const k1=L12/(L01+L12),k2=L12/(L12+L23);
      const t1x=(x2-cx[i0])*k1,t1y=(y2-cy[i0])*k1,t2x=(cx[i3]-x1)*k2,t2y=(cy[i3]-y1)*k2;
      const steps=Math.max(1,Math.ceil(L12/ds));
      for(let k=0;k<steps;k++){const t=k/steps,t2=t*t,t3=t2*t;
        const h1=2*t3-3*t2+1,h2_=t3-2*t2+t,h3=-2*t3+3*t2,h4=t3-t2;
        X.push(h1*x1+h2_*t1x+h3*x2+h4*t2x);Y.push(h1*y1+h2_*t1y+h3*y2+h4*t2y);
        Wd.push(cw[i]+(cw[i+1]-cw[i])*t)}}
    X.push(cx[m-1]);Y.push(cy[m-1]);Wd.push(cw[m-1]);seg.push(X.length-1)}
  // 常時かかる軽い平滑（決定的なので同期・Undoでも同じ形）: 太さは弧長方向になめらかに、中心線は微小な折れを均す
  if(o.k!=="l"&&X.length>6){const R=9,bp=(a)=>{const n=a.length,pre=new Float64Array(n+1),out=new Array(n);for(let i=0;i<n;i++)pre[i+1]=pre[i]+a[i];
      for(let i=0;i<n;i++){const lo=Math.max(0,i-R),hi=Math.min(n-1,i+R);out[i]=(pre[hi+1]-pre[lo])/(hi-lo+1)}return out};
    const w2=bp(bp(Wd));for(let i=0;i<Wd.length;i++)Wd[i]=w2[i];
    for(let pass=0;pass<2;pass++){let px0=X[0],py0=Y[0];for(let i=1;i<X.length-1;i++){const nx=(px0+2*X[i]+X[i+1])/4,ny=(py0+2*Y[i]+Y[i+1])/4;px0=X[i];py0=Y[i];X[i]=nx;Y[i]=ny}}}
  const n=X.length,S=new Array(n);S[0]=0;for(let i=1;i<n;i++)S[i]=S[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]);
  const tot=S[n-1];
  // 筆: 筆圧なし入力（マウス等）では入り抜きを自動で付ける
  if(o.k==="b"&&n>2&&!hasPress(o)){const w=o.w;
    for(let i=0;i<n;i++){const a=Math.min(1,S[i]/(w*1.6)),b=final?Math.min(1,(tot-S[i])/(w*2.2)):1;
      Wd[i]*=(.3+.7*a*a*(3-2*a))*(.1+.9*b*b*(3-2*b))}}
  for(let i=0;i<n;i++)if(Wd[i]<.7)Wd[i]=.7;
  return{n,X,Y,W:Wd,S,tot,seg,ds}}

// ---- 図形（リボン）生成 ----
var SCT=new Float64Array(0),SCU=new Float64Array(0);
function tangents(X,Y,i0,i1,own){const n=X.length;let tx,ty;
  if(own){tx=new Array(n);ty=new Array(n)}else{if(SCT.length<n){SCT=new Float64Array(n+1024);SCU=new Float64Array(n+1024)}tx=SCT;ty=SCU}
  let px=1,py=0;
  for(let i=i0;i<=i1;i++){const a=Math.max(0,i-3),b=Math.min(n-1,i+3);let dx=X[b]-X[a],dy=Y[b]-Y[a];const l=Math.hypot(dx,dy);
    if(l<1e-9){dx=px;dy=py}else{dx/=l;dy/=l}tx[i]=dx;ty[i]=dy;px=dx;py=dy}
  return[tx,ty]}
function capPts(p,cx,cy,r,nx,ny,tx,ty,a0,a1){const st=Math.max(3,Math.min(14,Math.ceil(r*.5)+3));
  for(let k=1;k<=st;k++){const f=a0+(a1-a0)*k/st,c=Math.cos(f),s=Math.sin(f);p.lineTo(cx+r*(c*nx+s*tx),cy+r*(c*ny+s*ty))}}
function circPath(p,cx,cy,r,nx,ny,tx,ty){const st=Math.max(8,Math.min(40,Math.ceil(r*.9)+8));
  p.moveTo(cx+r*nx,cy+r*ny);capPts(p,cx,cy,r,nx,ny,tx,ty,0,Math.PI*2*(st-1)/st);p.closePath()}
function ribbonPath(p,X,Y,W,i0,i1,cs,ce,ds){
  if(i1<i0)return;
  if(i1===i0){circPath(p,X[i0],Y[i0],W[i0]/2,0,1,1,0);return}
  const T=tangents(X,Y,i0,i1),tx=T[0],ty=T[1];
  for(let i=i0;i<=i1;i++){const r=W[i]/2,px=X[i]-ty[i]*r,py=Y[i]+tx[i]*r;if(i===i0)p.moveTo(px,py);else p.lineTo(px,py)}
  if(ce)capPts(p,X[i1],Y[i1],W[i1]/2,-ty[i1],tx[i1],tx[i1],ty[i1],0,Math.PI);
  for(let i=i1;i>=i0;i--){const r=W[i]/2;p.lineTo(X[i]+ty[i]*r,Y[i]-tx[i]*r)}
  if(cs)capPts(p,X[i0],Y[i0],W[i0]/2,-ty[i0],tx[i0],tx[i0],ty[i0],Math.PI,Math.PI*2);
  p.closePath();
  // 急カーブの内側で輪郭が裏返って穴があかないよう、円を足して和集合にする
  let last=-9;
  for(let i=i0+2;i<=i1-2;i++){const cr=tx[i-2]*ty[i+2]-ty[i-2]*tx[i+2],dt=tx[i-2]*tx[i+2]+ty[i-2]*ty[i+2];
    const k=Math.abs(Math.atan2(cr,dt))/(4*(ds||1));
    if(k*W[i]/2>.55&&i-last>2){circPath(p,X[i],Y[i],W[i]/2,-ty[i],tx[i],tx[i],ty[i]);last=i}}}

// ---- ストロークを ctx に描く（不透明のまま。不透明度は呼び出し側で1回だけ掛ける）----
function drawBrush(x,o,g,i0,i1,cs,ce){
  // 範囲[i0,i1]だけを描く。前後3サンプルの余白を含めて計算するので、区間をまたいでも形は全体描画と同じになる
  const n=g.n,A=Math.max(0,i0-7),Bn=Math.min(n-1,i1+7),len=Bn-A+1;
  const X=g.X.slice(A,Bn+1),Y=g.Y.slice(A,Bn+1),Wd=g.W.slice(A,Bn+1),S=g.S.slice(A,Bn+1);
  const j0=i0-A,j1=i1-A,rn=rng(hash32(o.id)),rgb=hexRgb(o.c),w0=o.w,ds=g.ds;
  const T=tangents(X,Y,0,len-1,true),tx=T[0],ty=T[1],dry=new Array(len);
  for(let i=0;i<len;i++){const pr=Wd[i]/w0;dry[i]=clamp((.25-pr)/.25,0,1)}
  // 芯（ぬりつぶし部分）。端は平らに終える
  const cw=Wd.map((w,i)=>Math.max(.7,w*.62*(1-.85*dry[i]))),pc=new Path2D();
  ribbonPath(pc,X,Y,cw,j0,j1,false,false,ds);x.globalAlpha=.97;x.fillStyle=shadeCss(rgb,0);x.fill(pc);
  // 毛先（スジ）
  const B=Math.max(9,Math.min(28,Math.round(w0*.8+7)));
  for(let j=0;j<B;j++){
    const u=clamp(((j+.5)/B)*2-1+(rn()-.5)*1.2/B,-1,1),al=.55+.4*rn(),dl=(rn()-.45)*.2,bw=(1.5/B)*(.75+.7*rn()),sd=(rn()*1e6)|0,Ls=9+rn()*14,wb=rn()*1e6|0;
    const BX=new Array(len),BY=new Array(len),BW=new Array(len),on=new Array(len),ed=Math.pow(Math.abs(u),4);
    for(let i=0;i<len;i++){const si=S[i],wob=(vnoise(wb,si/23)-.5)*Wd[i]*.07,off=u*Wd[i]*.5*.96+wob;
      BX[i]=X[i]-ty[i]*off;BY[i]=Y[i]+tx[i]*off;BW[i]=Math.max(.6,Wd[i]*bw);
      on[i]=vnoise(sd,si/Ls)>=dry[i]*.9+ed*.16}
    const pb=new Path2D();let a=-1;
    for(let i=0;i<=len;i++){if(i<len&&on[i]){if(a<0)a=i}else if(a>=0){
      const ra=a,rb=i-1,ca=Math.max(ra,j0),cb=Math.min(rb,j1);
      if(cb-ca>=2)ribbonPath(pb,BX,BY,BW,ca,cb,ra>=j0,rb<=j1,ds);a=-1}}
    x.globalAlpha=al;x.fillStyle=shadeCss(rgb,dl);x.fill(pb)}
  x.globalAlpha=1}
function drawStroke(x,o,g,i0,i1,cs,ce){
  if(i0===undefined){i0=0;i1=g.n-1;cs=true;ce=true}
  x.save();
  if(o.k==="b")drawBrush(x,o,g,i0,i1,cs,ce);
  else{const p=new Path2D();ribbonPath(p,g.X,g.Y,g.W,i0,i1,cs,ce,g.ds);
    if(o.k==="m"){const hh=hueOf(o.c),gr=x.createLinearGradient(0,0,GW,GH);[[0,75],[.25,50],[.5,85],[.75,48],[1,75]].forEach(([q,l])=>gr.addColorStop(q,"hsl("+hh+",100%,"+l+"%)"));x.fillStyle=gr;x.shadowColor="hsl("+hh+",100%,60%)";x.shadowBlur=12}
    else x.fillStyle=o.c;
    x.fill(p)}
  x.restore()}
function bboxOf(g,o){let a=1e9,b=1e9,c=-1e9,d=-1e9;
  for(let i=0;i<g.n;i++){const r=g.W[i]/2;if(g.X[i]-r<a)a=g.X[i]-r;if(g.Y[i]-r<b)b=g.Y[i]-r;if(g.X[i]+r>c)c=g.X[i]+r;if(g.Y[i]+r>d)d=g.Y[i]+r}
  const mg=o.k==="m"?40:4;a=Math.max(0,Math.floor(a-mg));b=Math.max(0,Math.floor(b-mg));c=Math.min(GW,Math.ceil(c+mg));d=Math.min(GH,Math.ceil(d+mg));
  return[a,b,Math.max(0,c-a),Math.max(0,d-b)]}

// ---- 確定描画 ----
function commitOp(o){
  const g=geoOf(o,true);if(!g)return;
  if(!SCR){SCR=document.createElement("canvas");SCR.width=GW;SCR.height=GH}
  const sx=SCR.getContext("2d"),bb=bboxOf(g,o);if(bb[2]<=0||bb[3]<=0)return;
  sx.clearRect(bb[0],bb[1],bb[2],bb[3]);drawStroke(sx,o,g);
  const lx=LX[o.l||0];lx.save();lx.globalAlpha=o.a;lx.drawImage(SCR,bb[0],bb[1],bb[2],bb[3],bb[0],bb[1],bb[2],bb[3]);lx.restore();
  sx.clearRect(bb[0],bb[1],bb[2],bb[3])}
// 消しゴム（上下層）: 透明にする。安定した区間だけ順に適用し、確定時に残りを適用
function eraseStep(o,final){
  // 固定長(K)の区間ごとに順に消す。区間の切れ目はサンプル番号で決まるので、
  // ライブ描画でも再描画(Undo/Redo・同期)でも同じ図形を同じ順に適用でき、結果がピクセル単位で一致する
  const g=geoOf(o,final);if(!g)return;
  const K=32,m=o.p.length>>1;let st=o._ei||0;
  const lim=final?g.n-1:(m>=3?g.seg[m-2]-28:0);
  const blk=(a,b)=>{const p=new Path2D();ribbonPath(p,g.X,g.Y,g.W,a,b,true,true,g.ds);
    const lx=LX[o.l];lx.save();lx.globalCompositeOperation="destination-out";lx.fillStyle="#000";lx.fill(p);lx.restore()};
  while(st+K<=lim){blk(st,st+K);st+=K}
  if(final){if(g.n===1){if(!o._ed){blk(0,0);o._ed=1}}else if(st<g.n-1){blk(st,g.n-1);st=g.n-1}}
  o._ei=st}

// ---- 描画中プレビュー（レイヤーの直上に重ねたキャンバス）----
function getPv(l,a){let pv=PVPOOL.pop();
  if(!pv){const c=document.createElement("canvas");c.width=GW;c.height=GH;c.className="ly lv";pv={c,x:c.getContext("2d")}}
  pv.c.dataset.l=l;pv.c.style.opacity=a;
  let ref=LC[l];while(ref.nextElementSibling&&ref.nextElementSibling.classList.contains("lv")&&+ref.nextElementSibling.dataset.l===l)ref=ref.nextElementSibling;
  ref.after(pv.c);return pv}
function putPv(pv){pv.x.clearRect(0,0,GW,GH);pv.c.remove();PVPOOL.push(pv)}
var FPOOL=[];
function getF(){let f=FPOOL.pop();if(!f){const c=document.createElement("canvas");c.width=GW;c.height=GH;f={c,x:c.getContext("2d")}}return f}
function putF(f){f.x.clearRect(0,0,GW,GH);FPOOL.push(f)}
function relLive(L){if(L.pv)putPv(L.pv);if(L.F)putF(L.F)}
function dropLive(){if(!LIVE)return;for(const id in LIVE)relLive(LIVE[id]);LIVE={}}
function liveTouch(o){
  if(o.u)return;let L=LIVE[o.id];
  if(!L){L=LIVE[o.id]={o,pv:(o.er&&o.l>0)?null:getPv(o.l||0,o.a),F:null,fz:0}}
  L.dirty=true;if(!PVRAF)PVRAF=requestAnimationFrame(pvFrame)}
function pvFrame(){PVRAF=0;for(const id in LIVE){const L=LIVE[id];if(!L.dirty)continue;L.dirty=false;paintLive(L)}}
// 描画中: 確定した区間は別キャンバスに1回だけ描いて固定し、毎フレームは末尾の短い区間だけ描き直す（長いストロークでも軽い）。
// 区間の継ぎ目は同じ形状を数サンプル重ねるので、つなぎ目の線は出ない。ペンを離すと全体を1つの図形として描き直す。
function paintLive(L){const o=L.o;
  if(!L.pv){eraseStep(o,false);return}
  const g=geoOf(o,false),x=L.pv.x;x.clearRect(0,0,GW,GH);if(!g)return;
  const SEC=o.k==="b"?96:o.k==="m"?600:300,OV=4,m=o.p.length>>1,lim=m>=3?g.seg[m-2]-28:0;
  while(L.fz+SEC<=lim){if(!L.F)L.F=getF();drawStroke(L.F.x,o,g,Math.max(0,L.fz-OV),L.fz+SEC,L.fz===0,false);L.fz+=SEC}
  if(L.F)x.drawImage(L.F.c,0,0);
  const i0=L.fz>0?Math.max(0,L.fz-OV):0;drawStroke(x,o,g,i0,g.n-1,i0===0,true)}
function finishStroke(o){
  const L=LIVE[o.id];delete LIVE[o.id];o._pred=null;o.live=false;
  if(!o.u&&o.p.length){if(o.er&&o.l>0)eraseStep(o,true);else commitOp(o)}
  if(L)relLive(L)}
// 全レイヤー（描画中のプレビュー込み）を ctx に合成（スナップショット用）
function drawAllLayers(x,w,h){document.querySelectorAll("#zin canvas").forEach(c=>{if(c===TC||c.width!==GW)return;const a=c.style.opacity===""?1:+c.style.opacity;x.save();x.globalAlpha=isFinite(a)?a:1;x.drawImage(c,0,0,w,h);x.restore()})}

// ---- 受信データの検査（他プレイヤーからの不正値で壊れないように）----
function cleanStroke(d){
  if(!d||typeof d!=="object"||typeof d.s!=="string"||!/^[A-Za-z0-9_-]{1,40}$/.test(d.s)||!Array.isArray(d.p))return null;
  const num=(v,a,b,df)=>{v=+v;return isFinite(v)?clamp(v,a,b):df};
  const r={s:d.s,c:/^#[0-9a-f]{6}$/i.test(d.c||"")?d.c:"#000000",w:num(d.w,.5,300,6),a:num(d.a,.05,1,1),y:clamp(d.y|0,0,2),er:d.er?1:0,
    k:/^[pmlebc]$/.test(d.k||"")?d.k:undefined,pa:d.pa==null?undefined:num(d.pa,0,1,1),ps:clamp(d.ps|0,0,10),e:d.e?1:0,p:[]};
  const n=Math.min(d.p.length>>1,3000);
  for(let i=0;i<n;i++){const x=+d.p[2*i],y=+d.p[2*i+1];if(!isFinite(x)||!isFinite(y))continue;r.p.push(clamp(x,-320,GW+320),clamp(y,-320,GH+320))}
  if(Array.isArray(d.q)&&d.q.length){r.q=[];for(let i=0;i<r.p.length>>1;i++)r.q.push(d.q[i]==null?0:num(d.q[i],.3,400,0))}
  return r}

// ---- ストローク記録（Undo/同期の単位）----
function opStroke(id,owner,d){let o=opMap[id];
  if(!o){o={t:"s",id,owner,c:d.c,w:d.w,a:d.a,l:d.y||0,er:d.er||0,k:d.k,pa:d.pa,ps:d.ps|0,p:[],q:[],u:false,live:true};opAdd(o)}
  else if(d.ps&&!o.ps)o.ps=d.ps|0;
  if(o.p.length<240000)for(let i=0;i<d.p.length;i+=2){o.p.push(d.p[i],d.p[i+1]);const q=d.q&&d.q[i/2];o.q.push(q?q:d.w||o.w)}
  if(d.e)finishStroke(o);else liveTouch(o);
  return o}
function replay(){dropLive();clearCv();
  for(const o of ops){if(o.u)continue;
    if(o.t==="s"&&o.p.length){
      if(o.er&&o.l>0){o._ei=0;o._ed=0}
      if(o.live)liveTouch(o);else if(o.er&&o.l>0)eraseStep(o,true);else commitOp(o)}
    else if(o.t==="s"&&o.live)liveTouch(o);
    else if(o.t==="f")fillAt(o.x,o.y,o.c,o.l,o.a);
    else if(o.t==="t")stampAt(o.x,o.y,o.w,o.c,o.l,o.a);
    else if(o.t==="c")clearLayer(o.l)}}
// ===== 描画エンジン v2（ここまで）=====
function undo(){if(!can())return;for(let i=ops.length-1;i>=0;i--){const o=ops[i];if(o.owner===me&&!o.u){o.u=true;redo.push(o.id);replay();room.emit("undo",{id:o.id});return}}}
function redoOp(){if(!can()||!redo.length)return;const id=redo.pop(),o=opMap[id];if(!o)return;o.u=false;replay();room.emit("redo",{id})}
// Ctrl/Meta の押下状態を自前で追跡（ペンタブのドライバは Ctrl を別イベントで送ったり、e.ctrlKey が立たないことがある）
let ctrlHeld=false,ctrlT=0;
const isCtlKey=e=>e.key==="Control"||e.key==="Meta"||e.code==="ControlLeft"||e.code==="ControlRight"||e.code==="MetaLeft"||e.code==="MetaRight"||e.keyCode===17||e.keyCode===91||e.keyCode===93||e.keyCode===224;
addEventListener("keydown",e=>{if(isCtlKey(e)){ctrlHeld=true;ctrlT=Date.now()}},true);
addEventListener("keyup",e=>{if(isCtlKey(e)){ctrlHeld=false;ctrlT=Date.now()}},true);
addEventListener("blur",()=>{ctrlHeld=false});
addEventListener("keydown",e=>{const a=document.activeElement||{},tg=a.tagName||"";
  if(tg==="TEXTAREA"||tg==="SELECT"||(tg==="INPUT"&&!/^(range|color|checkbox|button)$/.test(a.type||"")))return;
  const c=e.code||"",k=(e.key||"").toLowerCase(),kc=e.keyCode||e.which||0;
  if(k==="undo"){e.preventDefault();undo();return}if(k==="redo"){e.preventDefault();redoOp();return}
  // e.code が空のことがあるので、e.key / keyCode でも判定する
  const isZ=c==="KeyZ"||k==="z"||k==="\u001a"||kc===90,isY=c==="KeyY"||k==="y"||k==="\u0019"||kc===89;
  if(isZ||isY){const ctl=e.ctrlKey||e.metaKey||ctrlHeld||(Date.now()-ctrlT<350);
    if(ctl){e.preventDefault();if(isY||e.shiftKey)redoOp();else undo();return}}
  if(e.ctrlKey||e.metaKey)return;
  if(e.altKey)return;if(c==="KeyE"||k==="e"){tool="e";sync()}else if(c==="KeyB"||k==="b"){tool="p";sync()}});
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("button,label.tb")){tone(700,0,.06,.07,"square");if(navigator.vibrate)navigator.vibrate(12)}});
function hueOf(h){const c=parseInt(h.slice(1),16),r=(c>>16)/255,g=(c>>8&255)/255,b=(c&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<.08)return 60;let H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;H=Math.round(H*60);return H<0?H+360:H}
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
function rect(){return cvRect||(cvRect=cv.getBoundingClientRect())}
function pt(e){const r=rect();return[Math.max(0,Math.min(GW-1,Math.round((e.clientX-r.left)/r.width*GW))),Math.max(0,Math.min(GH-1,Math.round((e.clientY-r.top)/r.height*GH)))]}
function outside(e){const r=rect(),x=(e.clientX-r.left)/r.width*GW,y=(e.clientY-r.top)/r.height*GH;return x<0||y<0||x>GW-1||y>GH-1}
// ===== 入力側（手ぶれ補正・筆圧・予測・同期送信）=====
// ストロークの座標はキャンバスの外(±300px)まで許す。枠の外へ出ても1本の線のまま続き、戻ってきても別ストロークにならない
function ptf(e){const r=rect();return[Math.max(-300,Math.min(GW+300,(e.clientX-r.left)/r.width*GW)),Math.max(-300,Math.min(GH+300,(e.clientY-r.top)/r.height*GH))]}
function flush(end){if(!cur)return;
  if(cur.k!=="l"&&(buf.length||end)){const d={s:cur.s,c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,p:buf,e:end?1:0};
    if(cur.ps)d.ps=cur.ps;if(cur.qb&&cur.qb.some(v=>v!==cur.w))d.q=cur.qb.slice();cur.qb=[];buf=[];room.emit("stroke",d)}
  if(end){clearInterval(ft);cur=null}}
let ptDown=false;
function prW(e,c,pure){if(!pressOn||c.k==="l")return c.w;const p=e.pressure,real=e.pointerType==="pen"||(p>0&&p!==.5&&p!==1);if(!real)return c.w;if(!pure&&!pressSeen){pressSeen=true;if(window.pbSet)window.pbSet()}
  // 直近3点の中央値で突発的な外れ値を除き、時間(τ=55ms)ベースの指数平滑でなめらかにする（イベント間隔に左右されない）
  const raw=Math.max(p,.02),h=c.ph||(c.ph=[raw,raw,raw]),m3=[h[1],h[2],raw].sort((a,b)=>a-b)[1];
  const t=e.timeStamp||performance.now();let sp=c.sp==null?m3:c.sp;
  if(c.sp!=null){const dt=Math.max(1,Math.min(60,t-(c.spt||t)));sp=c.sp+(m3-c.sp)*(1-Math.exp(-dt/55))}
  if(!pure){c.sp=sp;c.spt=t;h[0]=h[1];h[1]=h[2];h[2]=raw}
  return Math.max(Math.min(c.w,.8),c.w*(.03+1.15*Math.pow(sp,1.7)))}
// 点を1つ追加（保存・送信バッファ・描画の3か所に同じ値を入れる。送る値と描く値を一致させる）
function addPt(x,y,w){const o=opMap[cur.s];if(!o)return;x=Math.round(x*10)/10;y=Math.round(y*10)/10;w=Math.round(w*10)/10;
  o.p.push(x,y);o.q.push(w);buf.push(x,y);cur.qb.push(w);liveTouch(o)}
function beginStroke(e,x,y){const s=style();cur={s:me+"-"+(++sid),k:tool,l:layer,er:tool==="e"?1:0,qb:[],sp:null,...s,st:(tool==="e"||tool==="l")?0:ENGK.stab,ps:(tool==="e"||tool==="l")?0:ENGK.post};
  if(tool==="l"){snap=LX[layer].getImageData(0,0,GW,GH);p0=[x,y];return}
  cur.sx=cur.rx=cur.lx=x;cur.sy=cur.ry=cur.ly=y;cur.f={x,y,v:0,t:e.timeStamp||performance.now()};
  const w0=prW(e,cur);cur.lw=w0;
  opStroke(cur.s,me,{c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:cur.er,k:cur.k,pa:cur.pa,ps:cur.ps,p:[],e:0});redo=[];
  addPt(x,y,w0);ft=setInterval(()=>flush(false),70)}
// 入力の位置フィルタ(One Euro): 止まっている/ゆっくりの時は強く(座標の1px刻みの量子化ノイズを除去)、速い時は弱く(遅れを出さない)
function oneEuro(c,x,y,t){let f=c.f;if(!f){c.f={x,y,v:0,t};return[x,y]}
  const dt=Math.max(1,Math.min(50,t-f.t));f.t=t;const sp=Math.hypot(x-f.x,y-f.y)/dt*1000;
  f.v+=(sp-f.v)*(1-Math.exp(-dt/80));
  const fc=3.5+.05*f.v,a=1-Math.exp(-2*Math.PI*fc*dt/1000);f.x+=(x-f.x)*a;f.y+=(y-f.y)*a;return[f.x,f.y]}
// 手ぶれ補正（リアルタイム・スライダー）: 紐で引きずる＋軽い平滑。0でも上の位置フィルタは常にかかる
function strokeMove(ev){const f=ptf(ev),x=f[0],y=f[1];cur.lx=x;cur.ly=y;const w=prW(ev,cur);cur.lw=w;
  const e1=oneEuro(cur,x,y,ev.timeStamp||performance.now());let px=e1[0],py=e1[1];
  if(cur.st>0){const R=cur.st*1.1/zm,dx=px-cur.rx,dy=py-cur.ry,d=Math.hypot(dx,dy);if(d>R){const k=(d-R)/d;cur.rx+=dx*k;cur.ry+=dy*k}
    const a=1/(1+cur.st*.25);cur.sx+=(cur.rx-cur.sx)*a;cur.sy+=(cur.ry-cur.sy)*a;px=cur.sx;py=cur.sy}
  else{cur.sx=px;cur.sy=py}
  const o=opMap[cur.s];if(!o)return;const n=o.p.length,md=cur.st>0?.6:.3;
  if(n&&Math.hypot(o.p[n-2]-px,o.p[n-1]-py)<md)return;
  addPt(px,py,w);if(buf.length>300)flush(false)}
// 予測点は外れた時にペン先がバタつくため使用しない
function strokePredict(e){}

// キャンバス/スタンプ上の長押しで「画像をコピー」等のメニューが出ないようにする
["contextmenu","dragstart","selectstart"].forEach(t=>{["#stage","#skr"].forEach(q=>{const el=document.querySelector(q);if(el)el.addEventListener(t,ev=>ev.preventDefault())})});

// ポインタを見失った(キャプチャが外れた)ときもストロークを確定する
cv.addEventListener("lostpointercapture",()=>{if(cur&&ptDown){ptDown=false;endStroke()}});
function style(){const a=+$("#ra").value/100;
  if(tool==="m")return{c:col,w:W.m,a:a*.5};
  if(tool==="e")return{c:"#ffffff",w:W.e,a:1};
  return{c:col,w:W[tool]!=null?W[tool]:W.p,a:a}}
cv.addEventListener("pointerdown",e=>{cvRect=null;if(!can())return;if(tool==="h"){pan={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);return}const[x,y]=pt(e);
  if(tool==="t"){const w=W.t*4,al=+$("#ra").value/100,id=me+"-t"+(++sid);opAdd({t:"t",id,owner:me,x,y,w,c:col,l:layer,a:al,u:false});redo=[];stampAt(x,y,w,col,layer,al);room.emit("stamp",{x,y,w,c:col,l:layer,a:al,id});return}
  if(tool==="f"){const al=+$("#ra").value/100,id=me+"-f"+(++sid);opAdd({t:"f",id,owner:me,x,y,c:col,l:layer,a:al,u:false});redo=[];fillAt(x,y,col,layer,al);room.emit("fill",{x,y,c:col,l:layer,a:al,id});return}
  cv.setPointerCapture(e.pointerId);ptDown=true;{const f=ptf(e);beginStroke(e,f[0],f[1])}});
cv.addEventListener("pointermove",e=>{if(pan){zx+=e.clientX-pan.x;zy+=e.clientY-pan.y;pan={x:e.clientX,y:e.clientY};applyZ();return}if(!ptDown)return;
  if(!can()){ptDown=false;return}
  const list=(e.getCoalescedEvents&&e.getCoalescedEvents().length)?e.getCoalescedEvents():[e];
  for(const ev of list){
    if(outside(ev)){if(cur&&cur.k==="l")endStroke();if(!cur||cur.k==="l")continue}
    const[x,y]=pt(ev);
    if(!cur){if(tool!=="l"){const f=ptf(ev);beginStroke(ev,f[0],f[1])}continue}
    if(cur.k==="l"){const lx=LX[cur.l];lx.putImageData(snap,0,0);lx.save();lx.globalAlpha=cur.a;lx.strokeStyle=cur.c;lx.lineWidth=cur.w;lx.lineCap="round";lx.beginPath();lx.moveTo(p0[0],p0[1]);lx.lineTo(x,y);lx.stroke();lx.restore();cur.lq=[x,y];continue}
    strokeMove(ev)}strokePredict(e)});
function endStroke(){if(!cur)return;
  if(cur.k==="l"){if(cur.lq){LX[cur.l].putImageData(snap,0,0);const d={s:cur.s,c:cur.c,w:cur.w,a:cur.a,y:cur.l,er:0,k:"l",p:[p0[0],p0[1],cur.lq[0],cur.lq[1]],e:1};opStroke(cur.s,me,d);redo=[];room.emit("stroke",d)}cur=null;return}
  const o=opMap[cur.s];
  // 手ぶれ補正の「遅れ」を、ペン先の最終位置まで追いつかせる
  if(o){const dx=cur.lx-cur.sx,dy=cur.ly-cur.sy,dd=Math.hypot(dx,dy);if(dd>.05){const n=Math.max(1,Math.min(80,Math.ceil(dd/1.5)));for(let i=1;i<=n;i++)addPt(cur.sx+dx*i/n,cur.sy+dy*i/n,cur.lw)}}
  if(o)o._pred=null;
  flush(true);if(o)finishStroke(o)}
["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,()=>{pan=null;ptDown=false;endStroke()}));

(function(){const d=document.createElement("div");d.className="sl";d.innerHTML='手ぶれ補正<input type="range" id="engStab" min="0" max="10" step="1" style="max-width:110px"><b id="engStabV" style="min-width:1.4em"></b>描画後補正<input type="range" id="engPost" min="0" max="10" step="1" style="max-width:110px"><b id="engPostV" style="min-width:1.4em"></b>';$("#tools").appendChild(d);
  const bind=(id,k,ls)=>{const r=$("#"+id),v=$("#"+id+"V");r.value=ENGK[k];v.textContent=ENGK[k];r.addEventListener("input",()=>{ENGK[k]=+r.value;v.textContent=r.value;try{localStorage.setItem(ls,r.value)}catch(e){}})};
  bind("engStab","stab","oek-stab");bind("engPost","post","oek-post")})();
// 他の人のカーソル名
const curEls={};
function curLabel(peer,d){if(!showNames)return;const n=d.p.length;if(!n)return;const x=d.p[n-2],y=d.p[n-1];let c=curEls[peer];
  if(!c){const el=document.createElement("div");el.className="cur";$("#zin").appendChild(el);c=curEls[peer]={el,t:0}}
  c.el.textContent=nameOf(peer);c.el.style.left=(x/GW*100)+"%";c.el.style.top=(y/GH*100)+"%";c.el.style.display="block";clearTimeout(c.t);c.t=setTimeout(()=>{c.el.style.display="none"},1500)}
// 太さ・濃さ（スライダーと数値）
const wtool=()=>W[tool]!=null?tool:"p";
$("#rw").addEventListener("input",e=>{W[wtool()]=t2w(+e.target.value);$("#rwn").value=W[wtool()]});
$("#rwn").addEventListener("input",e=>{let v=+e.target.value;if(!(v>0))return;v=Math.min(300,Math.max(.5,v));W[wtool()]=v;$("#rw").value=w2t(v)});
$("#ra").addEventListener("input",e=>{$("#ran").value=e.target.value});
$("#ran").addEventListener("input",e=>{let v=+e.target.value;if(!(v>0))return;v=Math.min(100,Math.max(10,v));$("#ra").value=v});
// 画面にちょうど収める
function fitStage(){const st=$("#stage"),dk=$("#dock"),rt=$("#right");cvRect=null;
  if(!(S&&(S.ph==="draw"||S.ph==="reveal"||S.ph==="zi"||S.ph==="es"||S.ph==="wd"||S.ph==="wf"||S.ph==="fm"))){st.style.maxWidth="";rt.style.height="";return}
  const top=st.getBoundingClientRect().top+scrollY;
  const avail=innerHeight-top-dk.offsetHeight-6;st.style.maxWidth=Math.max(260,avail*1.5)+"px";
  rt.style.height=innerWidth>=820?st.offsetHeight+"px":""}
addEventListener("resize",()=>{cvRect=null;if(room)fitStage()});addEventListener("scroll",()=>{cvRect=null},true);
// 上のボタン
$("#pt").onclick=()=>{plsOff=!plsOff;$("#pt").textContent="👥アバター:"+(plsOff?"OFF":"ON");render()};
$("#sk").onclick=()=>{skipMe=!skipMe;$("#sk").textContent="🚽描き手拒否:"+(skipMe?"ON":"OFF");room.presence({skip:skipMe})};
$("#nmT").onclick=()=>{showNames=!showNames;$("#nmT").textContent="🏷名前:"+(showNames?"ON":"OFF");if(!showNames)Object.values(curEls).forEach(c=>c.el.style.display="none")};
$("#rr").onclick=()=>room.emit("reroll");
$("#stm").onchange=()=>{if(isHost&&H){H.stream=$("#stm").checked;bc()}};
$("#ts").onchange=()=>{if(isHost&&H){H.test=$("#ts").checked;bc()}};
$("#gp").onchange=()=>{if(isHost&&H){H.noP=!$("#gp").checked;bc()}};$("#gl").onchange=()=>{if(isHost&&H){H.noL=!$("#gl").checked;bc()}};
$("#md").onchange=e=>{if(isHost&&H){H.mode=e.target.value;bc()}};
$("#otb").onclick=()=>{if(!isHost||H.ph!=="lobby")return;const to=$("#ots").value;if(!to||to===me)return;
  room.emit("newhost",{to,sc:H.sc,pool:H.pool,only:H.only,time:H.time,mode:H.mode,noP:H.noP,noL:H.noL,test:H.test,stream:H.stream});clearInterval(beatT);xfer=to;isHost=false;hostPeer=to;H=null;addChat({sys:"🔑 オーナーを譲りました。"});render()};

$("#rkb").onclick=()=>{rkRender();rkSync(false);$("#rkov").hidden=false};
$("#rkx").onclick=()=>{$("#rkov").hidden=true};
$("#rkov").addEventListener("click",e=>{if(e.target.id==="rkov")$("#rkov").hidden=true});
rkLoad();rkRender();rkSync(true);
wallLoad();wallRender();wallSync();let wrT=0;addEventListener("resize",()=>{clearTimeout(wrT);wrT=setTimeout(wallRender,250)});
</script></body></html>
`;
const fs=require("fs"),path=require("path");
const BF=path.join(__dirname,"blackout.mp3");
const WF=path.join(__dirname,"wall.json");let WALL=[];
try{WALL=JSON.parse(fs.readFileSync(WF,"utf8")).filter(x=>x&&/^[a-z0-9]{6,20}$/.test(x.id)&&typeof x.d==="string"&&x.d.startsWith("data:image/jpeg;base64,")&&x.d.length<140000).slice(-100)}catch(e){}
const RF=path.join(__dirname,"rank.json");const RANK_EPOCH=2;let RANK={score:[],streak:[],epoch:RANK_EPOCH};
function rkClean(a){return (Array.isArray(a)?a:[]).filter(x=>x&&typeof x.n==="string"&&Number.isFinite(+x.v)).slice(0,20).map(x=>({n:x.n.slice(0,12),av:Math.max(0,Math.min(16,Math.floor(+x.av||0))),v:Math.min(1e9,Math.max(0,Math.floor(+x.v))),t:Math.floor(+x.t||0)}))}
function rkMerge(a,b){const m=new Map();[...a,...b].forEach(x=>{if(!m.has(x.n)||m.get(x.n).v<x.v)m.set(x.n,x)});return [...m.values()].sort((p,q)=>q.v-p.v).slice(0,5)}
try{const j=JSON.parse(fs.readFileSync(RF,"utf8"));if((j.epoch|0)===RANK_EPOCH)RANK={score:rkMerge([],rkClean(j.score)),streak:rkMerge([],rkClean(j.streak)),epoch:RANK_EPOCH}}catch(e){}
const server=http.createServer((q,r)=>{
  if(q.url.split("?")[0]==="/blackout.mp3"){if(!fs.existsSync(BF)){r.writeHead(404);return r.end()}const b=fs.readFileSync(BF);r.writeHead(200,{"Content-Type":"audio/mpeg","Content-Length":b.length});return r.end(b)}
  const pu=q.url.split("?")[0];
  if(pu==="/wall.json"){r.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"});return r.end(JSON.stringify(WALL.map(x=>({id:x.id,t:x.t}))))}
  const wm=/^\/wall\/([a-z0-9]{6,20})\.jpg$/.exec(pu);
  if(wm){const x=WALL.find(y=>y.id===wm[1]);if(!x){r.writeHead(404);return r.end()}const bf=Buffer.from(x.d.split(",")[1],"base64");r.writeHead(200,{"Content-Type":"image/jpeg","Content-Length":bf.length,"Cache-Control":"max-age=31536000, immutable"});return r.end(bf)}
  if(pu==="/wall"&&q.method==="POST"){let bd="";q.on("data",c=>{bd+=c;if(bd.length>200000)q.destroy()});q.on("end",()=>{try{const j=JSON.parse(bd);if(/^[a-z0-9]{6,20}$/.test(j.id)&&typeof j.d==="string"&&j.d.startsWith("data:image/jpeg;base64,")&&j.d.length<140000&&!WALL.some(y=>y.id===j.id)){WALL.push({id:j.id,t:Math.floor(+j.t||Date.now()),d:j.d});WALL.sort((p,q2)=>p.t-q2.t);WALL=WALL.slice(-100);try{fs.writeFileSync(WF,JSON.stringify(WALL))}catch(e){}}}catch(e){}r.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"});r.end("{\"ok\":true}")});return}
  if(pu==="/rank.json"){r.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"});return r.end(JSON.stringify(RANK))}
  if(pu==="/rank"&&q.method==="POST"){let b="";q.on("data",c=>{b+=c;if(b.length>8000)q.destroy()});q.on("end",()=>{try{const j=JSON.parse(b);if((j.epoch|0)===RANK_EPOCH){RANK.score=rkMerge(RANK.score,rkClean(j.score));RANK.streak=rkMerge(RANK.streak,rkClean(j.streak));try{fs.writeFileSync(RF,JSON.stringify(RANK))}catch(e){}}}catch(e){}r.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"});r.end(JSON.stringify(RANK))});return}if(/^\/(bgm[123]\.mp3|extra\.mp4|intro\.mp4|stamp\.png|femme_cups\.jpg|femme_normal\.mp4|femme_chaos\.mp4|chaos\.txt|words\.txt|allgood\.mp4|start\.mp3|ogp\.jpg|myturn\.mp3|cr(0[1-9]|1[0-9])\.mp4|cr20\.mp3|ci[1-8]\.(?:jpg|png|gif)|stk[1-5]\.png)$/.test(pu)){const f=path.join(__dirname,pu.slice(1));
    if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
    const ct=pu.endsWith(".mp4")?"video/mp4":pu.endsWith(".txt")?"text/plain; charset=utf-8":pu.endsWith(".jpg")?"image/jpeg":pu.endsWith(".png")?"image/png":pu.endsWith(".gif")?"image/gif":"audio/mpeg",b=fs.readFileSync(f),m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||"");
    if(m){const st=m[1]?+m[1]:0,en=m[2]?Math.min(+m[2],b.length-1):b.length-1;
      r.writeHead(206,{"Content-Type":ct,"Accept-Ranges":"bytes","Content-Range":"bytes "+st+"-"+en+"/"+b.length,"Content-Length":en-st+1});return r.end(b.slice(st,en+1))}
    r.writeHead(200,{"Content-Type":ct,"Accept-Ranges":"bytes","Content-Length":b.length});return r.end(b)}
  if(/^\/av([1-9]|1[0-6])\.jpg$/.test(pu)){const f=path.join(__dirname,pu.slice(1));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}const b=fs.readFileSync(f);r.writeHead(200,{"Content-Type":"image/jpeg","Content-Length":b.length,"Cache-Control":"max-age=300"});return r.end(b)}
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
