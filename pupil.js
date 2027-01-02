const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "bb-pupil" } });
const $ = i => document.getElementById(i), box = $("box");
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let token, test, qs, answers, n, idle;
async function call(fn, args) { const { data, error } = await db.rpc(fn, args); if (error) throw error; return data; }
const fail = e => { $("m").textContent = e.message || "No connection. Try again."; };
// Shared lab computers: sign out after 10 quiet minutes.
function touch() { clearTimeout(idle); if (token) idle = setTimeout(login, 600000); }
addEventListener("click", touch);
function login() {
  token = null; clearTimeout(idle);
  box.innerHTML = `<div class="center"><img class="kids" src="art/kids.png" alt="Ada and Musa"><h2>Pupil sign in</h2><p>Ask your teacher for your slip.</p></div>
  <form id="f"><label class="field">Class code<input id="c" required autocomplete="off"></label><label class="field">Pupil number<input id="p" required autocomplete="off"></label>
  <label class="field">PIN<input id="i" type="password" inputmode="numeric" required autocomplete="off"></label><div class="center"><button class="btn">Sign in</button></div></form><p class="msg" id="m" role="status"></p>`;
  $("f").onsubmit = async e => {
    e.preventDefault();
    try {
      token = await call("pupil_login", { p_class_code: $("c").value.trim().toUpperCase(), p_no: $("p").value.trim(), p_pin: $("i").value });
      if (!token) return fail({ message: "Check your details. After 5 wrong PINs, wait 15 minutes." });
      touch(); await list();
    } catch (x) { fail(x); }
  };
}
async function list() {
  const tests = await call("my_tests", { p_token: token });
  box.innerHTML = `<h2>My tests</h2>${tests.length ? tests.map((t, i) => `<button class="opt" data-i="${i}">${esc(t.title)} ${t.done ? "(submitted: tap for results)" : ""}</button>`).join("") : "<p>No test is open for your class right now.</p>"}<p class="msg" id="m" role="status"></p><button class="btn alt" id="out">Sign out</button>`;
  $("out").onclick = login;
  box.querySelectorAll(".opt").forEach(b => b.onclick = async () => {
    try {
      test = tests[b.dataset.i].id;
      if (tests[b.dataset.i].done) {
        const rows = await call("review_test", { p_token: token, p_test: test });
        if (!rows.length) return fail({ message: "Your answers will show after your teacher closes the test." });
        return await results(rows[0].mark);
      }
      qs = await call("get_test", { p_token: token, p_test: test });
      if (!qs.length) return fail({ message: "This test has no questions yet." });
      answers = {}; qs.forEach(q => { if (q.saved != null) answers[q.id] = q.saved; }); n = 0; ask();
    } catch (x) { fail(x); }
  });
}
// The server sends answers only once the teacher closes the test. Then: each question, the pupil's choice and the right answer.
async function results(score) {
  let rows = [];
  try { rows = await call("review_test", { p_token: token, p_test: test }); } catch (x) {}
  const right = rows.filter(r => r.picked === r.correct).length;
  box.innerHTML = `<div class="center"><img class="kids" src="art/kids.png" alt="Ada and Musa"><div class="big">${esc(Number(score))}</div><h2>Marks recorded.${rows.length ? ` You got ${right} of ${rows.length}.` : ""}</h2>${rows.length ? "" : "<p>Your answers will show after your teacher closes the test. Sign in again to see them.</p>"}</div>
  ${rows.map((r, i) => { const ok = r.picked === r.correct; return `<div class="rev ${ok ? "ok" : "no"}"><p><b>${i + 1}. ${esc(r.prompt)}</b></p><p>${ok ? "✅ Correct" : "❌ Not correct"}. You chose: ${esc(r.options[r.picked] ?? "nothing")}</p>${ok ? "" : `<p>Correct answer: <b>${esc(r.options[r.correct])}</b></p>`}</div>`; }).join("")}
  <div class="center"><button class="btn alt" id="more">Back to my tests</button> <button class="btn" id="out">Sign out</button></div>`;
  $("out").onclick = login; $("more").onclick = () => list().catch(fail);
  scrollTo(0, 0);
}
function ask() {
  const q = qs[n], last = n === qs.length - 1;
  box.innerHTML = `<p>Question ${n + 1} of ${qs.length}</p><div class="prog"><i style="width:${Object.keys(answers).length / qs.length * 100}%"></i></div><h2>${esc(q.prompt)}</h2>
  ${q.options.map((o, j) => `<button class="opt" data-j="${j}" aria-pressed="${answers[q.id] === j}">${esc(o)}</button>`).join("")}
  <p class="msg" id="m" role="status"></p><div class="foot"><button class="btn alt" id="bk" ${n ? "" : "disabled"}>Back</button><button class="btn" id="nx">${last ? "Submit my test" : "Next"}</button></div>`;
  box.querySelectorAll(".opt").forEach(b => b.onclick = async () => {
    answers[q.id] = +b.dataset.j; ask();
    try { await call("save_answers", { p_token: token, p_test: test, p_answers: answers }); } catch (x) { fail({ message: "Not saved yet. Check the connection before closing." }); }
  });
  $("bk").onclick = () => { n--; ask(); };
  $("nx").onclick = async () => {
    if (!last) { n++; return ask(); }
    const left = qs.filter(x => answers[x.id] == null).length;
    if (left) return fail({ message: `Please answer the ${left} question(s) left.` });
    $("nx").disabled = true;
    try {
      const score = await call("submit_test", { p_token: token, p_test: test, p_answers: answers });
      await results(score);
    } catch (x) { $("nx").disabled = false; fail(x); }
  };
}
login();
