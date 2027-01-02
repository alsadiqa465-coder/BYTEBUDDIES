const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = i => document.getElementById(i), app = $("app");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const say = t => { $("msg").textContent = t || ""; if (t) $("msg").scrollIntoView({ block: "nearest" }); };
async function run(q) { const { data, error } = await q; if (error) { say(error.message); throw error; } return data; }
const field = (label, id, attrs = "") => `<label class="field">${label}<input id="${id}" ${attrs}></label>`;
const options = (list, label) => list.map(x => `<option value="${esc(x.id)}">${esc(label(x))}</option>`).join("");
let me, user, term = 1, step = null, cid = null, done = {};
const HELP = { school: "Add the school and make up its access code for teachers.", class: "Create a class. The site makes the class code that pupils use.", pupils: "Add each pupil with a number and a PIN.", test: "Each test stays locked until you open it. Open one at a time, when your class is ready.", scores: "Online tests fill these marks. For a paper test, type the mark yourself.", lessons: "Lesson plans, notes, practicals and projects." };
const NAMES = { school: "School", class: "Class", pupils: "Pupils", test: "Tests", scores: "Scores", lessons: "Lessons" };
// Continuous assessment: [key, name, marks, last week covered]. 30 marks in all, 20 questions a test.
const PARTS = [["classwork", "Class work", 5, 4], ["homework", "Homework", 5, 2], ["project", "Project", 10, 8], ["debate_quiz", "Debate/Quiz", 5, 9], ["notes_attendance", "Notes/Attendance", 5, 10]];
// Same class, term and test always gives the same 20 questions, so the paper matches the online test.
const mix = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
async function pick(c, comp, last) {
  const qs = await run(db.from("questions").select("id,week,prompt,options").eq("level", c.level).eq("term", term).lte("week", last));
  const rank = q => mix(q.id + c.id + term + comp), weeks = {};
  qs.sort((a, b) => rank(a) - rank(b)).forEach(q => (weeks[q.week] ||= []).push(q));
  const lists = Object.keys(weeks).sort((a, b) => a - b).map(w => weeks[w]), out = [];
  while (out.length < 20 && lists.some(l => l.length)) lists.forEach(l => { if (out.length < 20 && l.length) out.push(l.shift()); });
  return out.sort((a, b) => a.week - b.week);
}
function printSheet(html) {
  let paper = $("paper");
  if (!paper) { paper = document.createElement("div"); paper.id = "paper"; document.body.append(paper); }
  paper.innerHTML = html;
  document.body.classList.add("printing");
  print();
}
const heading = (c, t) => `<p class="brand">ByteBuddies · Basic ${c.level} Digital Literacy · ${esc(c.name)}</p><h2>Term ${term} ${t}</h2>`;
async function printTest(c, [comp, name, marks, last], test, answers) {
  let qs;
  if (test) qs = (await run(db.from("test_questions").select("questions(id,week,prompt,options)").eq("test_id", test.id))).map(r => r.questions).sort((a, b) => a.week - b.week || mix(a.id + c.id + term + comp) - mix(b.id + c.id + term + comp));
  else qs = await pick(c, comp, last);
  if (qs.length < 20) return say("Fewer than 20 questions found. Check the course content and the school licence.");
  const title = `${name} (${marks} marks)`;
  if (answers) {
    const keys = await run(db.from("answer_keys").select("question_id,correct").in("question_id", qs.map(q => q.id)));
    const right = q => keys.find(k => k.question_id === q.id).correct;
    return printSheet(`${heading(c, `${title}: answers`)}<p>Each correct answer is worth ${marks / 20} mark.</p><ol>${qs.map(q => `<li><b>${"ABC"[right(q)]}</b>. ${esc(q.options[right(q)])}</li>`).join("")}</ol>`);
  }
  printSheet(`${heading(c, title)}<p class="fill">Name: ______________________  Number: ______  Date: __________</p><p class="fill">Correct: ______ /20  Mark: ______ /${marks}</p><p>Circle one answer for each question.</p>
  <ol>${qs.map(q => `<li>${esc(q.prompt)}<span>${q.options.map((o, i) => `<i>${"ABC"[i]}. ${esc(o)}</i>`).join("")}</span></li>`).join("")}</ol>`);
}

