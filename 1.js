// ---------- Flying doves ----------
(function () {
  const layer = document.querySelector('.birds');
  if (!layer) return;

  // Set to true if your gif faces LEFT (so it gets flipped when flying right)
  const GIF_FACES_LEFT = false;

  const GIF = 'assets/dove.gif';

  // width in px, speed in px/s, dir: 1 = flies right, -1 = flies left,
  // y = rough height on screen (0 = top, 1 = bottom)
  // Smaller birds are slower and a bit fainter so they feel further away.
  const BIRDS = [
    { width: 180, speed: 140, dir:  1, y: 0.22, opacity: 1.00 },
    { width: 120, speed:  95, dir: -1, y: 0.40, opacity: 0.95 },
    { width:  90, speed:  75, dir:  1, y: 0.58, opacity: 0.90 },
    { width:  70, speed:  60, dir: -1, y: 0.15, opacity: 0.85 },
    { width:  55, speed:  48, dir:  1, y: 0.70, opacity: 0.80 }
  ];

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let enabled = true;
  let last = 0;

  const birds = BIRDS.map(function (cfg) {
    const el = document.createElement('img');
    el.src = GIF;
    el.alt = '';
    el.draggable = false;
    el.className = 'bird';
    el.style.width = cfg.width + 'px';
    el.style.opacity = cfg.opacity;
    layer.appendChild(el);

    const b = {
      el: el,
      cfg: cfg,
      x: 0,
      baseY: 0,
      phase: Math.random() * Math.PI * 2,
      // very gentle vertical drift: small and slow
      amp: 6 + cfg.width * 0.06,
      freq: 0.25 + Math.random() * 0.15
    };

    placeBird(b, true);
    return b;
  });

  function placeBird(b, initial) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const bw = b.cfg.width;

    // Random-ish height around the preferred spot
    b.baseY = h * (b.cfg.y + (Math.random() - 0.5) * 0.12);

    if (initial) {
      // Spread birds across the screen on first load
      b.x = Math.random() * w;
    } else {
      // Re-enter from just outside the side they came in from
      b.x = b.cfg.dir === 1 ? -bw - 20 : w + 20;
    }
  }

  function frame(now) {
    if (!enabled) { last = 0; return; }   // stopped by the toggle
    if (!last) last = now;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;

    const w = window.innerWidth;

    for (const b of birds) {
      const cfg = b.cfg;
      const el = b.el;
      const bw = cfg.width;

      b.x += cfg.speed * cfg.dir * dt;

      // Gentle, slow glide up and down (no fast wobble)
      const y = b.baseY + Math.sin(t * b.freq * Math.PI * 2 + b.phase) * b.amp;

      // Tiny tilt following the glide (max a couple of degrees)
      const vy = Math.cos(t * b.freq * Math.PI * 2 + b.phase) * b.amp * b.freq * Math.PI * 2;
      const tilt = Math.atan2(vy, cfg.speed) * (180 / Math.PI) * cfg.dir;

      // Flip so the bird faces the way it is flying
      const faceRight = cfg.dir === 1;
      const flip = (faceRight !== !GIF_FACES_LEFT) ? -1 : 1;

      el.style.transform =
        'translate3d(' + b.x + 'px,' + y + 'px,0) ' +
        'rotate(' + tilt + 'deg) ' +
        'scaleX(' + flip + ')';

      // Off screen? Come back in from the other side at a new height
      if ((cfg.dir === 1 && b.x > w + 20) || (cfg.dir === -1 && b.x < -bw - 20)) {
        placeBird(b, false);
      }
    }

    requestAnimationFrame(frame);
  }

  if (reduceMotion) {
    // Respect "reduce motion": leave the birds still where they are
    for (const b of birds) {
      b.el.style.transform = 'translate3d(' + b.x + 'px,' + b.baseY + 'px,0)';
    }
  } else {
    requestAnimationFrame(frame);
  }

  // Used by the Background toggles
  window.setBirdsEnabled = function (on) {
    if (on === enabled) return;
    enabled = on;
    layer.hidden = !on;
    if (on && !reduceMotion) requestAnimationFrame(frame);
  };
})();


