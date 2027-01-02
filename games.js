// ByteBuddies game zone. Stars are for fun and stay on this device; they are not CA scores.
(() => {
// week: [left basket, right basket, left items, right items]
const SORT = window.BB5?window.BB5.SORT:{
"1-1":["Digital","Not digital","Laptop;Smart watch;Mobile phone","Broom;Chair;Exercise book"],
"1-2":["Long ago","Today","Abacus;Room-sized computer;Counting stones","Tablet;Smart watch;Mobile phone"],
"1-3":["Lets you put things in","Gives things out","Keyboard;Mouse;Microphone","Monitor;Speaker;Screen"],
"1-4":["Input device","Output device","Scanner;Mouse;Webcam","Printer;Projector;Speaker"],
"1-5":["Letter or number key","Other key","A;7;M","Enter;Shift;F5"],
"1-6":["Part of a mouse","Mouse action","Left button;Right button;Wheel","Click;Drag;Point"],
"1-7":["Soft copy","Hard copy","Picture on a monitor;Slide on a wall;Text on a screen","Printed letter;Plotted map;Printed photo"],
"1-8":["Customising","Not customising","Change wallpaper;Pick a theme;Make text bigger","Charge the phone;Make a call;Switch off"],
"1-9":["File","Folder or action","My poem;A photo;A song","Folder called Class 4;Rename;Delete"],
"1-10":["Inside the computer","Can be removed","Hard disk;Internal SSD;Built-in storage","USB drive;SD card;External disk"],
"2-1":["Good for MS Word","Not for MS Word","Write a letter;Type a story;Make a title bold","Make a phone call;Charge a battery;Boil water"],
"2-2":["PowerPoint","Not PowerPoint","Slide;Layout;Slide show","Broom;Socket;Football"],
"2-3":["Cell name","Formula","A1;B2;C7","=SUM(B2:B5);=A1+A2;=B1-B2"],
"2-4":["Strong password","Weak password","Lion$Sings42!;Rain!Goat7drum;Kite#22Moon","12345;password;abc"],
"2-5":["Safe","Not safe","Ask a trusted adult;Use approved sites;Be kind","Share your address;Meet a stranger;Send your photo to strangers"],
"2-6":["Warning sign","Looks normal","You won a prize, click now!;Send your PIN today;Strange link","Teacher shares homework in class;A note from your school library;Mum says dinner is ready"],
"2-7":["Kind online","Cyberbullying","Say well done;Help a classmate;Ask before sharing","Send insults;Spread lies;Leave someone out on purpose"],
"2-8":["Includes everyone","Leaves people out","Add alt text;Add captions;Use large clear text","Tiny pale text;Sound with no captions;Mocking someone"],
"2-9":["Programming tool","Not a programming tool","Scratch;PictoBlox;Blockly","Calendar;Calculator;Camera"],
"2-10":["In Scratch","Not in Scratch","Sprite;Stage;Block Palette","Spoon;Ruler;Bucket"],
"3-1":["Right order","Wrong order","Socks then shoes;Wake then dress;Open book then read","Shoes then socks;Eat then cook;Harvest then plant"],
"3-2":["In a game environment","Not in the game","Backdrop;Sprite;Stage","Your chair;Your school bag;A real spoon"],
"3-3":["Do first: plan","Do later: build","Choose the place;Decide who is in it;Sketch on paper","Paint the backdrop;Add the sprite;Save the project"],
"3-4":["Pen block","Other block","pen down;pen up;erase all","say Hello;play sound;next costume"],
"3-5":["Robot","Not a robot","Factory robot arm;Robot vacuum cleaner;Toy robot dog","Hammer;Table;Bucket"],
"3-6":["Gives output","Senses or powers","LED;Buzzer;Motor","Sensor;Battery;Button"],
"3-7":["Robot car should","Robot car should not","Stop near a wall;Turn away from a box;Follow its program","Crash into a chair;Drive down stairs;Ignore its sensor"],
"3-8":["Starts a script","Does an action","when flag clicked;when key pressed;when sprite clicked","move 10 steps;say Hello;turn 15 degrees"],
"3-9":["Changes in a game","Stays the same","Score;Lives;Fruit position","The game's name;The rules;The backdrop"],
"3-10":["Uses AI","Does not use AI","Face detection;Voice assistant;Photo that finds faces","Broom;Wall clock;Wooden ruler"]
};
const WEEK1 = {words:[["Device","a tool made to do a job"],["Store","to keep something for later"]],
  prac:["Receive the picture","Use the picture","Store the picture","Show the picture"],
  quiz:[["Which one is a digital device?",["Broom","Smart watch","Chair"],1],["Which can you use to call your uncle?",["Mobile phone","Exercise book","Bucket"],0],["A digital device is",["a wooden tool","a kind of chair","an electronic tool"],2]]};
const KEY=window.BB5?"bb-stars5":"bb-stars",GAMES=[["sort","Sort it"],["word","Word builder"],["order","Step order"],["quiz","Quiz quest"]];
let S={},mute=false;
try{S=JSON.parse(localStorage.getItem(KEY))||{};mute=localStorage.getItem(KEY+"-mute")==="1"}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem(KEY+"-mute",mute?"1":"0")}catch(e){}};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const btn=(cls,text,fn)=>{const b=el("button",cls,text);b.type="button";b.onclick=fn;return b};
const mix=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}return r};
const count=k=>Object.keys(S[k]||{}).length;
const total=()=>Object.keys(SORT).reduce((n,k)=>n+count(k),0);
const rank=n=>n>=100?"ByteMaster":n>=60?"Champion":n>=20?"Explorer":"Starter";
let ac;
function beep(good){if(mute)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();(good?[660,880]:[200]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+i*.12);o.stop(ac.currentTime+i*.12+.11)})}catch(e){}}
function party(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const box=el("div","bb-party");box.setAttribute("aria-hidden","true");for(let i=0;i<40;i++){const p=el("i","",mix(["⭐","🎉","✨","🎈"])[0]);p.style.left=Math.random()*100+"%";p.style.animationDelay=Math.random()*.5+"s";box.append(p)}document.body.append(box);setTimeout(()=>box.remove(),2600)}
const wrong=(b,msg)=>{beep(false);b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");msg.textContent="Oops! Try again."};
const play={
 sort(stage,d,k,win){const [l,r,a,b]=SORT[k],items=mix([...a.split(";").map(x=>[x,0]),...b.split(";").map(x=>[x,1])]);let i=0;
  const n=el("p"),card=el("div","bb-card"),msg=el("p","bb-msg"),row=el("div","bb-row");msg.setAttribute("role","status");
  const show=()=>{n.textContent=`Card ${i+1} of ${items.length}: which basket?`;card.textContent=items[i][0]};
  [l,r].forEach((name,side)=>{const x=btn("bb-basket","🧺 "+name,()=>{if(i>=items.length)return;if(items[i][1]!==side)return wrong(x,msg);beep(true);msg.textContent="Yes!";if(++i<items.length)show();else win()});row.append(x)});
  show();stage.append(n,card,row,msg)},
 word(stage,d,k,win){let w=0;const next=()=>{stage.textContent="";const [term,meaning]=d.words[w],letters=[...term].filter(c=>c!==" ");let pos=0;
   const ans=el("div","bb-card"),msg=el("p","bb-msg"),row=el("div","bb-row");msg.setAttribute("role","status");
   const draw=()=>{let n=0;ans.textContent=[...term].map(c=>c===" "?"\u00a0\u00a0":n++<pos?c:"_").join(" ")};
   let tiles=mix(letters);if(tiles.join("")===letters.join(""))tiles.reverse();
   tiles.forEach(c=>{const t=btn("bb-tile",c.toUpperCase(),()=>{if(c.toLowerCase()!==letters[pos].toLowerCase())return wrong(t,msg);t.disabled=true;pos++;beep(true);msg.textContent="";draw();if(pos===letters.length){if(++w<d.words.length){msg.textContent="Great! Next word…";setTimeout(next,900)}else win()}});row.append(t)});
   draw();stage.append(el("p","",`Word ${w+1} of ${d.words.length}. Clue: ${meaning}`),ans,row,msg)};next()},
 order(stage,d,k,win){let pos=0;const list=el("ol","bb-done"),msg=el("p","bb-msg"),row=el("div","bb-col");msg.setAttribute("role","status");
  let steps=mix(d.prac);if(steps.join()===d.prac.join())steps.reverse();
  steps.forEach(s=>{const b=btn("bb-step",s,()=>{if(s!==d.prac[pos])return wrong(b,msg);pos++;beep(true);msg.textContent="";list.append(el("li","",s));b.remove();if(pos===d.prac.length)win()});row.append(b)});
  stage.append(el("p","","Tap the steps in the order you learned them."),list,row,msg)},
 quiz(stage,d,k,win){let i=0,hearts=3;const next=()=>{stage.textContent="";const [q,opts,c]=d.quiz[i],msg=el("p","bb-msg"),row=el("div","bb-col");msg.setAttribute("role","status");
   const h=el("p","bb-hearts","❤️".repeat(hearts)+"🤍".repeat(3-hearts));h.setAttribute("aria-label",hearts+" hearts left");
   opts.forEach((o,j)=>{const b=btn("bb-step",o,()=>{if(j===c){beep(true);if(++i<d.quiz.length)next();else win()}else{hearts--;b.disabled=true;wrong(b,msg);h.textContent="❤️".repeat(hearts)+"🤍".repeat(3-hearts);h.setAttribute("aria-label",hearts+" hearts left");if(!hearts){stage.textContent="";stage.append(el("p","bb-msg","Out of hearts! Read the lesson again, then retry."),btn("btn","Try again",()=>{i=0;hearts=3;next()}))}}});row.append(b)});
   stage.append(h,el("h3","",`Question ${i+1}: ${q}`),row,msg)};next()}
};
function data(k){return k==="1-1"&&!window.BB5?WEEK1:TOPICS[k]}
function zone(k){const d=data(k),box=el("div","card bb-zone");box.dataset.k=k;
 const head=el("h2","","🎮 Game zone"),stars=el("p","bb-stars"),tabs=el("div","bb-row"),stage=el("div","bb-stage");
 const sound=btn("bb-sound","",()=>{mute=!mute;save();label()}),label=()=>{sound.textContent=mute?"🔇 Sound off":"🔊 Sound on"};label();
 const draw=()=>{const n=count(k);stars.textContent="★".repeat(n)+"☆".repeat(4-n)+(n===4?"  Week badge won! 🏅":"  Win all 4 games for the week badge.");
   [...tabs.children].forEach(t=>t.textContent=((S[k]||{})[t.dataset.g]?"✅ ":"")+GAMES.find(g=>g[0]===t.dataset.g)[1])};
 const start=g=>{[...tabs.children].forEach(t=>t.setAttribute("aria-pressed",t.dataset.g===g));stage.textContent="";
   play[g](stage,d,k,()=>{(S[k]=S[k]||{})[g]=1;save();beep(true);party();draw();hud();stage.textContent="";
     stage.append(el("p","bb-win",count(k)===4?"🏅 Brilliant! You earned the week badge.":"⭐ You won a star!"),btn("btn alt","Play again",()=>start(g)));
     const todo=GAMES.find(x=>!S[k][x[0]]);if(todo)stage.append(btn("btn","Next game: "+todo[1],()=>start(todo[0])))})};
 GAMES.forEach(([g])=>{const t=btn("bb-tab","",()=>start(g));t.dataset.g=g;t.setAttribute("aria-pressed","false");tabs.append(t)});
 stage.append(el("p","","Pick a game to start."));box.append(head,stars,tabs,stage,sound);draw();return box}
function hud(){const toc=document.getElementById("toc");if(!toc)return;let h=document.getElementById("bb-hud");
 if(!h){h=el("div","card");h.id="bb-hud";toc.parentNode.insertBefore(h,toc)}
 const n=total();h.textContent="";h.append(el("h3","",`⭐ ${n} of 120 stars · Rank: ${rank(n)}`));
 const m=el("progress");m.max=120;m.value=n;m.setAttribute("aria-label","Stars collected");h.append(m);
 const badges=[1,2,3].map(t=>{const got=Array.from({length:10},(_,i)=>count(`${t}-${i+1}`)).reduce((a,b)=>a+b,0);return `Term ${t}: ${got===40?"🏆 complete":got+"/40"}`}).join("   ");
 h.append(el("p","",badges),el("p","","Stars are saved on this device only. They are not test scores."),
   btn("bb-sound","Reset stars",()=>{if(confirm("Clear all stars on this device?")){S={};save();hud();document.querySelectorAll(".bb-zone").forEach(z=>z.replaceWith(zone(z.dataset.k)))}}));
 toc.querySelectorAll("button[data-k],button[data-v],button[data-show]").forEach(b=>{const k=b.dataset.k||"1-1";let s=b.parentNode.querySelector(".bb-mini");if(!s){s=el("span","bb-mini");b.parentNode.append(s)}s.textContent=count(k)?" "+"★".repeat(count(k)):""})}
function jump(h1,box){if(!h1)return;h1.after(btn("btn bb-jump","🎮 Play this week's games",()=>box.scrollIntoView({behavior:"smooth"})))}
const css=el("style");css.textContent=`
.bb-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;justify-content:center}.bb-col{display:grid;gap:8px}
.bb-zone{border:3px solid #f4b41a}.bb-zone button,.bb-sound{font:inherit;cursor:pointer;min-height:44px;border:2px solid #1c2a6b;border-radius:14px;background:#fff;color:#14204d;padding:8px 14px}
.bb-zone button.btn{background:#1c2a6b;color:#fff;margin:4px}.bb-zone button.btn.alt{background:#fff;color:#1c2a6b}.bb-zone button[aria-pressed=true]{background:#1c2a6b;color:#fff}
.bb-zone button:disabled{opacity:.35}.bb-stars{font-size:1.3rem;color:#a86b00}.bb-card{font-size:1.5rem;font-weight:700;text-align:center;border:3px dashed #1c2a6b;border-radius:16px;padding:20px;margin:10px 0;overflow-wrap:anywhere;color:#14204d}
.bb-zone button.bb-basket{flex:1 1 130px;background:#fdf0c8;font-weight:700;min-height:80px}.bb-zone button.bb-tile{min-width:48px;font-weight:700;font-size:1.2rem;background:#fdf0c8}
.bb-zone button.bb-step{text-align:left}.bb-msg,.bb-win{font-weight:700;min-height:1.5em;text-align:center}.bb-win{font-size:1.4rem}.bb-hearts{text-align:center;font-size:1.4rem}
.bb-jump{margin-bottom:12px}#bb-hud progress{width:100%;height:18px}.bb-mini{color:#a86b00}
.shake{animation:bbshake .3s}@keyframes bbshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.bb-party{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:99}.bb-party i{position:absolute;top:-40px;font-style:normal;font-size:1.6rem;animation:bbfall 2s ease-in forwards}@keyframes bbfall{to{transform:translateY(110vh) rotate(360deg)}}`;
document.head.append(css);
const topicBox=document.getElementById("topic"),learn=document.getElementById("learn");
function addTopic(){if(!topicBox||!topicBox.firstElementChild||topicBox.querySelector(".bb-zone"))return;const box=zone(cur);topicBox.insertBefore(box,topicBox.lastElementChild);jump(topicBox.querySelector("h1"),box)}
if(topicBox){new MutationObserver(addTopic).observe(topicBox,{childList:true});addTopic()}
if(learn){const box=zone("1-1");(learn.querySelector(".wrap")||learn).append(box);jump(learn.querySelector("h1"),box)}
hud();
})();
