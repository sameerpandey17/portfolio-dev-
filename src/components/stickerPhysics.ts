type Sticker = {
  button: HTMLButtonElement;
  x: number; y: number;
  vx: number; vy: number;
  spin: number;
};

type Drag = {
  item: Sticker;
  id: number;
  startX: number; startY: number;
  offsetX: number; offsetY: number;
  time: number;
  moved: boolean;
};

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

// Separate the disks and exchange the part of their velocity along the impact normal.
// A sticker held by the pointer has infinite mass.
function bump(a: Sticker, b: Sticker, diameter: number, held?: Sticker) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= diameter) return;
  const nx = distance ? dx / distance : 1;
  const ny = distance ? dy / distance : 0;
  const weightA = held === a ? 0 : 1;
  const weightB = held === b ? 0 : 1;
  const overlap = (diameter - distance) / (weightA + weightB);
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  const impulse = 1.48 * Math.max(0, approach) / (weightA + weightB);
  a.x -= weightA * nx * overlap;
  a.y -= weightA * ny * overlap;
  b.x += weightB * nx * overlap;
  b.y += weightB * ny * overlap;
  a.vx -= weightA * nx * impulse;
  a.vy -= weightA * ny * impulse;
  b.vx += weightB * nx * impulse;
  b.vy += weightB * ny * impulse;
  // A near-vertical landing should roll off instead of balancing indefinitely.
  if (Math.abs(nx) < .12 && approach > 90) {
    const upper = dy < 0 ? b : a;
    if (upper !== held) upper.vx += upper.x > 0 ? -60 : 60;
  }
}

