// All measurements are CSS pixels. The scene never requests more chat space.
export function capacity(width, height, side = false) {
  if (side) return Math.min(3, Math.max(1, Math.floor(height / 165)));
  if (height < 70) return Math.max(1, Math.min(3, Math.floor(width / 175)));
  const columns = width >= 450 ? 2 : 1;
  const rows = height >= 224 ? 2 : 1;
  return columns * rows;
}

// Keep survivors in place even when their priority changes. Only overflow
// replaces a swimmer, and the focused profile always has a seat.
export function cast(rows, limit, previous = []) {
  const score = (r) =>
    r.focus ? 4 : r.pinned && r.active ? 3 : r.active ? 2 : r.pinned ? 1 : 0;
  const ranked = [...rows].sort(
    (a, b) =>
      score(b) - score(a) ||
      Number(previous.includes(b.id)) - Number(previous.includes(a.id)),
  );
  const front = ranked.slice(0, limit);
  const slots = front.map((_, i) => front.find((r) => r.id === previous[i]));
  const incoming = front.filter((r) => !slots.includes(r));
  return slots.map((r) => r || incoming.shift());
}

export function qualityFor(mode, level, small, working) {
  const index =
    mode === "Auto" ? level : ["Eco", "Balanced", "Cinematic"].indexOf(mode);
  const tier = index < 0 ? 1 : index;
  return {
    tier,
    fps: small ? (working ? 15 : 8) : [15, 24, 30][tier],
    ratio: [1, 1.5, 2][tier],
    pixels: [700000, 1500000, 2400000][tier],
  };
}

// Hysteresis avoids oscillation. Sample actual missed deadlines as well as
// submission time because deferred Canvas paints can finish after draw().
export function adapt(meter, cost, interval, budget) {
  meter.total++;
  if (cost > budget * 0.56 || interval > budget * 1.55) meter.slow++;
  if (cost < budget * 0.23 && interval < budget * 1.28) meter.fast++;
  if (meter.total < 45) return false;
  const before = meter.level;
  meter.good = meter.fast >= 42 ? meter.good + 1 : 0;
  if (meter.slow >= 9) meter.level = Math.max(0, before - 1);
  else if (meter.good >= 4) meter.level = Math.min(2, before + 1);
  meter.total = meter.fast = meter.slow = 0;
  if (before !== meter.level) meter.good = 0;
  return before !== meter.level;
}
