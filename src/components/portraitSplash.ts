const gravity = 1320; // CSS pixels per second squared

// Measure the visible lines rather than the full width of the paragraph.
// A narrow screen can also put a navigation link directly under the photo.
function surfaces(header: HTMLElement) {
  const range = document.createRange();
  const edges = [];
  for (const node of header.querySelectorAll("nav svg, nav span, #about p")) {
    if (node.matches("svg")) {
      edges.push(node.getBoundingClientRect());
    } else {
      range.selectNodeContents(node);
      edges.push(...range.getClientRects());
    }
  }
  return edges.sort((a, b) => a.top - b.top);
}

function bead(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, stretch = 1) {
  const fill = ctx.createRadialGradient(x - r * .3, y - r * .4, 0, x, y, r * stretch);
  fill.addColorStop(0, "#edfcff");
  fill.addColorStop(.4, "#74d5ffcc");
  fill.addColorStop(.84, "#278dd9db");
  fill.addColorStop(1, "#59bfff");
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, r / Math.sqrt(stretch), r * stretch, 0, 0, 2 * Math.PI);
  ctx.fill();
}

export function splashPortrait(button: HTMLButtonElement, canvas: HTMLCanvasElement, done: () => void) {
  const ctx = canvas.getContext("2d");
  const photo = button.querySelector("img");
  const header = button.closest("header");
  if (!ctx || !photo || !header) return null;

  const bounds = canvas.getBoundingClientRect();
  const box = button.getBoundingClientRect();
  const edges = surfaces(header).filter(edge => edge.top > box.bottom);
  if (!edges.length) return null;

  const room = bounds.right - box.right;
  const drops = [
    { from: 0, height: .44, delay: .06, radius: 3.9, speed: -176, up: 115 },
    { from: 1, height: .63, delay: .14, radius: 3.3, speed: 0, up: 92 },
    { from: 0, height: .79, delay: .21, radius: 2.6, speed: -85, up: 48 },
    { from: .57, height: .98, delay: .275, radius: 4.5, speed: -41, up: 0 },
  ].map(({ from, height, delay, radius, speed, up }) => {
    const startX = box.left + box.width * from;
    const startY = box.top + box.height * height - bounds.top;
    const launch = { startX: startX - bounds.left, startY, delay, radius, up };
    // The outer droplet has no text beneath it. Let it disperse in the gutter.
    if (from === 1) {
      return { ...launch, x: launch.startX + room * .86, flight: .365, y: null };
    }
    // Solve for the descending part of the arc at each line of text.
    const targets = edges.map(edge => {
      const y = edge.top - bounds.top + edge.height * .14;
      const flight = (up + Math.sqrt(up * up + 2 * gravity * (y - startY - radius))) / gravity;
      const predicted = startX + speed * flight;
      const x = Math.max(edge.left + 3, Math.min(edge.right - 3, predicted));
      return { x: x - bounds.left, y, flight, miss: Math.abs(x - predicted) };
    });
    const hit = targets.reduce((best, target) => target.miss < best.miss ? target : best);
    return { ...hit, ...launch };
  });

  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  ctx.scale(scale, scale);
  const wobble = photo.animate(
    [0, -7, 6, -3.5, 2, -.8, 0].map(angle => ({
      transform: "rotate(" + angle + "deg)", easing: "ease-in-out",
    })),
    { duration: 495 }
  );

  const start = performance.now();
  let frame: number;
  function stop() {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", stop);
    wobble.cancel();
    canvas.width = canvas.height = 0;
    done();
  }
  const draw = (now: number) => {
    const elapsed = (now - start) / 1000;
    ctx.clearRect(0, 0, bounds.width, bounds.height);
    let alive = false;
    for (const { x, y, startX, startY, up, flight, delay, radius } of drops) {
      const t = elapsed - delay;
      const after = t - flight;
      if (after >= (y === null ? 0 : .4)) continue;
      alive = true;
      if (t <= 0) continue;
      if (after < 0) {
        const fade = y === null ? Math.min(1, -after / .15) : 1;
        const r = radius * Math.min(1, t / .05) * fade;
        const height = startY - up * t + .5 * gravity * t * t;
        bead(ctx, startX + (x - startX) * t / flight, height, r, 1 + Math.max(0, gravity * t - up) / 2000);
        continue;
      }
      if (y === null) continue;

      // Flatten on impact, then send smaller beads back up in short arcs.
      const spread = 1 - (1 - after / .4) ** 3;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * (1 + spread * 3), 1.4 + spread * 1.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(59, 169, 234, " + (.9 - after * 2.25) + ")";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      for (const direction of [-1, -.37, .52, 1]) {
        const lift = (1 - Math.abs(direction) * .42) * Math.sqrt(2 * gravity * radius * 5);
        const height = after * (lift - .5 * gravity * after);
        if (height <= 0) continue;
        const size = radius * .43 * (1 - after * gravity / (2 * lift));
        bead(ctx, x + direction * 105 * after, y - height, size);
      }
    }
    if (alive) frame = requestAnimationFrame(draw);
    else stop();
  }
  window.addEventListener("resize", stop);
  frame = requestAnimationFrame(draw);
  return stop;
}
