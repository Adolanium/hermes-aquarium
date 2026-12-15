// Project a rippled water surface onto a tile once. Where neighboring
// rays converge the light gets brighter. Drift two copies at different
// speeds rather than recalculating the refraction on every frame.
function sunlight() {
  const tile = document.createElement("canvas");
  const n = 288,
    step = tau / n;
  tile.width = tile.height = n;
  const ctx = tile.getContext("2d");
  const pixels = ctx.createImageData(n, n);
  const energy = new Uint16Array(n * n);
  for (let j = 0; j < n * 3; j++) {
    const y = (j * step) / 3;
    for (let i = 0; i < n * 3; i++) {
      const x = (i * step) / 3;
      const a = 7 * sin(4 * x + 3 * y + cos(3 * y) + 1.2 * sin(x + y));
      const b = 6 * cos(3 * x - 5 * y + sin(4 * x) + 1.7 * cos(x - 2 * y));
      const u = i / 3 + a + b + 3 * cos(8 * x + 2 * y);
      const v = j / 3 + a - b + 4 * sin(7 * y - 2 * x);
      energy[((n + v) % n | 0) * n + ((n + u) % n | 0)]++;
    }
  }
  for (let i = 0; i < energy.length; i++) {
    const k = i * 4;
    pixels.data[k] = 151;
    pixels.data[k + 1] = 247;
    pixels.data[k + 2] = 255;
    pixels.data[k + 3] = max(0, energy[i] - 9) * 6;
  }
  ctx.putImageData(pixels, 0, 0);
  return tile;
}

// One clock for the entire window, even when chat is split into tiles.
function ocean(controls) {
  const root = document.createElement("div");
  root.className = "aq-ocean";
  root.setAttribute("aria-hidden", "true");
  const surface = document.createElement("canvas");
  root.append(surface);
  document.body.prepend(root);
  const ctx = surface.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const panes = new Map();
  let timer,
    frame,
    previous = 0,
    lastInput = performance.now();
  let light,
    mask,
    width,
    height,
    ratio,
    tier,
    time = 0,
    flow = 0,
    speed = 0;
  let quiet = false,
    busy = false,
    paused = false;
  function fit() {
    width = max(1, root.clientWidth);
    height = max(1, root.clientHeight);
    ratio = min(
      1,
      Math.sqrt([160000, 420000, 780000][tier] / (width * height)),
    );
    surface.width = Math.ceil(width * ratio);
    surface.height = Math.ceil(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    light ??= ctx.createPattern(sunlight(), "repeat");
    mask = ctx.createLinearGradient(0, 0, 0, height);
    for (const [offset, alpha] of [
      [0, 0],
      [0.1, 0.63],
      [0.29, 0.07],
      [0.6, 0],
      [0.91, 0.39],
      [1, 0.56],
    ])
      mask.addColorStop(offset, "rgba(0,0,0," + alpha + ")");
  }
  function paint() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < (tier ? 2 : 1); i++) {
      ctx.save();
      const k = i ? -1 : 1;
      ctx.translate(
        k * 35 * sin(time * 0.22) + 24 * cos(time * 0.13 + i),
        14 * cos(time * 0.18 + i),
      );
      ctx.transform(
        1.76 + i * 0.44,
        0.05 * sin(time * 0.21 + i),
        k * 0.34,
        0.66 + i * 0.16,
        0,
        0,
      );
      ctx.globalAlpha = i ? 0.24 : 0.36;
      ctx.fillStyle = light;
      const pad = width + height + 120;
      ctx.fillRect(-pad, -pad, 2 * pad, 3 * pad);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
    const count = min([36, 82, 128][tier], Math.ceil((width * height) / 14500));
    for (let i = 0; i < count; i++) {
      const bubble = i % 5 === 0;
      const y =
        1 -
        ((i * 0.618 + flow * (bubble ? 0.029 : 0.008) * (1 + (i % 7) / 10)) %
          1);
      const edge = 0.017 + ((i * 0.0718) % 0.125);
      const x = bubble ? (i % 2 ? edge : 1 - edge) : (i * 0.3819) % 1;
      const px = x * width + (bubble ? 8 : 25) * sin(5 * y + flow * 0.33 + i);
      const py = y * height;
      const r = bubble ? 2.2 + (i % 4) : 1 + (i % 3) * 0.43;
      ctx.globalAlpha = min(1, y * 10, (1 - y) * 10) * (0.55 + 0.29 * speed);
      if (bubble) {
        ctx.strokeStyle = "#99edff99";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, tau);
        ctx.stroke();
        dot(ctx, px - r * 0.35, py - r * 0.6, r * 0.27, "#efffff");
      } else dot(ctx, px, py, r, "#b5faffab");
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    const dt = previous ? min(0.6, (now - previous) / 1000) : 0;
    previous = now;
    speed += (Number(busy) - speed) * (1 - Math.exp(-dt * 1.8));
    time += dt;
    flow += dt * (1 + 0.86 * speed);
    paint();
    const idle = now - lastInput;
    if (!quiet && idle > 30000) {
      quiet = true;
      for (const pane of panes.keys()) pane.rest(true);
    }
    if (idle >= 60000 && !busy) return;
    const fps = quiet ? 3 : [6, 12, 18][tier];
    timer = setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, 1000 / fps);
  }
  function refresh() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    previous = 0;
    busy = [...panes.values()].some((p) => p.visible && p.busy);
    const level = min(
      2,
      ...[...panes.values()].filter((p) => p.visible).map((p) => p.level),
    );
    const running =
      controls.enabled && !reduced.matches && !paused && !document.hidden;
    root.hidden = ![...panes.values()].some((p) => p.visible);
    root.toggleAttribute("data-still", reduced.matches || !controls.enabled);
    if (root.hidden || !running) {
      if (reduced.matches || !controls.enabled)
        ctx.clearRect(0, 0, width, height);
      return;
    }
    if (
      tier !== level ||
      root.clientWidth !== width ||
      root.clientHeight !== height
    ) {
      tier = level;
      fit();
    }
    frame = requestAnimationFrame(tick);
  }
  function wake() {
    lastInput = performance.now();
    if (!quiet) return;
    quiet = false;
    for (const pane of panes.keys()) pane.rest(false);
    refresh();
  }
  const suspend = (value) => {
    paused = value;
    refresh();
  };
  controls.background.add(suspend);
  const opts = { signal: events.signal, passive: true };
  for (const event of [
    "pointermove",
    "pointerdown",
    "keydown",
    "wheel",
    "focus",
  ])
    window.addEventListener(event, wake, opts);
  window.addEventListener("resize", refresh, opts);
  document.addEventListener("visibilitychange", refresh, opts);
  reduced.addEventListener("change", refresh, opts);
  return {
    update(pane, visible, busy, level) {
      const old = panes.get(pane);
      if (!old && quiet) pane.rest(true);
      panes.set(pane, { visible, busy, level });
      refresh();
    },
    remove(pane) {
      panes.delete(pane);
      refresh();
      if (panes.size) return;
      events.abort();
      controls.background.delete(suspend);
      root.remove();
      controls.ocean = null;
    },
  };
}