// Year 5 lesson plans, notes and practicals are made from the Year 5 textbook lessons.
const year5 = t => Array.from({ length: 10 }, (_, i) => { const w = i + 1, d = TOPICS[`${t}-${w}`], list = a => a.map(x => "- " + x).join("\n"); return [
  { week: w, title: `Lesson plan: ${d.title}`, body: `Class: Primary 5\nDuration: 2 periods\n\nObjectives\n${list(d.obj)}\n\nKey words: ${d.words.map(x => x[0]).join(", ")}\n\n1. Introduction: ask what pupils already know about ${d.title}.\n2. Explain the key words.\n3. Teach the main points.\n4. Practical (below).\n5. Quick check with the practice questions on the lesson page.` },
  { week: w, title: `Lesson note: ${d.title}`, body: `${d.explain}\n\n${list(d.points)}\n\nWords\n${list(d.words.map(x => `${x[0]}: ${x[1]}`))}\n\nSafety: ${d.tip}` },
  { week: w, title: `Practical: ${d.title}`, body: `Do it\n${list(d.prac)}\n\nNo device: ${d.nodev}\nChallenge: ${d.challenge}\nTeacher check: ${d.check}` }]; }).flat();
const steps = () => [...(me.role === "super_admin" ? ["school"] : []), "class", "pupils", "test", "scores"];
// Only the current step is on screen.
function show() {
  const list = steps();
  $("steps").innerHTML = [...list, "lessons"].map((k, i) => `<button data-go="${k}" aria-current="${k === step ? "step" : "false"}">${k === "lessons" ? "" : `<b>${done[k] ? "✓" : i + 1}</b> `}${NAMES[k]}</button>`).join("");
  const i = list.indexOf(step), next = i >= 0 ? list[i + 1] : null;
  $("hint").textContent = (i >= 0 ? `Step ${i + 1} of ${list.length}: ` : "") + HELP[step];
  $("next").innerHTML = next ? `<button class="btn" data-go="${next}">Next: ${NAMES[next]}</button>` : "";
  document.body.classList.remove("printing");
  app.querySelectorAll("[data-step]").forEach(x => x.hidden = !x.dataset.step.split(" ").includes(step));
  app.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { step = b.dataset.go; say(""); show(); scrollTo(0, 0); });
}
// One handler per form; errors are already shown by run().
const onSubmit = (id, fn) => { const f = $(id); if (f) f.onsubmit = async e => { e.preventDefault(); say(""); const b = f.querySelector("button"); b.disabled = true; try { await fn(); } catch (x) { say(x.message); } b.disabled = false; }; };

async function start() {
  say("");
  const { data: { session } } = await db.auth.getSession();
  if (!session) return signIn();
  user = session.user;
  me = await run(db.from("profiles").select("*").eq("id", user.id).maybeSingle());
  if (!me) return register();
  if (!me.approved) { app.innerHTML = `<div class="card"><h2>Waiting for approval</h2><p>Your account is registered. Come back after the administrator approves it.</p><button class="btn alt" id="out">Sign out</button></div>`; return signOut(); }
  await dashboard();
}
function signOut() { $("out").onclick = async () => { await db.auth.signOut(); location.reload(); }; }
function signIn() {
  app.innerHTML = `<div class="sheet"><h2>Teacher sign in</h2><form id="f">${field("Email", "e", 'type="email" required autocomplete="email"')}${field("Password (8 or more characters)", "p", 'type="password" minlength="8" required autocomplete="current-password"')}
  <button class="btn">Sign in</button> <button class="btn alt" type="button" id="new">Create account</button></form></div>`;
  onSubmit("f", async () => { const { error } = await db.auth.signInWithPassword({ email: $("e").value, password: $("p").value }); if (error) return say(error.message); await start(); });
  $("new").onclick = async () => {
    if (!$("f").reportValidity()) return;
    const { data, error } = await db.auth.signUp({ email: $("e").value, password: $("p").value, options: { emailRedirectTo: location.href.split("#")[0] } });
    if (error) return say(error.message);
    if (data.session) return start();
    say("Check your email, click the confirmation link, then sign in.");
  };
}
function register() {
  app.innerHTML = `<div class="sheet"><h2>Join your school</h2><form id="f">${field("Your full name", "nm", "required")}${field("School access code", "cd", "required")}<button class="btn">Register</button></form><p><button class="btn alt" id="out">Sign out</button></p></div>`;
  signOut();
  onSubmit("f", async () => { await run(db.rpc("register_teacher", { p_code: $("cd").value.trim(), p_name: $("nm").value.trim() })); await start(); });
}

