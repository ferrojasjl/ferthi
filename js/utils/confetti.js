/**
 * Lightweight confetti canvas burst & optional gentle Web Audio chimes.
 */

export function launchConfetti(durationMs = 1700) {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ['#0D6E6E', '#E7613B', '#EAB040', '#1B8A5A', '#F6F4EE', '#2CB1B1'];
  const pieces = Array.from({ length: 78 }, () => ({
    x: w * 0.5 + (Math.random() - 0.5) * 140,
    y: h * 0.35 + (Math.random() - 0.5) * 60,
    vx: (Math.random() - 0.5) * 10,
    vy: -Math.random() * 11 - 4,
    size: Math.random() * 7 + 5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.25,
    color: colors[Math.floor(Math.random() * colors.length)],
    shape: Math.random() > 0.4 ? 'rect' : 'circle'
  }));

  const start = performance.now();
  function frame(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, w, h);
    const alpha = Math.max(0, 1 - elapsed / durationMs);
    pieces.forEach((p) => {
      p.vy += 0.28;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    if (elapsed < durationMs) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  }
  requestAnimationFrame(frame);
}

let audioCtx = null;
function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function playTone(kind, enabled = true) {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playNote = (freq, startOffset, dur, vol = 0.08, type = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.02);
  };

  if (kind === 'correct') {
    playNote(523.25, 0, 0.16, 0.08);
    playNote(659.25, 0.08, 0.22, 0.08);
  } else if (kind === 'wrong') {
    playNote(260, 0, 0.16, 0.07, 'triangle');
    playNote(210, 0.1, 0.22, 0.07, 'triangle');
  } else if (kind === 'complete') {
    playNote(523.25, 0, 0.18, 0.09);
    playNote(659.25, 0.09, 0.18, 0.09);
    playNote(783.99, 0.18, 0.22, 0.09);
    playNote(1046.5, 0.28, 0.36, 0.1);
  } else if (kind === 'tap') {
    playNote(440, 0, 0.05, 0.03);
  }
}
