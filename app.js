const root = document.documentElement;
const themeBtn = document.getElementById('theme');
function setTheme(dark) {
  root.classList.toggle('dark', dark);
  themeBtn.firstElementChild.className = 'bx ' + (dark ? 'bx-sun' : 'bx-moon');
}
try { setTheme(localStorage.getItem('theme') === 'dark'); } catch {}
themeBtn.addEventListener('click', () => {
  const dark = !root.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
});

const stage = document.getElementById('stage');
const img = stage.querySelector('img');
const canvas = stage.querySelector('canvas');
const ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mouse parallax
if (!calm) {
  addEventListener('pointermove', e => {
    stage.style.setProperty('--ry', (e.clientX / innerWidth - .5) * 18 + 'deg');
    stage.style.setProperty('--rx', (.5 - e.clientY / innerHeight) * 12 + 'deg');
  });
}

// Particle scatter and re-form. Needs a web server (GitHub Pages works).
let busy = false;
function particles() {
  if (busy || calm || !img.naturalWidth) return;
  const N = 90, size = canvas.clientWidth, off = document.createElement('canvas');
  off.width = off.height = N;
  const o = off.getContext('2d');
  o.drawImage(img, 0, 0, N, N);
  let px;
  try { px = o.getImageData(0, 0, N, N).data; } catch { return; }
  canvas.width = canvas.height = size;
  const cell = size / N, dots = [];
  for (let y = 0; y < N * .9; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, [r, g, b, a] = px.slice(i, i + 4);
    if (a < 128 || (r > 245 && g > 245 && b > 245)) continue;
    const angle = Math.random() * 6.28, far = size * (.2 + Math.random() * .5);
    dots.push({ x: x * cell, y: y * cell, dx: Math.cos(angle) * far, dy: Math.sin(angle) * far, c: `rgb(${r},${g},${b})` });
  }
  busy = true;
  stage.classList.add('scattered');
  const start = performance.now();
  (function frame(now) {
    const t = Math.max(0, Math.min(1, (now - start) / 1600));
    const spread = (1 - t) ** 3;
    ctx.clearRect(0, 0, size, size);
    for (const d of dots) {
      ctx.fillStyle = d.c;
      ctx.fillRect(d.x + d.dx * spread, d.y + d.dy * spread, cell + .5, cell + .5);
    }
    if (t < 1) return requestAnimationFrame(frame);
    stage.classList.remove('scattered');
    setTimeout(() => { ctx.clearRect(0, 0, size, size); busy = false; }, 300);
  })(start);
}
stage.addEventListener('click', particles);
if (img.complete) particles(); else img.addEventListener('load', particles);
