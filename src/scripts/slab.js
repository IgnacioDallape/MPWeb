// Corte longitudinal de tejido en vivo (sección Descripción): se puede girar con el dedo o el mouse
// y la aguja avanza, pegada a la sonda, hasta la lesión a medida que la sección entra en pantalla.
const box = document.getElementById('slab');
const canvas = document.getElementById('slab-canvas');

async function start() {
  if (!box || !canvas || canvas.dataset.ready) return;
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return;
  } catch {
    return;
  }
  canvas.dataset.ready = '1';
  const { tissueView, POSE } = await import('./tissue.js');
  const view = tissueView(canvas);
  view.renderer.setPixelRatio(2);
  const resize = () => canvas.clientWidth && view.resize(canvas.clientWidth, canvas.clientHeight);
  new ResizeObserver(resize).observe(canvas);
  resize();
  await view.ready();

  let yaw = 0;
  let pitch = POSE.pitch;
  let vel = 0;
  let dragging = false;
  let touched = false;
  let lx = 0;
  let ly = 0;
  box.addEventListener('pointerdown', (e) => {
    dragging = touched = true;
    lx = e.clientX;
    ly = e.clientY;
    box.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    vel = (e.clientX - lx) * 0.006;
    yaw += vel;
    if (e.pointerType === 'mouse') pitch += (e.clientY - ly) * 0.003;
    lx = e.clientX;
    ly = e.clientY;
  });
  const end = () => (dragging = false);
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lines = [...box.querySelectorAll('[data-slab-line]')];
  const dots = [...box.querySelectorAll('[data-slab-dot]')];
  const t0 = performance.now();
  let sway = reduced ? 0 : 0.1;
  let ins = 1;
  let running = true;
  const frame = () => {
    const t = (performance.now() - t0) / 1000;
    if (!dragging) {
      vel *= 0.93;
      yaw += vel;
    }
    // El corte siempre queda a la vista: se puede girar, pero no dar vuelta
    yaw = Math.max(-0.5, Math.min(0.95, yaw));
    pitch = Math.max(0.1, Math.min(0.45, pitch));
    if (touched) sway *= 0.95;
    const r = box.getBoundingClientRect();
    const goal = reduced ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (innerHeight * 0.5)));
    ins += (goal - ins) * 0.08;
    view.render({ yaw: POSE.yaw + yaw + Math.sin(t * 0.45) * sway, pitch, ins: ins * ins * (3 - 2 * ins), t: reduced ? 0 : t });
    view.labels().forEach(([x, y], i) => {
      lines[i]?.setAttribute('x1', x * 100);
      lines[i]?.setAttribute('y1', y * 75);
      dots[i]?.setAttribute('cx', x * 100);
      dots[i]?.setAttribute('cy', y * 75);
    });
    if (running) requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) {
      running = true;
      requestAnimationFrame(frame);
    } else if (!e.isIntersecting) running = false;
  }).observe(box);
  requestAnimationFrame(frame);
  canvas.classList.remove('opacity-0');
  box.querySelector('[data-slab-poster]')?.classList.add('opacity-0');
}

// Se monta tras la primera interacción y cuando la sección se acerca a la pantalla.
let interacted = false;
let near = false;
const go = () => interacted && near && start();
['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((ev) =>
  addEventListener(ev, () => ((interacted = true), go()), { passive: true, once: true })
);
if (box) {
  new IntersectionObserver(
    ([e], o) => {
      if (!e.isIntersecting) return;
      near = true;
      go();
      o.disconnect();
    },
    { rootMargin: '400px 0px' }
  ).observe(box);
}
