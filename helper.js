// "Ask Ada": a talking lesson helper. It answers only from the lessons; it is not an AI model.
// Nothing typed here is saved or sent by this file.
(() => {
const EX=window.BB5?window.BB5.EX:{
"1-1":"Think of the phone Mummy uses to call Grandma in the village. It takes in your voice, works on it and sends it out. A broom cannot do that!",
"1-2":"It is like travel: from trekking, to a bicycle, to a car. Computers also moved from the abacus to huge machines to the small phone in a pocket.",
"1-3":"A device is like your body: the camera is like your eyes, the microphone like your ears and the speaker like your mouth.",
"1-4":"Peripherals are like helpers around a market stall. One brings goods in, one takes goods out and one keeps them in the store.",
"1-5":"A keyboard is like a busy classroom where every pupil has a job: letters spell, numbers count and Enter says 'next line, please'.",
"1-6":"The mouse is your finger on the screen. Point like you are showing a friend, click to choose, and drag like pulling a bench.",
"1-7":"When the generator man shouts, you hear output from his voice. A computer also gives things out: sound from speakers and paper from a printer.",
"1-8":"It is like choosing your own wrapper or hair style. The person is the same, but the look suits them.",
"1-9":"A folder is like your school bag and files are the books inside. Label the books and you find them fast.",
"1-10":"Saving is like putting leftover jollof rice in a covered pot so you can enjoy it later.",
"2-1":"MS Word is like an exercise book that never runs out of pages, and you can rub out without a dirty mark.",
"2-2":"Slides are like picture cards you show one after another when telling your class a story.",
"2-3":"A spreadsheet is like a market list in neat boxes: item, price, and a total that adds itself.",
"2-4":"A password is like the key to your house. You do not hand it to just anybody.",
"2-5":"Using the internet is like crossing a busy road: go with a trusted adult's advice and stop when something looks wrong.",
"2-6":"Phishing is like a stranger at the gate saying your father sent him to collect money. Check before you believe!",
"2-7":"Online words can hurt just like words in the playground. Be the friend who stands up and tells an adult.",
"2-8":"It is like a class game where the rules are changed a little so that everyone can play.",
"2-9":"A program is like a recipe for moin-moin: follow the steps and you get what you expect.",
"2-10":"An algorithm is your morning routine written down: wake up, bathe, dress, eat, go to school.",
"3-1":"Socks come before shoes. If you swap them, you will look very funny!",
"3-2":"A game environment is like a football field with its players. The field is the backdrop and the players are sprites.",
"3-3":"Builders draw a house plan before laying blocks. Plan your game before you build it.",
"3-4":"Pen down is like putting chalk on the floor and walking: it leaves a line behind.",
"3-5":"A robot is like a very obedient helper: it does what its program says, again and again.",
"3-6":"A robot's parts work like a team: the controller thinks, sensors notice and motors move.",
"3-7":"A robot car is like a careful okada rider who stops before hitting something, but it follows a program.",
"3-8":"The green flag is like the referee's whistle: when it goes, the action starts.",
"3-9":"A variable is like the scoreboard in a football match. The number changes when someone scores.",
"3-10":"Face detection is like quickly spotting where the faces are in a class photo, without knowing anyone's name."};
const ONE={title:"Digital Devices",explain:"A device is a tool made to do a job. A digital device is an electronic tool that can receive, store, use and show information. Phones, laptops, desktop computers and smart watches are digital devices. We use them to call, learn and tell the time.",
  points:["Digital devices are electronic","A broom or chair is not a digital device"],words:[["Digital device","an electronic tool that can receive, store, use and show information"],["Device","a tool made to do a job"],["Electronic","uses electricity to work"],["Information","facts, pictures or sounds"]],
  prac:["Look around you","Pick out the digital devices","Say what each one is used for"],tip:"Ask an adult first and keep water away from devices.",quiz:[["Which one is a digital device?",["Broom","Smart watch","Chair"],1]]};
// Each lesson's examples are shuffled and all used before any repeats.
const OPEN=["For example:","Picture this:","Think of it this way:","Here is one you know:","Imagine this:"],bag={};
function example(k){if(!bag[k]||!bag[k].length)bag[k]=[EX[k],...(ADA_MORE[k]||[])].map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return OPEN[Math.random()*OPEN.length|0]+" "+bag[k].pop()}
const data=k=>k==="1-1"&&!window.BB5?ONE:TOPICS[k];
const KEYS=[...new Set(["1-1",...Object.keys(TOPICS)])];
const STOP=new Set("a an the is are was be of to in on at and or it its this that these those what whats which who how why when where do does can could i we you me my your please tell about explain mean means meaning define give us some for with from ada musa use used".split(" "));
const toks=s=>String(s).toLowerCase().replace(/[^a-z0-9+=\s]/g," ").split(/\s+/).filter(w=>w&&!STOP.has(w)).map(w=>w.length>3&&w.endsWith("s")&&!w.endsWith("ss")?w.slice(0,-1):w);
const has=(text,words)=>{const t=new Set(toks(text));return words.filter(w=>t.has(w)).length};
const lesson=()=>{const v=id=>{const n=document.getElementById(id);return n&&!n.hidden};return v("topic")?cur:v("learn")?"1-1":null};
let last=null,quiz=null;
function best(words,here){let top=null,score=0;for(const k of KEYS){const d=data(k);let s=5*has(d.title,words)+4*has(d.words.map(w=>w[0]).join(" "),words)+2*has(d.points.join(" "),words)+has(d.explain,words);if(s&&k===here)s+=1;if(s>score){score=s;top=k}}return top}
function answer(q){
 const low=q.toLowerCase();
 if(/\b(kill myself|suicide|want to die|hurt myself|cut myself)\b/.test(low))return{text:"I am really glad you told me. You matter. Please tell a parent, teacher or another grown-up you trust right now and stay with them. If you are in danger, ask them to call 112."};
 if(/\b(bull(y|ied|ying)|scared|afraid|hit me|beat me|touch(ed|es|ing)? me|abus|stranger|naked|nude|threat|followed me|sent me)\b/.test(low)&&!/^(what is|what does|define|explain)/.test(low))return{text:"That sounds important. It is not your fault. Please tell a parent, teacher or another grown-up you trust today. If it is online, do not reply. Keep the message, block the person and show a grown-up. If you are in danger now, ask for help to call 112."};
 if(quiz){const opts=quiz[1],n="abc".indexOf(low.trim()),given=n>=0?opts[n]:opts.find(o=>o.toLowerCase()===low.trim());
  if(given){const right=opts[quiz[2]],ok=given===right;quiz=null;return{text:ok?"Yes! Well done, you got it. Say 'quiz me' for another one.":`Good try! The answer is ${right}. Say 'quiz me' to try another.`}}quiz=null}
 if(/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(low.trim()))return{text:"Hello, my friend! I am "+who+". Ask me about your ICT lessons, or say 'quiz me'."};
 if(/\bthank/.test(low))return{text:"You are welcome! Keep learning."};
 if(/\b(who are you|your name|are you (a )?(real|human|robot))\b/.test(low))return{text:"I am "+who+", a computer helper on this site. I am not a real person. I only know the lessons in this course."};
 const words=toks(q).filter(w=>!["example","another","different","quiz","test","practical","step","safe","safety","lesson","topic","more","another","like","question"].includes(w)),here=lesson();
 let k=words.length?best(words,here):(here||last);
 const general={computer:["Computer: an electronic machine that takes in information, works on it, stores it and shows results.","1-2"]};
 if(words.length===1&&general[words[0]])return{k:general[words[0]][1],text:general[words[0]][0]+"\n\n"+example("1-2")};
 if(!words.filter(w=>w!=="another").length&&/\banother|more\b/.test(low))k=last||k;
 if(!k&&/\bquiz|test me|ask me\b/.test(low))k=KEYS[Math.random()*KEYS.length|0];
 if(!k&&/\bsafe|safety|careful/.test(low))return{text:"Stay safe: keep your password private, do not share personal details, do not tap strange links, and tell a trusted adult if anything worries you. Near devices, keep water and food away and never touch damaged wires."};
 if(!k)return{text:words.length?"I don't know that one yet. Please ask your teacher. You can also ask me about passwords, the mouse, robots or any lesson.":"Which topic do you mean? Try 'What is a password?' or open a lesson and ask me again."};
 last=k;const d=data(k);
 if(/\bquiz|test me|ask me\b/.test(low)){quiz=d.quiz[Math.random()*d.quiz.length|0];return{k,text:`${quiz[0]}\n${quiz[1].map((o,i)=>"ABC"[i]+". "+o).join("\n")}\nType A, B or C.`}}
 if(/\bexample|another|like what|relate/.test(low))return{k,ex:true,text:example(k)};
 if(/\bsafe|safety|careful|danger/.test(low))return{k,text:`Stay safe: ${d.tip}`};
 if(/\bpractical|steps|how (do|can) (i|we)\b/.test(low))return{k,text:`Try this:\n${d.prac.map((s,i)=>i+1+". "+s).join("\n")}`};
 const joined=" "+toks(q).join(" ")+" ";
 const term=d.words.map(w=>[w,toks(w[0]).join(" ")]).filter(([,t])=>t&&joined.includes(" "+t+" ")).sort((a,b)=>b[1].length-a[1].length)[0];
 let text;
 if(term&&words.length<=term[1].split(" ").length)text=`${term[0][0]}: ${term[0][1]}.`;
 else{const s=d.explain.split(/(?<=[.!?])\s+/),hit=words.length?s.map((x,i)=>[has(x,words),i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,2).map(x=>x[1]).sort((a,b)=>a-b):[];text=(hit.length?hit.map(i=>s[i]):s).join(" ")}
 return{k,ex:true,text:`${text}\n\n${example(k)}`}
}
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};
const btn=(c,x,f)=>{const b=el("button",c,x);b.type="button";b.onclick=f;return b};
const tts="speechSynthesis"in window&&"SpeechSynthesisUtterance"in window;let voiceOn=true;
const hush=()=>{if(tts)speechSynthesis.cancel()};
let who="Ada";try{if(localStorage.getItem("bb-voice")==="Musa")who="Musa"}catch(e){}
const FEMALE=/female|ezinne|zira|samantha|susan|hazel|libby|sonia|karen|moira|serena/i,MALE=/\bmale\b|abeo|david|mark\b|george|ryan|daniel|thomas|arthur|guy\b/i;
function say(text){if(!tts||!voiceOn)return;hush();const u=new SpeechSynthesisUtterance(text.replace(/\bada\b/gi,"Ahdah").replace(/=/g," equals "));
  const en=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)),rank=v=>{const l=v.lang.replace("_","-");return l.startsWith("en-NG")?0:l.startsWith("en-GB")?1:2};en.sort((a,b)=>rank(a)-rank(b));
  const match=en.find(v=>(who==="Ada"?FEMALE:MALE).test(v.name)),pick=match||en[0];
  if(pick)u.voice=pick;u.lang=pick?pick.lang:"en-GB";u.rate=.92;
  // Many phones have one unnamed voice only, so the pitch also tells the two apart.
  u.pitch=who==="Ada"?1.15:match?1:.7;speechSynthesis.speak(u)}