async function dashboard() {
  const admin = me.role === "super_admin";
  app.innerHTML = `<p style="margin-top:20px">Signed in as <b>${esc(me.full_name)}</b> <button class="btn alt" id="out">Sign out</button> <button class="btn alt" id="pwb">Change password</button></p>
  <form id="pwf" class="card" hidden>${field("New password (8 or more characters)", "np", 'type="password" minlength="8" required autocomplete="new-password"')}<button class="btn">Save new password</button></form>
  <nav class="tsteps" id="steps" aria-label="Steps"></nav><p class="thint" id="hint"></p>
  <div id="admin" data-step="school"></div>
  <div class="card" data-step="class"><h2>Add a class</h2><form id="newclass"></form></div>
  <div class="card" data-step="class pupils test scores" id="pick"><label class="field">Your class<select id="cls"></select></label><p id="code"></p></div>
  <div class="card" data-step="test scores lessons"><h2>Term</h2><div class="tsel">${[1, 2, 3].map(x => `<button data-term="${x}" aria-pressed="${x === term}">Term ${x}</button>`).join("")}</div></div><div id="klass"></div><div id="materials" data-step="lessons"></div><p id="next"></p>`;
  signOut();
  $("pwb").onclick = () => { $("pwf").hidden = !$("pwf").hidden; };
  onSubmit("pwf", async () => { const { error } = await db.auth.updateUser({ password: $("np").value }); if (error) return say(error.message); $("pwf").reset(); $("pwf").hidden = true; say("Password changed."); });
  if (admin) await adminPanel();
  const schools = await run(db.from("schools").select("*").order("name"));
  const classes = await run(db.from("classes").select("*").order("name"));
  $("cls").innerHTML = options(classes, c => `${c.name}, Primary ${c.level} (code ${c.code})`) || `<option value="">No class yet</option>`;
  const current = classes.find(c => c.id === cid) || classes[0];
  if (current) $("cls").value = current.id;
  done = { school: schools.length > 0, class: classes.length > 0 };
  $("newclass").innerHTML = `${admin ? `<label class="field">School<select id="sch" required>${options(schools, s => s.name)}</select></label>` : ""}<label class="field">Class level<select id="lv"><option value="4">Primary 4</option><option value="5">Primary 5</option></select></label>${field("Class name, e.g. Primary 5A", "cn", "required")}<button class="btn">Add class</button>`;
  onSubmit("newclass", async () => {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
    const made = await run(db.from("classes").insert({ school_id: admin ? $("sch").value : me.school_id, teacher_id: user.id, name: $("cn").value.trim(), level: +$("lv").value, code, session: "2026/2027" }).select().single());
    cid = made.id;
    await dashboard();
  });
  $("cls").onchange = async () => { cid = $("cls").value; await dashboard(); };
  if (current) await klass(current, schools);
  if (!step) step = steps().find(k => !done[k]) || "scores";
  show();
  app.querySelectorAll("[data-term]").forEach(x => x.onclick = async () => { term = +x.dataset.term; await dashboard(); });
  const mats = current?.level === 5 ? year5(term) : await run(db.from("teaching_materials").select("*").eq("term", term).order("week").order("kind"));
  $("materials").innerHTML = `<div class="card"><h2>Primary ${current?.level || 4}: Term ${term} teaching materials</h2>${mats.map(m => `<details><summary><b>${m.week ? `Week ${m.week}: ` : ""}${esc(m.title)}</b></summary><p class="pre">${esc(m.body)}</p></details>`).join("") || "<p>Nothing loaded yet, or your school has no active licence.</p>"}</div>`;
}

async function adminPanel() {
  const schools = await run(db.from("schools").select("id,name").order("name"));
  const waiting = await run(db.from("profiles").select("id,full_name,school_id").eq("approved", false));
  $("admin").innerHTML = `<div class="card"><h2>Administrator</h2>
  <form id="school"><h3>Add a school and its access code</h3>${field("School name", "sn", "required")}${field("Access code (make it hard to guess)", "sc", 'required minlength="8"')}${field("Licence and code expire on", "sx", 'type="date" required')}<button class="btn">Add school</button></form>
  <h3>Teachers waiting</h3>${waiting.map(w => `<p>${esc(w.full_name)}, ${esc(schools.find(s => s.id === w.school_id)?.name)} <button class="btn" data-ok="${esc(w.id)}">Approve</button></p>`).join("") || "<p>None.</p>"}</div>`;
  onSubmit("school", async () => {
    const s = await run(db.from("schools").insert({ name: $("sn").value.trim(), licence_expires: $("sx").value }).select().single());
    await run(db.from("access_codes").insert({ code: $("sc").value.trim(), school_id: s.id, expires: $("sx").value }));
    await dashboard(); say("School added. Give the access code only to its teachers.");
  });
  $("admin").querySelectorAll("[data-ok]").forEach(b => b.onclick = async () => { await run(db.from("profiles").update({ approved: true }).eq("id", b.dataset.ok)); await dashboard(); });
}

