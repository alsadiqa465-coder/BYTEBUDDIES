const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = i => document.getElementById(i), app = $("app");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const say = t => { $("msg").textContent = t || ""; if (t) $("msg").scrollIntoView({ block: "nearest" }); };
async function run(q) { const { data, error } = await q; if (error) { say(error.message); throw error; } return data; }
const field = (label, id, attrs = "") => `<label class="field">${label}<input id="${id}" ${attrs}></label>`;
const options = (list, label) => list.map(x => `<option value="${esc(x.id)}">${esc(label(x))}</option>`).join("");
let me, user, term = 1, step = null, cid = null, done = {};
const HELP = { school: "Add the school and make up its access code for teachers.", class: "Create a class. The site makes the class code that pupils use.", pupils: "Add each pupil with a number and a PIN.", test: "Open the test when your pupils are ready.", scores: "See test marks and type practical and project marks.", lessons: "Lesson plans, notes, practicals and projects." };
const NAMES = { school: "School", class: "Class", pupils: "Pupils", test: "Test", scores: "Scores", lessons: "Lessons" };
const steps = () => [...(me.role === "super_admin" ? ["school"] : []), "class", "pupils", "test", "scores"];
// Only the current step is on screen.
function show() {
  const list = steps();
  $("steps").innerHTML = [...list, "lessons"].map((k, i) => `<button data-go="${k}" aria-current="${k === step ? "step" : "false"}">${k === "lessons" ? "" : `<b>${done[k] ? "✓" : i + 1}</b> `}${NAMES[k]}</button>`).join("");
  const i = list.indexOf(step), next = i >= 0 ? list[i + 1] : null;
  $("hint").textContent = (i >= 0 ? `Step ${i + 1} of ${list.length}: ` : "") + HELP[step];
  $("next").innerHTML = next ? `<button class="btn" data-go="${next}">Next: ${NAMES[next]}</button>` : "";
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
  $("cls").innerHTML = options(classes, c => `${c.name} (code ${c.code})`) || `<option value="">No class yet</option>`;
  const current = classes.find(c => c.id === cid) || classes[0];
  if (current) $("cls").value = current.id;
  done = { school: schools.length > 0, class: classes.length > 0 };
  $("newclass").innerHTML = `${admin ? `<label class="field">School<select id="sch" required>${options(schools, s => s.name)}</select></label>` : ""}${field("Class name, e.g. Primary 4A", "cn", "required")}<button class="btn">Add class</button>`;
  onSubmit("newclass", async () => {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
    const made = await run(db.from("classes").insert({ school_id: admin ? $("sch").value : me.school_id, teacher_id: user.id, name: $("cn").value.trim(), code, session: "2026/2027" }).select().single());
    cid = made.id;
    await dashboard();
  });
  $("cls").onchange = () => { cid = $("cls").value; klass(classes.find(c => c.id === cid), schools); };
  if (current) await klass(current, schools);
  if (!step) step = steps().find(k => !done[k]) || "scores";
  show();
  app.querySelectorAll("[data-term]").forEach(x => x.onclick = async () => { term = +x.dataset.term; await dashboard(); });
  const mats = await run(db.from("teaching_materials").select("*").eq("term", term).order("week").order("kind"));
  $("materials").innerHTML = `<div class="card"><h2>Term ${term} teaching materials</h2>${mats.map(m => `<details><summary><b>${m.week ? `Week ${m.week}: ` : ""}${esc(m.title)}</b></summary><p class="pre">${esc(m.body)}</p></details>`).join("") || "<p>Nothing loaded yet, or your school has no active licence.</p>"}</div>`;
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
  const school = schools.find(s => s.id === c.school_id);
  const pupils = await run(db.from("pupils").select("id,pupil_no,name").eq("class_id", c.id).order("pupil_no"));
  const scores = pupils.length ? await run(db.from("scores").select("*").eq("term", term).in("pupil_id", pupils.map(p => p.id))) : [];
  const tests = await run(db.from("tests").select("*").eq("class_id", c.id).order("opens", { ascending: false }));
  const open = tests.find(t => t.term === term && new Date(t.closes) > new Date());
  const cols = [["mid_term", "Test", school.mid_weight], ["practical", "Practical", school.practical_weight], ["project", "Project", school.project_weight]];
  const get = (p, k) => scores.find(s => s.pupil_id === p.id && s.component === k);
  Object.assign(done, { pupils: pupils.length > 0, test: tests.length > 0, scores: scores.length > 0 });
  $("code").innerHTML = `Class code: <b class="big">${esc(c.code)}</b>`;
  $("klass").innerHTML = `<div class="card" data-step="pupils"><h2>${esc(c.name)}: ${pupils.length} pupil(s)</h2><ul>${pupils.map(p => `<li>${esc(p.pupil_no)}. ${esc(p.name)}</li>`).join("")}</ul>
  <form id="pup"><h3>Add a pupil</h3><p>Get parent or school consent first. Write down the PIN: it cannot be shown again.</p>${field("Pupil number", "pn", "required")}${field("Name", "pm", "required")}${field("PIN (4 to 6 digits)", "pp", 'required inputmode="numeric" pattern="[0-9]{4,6}"')}<button class="btn">Add pupil</button></form></div>
  <div class="card" data-step="test"><h2>Term ${term} mid-term test (Weeks 1 to 5)</h2><p>Pupils need class code <b>${esc(c.code)}</b>, their number and PIN.</p>${open ? `<p>Open until ${esc(new Date(open.closes).toLocaleString())}.</p><button class="btn alt" id="close">Close it now</button>` : `<form id="open">${field("Keep open for how many hours?", "hr", 'type="number" min="1" max="168" value="2" required')}<button class="btn">Open test for this class</button></form>`}</div>
  <div class="card" data-step="scores"><h2>Term ${term} score book</h2><p>Continuous assessment only. The mid-term test fills the test column.</p><div class="scroll"><table><tr><th>No.</th><th>Pupil</th>${cols.map(x => `<th>${x[1]} /${x[2]}</th>`).join("")}<th>Total</th></tr>
  ${pupils.map(p => `<tr><td>${esc(p.pupil_no)}</td><td>${esc(p.name)}</td>${cols.map(([k, label, max]) => `<td><input type="number" min="0" max="${max}" step="0.5" value="${get(p, k)?.mark ?? ""}" data-p="${p.id}" data-k="${k}" data-max="${max}" aria-label="${label} mark for ${esc(p.name)}"></td>`).join("")}<td><b>${cols.every(x => get(p, x[0])) ? cols.reduce((t, x) => t + Number(get(p, x[0]).mark), 0) : "-"}</b></td></tr>`).join("")}</table></div>
  <p><button class="btn alt" id="refresh">Refresh scores</button></p></div>`;
  const again = () => klass(c, schools);
  if (step) show();
  $("refresh").onclick = again;
  onSubmit("pup", async () => { await run(db.rpc("add_pupil", { p_class: c.id, p_no: $("pn").value.trim(), p_name: $("pm").value.trim(), p_pin: $("pp").value })); await again(); });
  onSubmit("open", async () => {
    const qs = await run(db.from("questions").select("id").eq("term", term).lte("week", 5));
    if (!qs.length) return say("No questions found. Load the course content, and check the school licence.");
    const t = await run(db.from("tests").insert({ class_id: c.id, term, title: `Term ${term} mid-term test`, opens: new Date(Date.now() - 60000).toISOString(), closes: new Date(Date.now() + $("hr").value * 3600000).toISOString() }).select().single());
    await run(db.from("test_questions").insert(qs.map(q => ({ test_id: t.id, question_id: q.id }))));
    await again();
  });
  if (open) $("close").onclick = async () => { await run(db.from("tests").update({ closes: new Date().toISOString() }).eq("id", open.id)); await again(); };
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