const css=el("style");css.textContent=`
#ada-open{position:fixed;right:14px;bottom:14px;z-index:90;background:#f4b41a;color:#14204d;border:3px solid #1c2a6b;border-radius:99px;font:700 1rem inherit;font-family:inherit;padding:12px 18px;min-height:48px;cursor:pointer;box-shadow:0 4px 14px #0004}
#ada{padding:0;margin-top:0;margin-bottom:0;position:fixed;right:8px;bottom:8px;left:8px;max-width:400px;margin-left:auto;height:min(560px,85vh);z-index:95;display:flex;flex-direction:column;background:#fff;color:#14204d;border:3px solid #1c2a6b;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px #0005}#ada[hidden]{display:none}
#ada header{border:0;margin:0;display:flex;gap:6px;align-items:center;background:#1c2a6b;color:#fff;padding:8px 10px}#ada header b{flex:1}
#ada header select{color:#14204d;background:#fff;font:inherit;min-height:44px;border-radius:12px;padding:4px}
#ada button{font:inherit;cursor:pointer;min-height:44px;border:2px solid #1c2a6b;border-radius:12px;background:#fff;color:#14204d;padding:6px 10px}
#ada-log{flex:1;min-height:0;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
.ada-m{white-space:pre-line;border-radius:14px;padding:8px 12px;max-width:90%;background:#fdf0c8;align-self:flex-start}.ada-m.me{background:#e4e8f7;align-self:flex-end}
#ada-chips{display:flex;gap:6px;overflow-x:auto;padding:0 10px 6px;flex-shrink:0}#ada-chips button{white-space:nowrap}
#ada form{display:flex;gap:6px;padding:0 10px 6px}#ada input{flex:1;min-width:0;font:inherit;font-size:16px;border:2px solid #1c2a6b;border-radius:12px;padding:8px}
#ada small{margin:0;padding:0 10px 8px;color:#444}#ada button.listening{background:#fde3da}`;
document.head.append(css);
const panel=el("section");panel.id="ada";panel.hidden=true;panel.setAttribute("aria-label","Ask Ada, lesson helper");
const log=el("div");log.id="ada-log";log.setAttribute("aria-live","polite");
const add=(text,me)=>{const m=el("div","ada-m"+(me?" me":""),text);log.append(m);log.scrollTop=log.scrollHeight;return m};
function ask(q){q=q.trim().slice(0,200);if(!q)return;add(q,true);const r=answer(q),m=add(r.text);
 if(r.k&&typeof go==="function"&&r.k!==lesson()){const b=btn("","Open lesson: "+data(r.k).title,()=>{close();go(r.k)});m.append(el("br"),b)}
 if(r.k&&r.text){if(r.ex||r.text.includes("\n\n"))m.append(el("br"),btn("","Another example",()=>ask("another example")))}
 log.scrollTop=m.offsetTop-log.offsetTop-40;say(r.text)}
