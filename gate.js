// A class page opens only for a pupil of that class (or an approved teacher) who came in through the door.
// This keeps pupils in their own class. It is not a vault: the lesson files themselves are public web files.
(() => {
const need = document.currentScript.dataset.level;
let pass = null;
try { pass = JSON.parse(sessionStorage.getItem("bb-pass")); } catch (e) {}
if (pass && pass.until > Date.now() && (pass.level === 0 || String(pass.level) === need)) return;
try { sessionStorage.setItem("bb-next", location.pathname.split("/").pop() + location.hash); } catch (e) {}
location.replace("index.html");
})();