async function klass(c, schools) {
  const pupils = await run(db.from("pupils").select("id,pupil_no,name,parent_email").eq("class_id", c.id).order("pupil_no"));
  const scores = pupils.length ? await run(db.from("scores").select("*").eq("term", term).in("pupil_id", pupils.map(p => p.id))) : [];
  const tests = await run(db.from("tests").select("*").eq("class_id", c.id).order("opens", { ascending: false }));
  const mine = tests.filter(t => t.term === term && t.component);
  const sent = mine.length ? await run(db.from("attempts").select("test_id,submitted_at").in("test_id", mine.map(t => t.id))) : [];
  const cols = PARTS.map(([k, label, max]) => [k, label, max]);
  const get = (p, k) => scores.find(s => s.pupil_id === p.id && s.component === k);
  Object.assign(done, { pupils: pupils.length > 0, test: mine.length > 0, scores: scores.length > 0 });
  $("code").innerHTML = `Class code: <b class="big">${esc(c.code)}</b>`;
  $("klass").innerHTML = `<div class="card" data-step="pupils"><h2>${esc(c.name)}: ${pupils.length} pupil(s)</h2><ul>${pupils.map(p => `<li>${esc(p.pupil_no)}. ${esc(p.name)}<br><small>${p.parent_email ? `Results go to ${esc(p.parent_email)}` : "No parent email"}</small> <button type="button" class="btn alt" data-mail="${p.id}">${p.parent_email ? "Change" : "Add email"}</button></li>`).join("")}</ul>
  <form id="pup"><h3>Add a pupil</h3><p>Get parent or school consent first. Write down the PIN: it cannot be shown again.</p>${field("Pupil number", "pn", "required")}${field("Name", "pm", "required")}${field("PIN (4 to 6 digits)", "pp", 'required inputmode="numeric" pattern="[0-9]{4,6}"')}${field("Parent email (optional, only if the parent agreed)", "pe", 'type="email"')}<button class="btn">Add pupil</button></form></div>
  <div class="card" data-step="test"><h2>Term ${term} tests (30 marks)</h2><p>Pupils use class code <b>${esc(c.code)}</b>, their number and PIN. Each test has 20 questions.</p>
  ${field("When you open a test, keep it open for how many hours?", "hr", 'type="number" min="1" max="168" value="2" required')}
  ${PARTS.map(([k, label, max, last]) => {
    const t = mine.find(x => x.component === k), live = t && new Date(t.closes) > new Date();
    const n = t ? sent.filter(a => a.test_id === t.id && a.submitted_at).length : 0;
    return `<div class="part"><h3>${label} <small>${max} marks · Weeks 1 to ${last}</small></h3>
    <p class="state${live ? " on" : ""}">${live ? `Open until ${esc(new Date(t.closes).toLocaleString())}` : t ? "Closed" : "Locked"}${t ? ` · ${n} of ${pupils.length} submitted` : ""}</p>
    <p>${live ? `<button class="btn alt" data-shut="${k}">Close now</button>` : `<button class="btn" data-open="${k}">${t ? "Open again" : "Open"}</button>`} <button class="btn alt" data-paper="${k}">Print test</button> <button class="btn alt" data-key="${k}">Print answers</button></p></div>`;
  }).join("")}<p>Opening a test again lets absent pupils take it. Pupils who have submitted cannot retake it.</p></div>
  <div class="card" data-step="scores"><h2>Term ${term} score book</h2><p>Continuous assessment only, out of 30.</p><div class="scroll"><table><tr><th>No.</th><th>Pupil</th>${cols.map(x => `<th>${x[1]} /${x[2]}</th>`).join("")}<th>Total /30</th></tr>
  ${pupils.map(p => `<tr><td>${esc(p.pupil_no)}</td><td>${esc(p.name)}</td>${cols.map(([k, label, max]) => `<td><input type="number" min="0" max="${max}" step="any" value="${get(p, k) ? Number(get(p, k).mark) : ""}" data-p="${p.id}" data-k="${k}" data-max="${max}" aria-label="${label} mark for ${esc(p.name)}"></td>`).join("")}<td><b>${cols.some(x => get(p, x[0])) ? Number(cols.reduce((t, x) => t + Number(get(p, x[0])?.mark || 0), 0).toFixed(2)) : "-"}</b></td></tr>`).join("")}</table></div>
  <p><button class="btn alt" id="refresh">Refresh scores</button> <button class="btn alt" id="sheet">Print score sheet</button></p></div>`;
  const again = () => klass(c, schools);
  if (step) show();
  $("refresh").onclick = again;
  onSubmit("pup", async () => { const id = await run(db.rpc("add_pupil", { p_class: c.id, p_no: $("pn").value.trim(), p_name: $("pm").value.trim(), p_pin: $("pp").value })); if ($("pe").value.trim()) await run(db.rpc("set_parent_email", { p_pupil: id, p_email: $("pe").value.trim() })); await again(); });
  const part = k => PARTS.find(x => x[0] === k), testOf = k => mine.find(t => t.component === k);
  const act = (attr, fn) => $("klass").querySelectorAll(`[data-${attr}]`).forEach(b => b.onclick = async () => { say(""); b.disabled = true; try { await fn(b.dataset[attr]); } catch (x) { say(x.message); } b.disabled = false; });
  act("mail", async id => {
    const email = prompt("Parent's email address. Enter it only if the parent agreed to receive results. Leave empty to stop emails.", pupils.find(p => p.id === id).parent_email || "");
    if (email === null) return;
    await run(db.rpc("set_parent_email", { p_pupil: id, p_email: email.trim() })); await again();
  });
  act("open", async k => {
    if (!$("hr").reportValidity()) return;
    const [, label, marks, last] = part(k), closes = new Date(Date.now() + $("hr").value * 3600000).toISOString();
    const t = testOf(k);
    if (t) await run(db.from("tests").update({ closes }).eq("id", t.id));
    else {
      const qs = await pick(c, k, last);
      if (qs.length < 20) return say("Fewer than 20 questions found. Check the course content and the school licence.");
      const made = await run(db.from("tests").insert({ class_id: c.id, term, component: k, title: `Term ${term} ${label} (${marks} marks)`, opens: new Date(Date.now() - 60000).toISOString(), closes }).select().single());
      const { error } = await db.from("test_questions").insert(qs.map(q => ({ test_id: made.id, question_id: q.id })));
      if (error) { await db.from("tests").delete().eq("id", made.id); return say(error.message); }
    }
    await again();
  });
  act("shut", async k => { await run(db.from("tests").update({ closes: new Date().toISOString() }).eq("id", testOf(k).id)); await again(); });
  act("paper", k => printTest(c, part(k), testOf(k)));
  act("key", k => printTest(c, part(k), testOf(k), true));
  $("sheet").onclick = () => printSheet(`${heading(c, "score sheet (30 marks)")}<table><tr><th>No.</th><th>Pupil</th>${cols.map(x => `<th>${x[1]} /${x[2]}</th>`).join("")}<th>Total /30</th></tr>${pupils.map(p => `<tr><td>${esc(p.pupil_no)}</td><td>${esc(p.name)}</td>${cols.map(([k]) => `<td>${get(p, k) ? Number(get(p, k).mark) : ""}</td>`).join("")}<td>${cols.every(x => get(p, x[0])) ? Number(cols.reduce((t, x) => t + Number(get(p, x[0]).mark), 0).toFixed(2)) : ""}</td></tr>`).join("")}</table>`);
  $("klass").querySelectorAll("td input").forEach(i => i.onchange = async () => {
    const old = scores.find(s => s.pupil_id === i.dataset.p && s.component === i.dataset.k), mark = Number(i.value), max = Number(i.dataset.max);
    if (i.value === "" || mark < 0 || mark > max) { say(`Enter a mark from 0 to ${max}.`); return again(); }
    let reason = null;
    if (old) { reason = prompt("Why are you changing this score?"); if (!reason?.trim()) return again(); }
    say("");
    try { await run(old ? db.from("scores").update({ mark, change_reason: reason }).eq("id", old.id) : db.from("scores").insert({ pupil_id: i.dataset.p, term, component: i.dataset.k, mark, max_mark: max })); await again(); } catch (x) {}
  });
}
start().catch(e => say(e.message));
