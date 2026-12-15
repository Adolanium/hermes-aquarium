// Anatomy in local coordinates, nose to the right. The decorated flank is
// reusable across frames. Fin rays and moving specular highlights are live.
const { sin, cos, abs, min, max, PI } = Math;
const anatomy = [
  {
    outline:
      "M-23 -5 C1 -4 12 -26 40 -21 Q61 -19 72 -3 Q75 0 72 1 L71 4 Q53 22 27 18 C8 16 -1 5 -23 6Z",
    eye: [61, -4, 4.4],
    gill: 50,
    nose: 72,
    depth: 21,
    spacing: 3.68,
  },
  {
    outline:
      "M-33 -6 C-13 -11 -16 -28 4 -29 C28 -31 30 -15 51 -3 L55 -1 Q57 1 54 2 C35 8 32 26 9 26 C-12 25 -14 11 -33 6Z",
    eye: [41, -3, 4.1],
    gill: 30,
    nose: 54,
    depth: 29,
    spacing: 2.64,
  },
  {
    outline:
      "M-37 -9 C-16 -13 -4 -29 24 -27 Q52 -26 69 -5 Q74 0 70 2 Q74 5 62 12 Q41 30 10 24 C-4 23 -19 10 -37 10Z",
    eye: [55, -5, 4.8],
    gill: 42,
    nose: 71,
    depth: 27,
    spacing: 2.8,
  },
  {
    outline:
      "M-37 -5 C-7 -4 12 -22 46 -15 C61 -13 71 -9 82 -2 L81 2 C57 21 22 16 2 12 Q-17 5 -37 5Z",
    eye: [70, -2, 4.6],
    gill: 59,
    nose: 82,
    depth: 16,
    spacing: 2.25,
  },
];
function ramp(g, stops) {
  stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
  return g;
}
function line(c, x, y, a, b, ...stops) {
  return ramp(c.createLinearGradient(x, y, a, b), stops);
}
function spot(c, x, y, r, ...stops) {
  return ramp(c.createRadialGradient(x, y, 0, x, y, r), stops);
}
function path(c, d, fill, stroke, width = 0.6) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
  return p;
}
function oval(c, x, y, w, h, color) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, PI * 2);
  c.fillStyle = color;
  c.fill();
}
function gleam(c, x, y, r, color) {
  oval(c, x, y, r, r, spot(c, x, y, r, color, color.slice(0, 7) + "00"));
}
function eye(c, [x, y, r], light, base) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  oval(c, 0, 0.08, 1.09, 1.1, "#26142a96");
  oval(
    c,
    0,
    0,
    0.96,
    0.96,
    line(c, 0, -1, 0, 1, "#fffff9", light, base, "#fffacb"),
  );
  oval(
    c,
    0.05,
    0,
    0.79,
    0.82,
    spot(c, 0.28, 0.22, 1.1, "#030611", "#020617", "#204964", "#95e5ff"),
  );
  oval(c, 0.25, -0.42, 0.18, 0.16, "#ffffff");
  oval(c, 0.53, -0.1, 0.085, 0.085, "#b1f8ff");
  path(c, "M-.71 .24 Q-.53 .85 .39 .69 Q-.46 1 -.71 .24", "#5edcffcc");
  c.restore();
}
function scales(c, { depth, spacing: s, gill }, light) {
  // Successive rows overlap like roof tiles. The pitch compresses at the
  // dorsal ridge and belly as each scale rolls away from the light.
  for (let j = -12; j <= 12; j++) {
    const a = (j * 1.27) / 12,
      y = depth * sin(a),
      h = depth * 0.115 * cos(a);
    for (let i = 0; i < 45; i++) {
      const x = gill - s * (i + 0.5 * (j & 1)) - abs(y) * 0.26;
      if (x < -40) break;
      const q = 0.5 + 0.5 * sin(i * 41.28 + j * 19.36);
      const spark = 0.5 + 0.5 * cos(i * 2.57 + j * 5.26);
      const v =
        y +
        0.0019 * (x - 17) ** 2 * sin(a) * -1 +
        0.49 * sin(x * 0.16 + j * 0.32);
      c.save();
      c.translate(x, v);
      c.scale(s, h);
      c.globalAlpha = 0.13 + q * 0.21;
      path(
        c,
        "M.38 -.88 Q-.2 -1 -.62 0 Q-.45 .82 .24 .94 Q.88 0 .38 -.88Z",
        line(
          c,
          0,
          -1,
          0.3,
          0.9,
          "#230d5270",
          "#130c4144",
          spark > 0.6 ? light + "94" : "#bdfeff5c",
          "#fff7d1",
        ),
        "#3113327a",
        0.075,
      );
      c.globalAlpha = min(1, (0.1 + 0.65 * q) * max(0.18, 0.61 - sin(a)));
      path(
        c,
        "M-.58 -.12Q-.41 .85 .27 .9 Q-.07 .64 -.58 -.12",
        spark > 0.4 ? "#fff4ad" : "#7eefff",
      );
      if (spark > 0.52)
        oval(c, -0.21, -0.14, 0.07 + q * 0.21, 0.13 + q * 0.21, "#ffffffb9");
      c.restore();
    }
  }
  c.globalAlpha = 1;
}
function flank(c, f) {
  const [pearl, light, base, shade] = f.palette,
    kind = f.species;
  const spec = anatomy[kind],
    { gill: g, depth: d, nose: n, outline } = spec;
  const body = path(
    c,
    outline,
    line(c, 0, -d, 0, d, light, light, base, base, shade, light),
  );
  c.save();
  c.clip(body);
  gleam(c, g - 7, -d * 0.45, d * 2.15, base + "9a");
  if (kind === 1) {
    for (const [x, w] of [
      [-18, 7],
      [0, 10],
      [20, 8],
      [38, 4],
    ]) {
      c.save();
      c.translate(x, 0);
      c.scale(w / 10, 1);
      path(
        c,
        "M-9 -36Q10 -4 -5 35L6 35Q20 -4 0 -36Z",
        line(c, 0, -30, 0, 26, "#023d42", "#041f30", "#003635", "#031326"),
        "#bbfff288",
        0.6,
      );
      c.restore();
    }
    gleam(c, 33, 7, 22, "#14dff377");
  } else if (kind === 2) {
    for (const [x, w] of [
      [-29, 0.52],
      [-2, 1.06],
      [39, 0.92],
    ]) {
      c.save();
      c.translate(x, 0);
      c.scale(w, 1);
      path(
        c,
        "M-11 -30 Q1 -15 -8 -2 C-15 7 -4 17 -11 30 L6 30 C14 15 5 12 10 0 Q16 -12 5 -30Z",
        line(
          c,
          0,
          -25,
          0,
          25,
          "#fff9f4",
          "#ffffff",
          "#c2deff",
          "#fff3e2",
          "#85a9da",
        ),
        "#15153d",
        2.9,
      );
      c.restore();
    }
  } else if (kind === 3) {
    path(c, "M-39 -3 Q20.5 -14 64 -6 L59 9 Q2 18 -39 1Z", "#101934");
    path(
      c,
      "M-39 0 Q9 -1 58 0 L50 16 L-36 9Z",
      line(c, 0, 0, 0, 16, "#921332", "#ff234d", "#ff925f"),
    );
    path(
      c,
      "M-37 -3Q16 -10 61 -6L60 -2Q27 1 -37 0Z",
      line(c, 0, -7, 0, 0, "#08a8ff", "#adffff", "#25eeff", "#007bff"),
    );
    gleam(c, 24, -3, 14, "#02faff65");
  } else {
    gleam(c, 12, 3, 27, "#ffda7833");
    gleam(c, g - 2, 14, 20, "#fdf9a553");
  }
  scales(c, spec, light);
  if (kind === 3) {
    path(
      c,
      "M-35 -3Q21 -10 59 -5L57 -2Q31 -4 -35 0Z",
      line(c, -32, 0, 60, 0, "#0797e6", "#27faff", "#8bffff", "#15dcff"),
    );
    path(c, "M-31 -2 Q10 -6 53 -5Q5 -7 -31 -2", "#f5ffff");
    for (let i = 0; i < 25; i++)
      oval(
        c,
        -31 + i * 3.48,
        -1.8 - 2 * sin(i * 0.094),
        0.64,
        0.94,
        "#ecffffad",
      );
    gleam(c, 31, -4, 9, "#08ffff85");
  }
  // Operculum with a sharp lower lip and reflected blue along its edge.
  c.save();
  c.translate(g, 0);
  c.scale((n - g) / 23, d / 22);
  path(
    c,
    "M9 -19 C-8 -15 -7 5 2 12 Q13 17 28 2 L29 -20Z",
    line(c, 3, -18, 13, 14, light, base, shade, light),
    "#341f4642",
    0.65,
  );
  path(
    c,
    "M8 -15 C-5 -11 -6 6 6 10 Q10 11 14 8 Q3 5 8 -15",
    line(c, 0, -15, 8, 11, base, "#ffffff77", shade, "#71eaff99"),
    pearl + "62",
    0.7,
  );
  path(c, "M5 -11 Q-3 -6 2 5 Q.3 -5 5 -11", "#fffacf92");
  path(c, "M8 11 Q15 10 23 2 Q20 10 8 11", "#c1ffff80");
  gleam(c, 4, 3 + kind, 6, light + "70");
  for (let i = 0; i < 8; i++)
    oval(c, 2 + sin(i * 1.8) * 2, i * 1.43 - 5, 0.27, 0.47, pearl + "85");
  c.restore();
  if (f.pattern === "Spots") {
    for (let i = 0; i < 23; i++) {
      const x = g - 6 - (i % 8) * 7 + sin(i * 7) * 2,
        y = (Math.floor(i / 8) - 1) * d * 0.41 + sin(i * 5) * 2;
      oval(c, x, y, 1.9 + (i % 3) * 0.38, 1.55 + (i % 3) * 0.35, shade + "b0");
      oval(c, x - 0.4, y - 0.4, 1.52, 1.24, light);
    }
  } else if (f.pattern === "Stripes") {
    for (let i = 0; i < 5; i++) {
      const x = g - 6 - i * 12;
      path(
        c,
        "M" + x + " -32 q-14 29 1 63 q-6 -29 6 -63Z",
        light + "cf",
        shade + "86",
        0.75,
      );
    }
  }
  const top = line(
    c,
    0,
    -d,
    0,
    d,
    "#fff4aa61",
    "#ffed9711",
    "#ffffff00",
    "#00164643",
    "#11224c73",
    "#ffe2aa4f",
  );
  c.fillStyle = top;
  c.fillRect(-45, -40, 145, 80);
  gleam(c, g - 13, -d * 0.88, 8, "#fffae382");
  for (let i = 0; i < 53; i++) {
    const x = g - 5 - i * 1.03,
      y = -d * 0.65 + sin(i * 17) * d * 0.2 + max(0, 14 - x) * 0.37;
    oval(
      c,
      x,
      y,
      0.18 + (i % 4) * 0.12,
      0.32 + (i % 5) * 0.13,
      i % 3 === 0 ? "#c5ffff7e" : "#ffffeb92",
    );
  }
  c.restore();
  c.strokeStyle = line(
    c,
    0,
    -d,
    0,
    d,
    "#fffde5",
    light + "a4",
    base + "44",
    "#a3efff97",
  );
  c.lineWidth = 0.65;
  c.stroke(body);
  path(c, "M" + n + " 0 q-4 2 -7 1 q4 2 7 0", shade, "#2215368c", 0.35);
  oval(c, n - 1, -1.2, 1.38, 0.52, pearl);
  path(c, "M" + (n - 6) + " 2 q3 2 5 -.3 q-3 3 -5 .3", pearl + "a3");
  path(c, "M" + (n - 6) + " .5 q3 1.5 6 -.3", null, shade, 0.53);
}
// Limit cached surfaces even if a colour picker emits many intermediate values.
const skins = new Map();
function skin(f) {
  const key = f.species + ":" + f.palette.join("") + f.pattern;
  if (!skins.has(key)) {
    const el = document.createElement("canvas");
    el.width = 528;
    el.height = 264;
    const c = el.getContext("2d");
    c.scale(4, 4);
    c.translate(43, 33);
    flank(c, f);
    if (skins.size >= 24) skins.delete(skins.keys().next().value);
    skins.set(key, el);
  }
  const hit = skins.get(key);
  skins.delete(key);
  skins.set(key, hit);
  return hit;
}
// Each pair of outer rays defines a flexible fan. Ray lengths, trailing-edge
// scallops and phase delay vary independently across the membrane.
function fan(c, f, from, to, phase, sway, fold = 0, opaque = false) {
  const [pearl, light, base, shade] = f.palette;
  const count = f.rays || (sway > 3 ? 23 : 16);
  const extension = f.fins === "Flowing" ? 1.16 : f.fins === "Short" ? 0.77 : 1;
  function ray(u) {
    u += sin(PI * u) * 0.017 * sin(33 * u + from[0]);
    const s = sin(phase - 1.55 + u * 2.7),
      r = sin(PI * u);
    const a = from.map((v, i) => v + (to[i] - v) * u);
    a[2] += sway * 0.48 * cos(phase + u);
    a[3] += sway * 0.45 * sin(phase);
    a[4] += sway * s * 0.7;
    a[5] += sway * sin(phase - 0.85 + u * 0.64);
    a[6] +=
      fold * r +
      sway * (0.4 * sin(phase - 2.5) + r * 0.45 * sin(13 * u + phase)) +
      r * sin(u * 37) * (opaque ? 0.27 : 1.05);
    a[7] += sway * (s + r * 0.35 * cos(9 * u + phase));
    if (sway >= 4) {
      a[4] += 8 * sin(phase * 0.8 + 4 * u);
      a[5] += 9 * cos(phase * 0.75 + 2 * u);
      a[6] -= 8 * cos(5 * u + phase) + sin(37 * u) * 2.5;
      a[7] += 6 * sin(phase * 0.8 + u * 5);
    }
    if (extension !== 1) {
      for (let i = 2; i < 8; i++)
        a[i] = a[i % 2] + (a[i] - a[i % 2]) * extension;
    }
    return a;
  }
  const rays = Array.from({ length: count + 1 }, (_, i) => ray(i / count)),
    a = rays[0],
    b = rays[count],
    mid = rays[Math.floor(count / 2)];
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.bezierCurveTo(...a.slice(2));
  for (const p of rays) c.lineTo(p[6], p[7]);
  c.bezierCurveTo(b[4], b[5], b[2], b[3], b[0], b[1]);
  c.closePath();
  c.fillStyle = line(
    c,
    mid[0],
    mid[1],
    mid[6],
    mid[7],
    base + "ef",
    base + (opaque ? "f6" : "98"),
    light + (opaque ? "bf" : sway >= 4 ? "75" : "53"),
    pearl + (opaque ? "a1" : sway >= 4 ? "38" : "1c"),
  );
  c.fill();
  c.strokeStyle = opaque ? "#142758db" : "#fffacc40";
  c.lineWidth = opaque ? 1.24 : 0.28;
  c.stroke();
  const silk = line(
    c,
    mid[0],
    mid[1],
    mid[6],
    mid[7],
    base,
    light,
    f.species === 1 && f.color === 3 ? "#ffdd65" : pearl,
    "#fffff7",
    light,
  );
  c.save();
  const alpha = c.globalAlpha;
  for (let i = 0; i <= count; i++) {
    const p = rays[i],
      edge = i === 0 || i === count;
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.bezierCurveTo(...p.slice(2));
    c.strokeStyle = i % 6 === 1 ? shade + "84" : silk;
    c.lineWidth = edge ? 0.66 : i % 5 === 0 ? 0.65 : 0.28;
    c.globalAlpha =
      alpha * (edge ? 0.93 : 0.29 + 0.39 * (0.5 + 0.5 * cos(i * 2.5 + phase)));
    c.stroke();
    if (count > 8 && !opaque && (edge || i % 5 === 0)) {
      const length = sway * (i % 2 === 0 ? 2.55 : 1.5);
      c.beginPath();
      c.moveTo(p[6], p[7]);
      c.quadraticCurveTo(
        p[6] + (p[6] - p[4]) * 0.16,
        p[7] + (p[7] - p[5]) * 0.16,
        p[6] - length,
        p[7] + length * 0.44 * sin(phase + i),
      );
      c.strokeStyle = pearl + "bd";
      c.lineWidth = 0.27;
      c.stroke();
    }
  }
  if (opaque) {
    c.globalAlpha = alpha;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.bezierCurveTo(...a.slice(2));
    for (const p of rays) c.lineTo(p[6], p[7]);
    c.bezierCurveTo(b[4], b[5], b[2], b[3], b[0], b[1]);
    c.lineWidth = 1.45;
    c.strokeStyle = "#12214ac9";
    c.stroke();
    if (abs(a[7] - b[7]) > 5)
      for (let i = 1; i < count; i += 2) {
        const p = rays[i];
        oval(c, p[6], p[7], 0.78, 0.94, "#0c255bbd");
        oval(c, p[6] + 0.74, p[7], 0.43, 0.53, pearl);
      }
  }
  c.restore();
}
function fins(c, f, axis, sweep) {
  // The root follows the spine. The caudal fin trails the turn, so it
  // remains broad even when the head is looking straight at the viewer.
  function tail(root) {
    c.restore();
    c.save();
    c.translate(root * axis, 0);
    c.transform(sweep, 0, (axis - sweep) * 0.28, 1, 0, 0);
    c.globalAlpha = smooth(0, 0.18, abs(sweep));
    c.translate(-root, 0);
  }
  c.save();
  c.scale(axis, 1);
  const b = f.beat,
    kind = f.species;
  const fin = (a, z, s, fold, phase = 0, solid = false) =>
    fan(c, f, a, z, b + phase, s, fold, solid);
  if (kind === 0) {
    fin(
      [32, -17, 19, -37, -11, -45, -36, -36],
      [4, -7, 0, -14, -19, -4, -25, -11],
      3,
      8,
    );
    fin(
      [26, 12, 5, 23, -5, 12, -22, 30],
      [37, 9, 22, 27, -3, 33, -30, 34],
      2,
      2,
    );
    fin(
      [52, 11, 39, 18, 41, 26, 19, 34],
      [43, 8, 37, 13, 32, 23, 22, 23],
      2,
      3,
    );
    tail(-20);
    c.save();
    c.translate(-17, 0);
    c.rotate(0.065 * sin(b));
    c.scale(0.935 + 0.05 * cos(b), 0.97);
    fin(
      [0, -4, -29, -10, -46, -67, -96, -24],
      [0, 3, -38, 7, -52, -26, -92, -17],
      6,
      4,
      0.3,
    );
    fin(
      [0, -3, -37, -3, -58, -42, -93, 2],
      [0, 3, -29, 10, -45, 7, -87, 5],
      6,
      8,
      1,
    );
    fin(
      [0, 3, -31, 14, -29, 66, -83, 39],
      [0, -2, -24, 2, -43, 6, -88, 31],
      6,
      -3,
      1.4,
    );
    fin(
      [0, 1, -35, -6, -66, 27, -109, 6],
      [0, -3, -46, -25, -78, -10, -106, 8],
      5,
      8,
      -0.5,
    );
    fin(
      [0, 2, -30, 9, -51, 49, -90, 31],
      [0, 0, -47, 4, -44, 32, -77, 26],
      4,
      3,
      1.7,
    );
    for (let j = 0; j < 4; j++) {
      const side = j % 2 === 0 ? 1 : -1;
      c.save();
      c.scale(1, side);
      const q = sin(0.85 * b + j) * 7;
      path(
        c,
        "M-1 0 C-36 5 -40 " +
          (35 + q) +
          " -68 " +
          (31 + q) +
          " S-95 " +
          (24 + q) +
          " -106 " +
          (35 + q) +
          " Q-95 " +
          (21 + q) +
          " -69 " +
          (30 + q) +
          " C-43 " +
          (38 + q) +
          " -32 1 -1 0",
        f.palette[0] + "94",
      );
      c.restore();
    }
    c.restore();
  } else if (kind === 1) {
    fin(
      [23, -19, -4, -44, -35, -58, -59, -57],
      [-26, -6, -36, -19, -27, -36, -50, -48],
      2,
      13,
    );
    fin(
      [17, 18, -8, 50, -33, 65, -50, 62],
      [-23, 5, -32, 19, -29, 42, -43, 56],
      2,
      10,
      0.7,
    );
    tail(-30);
    fin(
      [-28, -6, -45, -10, -50, -28, -70, -30],
      [-28, 6, -45, 9, -55, 28, -70, 30],
      3,
      10,
      1.1,
    );
    c.restore();
    c.save();
    c.scale(axis, 1);
    for (let i = 0; i < 3; i++) {
      const x = -23 - i * 11 + sin(b * 0.75 + i) * 6;
      path(
        c,
        "M" +
          (31 + i * 2) +
          " 12 Q21 " +
          (57 + i * 7) +
          " " +
          x +
          " " +
          (56 + i * 6) +
          " Q20.5 " +
          (56 + i * 7) +
          " " +
          (30 + i * 2) +
          " 12",
        i === 0 ? f.palette[0] : f.palette[1],
      );
    }
  } else if (kind === 2) {
    // Rounded dorsal and anal fins have a continuous blue margin. Build
    // each lobe from the embedded base up to the exposed curved edge.
    fin(
      [34, -18, 28, -38, 21, -46, 9, -43],
      [-6, -12, -10, -24, -4, -41, 9, -43],
      0.7,
      0,
      0,
      true,
    );
    fin(
      [-7, -11, -14, -25, -24, -29, -30, -22],
      [-33, -6, -39, -15, -36, -20, -30, -22],
      0.7,
      0,
      1,
      true,
    );
    fin(
      [-3, 12, -6, 27, -19, 37, -28, 28],
      [-29, 6, -32, 12, -35, 24, -28, 28],
      0.7,
      0,
      1,
      true,
    );
    fin(
      [34, 15, 36, 27, 24, 40, 15, 38],
      [15, 16, 10, 20, 8, 35, 15, 38],
      0.8,
      0,
      2,
      true,
    );
    tail(-35);
    fin(
      [-32, -8, -57, -24, -65, -24, -71, -12],
      [-32, 8, -56, 26, -67, 24, -71, 12],
      2,
      -6,
      0.5,
      true,
    );
  } else {
    fin(
      [29, -12, 18, -24, 3, -32, -19, -30],
      [5, -9, 1, -19, -7, -12, -16, -18],
      1.4,
      6,
    );
    fin(
      [25, 10, 7, 23, -4, 31, -26, 32],
      [4, 8, -10, 9, -13, 18, -17, 22],
      2,
      5,
    );
    fin(
      [47, 10, 45, 19, 34, 24, 18, 28],
      [40, 9, 37, 11, 29, 17, 22, 20],
      1,
      1,
    );
    tail(-36);
    for (const v of [-1, 1]) {
      c.save();
      c.scale(1, v);
      fin(
        [-35, -4, -58, -11, -60, -30, -92, -31],
        [-34, 1, -57, 5, -62, -8, -76, -9],
        3,
        5,
        v,
      );
      c.restore();
    }
  }
  c.restore();
}
function smooth(a, b, x) {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Bank toward the viewer. The paired fins splay in opposite directions
// from the gill plates, independently of the tail's projected heading.
function portrait(c, f, x, w, d, yaw, amount, sweep) {
  const [pearl, light, base, shade] = f.palette;
  const kind = f.species,
    clown = kind === 2;
  c.save();
  c.translate(x, 0);
  c.globalAlpha = amount;
  const lean = sweep * d * 0.28;
  const height = [1.67, 2, 1.48, 1.52][kind] * d;
  const crest = sin(f.beat) * 3 - lean;
  fan(
    c,
    f,
    [
      -w * 0.45,
      -d * 0.64,
      -w * 0.4,
      -d * 1.24,
      crest - 6,
      -height,
      crest,
      -height,
    ],
    [
      w * 0.38,
      -d * 0.72,
      w * 0.44,
      -d * 1.36,
      crest + 6,
      -height * 0.98,
      crest,
      -height,
    ],
    f.beat,
    1,
    0,
    clown,
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const stroke = sin(f.beat * 1.12 + side * 0.32);
    const reach = w + [21, 16, 19, 14][kind] * (0.92 + 0.13 * stroke);
    const lift = stroke * 4 + d * 0.32;
    fan(
      c,
      f,
      [w * 0.55, 1, w * 1.45, -3, reach, -5 + lift, reach, lift],
      [
        w * 0.5,
        6,
        w * 1.25,
        d * 0.7,
        reach * 0.86,
        d * 0.8 + lift,
        reach * 0.91,
        lift + d * 0.46,
      ],
      f.beat + side,
      1.3,
      -2,
      clown,
    );
    fan(
      c,
      f,
      [
        w * 0.1,
        d * 0.6,
        w * 0.2,
        d * 0.92,
        w * 0.4,
        d * 1.44,
        w * 0.86,
        d * 1.29,
      ],
      [
        w * 0.59,
        d * 0.54,
        w * 0.64,
        d * 0.89,
        w * 0.97,
        d * 1.17,
        w * 0.93,
        d * 1.22,
      ],
      f.beat,
      1,
      0,
      clown,
    );
    if (kind === 1)
      path(
        c,
        "M3 11 Q4 46 " + (13 + stroke * 6) + " 66 Q6 46 5 12",
        pearl + "dc",
      );
    c.restore();
  }
  c.save();
  c.scale(w / 20, d / 26);
  const body = path(
    c,
    "M-20 -2 C-20 -14 -10 -26 0 -26 C11 -26 20 -12 20 -2 C20 12 9 26 0 26 C-9 26 -20 12 -20 -2Z",
    line(c, 0, -26, 0, 26, light, base, base, shade, pearl),
    pearl + "88",
    0.6,
  );
  c.clip(body);
  const band = clown
    ? "#fff4ee"
    : kind === 1
      ? "#043342"
      : kind === 3
        ? "#43fafd"
        : light;
  path(
    c,
    "M-24 15 Q-21 -23 0 -19 Q21 -23 24 15 L25 -30 L-24 -30Z",
    line(
      c,
      -18,
      0,
      18,
      0,
      kind === 1 ? shade : "#85b3c9",
      band,
      band,
      band,
      shade,
    ),
    clown ? "#112348" : pearl + "ad",
    clown ? 2 : 1,
  );
  if (kind === 1) path(c, "M-5 -26 Q-6 -12 0 -1 Q6 -12 5 -26Z", "#062936");
  if (kind === 3) path(c, "M-21 -8 Q0 0 21 -8 L21 -5 Q0 3 -21 -5Z", "#65ffff");
  gleam(c, -4, -12, 19, light + "ad");
  for (let j = 0; j < 11; j++)
    for (let i = -5; i <= 5; i++) {
      const u = i * 3.7 + (j % 2) * 1.85,
        v = -24 + j * 4.3 + 0.018 * u * u;
      if (abs(u) < 11 && v > -10) continue;
      path(
        c,
        "M" + (u - 1.7) + " " + v + " q1.7 3.4 3.4 0 q-1.7 2 -3.4 0",
        j % 3 === 0 ? pearl + "c8" : pearl + "80",
      );
    }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    path(
      c,
      "M18 -2 Q21 10 7 16 Q-1 12 3 6 Q14 7 18 -2",
      line(c, 7, 1, 15, 17, base, shade, light),
      pearl + "88",
      0.6,
    );
    path(c, "M17 3 Q16 12 6 13 Q14 12 17 3", pearl + "bf");
    if (clown)
      path(c, "M19 -1 Q23 9 11 18 L18 23 L24 2Z", "#f9ffff", "#1b2542", 1.2);
    c.restore();
  }
  gleam(c, -4, -15, 6, pearl + "bd");
  c.translate(yaw * 8, 0);
  path(
    c,
    "M-9 3 Q-7 -6 0 -6 Q7 -6 9 3 Q7 11 0 11 Q-7 10 -9 3",
    spot(c, -2, 0, 11, light, base, shade),
  );
  path(c, "M-7 3 Q0 0 7 3 Q0 7 -7 3", "#3b1b36", light, 0.7);
  path(c, "M-6 4 Q0 7 6 4 Q0 10 -6 4", light + "c8");
  oval(c, -2, -2, 2, 0.65, pearl);
  c.restore();
  c.restore();
}
export function fish(c, f, t, size, dir) {
  c.save();
  c.translate(f.x, f.y);
  c.scale(size, size);
  c.rotate(0.052 * sin(t * 1.54 + f.seed) * dir);
  const {
    gill: g,
    depth: d,
    eye: [ex, ey, er],
  } = anatomy[f.species];
  const bend = (1 - dir * dir) * (sin(f.phase ?? PI / 2) < 0 ? -1 : 1);
  const axis = sin(Math.asin(dir) + bend * 0.31);
  const sweep = sin(Math.asin(dir) + bend * 0.94);
  const k = abs(axis);
  const turn = smooth(0.83, 0.38, k);
  const faceX = g * axis;
  const w = [15, 10, 18, 9][f.species];
  fins(c, f, axis, sweep);
  c.save();
  c.scale(axis, 1);
  if (!f.simple && size > 0.45) {
    gleam(c, 18, -13, 57, f.palette[1] + "35");
    gleam(c, -42, -12, 46, f.palette[1] + "26");
    for (let j = 0; j < 12; j++) {
      const px = 74 * sin(32 * j + f.seed),
        py = 47 * cos(5 * j + f.seed) - 4 * sin(t + j);
      c.globalAlpha = k * (0.38 + 0.32 * sin(t * 1.3 + j));
      gleam(c, px, py, 2.7, f.palette[1] + "76");
      oval(c, px, py, 0.34, 0.46, f.palette[0]);
    }
    c.globalAlpha = 1;
  }

  c.drawImage(skin(f), -43, -33, 132, 66);
  if (!f.simple && size > 0.45) {
    gleam(
      c,
      anatomy[f.species].gill - 15,
      -anatomy[f.species].depth * 0.93,
      13,
      f.palette[1] + "66",
    );
    gleam(c, -34, 0, 9, f.palette[2] + "66");
  }
  c.restore();
  if (turn > 0) portrait(c, f, faceX, w, d, dir, turn, sweep);
  // One orbit stays visible throughout the turn. Its opposite gradually
  // rounds the far cheek. Eyes never inherit the flank's foreshortening.
  const side = axis >= 0 ? 1 : -1;
  const spread = w * 0.78 * turn;
  for (const sign of [-1, 1]) {
    const near = side === -sign;
    const show = near ? 1 : smooth(0.59, 0.26, k);
    if (!show) continue;
    const x =
      faceX +
      (ex - g) * axis * (1 - turn) +
      spread * sign +
      dir * w * 0.33 * turn;
    c.save();
    c.translate(x, ey - turn * d * 0.035);
    c.scale(sign === 1 ? -1 : 1, 1);
    c.globalAlpha = show;
    eye(
      c,
      [0, 0, er * (1 - turn) + turn * [3.25, 2.7, 3.8, 2.35][f.species]],
      f.palette[0],
      f.palette[1],
    );
    c.restore();
  }
  c.save();
  c.scale(axis, 1);
  c.globalAlpha = 1 - turn;
  const kick = sin(f.beat * 1.3);
  c.save();
  c.translate(g, 5);
  c.rotate(0.14 * kick);
  c.scale(0.88 + 0.12 * cos(f.beat), 1);
  if (f.species === 2)
    fan(
      c,
      f,
      [0, -2, -9, -10, -22, -8, -27, 0],
      [0, 1, -7, 13, -15, 21, -27, 16],
      f.beat,
      1.6,
      -3,
      true,
    );
  else
    fan(
      c,
      f,
      [1, 0, -9, -3, -18, 0, -21, 1],
      [0, 3, -3, 11, -10, 14, -20, 11],
      f.beat,
      1.5,
      2,
    );
  c.restore();
  // Glints follow the curved, upper flank and fade as it turns.
  if (!f.simple && size > 0.4) {
    for (let j = 0; j < 8; j++) {
      const x = g - 10 - j * 5.2,
        y = -d * (0.76 - 0.22 * cos(j * 2.7)) + max(0, 18 - x) * 0.38;
      const power = max(0, sin(2 * t + j * 4.6 + f.seed)) ** 6;
      if (power < 0.05) continue;
      c.globalAlpha = power * k * (1 - turn);
      gleam(c, x, y, 5, "#ffffd1b8");
      oval(c, x, y, 0.69, 1.05, "#ffffff");
      if (j % 3 === 0) {
        oval(c, x, y, 0.21, 4, "#ffffffc0");
        oval(c, x, y, 3, 0.22, "#ffffffa8");
      }
    }
  }
  c.restore();
  c.restore();
}