// A short-lived, tightly cropped canvas per travelling fish. The old and
// new tanks have different dimensions, so paths use viewport coordinates.
function crossing(origin, target, canvas, quality) {
  const sprites = new Map();
  const start = performance.now();
  for (const f of target) {
    const from = origin.get(f.id);
    if (!from) continue;
    const el = document.createElement("canvas");
    el.className = "aq-crossing";
    el.setAttribute("aria-hidden", "true");
    const scale = min(1.5, devicePixelRatio, quality.ratio);
    const width = Math.ceil(315 * max(from.size, 0.85));
    const height = Math.ceil(width * 0.6);
    el.width = Math.ceil(width * scale);
    el.height = Math.ceil(height * scale);
    el.style.cssText = `position:fixed;top:0;left:0;width:${width}px;height:${height}px;pointer-events:none;z-index:1`;
    const ctx = el.getContext("2d");
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    document.body.append(el);
    sprites.set(f.id, { el, ctx, from, width, height });
  }
  function clear() {
    for (const { el } of sprites.values()) el.remove();
    sprites.clear();
  }
  return {
    clear,
    retain(rows) {
      // A profile switch can replace a swimmer before its last frame.
      for (const [id, sprite] of sprites) {
        if (rows.some((row) => row.id === id)) continue;
        sprite.el.remove();
        sprites.delete(id);
      }
    },
    get done() {
      return !sprites.size;
    },
    paint(f, size, dir, t, index) {
      const sprite = sprites.get(f.id);
      if (!sprite) return false;
      const { el, ctx, from, width, height } = sprite;
      const p = max(0, (performance.now() - start - index * 43) / 850);
      if (p >= 1) {
        el.remove();
        sprites.delete(f.id);
        return false;
      }
      const bounds = canvas.getBoundingClientRect();
      const k = p * p * (3 - 2 * p);
      const dx = bounds.left + f.x - from.x;
      const x = from.x + k * dx;
      const y =
        from.y +
        k * (bounds.top + f.y - from.y) +
        sin(PI * k) * (index % 2 ? 1 : -1) * min(52, abs(dx) * 0.09);
      const facing = Math.sign(dx) || dir;
      const turn = min(1, p * 5, (1 - p) * 5);
      const angle = (p < 0.5 ? from.dir : dir) * (1 - turn) + facing * turn;
      el.style.transform = `translate3d(${x - width / 2}px,${y - height / 2}px,0)`;
      el.style.opacity = String(1 - 0.68 * sin(PI * p));
      ctx.clearRect(0, 0, width, height);
      fish(
        ctx,
        {
          ...f,
          x: width / 2,
          y: height / 2,
          beat: f.beat + 1.6 * sin(PI * p),
          rays: 8,
          simple: true,
        },
        t,
        from.size + k * (size - from.size),
        angle,
      );
      return true;
    },
  };
}
