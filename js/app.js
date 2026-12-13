// Logika website kado: PIN, router hash, musik, benang Cerita Kita,
// Birthday, Letter, dan daftar lagu. Konten semua dari CONFIG (js/data.js).
(function () {
  "use strict";

  var CONFIG = window.CONFIG;
  var ROUTES = ["pin", "menu", "cerita", "birthday", "letter", "lagu"];
  var MUSIC_FOR_ROUTE = { cerita: "cerita", birthday: "birthday", letter: "letter" };
  var TITLES = {
    pin: "Ada Kado Buat Kamu!",
    menu: "Untuk " + CONFIG.namaTeman,
    cerita: "Cerita Kita 📌",
    birthday: "Happy Birthday! 🎂",
    letter: "Letter 💌",
    lagu: "Lagu Buat Kamu 🎵"
  };

  var unlocked = false; // hanya di memori: refresh = kembali ke PIN
  var muted = false;
  var currentSongIndex = -1;
  var songPlaying = false;
  var songButtons = [];
  var visitedMemories = {};
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var audio = new Audio(); // satu elemen Audio dipakai bersama
  audio.preload = "metadata";
  audio.loop = true;
  audio.volume = 0.6;
  audio.addEventListener("error", function () { /* lagu gagal: tetap sunyi tanpa error */ }, true);

  function $(selector) { return document.querySelector(selector); }
  function $$(selector) { return Array.prototype.slice.call(document.querySelectorAll(selector)); }

  /* ---------------- Musik ---------------- */

  function playAudio() {
    audio.muted = muted;
    var p = audio.play();
    if (p && typeof p.catch === "function") {
      p.then(function () { songPlaying = true; updateSongButtons(); }).catch(function () {
        songPlaying = false; updateSongButtons();
      });
    } else {
      songPlaying = true;
      updateSongButtons();
    }
  }

  function stopMusic() {
    audio.pause();
    try { audio.currentTime = 0; } catch (e) { /* abaikan */ }
    audio.removeAttribute("src");
    currentSongIndex = -1;
    songPlaying = false;
    updateSongButtons();
  }

  function playMenuMusic(key) {
    var src = CONFIG.musik && CONFIG.musik[key];
    stopMusic();
    if (!src) return;
    audio.src = src;
    playAudio();
  }

  function toggleMute() {
    muted = !muted;
    audio.muted = muted;
    $$(".btn-mute").forEach(function (btn) {
      btn.textContent = muted ? "🔇" : "🔊";
      btn.setAttribute("aria-label", muted ? "Nyalakan musik" : "Bisukan musik");
      btn.setAttribute("aria-pressed", muted ? "true" : "false");
    });
  }

  /* ---------------- Router + PIN ---------------- */

  function showScreen(route) {
    $$(".screen").forEach(function (s) {
      s.classList.toggle("active", s.getAttribute("data-route") === route);
    });
    document.title = TITLES[route] || TITLES.pin;
    window.scrollTo(0, 0);
    if (route === "cerita") {
      window.requestAnimationFrame(drawThread);
    } else {
      stopConfettiLoop();
    }
    if (route === "birthday") {
      startConfettiLoop();
    }
  }

  function handleRoute() {
    var route = (window.location.hash || "").replace("#", "") || "pin";
    if (ROUTES.indexOf(route) === -1) route = unlocked ? "menu" : "pin";
    if (!unlocked && route !== "pin") {
      // Belum memasukkan PIN: paksa kembali ke layar PIN.
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", "#pin");
      } else {
        window.location.hash = "pin";
      }
      stopMusic();
      showScreen("pin");
      return;
    }
    showScreen(route);
    if (MUSIC_FOR_ROUTE[route]) {
      playMenuMusic(MUSIC_FOR_ROUTE[route]);
    } else {
      stopMusic(); // menu, PIN, dan halaman lagu: musik latar berhenti
    }
  }

  function renderPinDots() {
    var dots = $("#pinDots");
    var input = $("#pinInput");
    if (!dots || !input) return;
    var total = CONFIG.pinLength || 4;
    while (dots.children.length < total) {
      var s = document.createElement("span");
      s.className = "pin-dot-ind";
      dots.appendChild(s);
    }
    while (dots.children.length > total) dots.removeChild(dots.lastChild);
    var len = input.value.length;
    Array.prototype.forEach.call(dots.children, function (d, i) {
      d.classList.toggle("filled", i < len);
    });
    dots.setAttribute("aria-label", len + " dari " + total + " digit PIN terisi");
    var status = $("#pinStatus");
    if (status) status.textContent = len + " dari " + total + " digit terisi";
  }

  function shakePinDots() {
    var dots = $("#pinDots");
    if (!dots) return;
    dots.classList.remove("shake");
    void dots.offsetWidth; // restart animasi getar
    dots.classList.add("shake");
  }

  function attemptPin() {
    var input = $("#pinInput");
    if (!input) return;
    var required = CONFIG.pinLength || 4;
    if (input.value.length < required) { shakePinDots(); return; }
    if (input.value === String(CONFIG.pin)) {
      unlocked = true;
      input.value = "";
      renderPinDots();
      if (window.location.hash !== "#menu") {
        window.location.hash = "menu";
      } else {
        handleRoute();
      }
    } else {
      alert("PIN salah");
      input.value = "";
      renderPinDots();
      shakePinDots();
    }
  }

  function submitPin(event) {
    if (event) event.preventDefault();
    attemptPin();
  }

  function setPinValue(next) {
    var input = $("#pinInput");
    if (!input) return;
    var total = CONFIG.pinLength || 4;
    var clean = String(next).replace(/\D/g, "").slice(0, total);
    input.value = clean;
    renderPinDots();
    if (clean.length === total) window.setTimeout(attemptPin, 80);
  }

  function handlePinKey(key) {
    var input = $("#pinInput");
    if (!input || unlocked) return;
    if (key === "backspace") {
      setPinValue(input.value.slice(0, -1));
    } else if (/^\d$/.test(key)) {
      setPinValue(input.value + key);
    }
  }

  function updatePinClock() {
    var clock = $("#pinClock");
    var date = $("#pinDate");
    if (!clock) return;
    var now = new Date();
    clock.textContent = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    if (date) {
      date.textContent = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
    }
  }

  /* ---------------- Cerita Kita ---------------- */

  function markMemoryVisited(index) {
    if (visitedMemories[index]) return;
    visitedMemories[index] = true;
    drawThread();
  }

  function setPolaroidTilt(figure, clientX, clientY) {
    var rect = figure.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var px = (clientX - rect.left) / rect.width - 0.5;
    var py = (clientY - rect.top) / rect.height - 0.5;
    figure.style.setProperty("--ry", (px * 12).toFixed(2) + "deg");
    figure.style.setProperty("--rx", (-py * 10).toFixed(2) + "deg");
  }

  function resetPolaroidTilt(figure) {
    figure.classList.remove("tilt-active");
    figure.style.setProperty("--rx", "0deg");
    figure.style.setProperty("--ry", "0deg");
  }

  function renderMemories() {
    var list = $("#memoryList");
    var svgNS = "http://www.w3.org/2000/svg";
    list.innerHTML = "";
    var revealObserver = null;
    if (!reducedMotion.matches && "IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
    }

    (CONFIG.kenangan || []).forEach(function (item, idx) {
      var angle = ((idx * 37) % 9) - 4; // deterministik, antara -4 dan 4 derajat

      var article = document.createElement("article");
      article.className = "memory";
      article.tabIndex = 0;
      article.setAttribute("aria-label", item.judul + ". Ketuk untuk memperbesar foto.");

      var figure = document.createElement("figure");
      figure.className = "polaroid";
      figure.style.setProperty("--tilt", angle + "deg");

      var pinDot = document.createElement("span");
      pinDot.className = "pin-dot";
      pinDot.setAttribute("aria-hidden", "true");

      var frame = document.createElement("div");
      frame.className = "photo-frame";

      var img = document.createElement("img");
      img.src = item.foto;
      img.alt = item.judul || "Foto kenangan";
      img.width = 900;
      img.height = 1125;
      img.loading = "lazy";
      img.decoding = "async";

      var fallback = document.createElement("div");
      fallback.className = "photo-fallback";
      fallback.hidden = true;
      var fbIcon = document.createElement("span");
      fbIcon.textContent = "🖼️";
      fbIcon.setAttribute("aria-hidden", "true");
      var fbText = document.createElement("small");
      fbText.textContent = "Foto menyusul ya…";
      fallback.appendChild(fbIcon);
      fallback.appendChild(fbText);

      img.addEventListener("error", function () {
        img.hidden = true;
        fallback.hidden = false;
        drawThread();
      }, { once: true });
      img.addEventListener("load", function () { drawThread(); });

      frame.appendChild(img);
      frame.appendChild(fallback);

      var caption = document.createElement("figcaption");
      caption.className = "polaroid-caption";
      caption.textContent = item.judul || "";

      figure.appendChild(pinDot);
      figure.appendChild(frame);
      figure.appendChild(caption);
      figure.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        figure.classList.add("tilt-active");
        setPolaroidTilt(figure, e.clientX, e.clientY);
      });
      figure.addEventListener("pointerleave", function () { resetPolaroidTilt(figure); });

      var note = document.createElement("div");
      note.className = "sticky-note " + (idx % 2 === 0 ? "note-kuning" : "note-pink");
      if (item.tanggal) {
        var date = document.createElement("p");
        date.className = "note-date";
        date.textContent = item.tanggal;
        note.appendChild(date);
      }
      var text = document.createElement("p");
      text.className = "note-text";
      text.textContent = item.teks || "";
      note.appendChild(text);

      article.appendChild(figure);
      article.appendChild(note);

      article.addEventListener("click", function () {
        var wasLifted = article.classList.contains("lifted");
        $$(".memory.lifted").forEach(function (m) { m.classList.remove("lifted"); });
        if (!wasLifted) {
          article.classList.add("lifted");
          markMemoryVisited(idx);
        }
        window.requestAnimationFrame(drawThread);
      });
      article.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); article.click(); }
      });

      list.appendChild(article);
      if (revealObserver) revealObserver.observe(article);
      else article.classList.add("visible");
    });

    // Referensi namespace disimpan agar tidak unused di browser lama.
    void svgNS;
  }

  function drawThread() {
    var board = $("#board");
    var svg = $("#threadSvg");
    if (!board || !svg || board.clientWidth === 0) return;
    var pins = $$("#board .pin-dot");
    var width = board.offsetWidth;
    var height = board.offsetHeight;
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    if (pins.length < 2) { svg.innerHTML = ""; return; }

    var boardRect = board.getBoundingClientRect();
    var points = pins.map(function (pin) {
      var r = pin.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - boardRect.left,
        y: r.top + r.height / 2 - boardRect.top
      };
    });
    var d = "M " + points[0].x.toFixed(1) + " " + points[0].y.toFixed(1);
    points.slice(1).forEach(function (p) { d += " L " + p.x.toFixed(1) + " " + p.y.toFixed(1); });

    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#D4537E");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = "";
    svg.appendChild(path);
    var visitedPoints = points.filter(function (_, i) { return visitedMemories[i]; });
    if (visitedPoints.length >= 2) {
      var pd = "M " + visitedPoints[0].x.toFixed(1) + " " + visitedPoints[0].y.toFixed(1);
      visitedPoints.slice(1).forEach(function (p) { pd += " L " + p.x.toFixed(1) + " " + p.y.toFixed(1); });
      var ppath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      ppath.setAttribute("d", pd);
      ppath.setAttribute("fill", "none");
      ppath.setAttribute("stroke", "#D4537E");
      ppath.setAttribute("stroke-width", "3.5");
      ppath.setAttribute("stroke-linecap", "round");
      ppath.setAttribute("stroke-linejoin", "round");
      svg.appendChild(ppath);
    }
  }

  /* ---------------- Birthday & konfeti ---------------- */

  var confetti = [];
  var confettiRunning = false;
  var confettiRaf = null;
  var fireworksTimer = null;
  var CONFETTI_COLORS = ["#D4537E", "#FAC775", "#7F77DD", "#F4C0D1", "#FFFFFF", "#AFA9EC"];
  var MAX_PARTICLES = 80;

  function resizeConfettiCanvas() {
    var canvas = $("#confettiCanvas");
    if (!canvas) return;
    var target = canvas.parentElement;
    canvas.width = (target && target.clientWidth) || window.innerWidth;
    canvas.height = (target && target.clientHeight) || window.innerHeight;
  }

  function spawnConfetti(count, burst, centerRatio) {
    var canvas = $("#confettiCanvas");
    var w = canvas.width || window.innerWidth;
    var h = canvas.height || window.innerHeight;
    var cx = (typeof centerRatio === "number" ? centerRatio : 0.5) * w;
    for (var i = 0; i < count && confetti.length < MAX_PARTICLES; i++) {
      confetti.push({
        x: burst ? cx + (Math.random() - 0.5) * 140 : Math.random() * w,
        y: burst ? h * 0.38 : -20 - Math.random() * h * 0.35,
        vx: burst ? (Math.random() - 0.5) * 7 : (Math.random() - 0.5) * 1.4,
        vy: burst ? -(2 + Math.random() * 5) : 1.8 + Math.random() * 2.6,
        size: 5 + Math.random() * 6,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.25,
        circle: Math.random() > 0.6
      });
    }
  }

  function drawConfettiFrame() {
    var canvas = $("#confettiCanvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confetti.forEach(function (p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.circle) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.heart) {
        var s = p.size / 10;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(-s * 1.4, -s * 0.4, -s * 0.6, -s * 1.5, 0, -s * 0.55);
        ctx.bezierCurveTo(s * 0.6, -s * 1.5, s * 1.4, -s * 0.4, 0, s * 0.9);
        ctx.fill();
      } else {
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.rot * 2)));
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
      }
      ctx.restore();
    });
  }

  function confettiStep() {
    if (!confettiRunning) return;
    var screen = $("#layar-birthday");
    if (!screen || !screen.classList.contains("active")) { stopConfettiLoop(); return; }
    var canvas = $("#confettiCanvas");
    var h = canvas.height || window.innerHeight;
    confetti.forEach(function (p) {
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.8;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.vy < 3) p.vy += 0.06; // efek gravitasi lembut untuk burst
    });
    confetti = confetti.filter(function (p) { return p.y < h + 24; });
    if (confetti.length < 24) spawnConfetti(18, false);
    drawConfettiFrame();
    confettiRaf = window.requestAnimationFrame(confettiStep);
  }

  function startConfettiLoop() {
    resizeConfettiCanvas();
    if (reducedMotion.matches) {
      confetti = [];
      spawnConfetti(40, false);
      confetti.forEach(function (p) { p.y = Math.random() * (window.innerHeight * 0.55); });
      drawConfettiFrame(); // diam, tanpa animasi
      return;
    }
    if (confettiRunning) return;
    confettiRunning = true;
    spawnConfetti(34, false);
    confettiRaf = window.requestAnimationFrame(confettiStep);
    if (!fireworksTimer) {
      fireworksTimer = window.setInterval(function () {
        var screen = $("#layar-birthday");
        if (!screen || !screen.classList.contains("active") || reducedMotion.matches) return;
        spawnConfetti(20, true, 0.15 + Math.random() * 0.7);
      }, 3600);
    }
  }

  function stopConfettiLoop() {
    confettiRunning = false;
    if (fireworksTimer) { window.clearInterval(fireworksTimer); fireworksTimer = null; }
    if (confettiRaf) { window.cancelAnimationFrame(confettiRaf); confettiRaf = null; }
    confetti = [];
    var canvas = $("#confettiCanvas");
    if (canvas) {
      var ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function burstConfetti(count, centerRatio) {
    resizeConfettiCanvas();
    spawnConfetti(count, true, centerRatio);
    if (reducedMotion.matches) { drawConfettiFrame(); return; }
    if (!confettiRunning) {
      confettiRunning = true;
      confettiRaf = window.requestAnimationFrame(confettiStep);
    }
  }

  function spawnHeartBurst() {
    resizeConfettiCanvas();
    var canvas = $("#confettiCanvas");
    var w = canvas.width || window.innerWidth;
    var h = canvas.height || window.innerHeight;
    var colors = ["#D4537E", "#ff8fab", "#F4C0D1", "#ffb703"];
    for (var i = 0; i < 26 && confetti.length < MAX_PARTICLES; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1 + Math.random() * 3.2;
      confetti.push({
        x: w / 2 + (Math.random() - 0.5) * 170,
        y: h * 0.42,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 11 + Math.random() * 9,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: (Math.random() - 0.5) * 0.7,
        vr: (Math.random() - 0.5) * 0.12,
        circle: false,
        heart: true
      });
    }
    if (reducedMotion.matches) { drawConfettiFrame(); return; }
    if (!confettiRunning) {
      confettiRunning = true;
      confettiRaf = window.requestAnimationFrame(confettiStep);
    }
  }

  function renderBirthdayJourney() {
    var holder = $("#journeyBalloons");
    if (!holder) return;
    holder.innerHTML = "";
    var hopes = CONFIG.birthday.harapan || [];
    var memories = CONFIG.kenangan || [];
    var colors = ["#D4537E", "#7F77DD", "#ffb703", "#90e0a8", "#6ecbff"];
    var count = Math.max(hopes.length, 1);
    for (var i = 0; i < count; i++) {
      (function (idx) {
        var memory = memories.length ? memories[idx % memories.length] : null;
        var hopePhoto = (CONFIG.birthday.fotoHarapan || [])[idx] || null;
        var photoSrc = hopePhoto ? hopePhoto.foto : (memory && memory.foto);
        var captionText = (hopePhoto && hopePhoto.caption) || (memory && memory.judul) || "Kenangan kita";
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "journey-balloon";
        btn.setAttribute("aria-label", "Balon harapan: " + captionText + ". Ketuk untuk membuka semua harapan.");

        var shape = document.createElement("span");
        shape.className = "hope-balloon-shape";
        shape.setAttribute("aria-hidden", "true");
        shape.style.setProperty("--warna", colors[idx % colors.length]);
        shape.style.animationDelay = (-jitter(idx * 3 + 7) * 2.4) + "s";
        shape.innerHTML = balloonSVG(colors[idx % colors.length], "journey" + idx);
        btn.appendChild(shape);

        var photo = document.createElement("span");
        photo.className = "journey-photo";
        photo.setAttribute("aria-hidden", "true");
        photo.style.setProperty("--tilt", (((idx * 37) % 9) - 4) + "deg");
        if (photoSrc) {
          var img = document.createElement("img");
          img.src = photoSrc;
          img.alt = "";
          img.width = 300;
          img.height = 375;
          img.loading = "lazy";
          img.decoding = "async";
          var fb = document.createElement("span");
          fb.className = "journey-photo-fallback";
          fb.hidden = true;
          fb.textContent = "🖼️";
          img.addEventListener("error", function () {
            img.hidden = true;
            fb.hidden = false;
          }, { once: true });
          photo.appendChild(img);
          photo.appendChild(fb);
        } else {
          var emoji = document.createElement("span");
          emoji.className = "journey-photo-fallback";
          emoji.textContent = "💜";
          photo.appendChild(emoji);
        }
        btn.appendChild(photo);

        var hope = document.createElement("span");
        hope.className = "hope-text";
        hope.textContent = hopes[idx] || "Semoga harimu secerah ini selalu ya!";
        btn.appendChild(hope);

        btn.addEventListener("click", function () { popHopeBalloon(btn); });
        holder.appendChild(btn);
      })(i);
    }
  }

  function popHopeBalloon(btn) {
    if (!btn || btn.classList.contains("popped")) return;
    btn.classList.add("popped");
    var hopeText = btn.querySelector(".hope-text");
    if (hopeText) {
      btn.setAttribute("aria-label", "Harapan terbuka: " + hopeText.textContent);
    }
    var rect = btn.getBoundingClientRect();
    var ratio = window.innerWidth ? (rect.left + rect.width / 2) / window.innerWidth : 0.5;
    burstConfetti(12, Math.min(0.95, Math.max(0.05, ratio)));
    var all = $$(".journey-balloon");
    var popped = $$(".journey-balloon.popped");
    if (all.length > 0 && popped.length === all.length) {
      var next = $("#birthdayNextBtn");
      if (next) next.classList.remove("hidden");
      window.setTimeout(function () { burstConfetti(20, 0.5); }, 220);
    }
  }

  function startBirthdayJourney() {
    var intro = $("#birthdayIntro");
    var journey = $("#birthdayJourney");
    var screen = $("#layar-birthday");
    if (intro) intro.classList.add("hidden");
    if (journey) journey.classList.remove("hidden");
    if (screen) screen.classList.add("journey-active");
    burstConfetti(18, 0.5);
  }

  function showBirthdayCake() {
    var journey = $("#birthdayJourney");
    var stage = $("#birthdayStageCake");
    var screen = $("#layar-birthday");
    if (journey) journey.classList.add("hidden");
    if (stage) stage.classList.remove("hidden");
    if (screen) screen.classList.remove("journey-active");
    burstConfetti(18, 0.5);
    var candle = $("#candle");
    if (candle) {
      try { candle.focus({ preventScroll: true }); } catch (e) { /* abaikan */ }
    }
  }

  function jitter(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function shadeColor(hex, percent) {
    var n = parseInt(hex.slice(1), 16);
    var t = percent < 0 ? 0 : 255;
    var p = Math.abs(percent) / 100;
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.round((t - r) * p + r);
    g = Math.round((t - g) * p + g);
    b = Math.round((t - b) * p + b);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function balloonSVG(color, seed) {
    var gid = "balgrad-" + seed;
    var light = shadeColor(color, 55);
    var dark = shadeColor(color, -24);
    return '<svg class="hope-balloon-svg" viewBox="0 0 100 172" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="' + light + '"/>'
      + '<stop offset="45%" stop-color="' + color + '"/>'
      + '<stop offset="100%" stop-color="' + dark + '"/>'
      + '</linearGradient></defs>'
      + '<path d="M50 6 C78 6 95 29 95 55 C95 83 77 103 57 113 L50 121 L43 113 C23 103 5 83 5 55 C5 29 22 6 50 6 Z" fill="url(#' + gid + ')" stroke="rgba(38,33,92,.20)" stroke-width="1.5"/>'
      + '<path d="M78 22 C88 34 90 48 87 64" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>'
      + '<ellipse cx="33" cy="38" rx="9" ry="17" fill="#ffffff" opacity=".5" transform="rotate(-18 33 38)"/>'
      + '<path d="M66 20 L68.5 26.5 L75 28 L68.5 29.5 L66 36 L63.5 29.5 L57 28 L63.5 26.5 Z" fill="#ffffff" opacity=".8"/>'
      + '<path d="M43 113 L57 113 L50 126 Z" fill="' + dark + '"/>'
      + '<path d="M44 115 L36 108 M56 115 L64 108" stroke="' + dark + '" stroke-width="2.5" stroke-linecap="round" fill="none"/>'
      + '<path d="M50 126 C39 134 61 142 50 151 C42 158 48 166 57 162 C63 160 62 154 57 155" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.4" stroke-linecap="round"/>'
      + '</svg>';
  }

  function createBunting() {
    var holder = $("#bunting");
    if (!holder || holder.children.length > 0) return;
    var colors = ["#D4537E", "#FAC775", "#7F77DD", "#F4C0D1", "#90e0a8", "#6ecbff"];
    var count = 14;
    for (var i = 0; i < count; i++) {
      var progress = i / (count - 1);
      var flag = document.createElement("span");
      flag.className = "bunting-flag";
      flag.style.setProperty("--warna", colors[i % colors.length]);
      flag.style.background = colors[i % colors.length];
      flag.style.left = (progress * 94 + 3) + "%";
      flag.style.top = (4 + Math.sin(progress * Math.PI) * 20 + jitter(i * 3 + 11) * 3) + "px";
      flag.style.setProperty("--dur", (2.4 + jitter(i * 5 + 2) * 1.8).toFixed(2) + "s");
      flag.style.setProperty("--del", (-jitter(i * 7 + 4) * 2).toFixed(2) + "s");
      holder.appendChild(flag);
    }
  }

  function createBirthdayNotes() {
    var holder = $("#birthdayNotes");
    if (!holder || holder.children.length > 0) return;
    var glyphs = ["🎵", "⭐", "🎶", "💜", "✨", "🎈", "🎵", "⭐"];
    glyphs.forEach(function (glyph, i) {
      var s = document.createElement("span");
      s.className = "note-float";
      s.textContent = glyph;
      s.style.left = (5 + i * 12 + (jitter(i * 9 + 2) * 4 - 2)) + "%";
      s.style.fontSize = (20 + (i % 3) * 5) + "px";
      s.style.animationDuration = (8 + jitter(i * 4 + 6) * 5).toFixed(2) + "s";
      s.style.animationDelay = (-jitter(i * 6 + 1) * 9).toFixed(2) + "s";
      holder.appendChild(s);
    });
  }

  function splitBirthdayTitle(el) {
    if (!el) return;
    var text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var palette = ["#F4C0D1", "#FAC775", "#FFFFFF", "#CECBF6", "#F4C0D1", "#FAC775", "#FFFFFF"];
    text.split("").forEach(function (ch, i) {
      var span = document.createElement("span");
      span.className = "title-letter";
      span.setAttribute("aria-hidden", "true");
      span.textContent = ch === " " ? "\u00A0" : ch;
      span.style.setProperty("--warna", palette[i % palette.length]);
      span.style.setProperty("--del", (i * 0.065).toFixed(3) + "s");
      span.style.setProperty("--rot", (jitter(i * 7 + 1) * 10 - 5).toFixed(2) + "deg");
      span.style.setProperty("--amp", (-(4 + jitter(i * 11 + 5) * 5)).toFixed(1) + "px");
      span.style.setProperty("--dur", (2.2 + jitter(i * 13 + 9) * 3.4).toFixed(2) + "s");
      span.addEventListener("animationend", function (e) {
        if (e.animationName === "hurufMasuk") span.classList.add("idle");
      });
      el.appendChild(span);
    });
  }

  function initBirthday() {
    var title = $("#birthdayTitle");
    title.textContent = CONFIG.birthday.judulUcapan;
    splitBirthdayTitle(title);
    var sub = $("#birthdaySub");
    sub.textContent = "Khazimatus Intan Ilmiyah!!";
    splitBirthdayTitle(sub);

    var holder = $("#balloons");
    if (holder && holder.children.length === 0) {
      var colors = ["#D4537E", "#FAC775", "#7F77DD", "#F4C0D1", "#ffb703", "#90e0a8", "#6ecbff", "#ff8fab", "#D4537E", "#7F77DD", "#FAC775", "#F4C0D1"];
      colors.forEach(function (color, i) {
        var b = document.createElement("span");
        b.className = "balloon";
        b.style.left = (3 + i * 8 + (jitter(i * 5 + 1) * 3 - 1.5)) + "%";
        b.style.setProperty("--warna", color);
        b.innerHTML = balloonSVG(color, "bg" + i);
        var scale = 0.8 + (i % 3) * 0.18;
        b.style.width = Math.round(58 * scale) + "px";
        b.style.animationDuration = (10 + jitter(i * 3 + 2) * 7) + "s";
        b.style.animationDelay = (-jitter(i * 7 + 3) * 9) + "s";
        holder.appendChild(b);
      });
    }
    createBunting();
    createBirthdayNotes();

    var introText = $("#birthdayIntroText");
    if (introText) {
      introText.textContent = CONFIG.birthday.teksPembuka || "Hari ini ada hari istimewa…";
    }
    renderBirthdayJourney();
    var startBtn = $("#birthdayStartBtn");
    if (startBtn) startBtn.addEventListener("click", startBirthdayJourney);
    var nextBtn = $("#birthdayNextBtn");
    if (nextBtn) nextBtn.addEventListener("click", showBirthdayCake);
    var photoImg = $("#birthdayPhotoImg");
    if (photoImg) {
      photoImg.addEventListener("error", function () {
        // Jika gagal load, tetap tampil figure dengan fallback
        // jangan sembunyikan figure karena foto gagal load
      });
    }

    var candle = $("#candle");
    var holdTimer = null;
    function cancelHold() {
      if (holdTimer) { window.clearTimeout(holdTimer); holdTimer = null; }
      candle.classList.remove("holding");
    }
    candle.addEventListener("pointerdown", function () {
      if (candle.classList.contains("blown")) { setCandleBlown(false); return; }
      cancelHold();
      candle.classList.add("holding");
      var hint = $("#candleHint");
      if (hint) hint.textContent = "Tahan terus… tiup pelan-pelan 🕯️";
      holdTimer = window.setTimeout(function () {
        holdTimer = null;
        candle.classList.remove("holding");
        setCandleBlown(true);
      }, 1000);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (evt) {
      candle.addEventListener(evt, function () {
        if (!holdTimer) return;
        cancelHold();
        if (!candle.classList.contains("blown")) {
          var hint = $("#candleHint");
          if (hint) hint.textContent = "Hampir! Tahan apinya sebentar lagi ya… 🕯️";
        }
      });
    });
    candle.addEventListener("click", function (e) {
      // detail===0 berarti aktivasi keyboard (Enter/Space), bukan klik pointer.
      if (e.detail === 0) blowCandle();
    });
    candle.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }

  function showBirthdayPhoto() {
    var figure = $("#birthdayPhoto");
    var img = $("#birthdayPhotoImg");
    var caption = $("#birthdayPhotoCaption");
    if (!figure || !img) return;
    var first = (CONFIG.kenangan && CONFIG.kenangan[0]) || {};
    var src = CONFIG.birthday.fotoPenutup || first.foto;
    if (!src) return;
    if (img.getAttribute("src") !== src) img.src = src;
    img.alt = first.judul || "Foto kenangan favorit kita";
    if (caption) caption.textContent = "khazimatus intan ilmiyah";
    figure.classList.remove("hidden");
  }

  function setCandleBlown(blown) {
    var candle = $("#candle");
    var wish = $("#birthdayWish");
    var hint = $("#candleHint");
    var screen = $("#layar-birthday");
    var photo = $("#birthdayPhoto");
    var toLetter = $("#birthdayToLetter");
    if (!candle) return;
    candle.classList.toggle("blown", blown);
    candle.classList.remove("holding");
    if (screen) screen.classList.toggle("lights-warm", blown);
    if (blown) {
      if (wish) {
        wish.textContent = CONFIG.birthday.ucapanSetelahLilinPadam;
        wish.classList.remove("hidden");
      }
      showBirthdayPhoto();
      if (toLetter) toLetter.classList.remove("hidden");
      if (hint) hint.textContent = "Yay, lilinnya padam! Semua harapan baik untuk kamu 🎉";
      candle.setAttribute("aria-label", "Nyalakan lagi lilinnya");
      burstConfetti(42, 0.5);
      spawnHeartBurst();
      window.setTimeout(function () { if (candle.classList.contains("blown")) burstConfetti(18, 0.25); }, 180);
      window.setTimeout(function () { if (candle.classList.contains("blown")) { burstConfetti(18, 0.78); spawnHeartBurst(); } }, 380);
      var cake = $("#cake");
      if (cake) {
        cake.classList.remove("celebrate");
        void cake.offsetWidth;
        cake.classList.add("celebrate");
        window.setTimeout(function () { cake.classList.remove("celebrate"); }, 700);
      }
    } else {
      if (wish) wish.classList.add("hidden");
      if (photo) photo.classList.add("hidden");
      if (toLetter) toLetter.classList.add("hidden");
      if (hint) hint.textContent = "Tahan apinya sebentar untuk meniup lilinnya… 🕯️";
      candle.setAttribute("aria-label", "Tahan untuk meniup lilin, atau tekan Enter");
    }
  }

  function blowCandle() {
    var candle = $("#candle");
    if (!candle) return;
    setCandleBlown(!candle.classList.contains("blown"));
  }

  /* ---------------- Letter ---------------- */

  function initLetter() {
    $("#letterSalam").textContent = CONFIG.letter.salam;
    var body = $("#letterBody");
    body.innerHTML = "";
    (CONFIG.letter.paragraf || []).forEach(function (para) {
      var p = document.createElement("p");
      p.textContent = para;
      body.appendChild(p);
    });
    $("#letterSign").textContent = CONFIG.letter.penutup + ",\n" + CONFIG.namaKamu + " 💜";

    var btn = $("#envelopeBtn");
    btn.addEventListener("click", openLetter);
    var closeBtn = $("#letterClose");
    if (closeBtn) closeBtn.addEventListener("click", closeLetter);
  }

  var letterTimers = [];

  function clearLetterTimers() {
    letterTimers.forEach(function (t) { window.clearTimeout(t); });
    letterTimers = [];
  }

  function openLetter() {
    var btn = $("#envelopeBtn");
    var paper = $("#letterPaper");
    var hint = $("#envelopeHint");
    if (!btn || !paper || btn.classList.contains("open")) return;
    clearLetterTimers();
    btn.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-label", "Membuka surat…");
    if (hint) hint.textContent = "Membuka amplopnya… 💌";
    letterTimers.push(window.setTimeout(function () {
      // Amplop memudar hilang; yang tersisa hanya kertas suratnya.
      btn.classList.add("gone");
      paper.classList.remove("hidden");
      paper.scrollTop = 0;
      if (hint) hint.textContent = "💌";
    }, 1050));
    letterTimers.push(window.setTimeout(function () {
      btn.classList.add("hidden");
    }, 1650));
  }

  function closeLetter() {
    var btn = $("#envelopeBtn");
    var paper = $("#letterPaper");
    var hint = $("#envelopeHint");
    clearLetterTimers();
    if (paper) paper.classList.add("hidden");
    if (btn) {
      btn.classList.remove("hidden");
      btn.classList.remove("gone");
      btn.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Buka amplop surat");
    }
    if (hint) hint.textContent = "Ketuk amplopnya untuk membuka surat…";
  }

  /* ---------------- Lagu Buat Kamu ---------------- */

  function updateSongButtons() {
    songButtons.forEach(function (btn, idx) {
      if (!btn) return;
      var isCurrent = idx === currentSongIndex;
      var isPlaying = isCurrent && songPlaying && !audio.paused;
      btn.textContent = isPlaying ? "❚❚ Jeda" : "▶ Putar";
      btn.classList.toggle("playing", isPlaying);
      btn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
      btn.setAttribute("aria-label", isPlaying ? "Jeda lagu ini" : "Putar lagu ini");
    });
  }

  function toggleSong(index, btn) {
    void btn;
    var item = CONFIG.lagu[index];
    if (!item || !item.src) return;
    if (currentSongIndex === index && songPlaying) {
      audio.pause();
      songPlaying = false;
      updateSongButtons();
      return;
    }
    if (currentSongIndex === index && !songPlaying) {
      playAudio();
      return;
    }
    stopMusic();
    audio.src = item.src;
    currentSongIndex = index;
    playAudio();
  }

  function renderSongs() {
    var list = $("#songList");
    list.innerHTML = "";
    songButtons = [];
    (CONFIG.lagu || []).forEach(function (item, idx) {
      var card = document.createElement("article");
      card.className = "song-card";

      var info = document.createElement("div");
      var title = document.createElement("h3");
      title.className = "song-title";
      title.textContent = item.judul;
      var artist = document.createElement("p");
      artist.className = "song-artist";
      artist.textContent = item.artis || "";
      var reason = document.createElement("p");
      reason.className = "song-reason";
      reason.textContent = item.alasan || "";
      info.appendChild(title);
      info.appendChild(artist);
      info.appendChild(reason);
      card.appendChild(info);

      if (item.src) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-play";
        btn.textContent = "▶ Putar";
        btn.setAttribute("aria-pressed", "false");
        btn.addEventListener("click", function () { toggleSong(idx, btn); });
        card.appendChild(btn);
        songButtons[idx] = btn;
      } else if (item.url) {
        var link = document.createElement("a");
        link.className = "btn-play";
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Buka lagu ↗";
        card.appendChild(link);
        songButtons[idx] = null;
      } else {
        var disabled = document.createElement("button");
        disabled.type = "button";
        disabled.className = "btn-play";
        disabled.disabled = true;
        disabled.textContent = "Lagu menyusul…";
        card.appendChild(disabled);
        songButtons[idx] = null;
      }
      list.appendChild(card);
    });
  }

  /* ---------------- Menu & mulai ---------------- */

  function renderMenuTitle() {
    $("#menuTitle").textContent = " " + CONFIG.namaTeman;
  }

  function init() {
    var pinInput = $("#pinInput");
    if (CONFIG.pinLength) pinInput.maxLength = CONFIG.pinLength;
    renderPinDots();
    updatePinClock();
    window.setInterval(updatePinClock, 10000);

    renderMenuTitle();
    renderMemories();
    initBirthday();
    initLetter();
    renderSongs();

    $("#pinForm").addEventListener("submit", submitPin);
    $$(".pin-key").forEach(function (b) {
      b.addEventListener("click", function () { handlePinKey(b.getAttribute("data-pin-key")); });
    });
    pinInput.addEventListener("input", function () {
      var total = CONFIG.pinLength || 4;
      var clean = pinInput.value.replace(/\D/g, "").slice(0, total);
      if (clean !== pinInput.value) pinInput.value = clean;
      renderPinDots();
      if (clean.length === total) window.setTimeout(attemptPin, 80);
    });
    var pinDots = $("#pinDots");
    if (pinDots) pinDots.addEventListener("click", function () { pinInput.focus(); });
    document.addEventListener("keydown", function (e) {
      var pinScreen = $("#layar-pin");
      if (unlocked || !pinScreen || !pinScreen.classList.contains("active")) return;
      if (document.activeElement === pinInput) return; // input native yang menangani
      if (/^\d$/.test(e.key)) handlePinKey(e.key);
      else if (e.key === "Backspace") handlePinKey("backspace");
      else if (e.key === "Enter") attemptPin();
    });
    $$(".btn-mute").forEach(function (btn) {
      btn.addEventListener("click", toggleMute);
    });
    audio.addEventListener("play", updateSongButtons);
    audio.addEventListener("pause", function () { songPlaying = false; updateSongButtons(); });

    window.addEventListener("hashchange", handleRoute);
    window.addEventListener("resize", function () {
      drawThread();
      var birthday = $("#layar-birthday");
      if (birthday && birthday.classList.contains("active")) resizeConfettiCanvas();
    });
    window.addEventListener("orientationchange", function () {
      window.setTimeout(drawThread, 350);
    });
    window.addEventListener("load", drawThread);
    if ("ResizeObserver" in window) {
      var board = $("#board");
      if (board) new ResizeObserver(function () { drawThread(); }).observe(board);
    }

    handleRoute();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
