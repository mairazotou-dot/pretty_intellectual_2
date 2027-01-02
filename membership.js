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


















// ---------- Library card maker ----------
(function () {
  const nameInput    = document.getElementById('input-name');
  const surnameInput = document.getElementById('input-surname');
  const bookInput    = document.getElementById('input-book');
  const colorInput   = document.getElementById('input-color');
  if (!nameInput) return;

  function updateCard() {
    const book = bookInput.selectedOptions[0];

    document.getElementById('card-name').textContent    = nameInput.value || 'Name';
    document.getElementById('card-surname').textContent = surnameInput.value || 'Surname';
    document.getElementById('card-title').textContent   = book.text;
    document.getElementById('card-author').textContent  = book.dataset.author;

    document.querySelector('.cards').style.setProperty('--card-color', colorInput.value);
  }

  [nameInput, surnameInput, bookInput, colorInput].forEach(function (input) {
    input.addEventListener('input', updateCard);
  });

  updateCard();
})();





// ---------- Photo: upload or camera ----------
(function () {
  const box       = document.getElementById('card-photo');
  const fileInput = document.getElementById('input-photo');
  const uploadBtn = document.getElementById('btn-upload');
  const cameraBtn = document.getElementById('btn-camera');
  const snapBtn   = document.getElementById('btn-snap');
  if (!box || !fileInput) return;

  const placeholder = box.innerHTML;   // "Your photo here!"
  let photo = null;                    // the chosen picture
  let stream = null;                   // the running camera
  let video = null;

  // show the chosen picture, or the placeholder text
  function showPhoto() {
    if (!photo) { box.innerHTML = placeholder; return; }
    const img = document.createElement('img');
    img.src = photo;
    img.alt = 'Your photo';
    box.replaceChildren(img);
  }

  // cut the middle of the picture to the frame's shape and shrink it
  function keepPhoto(source, width, height, mirror) {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 763;               // same shape as 21.7 x 27.6 mm
    const ctx = canvas.getContext('2d');
    const scale = Math.max(canvas.width / width, canvas.height / height);
    const w = width * scale;
    const h = height * scale;
    if (mirror) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(source, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    photo = canvas.toDataURL('image/jpeg', 0.92);
  }

  function stopCamera() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    snapBtn.disabled = true;
    cameraBtn.textContent = 'Open Camera';
    showPhoto();
  }

  // ----- upload -----
  uploadBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      keepPhoto(img, img.naturalWidth, img.naturalHeight, false);
      URL.revokeObjectURL(img.src);
      stopCamera();
    };
    img.onerror = () => alert('This file could not be opened. Try a JPG or PNG.');
    img.src = URL.createObjectURL(file);
    fileInput.value = '';              // so the same file can be picked again
  });

  // ----- camera -----
  cameraBtn.addEventListener('click', async () => {
    if (stream) { stopCamera(); return; }
    cameraBtn.disabled = true;         // while the browser asks permission
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      box.replaceChildren(video);
      await video.play();
      snapBtn.disabled = false;
      cameraBtn.textContent = 'Close Camera';
    } catch (e) {
      stopCamera();
      alert('Camera not available. Allow access, or upload a file instead.');
    }
    cameraBtn.disabled = false;
  });

  snapBtn.addEventListener('click', () => {
    if (!video.videoWidth) return;
    keepPhoto(video, video.videoWidth, video.videoHeight, true);
    stopCamera();
  });
})();







// ---------- Pattern on / off + which pattern ----------
(function () {
  const toggle = document.getElementById('input-pattern');
  const choice = document.getElementById('input-pattern-type');
  if (!toggle || !choice) return;

  function update() {
    const cards = document.querySelector('.cards');
    if (toggle.checked) cards.dataset.pattern = choice.value;
    else delete cards.dataset.pattern;

    document.getElementById('pattern-row').hidden = !toggle.checked;   // show the dropdown
    document.getElementById('pattern-state').textContent = toggle.checked ? 'ON' : 'OFF';
  }

  toggle.addEventListener('change', update);
  choice.addEventListener('change', update);
  update();
})();
