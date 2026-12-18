import { useEffect, useRef } from 'react';

export default function ParticleBg() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    let w, h, raf;
    const resize = () => {
      w = cv.width = innerWidth;
      h = cv.height = innerHeight;
    };
    resize();
    const N = innerWidth < 600 ? 25 : 55;
    const ps = Array.from({ length: N }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 2.5 + 0.8,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -Math.random() * 0.4 - 0.1
    }));
    const mouse = { x: -999, y: -999 };
    const onMove = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    addEventListener('resize', resize);
    addEventListener('mousemove', onMove);

    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 100 && d > 0) { p.x += (dx / d) * 1.5; p.y += (dy / d) * 1.5; }
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        if (p.x < -5) p.x = w + 5;
        if (p.x > w + 5) p.x = -5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fillStyle = 'rgba(165,232,106,.55)';
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('mousemove', onMove);
    };
  }, []);

  return <canvas id="bg-canvas" ref={ref} aria-hidden="true" />;
}