const head=el("header"),vb=btn("","",()=>{voiceOn=!voiceOn;if(!voiceOn)hush();vl()}),vl=()=>(vb.textContent=voiceOn?"🔊 On":"🔇 Off",vb.setAttribute("aria-label",voiceOn?"Voice on":"Voice off"));vl();
function close(){hush();panel.hidden=true;open.hidden=false}
const title=el("b","","Ask "+who),pickv=el("select");pickv.setAttribute("aria-label","Choose your helper's voice");["Ada","Musa"].forEach(n=>pickv.append(new Option(n+(n==="Ada"?" (girl)":" (boy)"),n)));pickv.value=who;head.append(title);if(tts)head.append(pickv,vb);head.append(btn("","Close",()=>{close();open.focus()}));
const chips=el("div");chips.id="ada-chips";["Explain this lesson","Give me an example","Quiz me","What is a password?","How do I stay safe?"].forEach(c=>chips.append(btn("",c,()=>ask(c))));
const form=el("form"),input=el("input");input.placeholder="Type your question";input.setAttribute("aria-label","Your question");input.maxLength=200;input.autocomplete="off";
const send=el("button","","Send");send.type="submit";
form.onsubmit=e=>{e.preventDefault();ask(input.value);input.value=""};
const note=el("small","",who+" is a computer helper, not a person. Do not type your name, address or password.");
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){let rec;const mic=btn("","🎤",()=>{if(rec){rec.stop();return}hush();rec=new SR();rec.lang="en-NG";mic.classList.add("listening");
  rec.onresult=e=>ask(e.results[0][0].transcript);rec.onerror=()=>add("I couldn't hear you. Please try again or type your question.");rec.onend=()=>{mic.classList.remove("listening");rec=null};
  try{rec.start()}catch(e){rec=null;mic.classList.remove("listening")}});mic.setAttribute("aria-label","Speak your question");form.append(input,mic,send);note.textContent+=" The 🎤 button uses your browser's speech service."}
else form.append(input,send);
panel.append(head,log,chips,form,note);
const open=btn("","💬 Ask "+who,()=>{panel.hidden=false;open.hidden=true;if(!log.childElementCount){const t="Hello! I am "+who+". Ask me about your ICT lessons.";add(t);say(t)}});open.id="ada-open";
pickv.onchange=()=>{who=pickv.value;try{localStorage.setItem("bb-voice",who)}catch(e){}title.textContent="Ask "+who;open.textContent="💬 Ask "+who;panel.setAttribute("aria-label","Ask "+who+", lesson helper");note.firstChild.textContent=note.firstChild.textContent.replace(/^(Ada|Musa)/,who);const t="Hello! I am "+who+". Ask me about your ICT lessons.";add(t);say(t)};
document.body.append(open,panel);
panel.addEventListener("keydown",e=>{if(e.key==="Escape"){close();open.focus()}});
document.body.style.paddingBottom="80px";
window.bbAnswer=answer;
})();
