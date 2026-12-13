// Zero-dependency verification for the birthday gift site (PRD section 9).
// Run: node tests/check-site.mjs  -> exit 0 only if every check passes.
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";

let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
}
function read(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

// --- HTML: six screens, viewport, PIN input, CSS/JS wiring ---
const html = read("index.html");
for (const id of ["layar-pin", "layar-menu", "layar-cerita", "layar-birthday", "layar-letter", "layar-lagu"]) {
  check(`index.html has #${id}`, html.includes(`id="${id}"`));
}
check("viewport meta with viewport-fit=cover", /viewport-fit=cover/.test(html));
check("PIN input is numeric", /inputmode="numeric"/.test(html));
check("loads css/style.css", html.includes("css/style.css"));
check(
  "loads js/data.js before js/app.js",
  html.indexOf("js/data.js") > -1 && html.indexOf("js/data.js") < html.indexOf("js/app.js")
);
check("PIN form present", html.includes('id="pinForm"'));

// --- CONFIG (js/data.js): owner paths data/img + data/lagu ---
let CONFIG = null;
try {
  const ctx = {};
  ctx.window = ctx;
  vm.runInNewContext(read("js/data.js") + "\nglobalThis.CONFIG = CONFIG;", ctx);
  CONFIG = ctx.CONFIG;
} catch (e) {
  console.log("  data.js eval error:", e.message);
}
check("data.js defines CONFIG", !!CONFIG);
if (CONFIG) {
  check("CONFIG.pin is a non-empty string", typeof CONFIG.pin === "string" && CONFIG.pin.length > 0);
  check("CONFIG.pinLength is 4", CONFIG.pinLength === 4);
  check("musik.cerita points to data/lagu/", String(CONFIG.musik?.cerita).startsWith("data/lagu/"));
  check("musik.birthday points to data/lagu/", String(CONFIG.musik?.birthday).startsWith("data/lagu/"));
  check("musik.letter points to data/lagu/", String(CONFIG.musik?.letter).startsWith("data/lagu/"));
  check("first kenangan is the first-meeting day", /pertama/i.test(CONFIG.kenangan?.[0]?.judul ?? ""));
  check("first kenangan foto points to data/img/", String(CONFIG.kenangan?.[0]?.foto).startsWith("data/img/"));
  check("every kenangan has foto+teks", (CONFIG.kenangan ?? []).every((k) => k.foto && k.teks));
  check("birthday ucapan after candle exists", !!CONFIG.birthday?.ucapanSetelahLilinPadam);
  check("letter has paragraphs", Array.isArray(CONFIG.letter?.paragraf) && CONFIG.letter.paragraf.length > 0);
  check("lagu list is non-empty", Array.isArray(CONFIG.lagu) && CONFIG.lagu.length > 0);
  check(
    "every lagu has judul+alasan",
    (CONFIG.lagu ?? []).every((l) => l.judul && l.alasan)
  );
}
check("data/img/ folder exists", existsSync("data/img"));
check("data/lagu/ folder exists", existsSync("data/lagu"));

// --- CSS: exact PRD palette + responsive/accessibility hooks ---
const css = read("css/style.css");
for (const variable of ["--ungu-900:#26215C", "--ungu-600:#534AB7", "--pink-benang:#D4537E", "--pin-merah:#A32D2D"]) {
  check(`css defines ${variable}`, css.includes(variable));
}
check("photo aspect-ratio 4/5", /aspect-ratio:\s*4\/5/.test(css));
check("prefers-reduced-motion respected", css.includes("prefers-reduced-motion"));
check("600px breakpoint", css.includes("600px"));
check("900px breakpoint", css.includes("900px"));
check("44px touch target", /44px/.test(css));

// --- app.js: PIN alert, thread redraw triggers, core functions, volume ---
const app = read("js/app.js");
check('wrong PIN alerts exactly "PIN salah"', app.includes('alert("PIN salah")'));
check("thread uses getBoundingClientRect", app.includes("getBoundingClientRect"));
check("thread redraws on resize", app.includes('"resize"') || app.includes("'resize'"));
check("thread redraws on orientationchange", app.includes("orientationchange"));
check("thread redraws via ResizeObserver", app.includes("ResizeObserver"));
check("audio volume 0.6", /\.volume\s*=\s*0\.6/.test(app));
for (const fn of ["showScreen", "handleRoute", "submitPin", "drawThread", "renderMemories", "blowCandle", "renderSongs", "toggleSong", "toggleMute"]) {
  check(`app.js defines ${fn}`, new RegExp(`function ${fn}\\b`).test(app));
}
// --- Revisi 2: PIN lockscreen, Cerita laptop menyamping, Letter, Birthday ---
check("PIN dots indicator present", html.includes('id="pinDots"'));
check("PIN clock present", html.includes('id="pinClock"'));
check("PIN keypad digit buttons present", html.includes('data-pin-key="1"') && html.includes('data-pin-key="0"'));
check("PIN keypad delete present", html.includes('data-pin-key="backspace"'));
check("Cerita kembali ke layout awal: tanpa board-inner", !html.includes('id="boardInner"'));
check("Cerita thread svg langsung di papan", html.includes('id="threadSvg"'));
check("CSS memory list vertikal (layout awal)", css.includes("flex-direction:column"));
check("CSS papan tidak scroll ke samping", !css.includes("overflow-x:auto"));
check("CSS keypad grid 3 kolom", /grid-template-columns:\s*repeat\(3/.test(css));
check("CSS fallback foto hidden terkoreksi", css.includes(".photo-fallback[hidden]"));
check("CSS foto hidden terkoreksi", css.includes("img[hidden]"));
check("Letter envelope body/front layers present", html.includes("env-body") && html.includes("env-front"));
check("Letter close button present", html.includes('id="letterClose"'));
check("CSS envelope gone state", /\.envelope\.gone/.test(css));
check("Birthday bunting present", html.includes('id="bunting"'));
check("CSS title-letter bounce", css.includes(".title-letter"));
check("CSS bunting flags", css.includes(".bunting-flag"));
check("app menggambar benang dari papan (layout awal)", app.includes('$("#board")') && app.includes("function drawThread"));
for (const fn of ["renderPinDots", "handlePinKey", "updatePinClock", "openLetter", "closeLetter"]) {
  check(`app.js defines ${fn}`, new RegExp(`function ${fn}\\b`).test(app));
}
// --- Revisi 3: Birthday "Perjalanan Kecil Menuju Lilin" (A+C) ---
for (const id of ["birthdayIntro", "birthdayStartBtn", "birthdayJourney", "birthdayNextBtn", "birthdayStageCake", "birthdayPhoto", "birthdayToLetter", "warmGlow"]) {
  check(`birthday journey has #${id}`, html.includes(`id="${id}"`));
}
check("CONFIG birthday teksPembuka exists", !!CONFIG?.birthday?.teksPembuka);
check("CONFIG birthday harapan has entries", Array.isArray(CONFIG?.birthday?.harapan) && CONFIG.birthday.harapan.length >= 1);
check("CSS journey balloon", css.includes(".journey-balloon"));
check("CSS hope text", css.includes(".hope-text"));
check("CSS birthday intro", css.includes(".birthday-intro"));
check("CSS warm glow after candle blown", css.includes(".lights-warm"));
check("CSS candle holding state", css.includes(".candle.holding"));
check("app uses pointerdown hold-to-blow", app.includes('"pointerdown"'));
for (const fn of ["renderBirthdayJourney", "popHopeBalloon", "spawnHeartBurst", "setCandleBlown", "startBirthdayJourney", "showBirthdayCake"]) {
  check(`app.js defines ${fn}`, new RegExp(`function ${fn}\\b`).test(app));
}
// --- Revisi 4: animasi organik anti-kaku + balon SVG ---
check("CSS spring easing cubic-bezier", css.includes("cubic-bezier(.34,1.56,.64,1)"));
check("CSS hurufMasuk keyframes", css.includes("@keyframes hurufMasuk"));
check("CSS hurufMelambai idle keyframes", css.includes("@keyframes hurufMelambai"));
check("CSS journey balloon stagger nth-child", css.includes(".journey-balloon:nth-child(2)"));
check("CSS foto gantung swing entrance", css.includes("@keyframes fotoGantungMasuk"));
check("CSS api lilin liar keyframes", css.includes("@keyframes apiLiar"));
check("CSS balon svg fills container", css.includes(".balloon svg"));
check("CSS hope balloon svg", css.includes(".hope-balloon-svg"));
check("app.js defines balloonSVG", /function balloonSVG\b/.test(app));
check("app.js embeds svg markup", app.includes("<svg"));
check("app.js defines jitter (timing tak beraturan)", /function jitter\b/.test(app));
check("app.js sets --dur per letter", app.includes('"--dur"'));
check("app.js title letter idle on animationend", app.includes("animationend"));
// --- Revisi 5: balon harapan mobile-friendly + balon SVG diperbarui ---
check("CSS journey mobile column", css.includes("flex-direction:column"));
check("CSS journey mobile card full width", /\.journey-balloon\s*\{[^}]*width:100%/.test(css));
check("CSS journey connector line", css.includes(".journey-balloons::before"));
check("app.js defines shadeColor", /function shadeColor\b/.test(app));
check("app.js balloon uses linearGradient", app.includes("linearGradient"));
check("app.js balloon viewBox 100x172 (dengan tali)", app.includes("100 172"));
// --- Revisi 6: kotak balon hilang, foto harapan terpisah, journey bersih ---
check("CONFIG birthday fotoHarapan exists", Array.isArray(CONFIG?.birthday?.fotoHarapan) && CONFIG.birthday.fotoHarapan.length >= 1);
check("fotoHarapan paths in data/img", (CONFIG?.birthday?.fotoHarapan || []).every((f) => String(f.foto).startsWith("data/img/")));
check("fotoHarapan distinct from kenangan photos", (() => { const h = new Set((CONFIG?.birthday?.fotoHarapan || []).map((f) => f.foto)); return (CONFIG?.kenangan || []).every((k) => !h.has(k.foto)); })());
check("app no inline balloon box background", !app.includes("shape.style.background"));
check("CSS journey-active dims background balloons", css.includes(".journey-active .balloons"));
check("CSS journey-active hides bunting", css.includes(".journey-active .bunting"));
check("CSS photo fallback label", css.includes("foto menyusul"));
check("app toggles journey-active", app.includes("journey-active"));
// --- Revisi 8: polaroid Cerita Kita hidup (bukan popup), pin TIDAK berubah ---
check("tidak ada progress sudah dibuka", !html.includes("journeyProgress") && !html.includes("memoryProgressText") && !html.includes("memoryComplete"));
check("tidak ada popup lightbox", !html.includes("memoryLightbox"));
check("CSS polaroid lifted di atas sticky (z-index)", /\.memory\.lifted \.polaroid\{[^}]*z-index:6/.test(css));
check("CSS foto lifted tidak terpotong bawah", css.includes("transform-origin:50% 40%"));
check("CSS polaroid pivot di pin", css.includes("transform-origin:50% 2px"));
check("CSS polaroid tilt vars", css.includes("--rx") && css.includes("--ry"));
check("CSS polaroid lifted", css.includes(".memory.lifted .polaroid"));
check("CSS polaroid entrance swing", css.includes("@keyframes polaroidMasuk"));
check("CSS foto zoom saat lifted", css.includes(".memory.lifted .photo-frame img"));
check("CSS pin tidak berubah (no visited pin style)", !css.includes(".pin-dot.visited"));
check("app pointermove tilt polaroid", app.includes("pointermove"));
check("app tidak ada openLightbox", !app.includes("openLightbox"));
check("app tidak ada updateJourneyProgress", !app.includes("updateJourneyProgress"));
for (const fn of ["markMemoryVisited", "setPolaroidTilt", "resetPolaroidTilt"]) {
  check(`app.js defines ${fn}`, new RegExp(`function ${fn}\\b`).test(app));
}
check("no assets/photos or assets/music paths shipped", !/(assets\/(photos|music))/.test(html + css + app));

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