// ---------- Background toggles ----------
(function () {
  const birdsToggle = document.getElementById('toggle-birds');
  const skyToggle   = document.getElementById('toggle-sky');
  const video       = document.querySelector('.bg-video');
  if (!birdsToggle || !skyToggle) return;

  function load(key) {
    try { return localStorage.getItem(key) !== 'off'; } catch (e) { return true; }
  }

  function save(key, on) {
    try { localStorage.setItem(key, on ? 'on' : 'off'); } catch (e) {}
  }

  function setBirds(on) {
    birdsToggle.checked = on;
    document.getElementById('birds-state').textContent = on ? 'ON' : 'OFF';
    if (window.setBirdsEnabled) window.setBirdsEnabled(on);
    save('pi-birds', on);
  }

  function setSky(on) {
    skyToggle.checked = on;
    document.getElementById('sky-state').textContent = on ? 'ON' : 'OFF';
    if (video) {
      video.hidden = !on;
      if (on) {
        const p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    }
    save('pi-sky', on);
  }

  birdsToggle.addEventListener('change', function () { setBirds(birdsToggle.checked); });
  skyToggle.addEventListener('change', function () { setSky(skyToggle.checked); });

  // Restore what the visitor picked last time (both ON the first time they visit)
  setBirds(load('pi-birds'));
  setSky(load('pi-sky'));
})();



// ---------- Text size ----------
(function () {
  const range   = document.getElementById('font-range');
  const smaller = document.getElementById('font-smaller');
  const bigger  = document.getElementById('font-bigger');
  const label   = document.getElementById('font-state');
  if (!range) return;

  function setSize(value) {
    const size = Math.min(20, Math.max(13, Number(value) || 14));
    range.value = size;
    label.textContent = size + 'px';
    smaller.disabled = size === 13;
    bigger.disabled = size === 20;
    document.documentElement.style.setProperty('--panel-font', size + 'px');
    try { localStorage.setItem('pi-font', size); } catch (e) {}
    window.dispatchEvent(new Event('resize'));   // updates the panel scroll bars
  }

  function restore() {
    let saved = null;
    try { saved = localStorage.getItem('pi-font'); } catch (e) {}
    setSize(saved);
  }

  range.addEventListener('input', () => setSize(range.value));
  smaller.addEventListener('click', () => setSize(Number(range.value) - 1));
  bigger.addEventListener('click', () => setSize(Number(range.value) + 1));
  window.addEventListener('pageshow', (e) => { if (e.persisted) restore(); });  // Back button

  restore();
})();

















//dropdown menu
const dropdown = document.querySelector(".dropdown");
const menu = document.getElementById("menu");

menu.addEventListener("click", (e) => {
  e.stopPropagation();
  dropdown.classList.toggle("open");
});

// close when clicking anywhere else
document.addEventListener("click", () => {
  dropdown.classList.remove("open");
});






//panel (runs once for every .panel on the page)

document.querySelectorAll(".panel").forEach((panel) => {
  const content = panel.querySelector(".content");
  const scrollbar = panel.querySelector(".scrollbar");
  const track = panel.querySelector(".track");
  const thumb = panel.querySelector(".thumb");
  const btnUp = panel.querySelector(".arrow.up");
  const btnDown = panel.querySelector(".arrow.down");

  const MIN_THUMB = 40;    // smallest thumb height in px
  const ARROW_STEP = 8;    // px per tick while an arrow is held

  // How far the text can scroll, and how far the thumb can travel
  const maxScroll = () => content.scrollHeight - content.clientHeight;
  const maxThumb = () => track.clientHeight - thumb.offsetHeight;

  // Set the thumb size and position to match the text
  function updateThumb() {
    scrollbar.classList.toggle("hidden", maxScroll() <= 0);
    if (maxScroll() <= 0) return;

    const ratio = content.clientHeight / content.scrollHeight;
    thumb.style.height = Math.max(track.clientHeight * ratio, MIN_THUMB) + "px";

    const progress = content.scrollTop / maxScroll();
    thumb.style.top = progress * maxThumb() + "px";
    thumb.setAttribute("aria-valuenow", Math.round(progress * 100));
  }

  // Mouse wheel, touch and keyboard scrolling also move the thumb
  content.addEventListener("scroll", updateThumb);
  window.addEventListener("resize", updateThumb);
  window.addEventListener("load", updateThumb);   // after images have loaded

  // ---------- Drag the thumb ----------
  let startY = 0;
  let startScroll = 0;

  thumb.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    startY = e.clientY;
    startScroll = content.scrollTop;
    thumb.setPointerCapture(e.pointerId);
  });

  thumb.addEventListener("pointermove", (e) => {
    if (!thumb.hasPointerCapture(e.pointerId) || maxThumb() <= 0) return;
    const moved = e.clientY - startY;
    content.scrollTop = startScroll + moved * (maxScroll() / maxThumb());
  });

  // ---------- Click on the track to jump one page ----------
  track.addEventListener("pointerdown", (e) => {
    if (e.target !== track) return;   // ignore clicks on the thumb
    const direction = e.clientY < thumb.getBoundingClientRect().top ? -1 : 1;
    content.scrollBy({ top: direction * content.clientHeight * 0.9, behavior: "smooth" });
  });

  // ---------- Arrow buttons (hold to keep scrolling) ----------
  function setupArrow(button, direction) {
    let timer = null;
    const stop = () => clearInterval(timer);

    button.addEventListener("pointerdown", () => {
      stop();
      content.scrollTop += direction * 30;
      timer = setInterval(() => content.scrollTop += direction * ARROW_STEP, 20);
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach((type) =>
      button.addEventListener(type, stop)
    );

    // Enter / Space on the keyboard
    button.addEventListener("click", (e) => {
      if (e.detail === 0) content.scrollTop += direction * 40;
    });
  }

  setupArrow(btnUp, -1);
  setupArrow(btnDown, 1);

  updateThumb();
});











// ---------- Notes pad: add this file to every page ----------
(function () {
  const TEXT = "pi-notes-text";
  const DRAW = "pi-notes-drawing";
  const OPEN = "pi-notes-open";

  // The pad is built here. Every visible part is one of your PNGs.
  document.body.insertAdjacentHTML("beforeend", `
    <div class="np" hidden>
      <img class="np-bg" src="assets/notes_pad.png" alt="Notes">

      <!-- invisible strip over the title bar, used for dragging -->
      <div class="np-handle" style="position:absolute; left:6.81%; top:4%; width:82.38%; height:9.2%; cursor:grab; touch-action:none;"></div>

      <button type="button" class="np-close" aria-label="Close notes">
        <img src="assets/notes_close.png" alt="">
      </button>

      <img class="np-tabs" src="assets/notes_tab_type.png" alt="">
      <!-- invisible click areas on top of the words in the tab bar -->
      <button type="button" class="np-type" data-mode="type" aria-label="Type"></button>
      <button type="button" class="np-draw" data-mode="draw" aria-label="Draw"></button>

      <textarea class="np-text" aria-label="Notes" placeholder="⋆˙⟡ Keep notes as you go"></textarea>
      <canvas class="np-canvas" width="658" height="830"></canvas>

      <button type="button" class="np-clear" aria-label="Clear">
        <img src="assets/notes_clear.png" alt="">
      </button>
      <button type="button" class="np-save" aria-label="Save">
        <img src="assets/notes_save.png" alt="">
      </button>
    </div>`);

  const pad = document.querySelector(".np");
  const handle = pad.querySelector(".np-handle");
  const text = pad.querySelector(".np-text");
  const canvas = pad.querySelector(".np-canvas");
  const tabs = pad.querySelector(".np-tabs");
  const ctx = canvas.getContext("2d");

  // ----- save and load (kept in this browser) -----
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  const saveText = () => store(TEXT, text.value);
  const saveDrawing = () => store(DRAW, canvas.toDataURL());
  function save() { saveText(); saveDrawing(); }

  function load() {
    try {
      text.value = localStorage.getItem(TEXT) || "";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const drawing = localStorage.getItem(DRAW);
      if (drawing) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0);
        img.src = drawing;
      }
    } catch (e) {}
  }

  // ----- open and close -----
  function show(open) {
    pad.hidden = !open;
    store(OPEN, open ? "yes" : "no");
  }

  const notebook = document.querySelector(".notebook img");
  if (notebook) notebook.addEventListener("click", () => show(pad.hidden));
  pad.querySelector(".np-close").addEventListener("click", () => show(false));

  // ----- drag by the title bar -----
  let grab = null;   // where on the pad you took hold of it

  handle.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;   // left click or touch only
    e.preventDefault();           // no text selection while dragging
    const box = pad.getBoundingClientRect();
    grab = { x: e.clientX - box.left, y: e.clientY - box.top };
    handle.setPointerCapture(e.pointerId);
    handle.style.cursor = "grabbing";   // closed hand while dragging
  });

  handle.addEventListener("pointermove", (e) => {
    if (!grab) return;
    const maxX = document.documentElement.clientWidth - pad.offsetWidth;
    const maxY = window.innerHeight - pad.offsetHeight;
    pad.style.left = Math.max(0, Math.min(e.clientX - grab.x, maxX)) + "px";
    pad.style.top = Math.max(0, Math.min(e.clientY - grab.y, maxY)) + "px";
    pad.style.right = "auto";     // override the CSS right/bottom
    pad.style.bottom = "auto";
  });

  handle.addEventListener("lostpointercapture", () => {
    grab = null;
    handle.style.cursor = "grab";       // open hand again
  });

  // ----- Type / Draw -----
  function setMode(mode) {
    pad.dataset.mode = mode;
    tabs.src = "assets/notes_tab_" + mode + ".png";   // swaps the highlighted tab
    if (mode === "type") text.focus();
  }
  pad.querySelectorAll("[data-mode]").forEach((b) =>
    b.addEventListener("click", () => setMode(b.dataset.mode)));

  // ----- pen -----
  function point(e) {
    const box = canvas.getBoundingClientRect();
    return [
      (e.clientX - box.left) * canvas.width / box.width,
      (e.clientY - box.top) * canvas.height / box.height
    ];
  }

  function line(from, to) {
    ctx.strokeStyle = "#ffd3e9";   // pen colour
    ctx.lineWidth = 5;             // pen thickness
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(...from);
    ctx.lineTo(...to);
    ctx.stroke();
  }

  let last = null;
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    last = point(e);
    line(last, last);              // a single click makes a dot
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!last) return;
    const now = point(e);
    line(last, now);
    last = now;
  });
  ["pointerup", "pointercancel"].forEach((type) =>
    canvas.addEventListener(type, () => {
      last = null;
      saveDrawing();               // saved after every stroke
    }));

  // ----- buttons -----
  text.addEventListener("input", saveText);   // saved as you type
  pad.querySelector(".np-save").addEventListener("click", () => {
    save();
    alert("Your notes are saved 🪽་༘࿐ ");
  });
  pad.querySelector(".np-clear").addEventListener("click", () => {
    if (!confirm("Clear all your notes? This action cannot be undone.")) return;
    text.value = "";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    save();
  });

  // Coming back with the Back button: show the newest notes
  window.addEventListener("pageshow", (e) => { if (e.persisted) load(); });

  load();
  setMode("type");
  try { pad.hidden = localStorage.getItem(OPEN) !== "yes"; } catch (e) {}
})();