export function attachStickers(row: HTMLDivElement) {
  const resetButton = row.querySelector<HTMLButtonElement>(".reset-stickers")!;
  const items: Sticker[] = Array.from(row.querySelectorAll<HTMLButtonElement>(".sticker"),
    button => ({ button, x: 0, y: 0, vx: 0, vy: 0, spin: 0 }));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let drag: Drag | undefined;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let layer = 2;
  let limit = 0;
  let ceiling = 0;
  let size = 0;

  // Coordinates are relative to the footer row. The floor is always clear of links.
  function measure() {
    const rect = row.getBoundingClientRect();
    size = rect.height;
    limit = Math.max(0, document.documentElement.clientWidth / 2 - size * .74);
    ceiling = Math.min(0, 12 - rect.top);
  }

  function render() {
    for (const { button, x, y, spin } of items) {
      button.style.setProperty("--x", x + "px");
      button.style.setProperty("--y", y + "px");
      button.style.setProperty("--spin", spin + "deg");
    }
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (drag) drag.item.button.releasePointerCapture(drag.id);
    drag = undefined;
    layer = 2;
    measure();
    for (const [i, item] of items.entries()) {
      item.x = (i - (items.length - 1) / 2) * size * .8;
      item.y = item.vx = item.vy = item.spin = 0;
      item.button.style.zIndex = "";
      delete item.button.dataset.grabbed;
    }
    if (document.activeElement === resetButton) items[1].button.focus({ preventScroll: true });
    resetButton.hidden = true;
    render();
  }

  // For reduced motion, keep the order chosen by the drag and leave room
  // for each sticker without playing out the collisions.
  function settle() {
    const sorted = [...items].sort((a, b) => a.x - b.x);
    const gap = Math.min(size * .8, 2 * limit / (items.length - 1));
    let left = -limit;
    for (const [i, item] of sorted.entries()) {
      item.x = clamp(item.x, left, limit - gap * (sorted.length - 1 - i));
      left = item.x + gap;
      item.y = item.vx = item.vy = item.spin = 0;
    }
    render();
  }

  function step(dt: number) {
    for (const item of items) {
      if (item === drag?.item) continue;
      item.vy += (item.button.dataset.design === "plane" ? 1150 : 1900) * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
    }
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        bump(items[i], items[j], size * .8, drag?.item);
      }
    }
    for (const item of items) {
      if (item === drag?.item) continue;
      if (Math.abs(item.x) > limit) {
        item.x = Math.sign(item.x) * limit;
        item.vx = -Math.sign(item.x) * Math.abs(item.vx) * .55;
      }
      if (item.y < ceiling) {
        item.y = ceiling;
        item.vy = Math.abs(item.vy) * .38;
      }
      if (item.y >= 0) {
        item.y = 0;
        const bounce = item.button.dataset.design === "carrot" ? .57 : .38;
        item.vy = item.vy > 85 ? -item.vy * bounce : 0;
      }
      const grounded = item.y === 0 && item.vy === 0;
      item.vx *= Math.exp(-(grounded ? 6 : .72) * dt);
      if (Math.abs(item.vx) < 4) item.vx = 0;
      item.spin += (clamp(item.vx * .024, -26, 26) - item.spin) * dt * 13;
    }
  }

  function tick(now: number) {
    // Substep fast throws so two stickers can't tunnel through each other.
    let remaining = clamp((now - previous) / 1000, .001, .05);
    previous = now;
    elapsed += remaining;
    // Stop the solver even if a pile gets wedged against a side wall.
    if (!drag && elapsed > 3) {
      frame = 0;
      settle();
      return;
    }
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120);
      step(dt);
      remaining -= dt;
    }
    render();
    const active = items.some(s => s !== drag?.item &&
      (s.y !== 0 || s.vx !== 0 || s.vy !== 0 || Math.abs(s.spin) > .1));
    frame = active ? requestAnimationFrame(tick) : 0;
  }

  function run() {
    elapsed = 0;
    if (reduced.matches) {
      if (drag) {
        drag.item.spin = 0;
        render();
      } else {
        settle();
      }
    } else if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function find(event: Event) {
    return items.find(s => s.button === event.target);
  }

  function raise(item: Sticker) {
    measure();
    item.button.style.zIndex = String(++layer);
    resetButton.hidden = false;
  }

  function toss(item: Sticker, direction: number) {
    raise(item);
    const design = item.button.dataset.design;
    item.vx = direction * (design === "plane" ? 535 : 340);
    item.vy = design === "carrot" ? -665 : -550;
    if (design === "camera" && !reduced.matches) {
      item.button.querySelector("img")?.animate(
        [{ filter: "brightness(1)" }, { filter: "brightness(1.8)" }, { filter: "brightness(1)" }],
        { duration: 260 }
      );
    }
    if (reduced.matches) item.x = clamp(item.x + (direction || 1) * size, -limit, limit);
    run();
  }

  function down(e: PointerEvent) {
    const item = find(e);
    if (!item || drag || !e.isPrimary || e.button !== 0) return;
    raise(item);
    item.button.setPointerCapture(e.pointerId);
    item.button.dataset.grabbed = "";
    item.vx = item.vy = 0;
    drag = {
      item, id: e.pointerId, time: e.timeStamp, moved: false,
      startX: e.clientX, startY: e.clientY,
      offsetX: e.clientX - item.x, offsetY: e.clientY - item.y,
    };
  }

  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const { item, offsetX, offsetY } = drag;
    if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4) drag.moved = true;
    if (!drag.moved) return;
    const dt = clamp((e.timeStamp - drag.time) / 1000, .008, .06);
    const x = clamp(e.clientX - offsetX, -limit, limit);
    const y = clamp(e.clientY - offsetY, ceiling, 0);
    item.vx = clamp(.4 * item.vx + .6 * (x - item.x) / dt, -1550, 1550);
    item.vy = clamp(.4 * item.vy + .6 * (y - item.y) / dt, -1450, 1450);
    item.x = x;
    item.y = y;
    item.spin = clamp(item.vx * .012, -14, 14);
    drag.time = e.timeStamp;
    run();
  }

  function up(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const { item, moved, time } = drag;
    drag = undefined;
    delete item.button.dataset.grabbed;
    if (!moved && e.type === "pointerup") {
      toss(item, item.x > 0 ? 1 : -1);
      return;
    }
    // A deliberate pause before letting go drops the sticker straight down.
    const momentum = e.type === "pointerup" ? clamp(1 - (e.timeStamp - time) / 90, 0, 1) : 0;
    item.vx *= momentum;
    item.vy *= momentum;
    run();
  }

  function key(e: KeyboardEvent) {
    if (e.key === "Escape") return reset();
    const item = find(e);
    if (!item || drag || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "ArrowDown") return reset();
    toss(item, e.key === "ArrowUp" ? 0 : e.key === "ArrowLeft" ? -1 : 1);
  }

  const events = new AbortController();
  const options = { signal: events.signal };
  row.addEventListener("pointerdown", down, options);
  row.addEventListener("pointermove", move, options);
  row.addEventListener("pointerup", up, options);
  row.addEventListener("pointercancel", up, options);
  row.addEventListener("lostpointercapture", up, options);
  row.addEventListener("keydown", key, options);
  row.addEventListener("click", event => {
    const item = find(event);
    if (item && event.detail === 0 && !drag) toss(item, item.x > 0 ? 1 : -1);
  }, options);
  resetButton.addEventListener("click", reset, options);
  window.addEventListener("resize", reset, options);
  reduced.addEventListener("change", reset, options);
  reset();
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
  };
}
