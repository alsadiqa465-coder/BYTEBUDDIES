// Each class keeps its own look. The class pages set it; the shared pages remember the last one chosen.
(() => {
const page=location.pathname.split("/").pop();let y="4";
try{y=localStorage.getItem("bb-year")||"4"}catch(e){}
if(page==="basic4.html")y="4";if(page==="basic5.html")y="5";
try{localStorage.setItem("bb-year",y)}catch(e){}
if(y==="5"){document.body.classList.add("y5");const f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&display=swap";document.head.append(f);
 document.querySelectorAll('header nav a[href^="basic4.html"]').forEach(a=>a.setAttribute("href",a.getAttribute("href").replace("basic4.html#learn","basic5.html#t-1-1").replace("basic4.html","basic5.html")))}
const logo=document.querySelector("header .logo");
if(logo){const a=document.createElement("a");a.className="bb-class";a.href="index.html#classes";a.textContent="Primary "+y+" ⇄";a.setAttribute("aria-label","Primary "+y+". Change class");logo.after(a)}
})();
// Navigation bar and 3D scroll effects. Motion is switched off for people who ask their device to reduce it.
(() => {
const css=document.createElement("style");css.textContent=`
html{scroll-behavior:smooth}
header{position:sticky;top:0;z-index:80;transition:box-shadow .25s;border-bottom-width:4px!important}
header.scrolled{box-shadow:0 10px 28px #0b123855}
header .bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;padding-top:8px;padding-bottom:10px}
header .logo{transition:font-size .25s}header.scrolled .logo{font-size:1.05rem}
header nav{display:flex;flex-wrap:nowrap;gap:4px;padding:5px;border-radius:20px;background:#ffffff1f;border:1px solid #ffffff3d;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:inset 0 1px 0 #ffffff33,0 6px 16px #0004;max-width:100%}
header nav a,header nav button{display:flex;flex:1 1 auto;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:48px;min-width:60px;padding:4px 9px;border:0;border-radius:15px;background:transparent;color:#fff;text-decoration:none;font:600 .72rem var(--head);line-height:1.15;text-align:center;transition:transform .15s,background .2s}
header nav a::before,header nav button::before{content:attr(data-icon);font-size:1.15rem}
header nav a:hover,header nav button:hover{background:#ffffff26;transform:translateY(-2px)}
header nav [aria-current=page],header nav button[aria-pressed=true]{background:linear-gradient(#ffd768,#f4b41a);color:#14193d;box-shadow:0 4px 0 #a97400,0 8px 14px #0005;transform:translateY(-2px)}
header.scrolled nav a::before,header.scrolled nav button::before{font-size:.95rem}header.scrolled nav a,header.scrolled nav button{min-height:44px}
.bb-class{color:#14193d;background:#fff;border-radius:99px;padding:6px 14px;font:700 .9rem var(--head);text-decoration:none;min-height:36px}
@media(max-width:520px){header .bar{justify-content:center}header nav{width:100%}header nav a,header nav button{min-width:0;padding:4px 2px}header.scrolled .logo{display:none}header.scrolled .bb-class{display:none}header.scrolled .bar{padding-top:5px;padding-bottom:6px}}
#bb-progress{position:absolute;left:0;bottom:-4px;height:4px;width:100%;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#f57c14,#fff,#178a5a)}
.bb-zone,.sheet,section[id]{scroll-margin-top:120px}
.card,.term,.tile,.sheet,.say,.def,.mission>div{transition:opacity .6s ease,transform .7s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.bb-pre{opacity:0;transform:perspective(900px) rotateX(16deg) translateY(46px) scale(.95)}
.card,.term,.tile,.sheet{box-shadow:0 2px 0 #1b2a6b26,0 10px 0 #1b2a6b14,0 22px 34px #1b2a6b24}
.tilt{transform:perspective(800px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateY(-6px)!important;transition:transform .1s!important}
#topic h1,#learn h1,.hero h1{text-shadow:0 1px 0 #cdd3ee,0 2px 0 #bcc3e4,0 3px 0 #aab2da,0 8px 14px #1b2a6b33}
.hero h1,.kids{will-change:translate}.kids{animation:bbfloat 5s ease-in-out infinite;filter:drop-shadow(0 16px 12px #1b2a6b40)}@keyframes bbfloat{50%{transform:translateY(-10px) rotate(-1deg)}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.bb-pre{opacity:1;transform:none}.kids{animation:none}header nav a,header nav button,.card,.term,.tile,.sheet,.say{transition:none}}
@media print{header{position:static}#bb-progress{display:none}.bb-pre{opacity:1;transform:none}}`;
document.head.append(css);
const header=document.querySelector("header");if(!header)return;
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const links=[...header.querySelectorAll("nav a,nav button")],ICON=[["home","🏠"],["learn","📚"],["test","📝"],["teacher","🧑‍🏫"],["help","❓"],["book","📒"],["score","📒"]];
links.forEach(a=>{const t=a.textContent.toLowerCase();a.dataset.icon=(ICON.find(i=>t.includes(i[0]))||[0,"⭐"])[1]});
function current(){const page=location.pathname.split("/").pop()||"index.html",lesson=location.hash==="#learn"||location.hash.startsWith("#t-");
 links.filter(a=>a.tagName==="A").forEach(a=>{const [p,h]=a.getAttribute("href").split("#");const on=p===page&&(!/^basic/.test(page)||!!h===lesson);on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")})}
addEventListener("hashchange",current);current();
const bar=document.createElement("div");bar.id="bb-progress";bar.setAttribute("aria-hidden","true");header.append(bar);
let waiting=false;
function frame(){waiting=false;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
 if(y>90)header.classList.add("scrolled");else if(y<20)header.classList.remove("scrolled");
 bar.style.transform=`scaleX(${max>0?Math.min(1,y/max):0})`;
 if(!still&&y<900){const h=document.querySelector(".hero h1");if(h)h.style.translate=`0 ${y*.18}px`;document.querySelectorAll(".hero .kids").forEach(k=>k.style.translate=`0 ${y*-.08}px`)}}
addEventListener("scroll",()=>{if(!waiting){waiting=true;requestAnimationFrame(frame)}},{passive:true});frame();
if(still||!("IntersectionObserver"in window))return;
// Cards swing up into place the first time they come into view.
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.remove("bb-pre")}),{rootMargin:"0px 0px -4% 0px"});
const SEL=".card,.term,.tile,.sheet,.say,.def,.mission>div",seen=new WeakSet();
function scan(){document.querySelectorAll(SEL).forEach(n=>{if(seen.has(n))return;seen.add(n);if(n.closest("#ada"))return;n.classList.add("bb-pre");io.observe(n)})}
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
// Tilt under a mouse pointer (not on touch screens).
if(matchMedia("(hover: hover) and (pointer: fine)").matches){const T=".tile,.term";
 addEventListener("pointermove",e=>{const n=e.target.closest&&e.target.closest(T);document.querySelectorAll(".tilt").forEach(x=>x!==n&&x.classList.remove("tilt"));if(!n)return;const r=n.getBoundingClientRect();n.style.setProperty("--rx",((r.top+r.height/2-e.clientY)/r.height*7)+"deg");n.style.setProperty("--ry",((e.clientX-r.left-r.width/2)/r.width*7)+"deg");n.classList.add("tilt")})}
})();
