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












// toggle bubble
tip.addEventListener('click', (e) => {
  e.stopPropagation();
  popup.classList.toggle('show');
});

honey.addEventListener('click', (e) => {
  e.stopPropagation();
  popup.classList.toggle('show');
});

document.addEventListener('click', (e) => {
  if (!popup.contains(e.target)) {
    popup.classList.remove('show');
  }
});














//reveals on scroll (starts when Enter is pressed)

const enterButton = document.getElementById('enter');
const library = document.getElementById('library');
const revealItems = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.2 });

function setLibrary(open) {
  library.classList.toggle('open', open);
  enterButton.setAttribute('aria-expanded', String(open));
  enterButton.setAttribute('aria-label', open ? 'Close library' : 'Enter library');

  if (open) {
    revealItems.forEach(item => observer.observe(item));
  } else {
    observer.disconnect();
    revealItems.forEach(item => item.classList.remove('visible'));
  }
}

enterButton.addEventListener('click', () => {
  setLibrary(!library.classList.contains('open'));
});



//image grid 



const overlay = document.getElementById("overlay");
const overlayImg = document.getElementById("overlay-img");
const lens = document.getElementById("lens");

let zoom = 3; // magnification level

document.querySelectorAll(".imagegrid img").forEach(img => {
  img.addEventListener("click", () => {
    if (!overlay || !overlayImg || !lens) return; // no zoom overlay on this page yet
    overlayImg.src = img.src;
    lens.style.backgroundImage = `url("${img.src}")`;
    overlay.classList.add("show");
  });
});

function closeOverlay() {
  overlay.classList.remove("show");
  lens.classList.remove("active");
}