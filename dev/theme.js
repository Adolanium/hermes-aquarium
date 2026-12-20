import { capacity, cast, qualityFor, adapt } from "./layout.js";
import { fish } from "./fish.js";
import { school } from "./school.js";
import { createElement as h, useEffect, useRef, useState } from "react";
import {
  host,
  Dialog,
  DialogContent,
  DialogTitle,
  COMPOSER_AREAS,
  PALETTE_AREA,
  THEMES_AREA,
  useTheme,
} from "@hermes/plugin-sdk";

const id = "aquarium";
const label = "Aquarium";
const scope =
  ':root:is([data-hermes-theme="aquarium"],[data-hermes-theme^="aquarium-accent-"])';
const lane = (preset) => `
${scope}${preset} [data-chat-landing=false] [data-redesigned-composer]:not([data-popped-out]) .aq-tank{
 --aq-gutter:calc((100cqw - var(--portal-conversation-width)) / 2);
 position:absolute;left:calc(50% + 50cqw - var(--aq-gutter) / 2 - 4px);bottom:0;
 width:min(236px,calc(var(--aq-gutter) - 20px));height:calc(100cqh - 52px);
 pointer-events:none;
}
`;
const css = `
${scope}{
  --aq-page:#edf8fa;--aq-wash:#b2e3ed70;--aq-shade:#c5a67514;--aq-card:#f8fdff;
  --portal-nav-fill-selected:color-mix(in srgb,var(--theme-midground) 11%,transparent)!important;
  --portal-nav-ink-active:var(--theme-midground)!important;
  --ui-chat-surface-background:transparent;
  --ui-editor-surface-background:transparent;
  --ui-sidebar-surface-background:transparent;
  --ui-terminal-surface-background:var(--ui-bg-chrome);
  background:var(--aq-page)!important;
}
${scope}.dark{
  --aq-page:#061524;--aq-wash:#0953843d;--aq-shade:#9665330c;--aq-card:#0a2136;
}
${scope} body::before {
  content:"";position:fixed;inset:0;pointer-events:none;z-index:-2;
  background:radial-gradient(ellipse at 58% 21%,var(--aq-wash),transparent 66%),var(--aq-page);
}
${scope} body {background:transparent!important}
${scope} :is([data-contrib-shell],[data-slot=sidebar-wrapper]) {background-color:transparent!important}
${scope}[data-shell=portal] [data-contrib-shell]:has([data-chat-surface]) {
  --ui-chat-surface-background:transparent!important;
  --ui-sidebar-surface-background:transparent!important;
  --portal-surface-canvas:transparent!important;
}
${scope} :is([data-glass-opaque],[data-glass-raised]) {
  --ui-chat-surface-background:var(--ui-bg-chrome);
  --ui-editor-surface-background:var(--ui-bg-chrome);
  --ui-sidebar-surface-background:var(--ui-bg-sidebar);
}
${scope}[data-shell="portal"]{
  --portal-surface-canvas:transparent!important;
  --portal-surface-stage:var(--aq-page)!important;
  --portal-surface-stage-veil:transparent!important;
  --portal-surface-stage-veil-conversation:transparent!important;
  --artwork-paint:linear-gradient(transparent)!important;
  --artwork-panel-noise:linear-gradient(transparent)!important;
  --artwork-stage-noise:linear-gradient(transparent)!important;
  --portal-sidebar-panel-background:color-mix(in srgb,var(--aq-page) 94%,var(--theme-midground))!important;
}
${scope} .discovery-landing-greeting[data-moment]{text-align:center}
${scope}[data-shell="portal"] .discovery-landing-greeting[data-moment] .discovery-welcome-title {
  font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;
  font-weight:400;letter-spacing:-.035em;font-size:clamp(26px,5.1cqh,44px);
  color:var(--ui-fg-primary);
}
${scope} .portal-composer-shell > :has(> .portal-composer-edge) {
  --portal-composer-fill:var(--aq-card);
  background-color:var(--aq-card);
  border-radius:19px!important;
  box-shadow:0 0 0 1px color-mix(in srgb,var(--theme-midground) 20%,transparent),0 9px 30px #0218120e!important;
}
${scope} .portal-composer-shell > :has(> .portal-composer-edge):focus-within {
  box-shadow:0 0 0 1px color-mix(in srgb,var(--theme-midground) 56%,transparent),0 6px 34px #5ea5890d!important;
}
${scope} .portal-composer-edge {
  background:linear-gradient(90deg,transparent,#64cdea 19%,#ffaf71 50%,#64cdea 81%,transparent)!important;
}
${scope} .portal-composer-send:not(:disabled),${scope} .portal-nav-wing-badge {
  background:linear-gradient(130deg,#aef9f3,#5fd7f0)!important;
  color:#05253d!important;
}
${scope} .portal-nav-wing-glyph{color:#05253d!important}
${scope} .portal-nav-row[aria-current=page] {color:var(--theme-midground)!important}
${scope} ::selection {background:#63ae9060}

${scope}{--reef:url(data:image/jpeg;base64,__REEF__)}
/* The shell owns the only full-window reef. The sidebar and transcript
   tint what is underneath without rescaling the art or moving the horizon. */
${scope}[data-shell=portal] body:not(:has(.aq-ocean:not([hidden]))) [data-contrib-shell]:has([data-chat-surface]),
${scope}[data-shell=portal] .aq-ocean{
 background:linear-gradient(var(--aq-header) 46px,transparent 94px),var(--reef) center/100% 100% no-repeat,var(--aq-page)!important;
 background-blend-mode:normal;
}
${scope} .aq-ocean{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:-1}
${scope} .aq-ocean canvas{display:block;width:100%;height:100%}
${scope}[data-shell=portal] :is([data-overlay-surface][data-page-surface],[data-glass-opaque]){
 --portal-surface-canvas:var(--aq-page);
}
@media (max-width:639.98px){
 ${scope}[data-shell=portal][data-portal-sheet]{--portal-surface-canvas:var(--aq-page)!important}
}
${scope}{
 --aq-header:#edfaffeb;--aq-glass:#edfaff;--aq-nav:#d7f2f7;--aq-ink:#123843;--aq-current:#015867;
 --aq-centre:#effaffee;--aq-edge:#ceeef459;
}
${scope}.dark{
 --aq-header:#041626d9;--aq-glass:#041626;--aq-nav:#06334c;--aq-ink:#def6ff;--aq-current:#a0fff6;
 --aq-centre:#041829e5;--aq-edge:#03152c2e;
}
${scope}[data-shell=portal] :is([data-slot=global-nav],.portal-sidebar){
 background:
  linear-gradient(180deg,color-mix(in srgb,var(--aq-nav) 67%,transparent),color-mix(in srgb,var(--aq-glass) 91%,transparent) 15%,color-mix(in srgb,var(--aq-glass) 85%,transparent) 49%,color-mix(in srgb,var(--aq-glass) 57%,transparent) 80%,color-mix(in srgb,var(--aq-glass) 94%,transparent) 96%)!important;
 --portal-nav-ink-active:var(--aq-current);
 --portal-nav-fill-selected:color-mix(in srgb,var(--aq-current) 14%,var(--aq-glass));
 box-shadow:inset -1px 0 #83e5eb33;
}
${scope} .portal-global-nav .portal-nav-row:not(:is(:hover,[aria-current],[data-active=true])){color:var(--aq-ink)}
${scope}[data-shell=portal] [data-chat-surface]{
 container-type:size;
 --aq-half:min(50%,calc(var(--portal-conversation-width) / 2));
 background:linear-gradient(180deg,#03162c33,transparent 19%,#02172c16 70%,#02172c30);
}
/* Bot Mode group rooms render in [data-room-surface], not [data-chat-surface],
   so they need the same veil or the transcript sits straight on the reef. */
${scope}[data-shell=portal] [data-room-surface]{
 isolation:isolate;
 --aq-half:min(50%,calc(var(--portal-conversation-width) / 2));
}
${scope}[data-shell=portal] :is([data-chat-surface],[data-room-surface])::before{
 content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;
 background:linear-gradient(90deg,var(--aq-edge),var(--aq-centre) calc(50% - var(--aq-half) + 18px),var(--aq-centre) calc(50% + var(--aq-half) - 18px),var(--aq-edge));
 opacity:1;
}
${scope}[data-shell=portal] [data-chat-landing=true]{--ui-fg-primary:#f3fcff}
${scope}[data-shell=portal] [data-chat-landing=true]::before{opacity:0}
@media (prefers-reduced-motion:no-preference){
 ${scope}[data-shell=portal] :is([data-chat-surface],[data-room-surface])::before{transition:opacity .42s ease-out}
 ${scope} body:has(.aq-ocean[data-still]) :is([data-chat-surface],[data-room-surface])::before{transition:none}
}
${scope}:not([data-shell=portal]) [data-chat-surface]{
 background:linear-gradient(var(--aq-centre),var(--aq-centre)),var(--reef) center/100% 100% no-repeat;
}
${scope} [data-chat-landing=true] .discovery-landing-greeting * {color:#f3fcff!important;text-shadow:0 2px 16px #03203b}
${scope} [data-chat-landing=true] [data-slot=composer-surface]{--ui-fg-primary:var(--foreground)}
${scope} .aq-tank {position:absolute;bottom:100%;left:50%;translate:-50%;width:98cqw;height:0}
${scope} .aq-tank canvas{width:100%;height:100%;display:block}
${scope} [data-redesigned-composer] > div:has(> .aq-tank):not(:has(> :not(.aq-tank))) {padding-top:0}
${scope} [data-chat-landing=false] .aq-tank{position:relative;bottom:auto;width:100%;height:48px}
@container chat-stage (min-height:34rem){
 ${scope}[data-shell=portal] [data-chat-landing=true]:not(:has([data-chat-empty-host]:not(:empty),.discovery-check-in)) [data-redesigned-composer]:not([data-popped-out]):has(.aq-tank) {top:calc(50% + min(11cqh,118px))!important}
 ${scope} [data-chat-landing=true]:not(:has([data-chat-empty-host]:not(:empty),.discovery-check-in)) [data-redesigned-composer]:not([data-popped-out]) .aq-tank {height:min(calc(59cqh - 115px),580px)}
}
@container chat-stage (min-height:21rem) and (height < 34rem){
 ${scope} [data-chat-landing=true]:not(:has([data-chat-empty-host]:not(:empty),.discovery-check-in)) [data-redesigned-composer]:not([data-popped-out]) .aq-tank {height:clamp(0px,calc(100cqh - 240px),300px)}
}
${scope} .aq-tank{container-type:size}
${scope} .aq-tank canvas{cursor:pointer}
${scope} .aq-open{position:absolute;right:14px;top:4px;display:flex;align-items:center;gap:7px;border-radius:24px;background:#031b32ad;color:#efffff;border:1px solid #a8e9ff47;padding:7px 13px;font:500 12px system-ui;cursor:pointer;backdrop-filter:blur(12px)}
${scope} .aq-open:hover{background:#094466}
${scope} [data-chat-landing=false] .aq-open{right:0;top:10px;padding:6px}
${scope} [data-chat-landing=false] .aq-open span{display:none}
${scope} [data-chat-landing=false] .aq-tank canvas{width:calc(100% - 38px)}
@container (height < 40px){${scope} .aq-open{display:none}}
${scope} .aq-dialog{width:min(92vw,790px)!important;max-width:none!important;max-height:90vh!important;padding:0!important;gap:0!important;overflow:auto!important;background:#071d30!important;border:1px solid #94d9ff40!important;border-radius:24px!important;color:#eefaff!important;box-shadow:0 28px 100px #00101db0!important;color-scheme:dark;font:14px system-ui}
${scope} .aq-dialog button{cursor:pointer}
${scope} .aq-layout{display:grid;grid-template-columns:46% 1fr}
${scope} .aq-scene{background:linear-gradient(180deg,#05234510 45%,#031425c9),var(--reef) center/auto 100%;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;min-height:260px;overflow:hidden}
${scope} .aq-scene canvas{position:absolute;inset:0;width:100%;height:100%}
${scope} .aq-caption{position:absolute;bottom:30px;text-align:center;text-shadow:0 2px 10px #021120;max-width:90%;overflow-wrap:anywhere}
${scope} .aq-caption strong{display:block;font:32px Georgia,serif;margin-bottom:6px}
${scope} .aq-controls{display:grid;gap:17px;padding:27px 30px;min-width:0}
${scope} .aq-dialog h2{font:30px Georgia,serif;color:#f2fcff;letter-spacing:-.03em}
${scope} .aq-controls label,.aq-controls legend{display:flex;justify-content:space-between;font-size:13px;color:#c2e5f5;font-weight:500;margin-bottom:9px}
${scope} .aq-controls :is(select,button){background:#10314a;border:1px solid #28516b;border-radius:11px;padding:9px 12px;color:#edfaff;font-size:13px}
${scope} .aq-controls select{width:100%;cursor:pointer}
${scope} .aq-controls :is(button,select):hover{border-color:#9dffff}
${scope} .aq-shapes{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
${scope} .aq-controls .aq-shapes button{display:flex;align-items:center;gap:6px;padding:6px 8px}
${scope} .aq-shapes button[aria-pressed=true]{border-color:#6df5ef;background:#164358}
${scope} .aq-swatches,.aq-actions{display:flex;justify-content:space-between;gap:6px;align-items:center;flex-wrap:wrap}
${scope} .aq-swatches :is(button,input){width:31px;height:31px;border-radius:50%;padding:0;border:1px solid #ffffff55;cursor:pointer}
${scope} .aq-swatches [aria-pressed=true]{outline:2px solid #efffff;outline-offset:3px}
${scope} .aq-swatches input{background:conic-gradient(#ff557d,#ffdd52,#4cfc9a,#53ccff,#cc61ff,#ff557d)}
${scope} .aq-swatches input::-webkit-color-swatch-wrapper{padding:6px}
${scope} .aq-swatches input::-webkit-color-swatch{border-radius:50%;border:1px solid white}
${scope} .aq-controls input[type=range]{width:100%;accent-color:#6de8e6;cursor:pointer}
${scope} .aq-actions{border-top:1px solid #ffffff20;padding-top:16px}
${scope} .aq-actions button:last-child{background:#96f4ed;color:#00283b;font-weight:600;min-width:88px}
${scope} .aq-actions button:first-child{border-color:transparent;background:none;color:#beebff}
${scope} .aq-reef{background:var(--reef) center/100% 100%;width:100%;height:min(52vh,420px);display:block;cursor:pointer}
${scope} .aq-watchbar{display:flex;align-items:center;gap:16px;justify-content:space-between;padding:18px 22px}
${scope} .aq-open{backdrop-filter:none;background:#052038e8}
${scope} .aq-open b{font:600 11px system-ui;color:#94f4ec}
${scope} [data-chat-landing=false] .aq-open:has(b){gap:4px}
${scope} [data-chat-landing=false] .aq-tank:has(b) canvas{width:calc(100% - 73px)}
/* Reserve the existing reading gutter only. Respect full-width and
   detached composers, and use the compact school on smaller surfaces. */
@container chat-stage (min-width:74rem) and (min-height:25rem){
 ${lane(":not([data-portal-reading-width=full],[data-portal-reading-width=wide])")}
}
@container chat-stage (min-width:89rem) and (min-height:25rem){
 ${lane("[data-portal-reading-width=wide]")}
}
@container (min-height:240px){
 ${scope} [data-chat-landing=false] .aq-tank canvas{width:100%!important;height:calc(100% - 80px);pointer-events:auto;--aq-side:1}
 ${scope} [data-chat-landing=false] .aq-tank .aq-open{top:auto;bottom:30px;right:50%;translate:50%;pointer-events:auto;padding:7px 11px}
}
${scope} .aq-reef{background-size:cover}
${scope} .aq-watchbar,.aq-toolbar{flex-wrap:wrap;gap:12px}
${scope} .aq-sub{color:#99c4d8;font-size:12px;margin:5px 0 0}
${scope} .aq-index{padding:14px 20px;height:min(52vh,420px);background:linear-gradient(150deg,#10324b,#061829);display:flex;flex-direction:column;gap:12px}
${scope} .aq-list{overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:7px;align-content:start}
${scope} .aq-list button,${scope} .aq-index input,${scope} .aq-toolbar :is(select,button){font:13px system-ui;background:#103049;border:1px solid #28516b;color:#e9faff;border-radius:11px;padding:9px 12px;min-width:0;max-width:100%}
${scope} .aq-list button{display:flex;gap:9px;align-items:center;text-align:left}
${scope} .aq-list button:hover,${scope} .aq-toolbar button:hover{border-color:#6de8e6}
${scope} .aq-pages{display:flex;justify-content:space-between;align-items:center;color:#b7dfea;font-size:12px}
${scope} .aq-pages button{padding:3px 7px;color:#a5f4e8}
${scope} .aq-list span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
${scope} .aq-list small{color:#97b8c6}
${scope} .aq-list small[data-live=true]{color:#89fff0}
${scope} .aq-toolbar{padding:14px 22px;display:flex;align-items:center;justify-content:space-between;color:#bbddeb}
${scope} .aq-toolbar label{display:flex;gap:10px;align-items:center}
${scope} .aq-toolbar>select{width:205px}
${scope} .aq-controls{gap:12px;padding:22px 24px}
${scope} .aq-custom{display:grid;grid-template-columns:1fr 1fr;gap:10px}
${scope} .aq-custom .aq-picker{display:grid;grid-template-columns:minmax(0,1fr);gap:5px;margin:0;min-width:0}
${scope} .aq-custom select{padding:6px 9px}
${scope} .aq-custom input{width:100%;height:32px;border-radius:9px;border:1px solid #28516b;background:#10314a;padding:1px 5px;cursor:pointer}
${scope} .aq-controls .aq-pin{justify-content:start;gap:8px;align-items:center;cursor:pointer;margin:0;accent-color:#7de7d7}
${scope} .aq-dialog button:disabled{opacity:.5;cursor:default}
${scope} .aq-dialog canvas{max-width:100%}
@media(max-width:700px){
${scope} .aq-layout{grid-template-columns:1fr}
${scope} .aq-scene{min-height:205px;background-size:cover}
${scope} .aq-caption{bottom:8px}
${scope} .aq-caption strong{font-size:22px}
${scope} .aq-controls{padding:18px;gap:13px}
}

${scope} .aq-body{padding:0!important;gap:0!important}
@media(max-width:640px){${scope}[data-portal-sheet]{--portal-surface-canvas:var(--aq-page)!important}}
`;

function palette(night) {
  const [base, ink, card, muted, dim, tide, line, tint, red] = night
    ? [
        "#061524",
        "#e3f8ff",
        "#0d2438",
        "#123148",
        "#9ebfce",
        "#69e2ec",
        "#234157",
        "#154257",
        "#ff9683",
      ]
    : [
        "#edf8fa",
        "#0a3044",
        "#f8fdff",
        "#dfedf3",
        "#406379",
        "#006878",
        "#c6dee7",
        "#c2ebee",
        "#a63536",
      ];
  return {
    background: base,
    foreground: ink,
    card,
    cardForeground: ink,
    muted,
    mutedForeground: dim,
    popover: card,
    popoverForeground: ink,
    primary: tide,
    primaryForeground: base,
    secondary: muted,
    secondaryForeground: ink,
    accent: tint,
    accentForeground: ink,
    border: line,
    input: line,
    ring: tide,
    midground: tide,
    midgroundForeground: base,
    composerRing: tide,
    destructive: red,
    destructiveForeground: base,
    sidebarBackground: base,
    sidebarBorder: line,
    userBubble: muted,
    userBubbleBorder: line,
  };
}
const theme = {
  name: id,
  label,
  description: "A sunken garden. One luminous fish for each agent profile.",
  colors: palette(false),
  darkColors: palette(true),
  customCSS: css,
};
const { sin, cos, PI, min, max, abs } = Math,
  tau = 2 * PI;
const colors = [
  ["#fffbd2", "#ffb43d", "#ff5321", "#a11b41"],
  ["#d9ffff", "#40f8ed", "#0788e7", "#302284"],
  ["#fff4ff", "#ffa9df", "#e63b96", "#77208b"],
  ["#fffeda", "#c8f456", "#10c68e", "#046391"],
  ["#fff8eb", "#dfc3ff", "#9865ff", "#4823ad"],
  ["#fff7da", "#ffda64", "#ff8121", "#dc352b"],
];
function hash(name) {
  let n = 0;
  for (const ch of name) n = (Math.imul(n, 31) + ch.codePointAt(0)) >>> 0;
  return n;
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  dot(c, x, y, r, g);
}
/* ocean */
const distant = new Path2D("M-9 0Q1 -7 12 0Q1 6 -9 0L-16 5L-14 0L-16 -5Z");
function water(c, w, h, t) {
  c.save();
  c.globalCompositeOperation = "screen";
  for (let i = 0; i < 7; i++) {
    const x = w * (0.04 + i * 0.024 + 0.012 * sin(t * 0.34 + i)),
      dx = w * (0.24 + 0.04 * sin(t * 0.24 + i));
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#76faff0c");
    g.addColorStop(1, "#76faff00");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + w * 0.016, 0);
    c.lineTo(x + dx + w * 0.085, h);
    c.lineTo(x + dx, h);
    c.fill();
  }
  c.restore();
  for (let i = 0; i < 108; i++) {
    const y = h * (1 - ((i * 0.618 + t * (0.013 + (i % 6) * 0.003)) % 1)),
      x = w * ((i * 0.3717) % 1) + 8 * sin(i + t * 0.6);
    const r = 0.65 + (i % 5) * 0.24;
    if (i % 9 === 0) {
      c.strokeStyle = "#b0f9ff65";
      c.lineWidth = 0.7;
      c.beginPath();
      c.arc(x, y, r * 2.7, 0, tau);
      c.stroke();
      dot(c, x - r, y - r * 1.7, r * 0.68, "#eaffffd0");
    } else dot(c, x, y, r, "#bdf9ff65");
  }
  // Distant shoals sit behind the agent fish.
  for (let i = 0; i < 29; i++) {
    let side = i % 2 ? 1 : -1;
    c.save();
    c.translate(
      w * (0.5 + side * (0.387 + 0.069 * sin(i * 32) + 0.043 * sin(t * 0.23))),
      h *
        ((side > 0 ? 0.3 : 0.565) + 0.1 * cos(i * 7) + 0.06 * sin(i + t * 0.5)),
    );
    const s = min(w / 940, h / 320) * (0.35 + (i % 7) * 0.09);
    c.scale(-side * s, s);
    c.fillStyle = "#7ad5e678";
    c.fill(distant);
    c.restore();
  }
}
const species = ["Veiltail", "Angelfish", "Clownfish", "Neon tetra"];
const shades = ["Sunrise", "Lagoon", "Peony", "Jade", "Orchid", "Marigold"];
// Reserve distinct default combinations in name order, independently of activity.
function assignLooks(rows, controls) {
  const pending = rows.filter(
    (r) => !controls.defaults.has(JSON.stringify([r.connection, r.key])),
  );
  if (!pending.length) return;
  const used = new Set();
  const signature = (f) => [f.species, f.color, f.pattern].join("/");
  for (const row of rows) {
    const f = look(row, controls);
    if (controls.defaults.has(f.id)) used.add(signature(f));
  }
  pending.sort(
    (a, b) =>
      Number(b.key === "default") - Number(a.key === "default") ||
      a.key.localeCompare(b.key),
  );
  for (const row of pending) {
    const f = look(row, { ...controls, styles: {} });
    let candidate = { species: f.species, color: f.color, pattern: f.pattern };
    for (let j = 0; j < 72 && used.has(signature(candidate)); j++) {
      const k = (f.seed + j) % 24;
      candidate = {
        species: k % 4,
        color: Math.floor(k / 4),
        pattern: ["Natural", "Spots", "Stripes"][Math.floor(j / 24)],
      };
    }
    controls.defaults.set(f.id, candidate);
    used.add(signature(look(row, controls)));
  }
  controls.remember?.();
}
function look(row, controls) {
  const seed = hash(row.key),
    key = JSON.stringify([row.connection, row.key]);
  const stored = controls.styles[key] ?? {};
  const preset = controls.defaults.get(key);
  const color =
    stored.color ??
    preset?.color ??
    (row.key === "default" ? 0 : 1 + (seed % 5));
  let palette = colors[color];
  if (typeof color === "string" && /^#[\da-f]{6}$/i.test(color)) {
    const blend = (end, k) =>
      "#" +
      color
        .slice(1)
        .match(/../g)
        .map((hex) =>
          Math.round(parseInt(hex, 16) * (1 - k) + end * k)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    palette = [blend(255, 0.84), blend(255, 0.32), color, blend(0, 0.53)];
  }
  return {
    id: key,
    seed,
    color,
    palette: stored.accent
      ? [palette[0], stored.accent, palette[2], palette[3]]
      : palette || colors[0],
    pattern: stored.pattern ?? preset?.pattern ?? "Natural",
    fins: stored.fins ?? "Natural",
    swim: stored.swim ?? "Curious",
    pace:
      ({ Gentle: 0.64, Curious: 1, Playful: 1.37 }[stored.swim] || 1) *
      (0.9 + (seed % 21) / 100),
    pinned: !!stored.pinned,
    species:
      stored.species ??
      preset?.species ??
      (row.key === "default" ? 0 : 1 + (seed % 3)),
    size: stored.size ?? 100,
  };
}
function Portrait({ style, mini = false, motion, quality = "Balanced" }) {
  const ref = useRef(null),
    params = useRef(style);
  params.current = style;
  useEffect(() => {
    const canvas = ref.current,
      c = canvas.getContext("2d"),
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const preset = qualityFor(quality, 1, false, true);
    let frame = 0,
      prev = 0,
      t = 0;
    function draw(now = 0) {
      cancelAnimationFrame(frame);
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const ratio = min(
        devicePixelRatio,
        mini ? 2 : preset.ratio,
        Math.sqrt(preset.pixels / max(1, w * h)),
      );
      if (
        canvas.width !== Math.round(w * ratio) ||
        canvas.height !== Math.round(h * ratio)
      ) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      c.clearRect(0, 0, w, h);
      if (prev && now) t += min(0.08, (now - prev) / 1000);
      prev = now;
      const f = params.current,
        scale = mini
          ? 0.18
          : (min(w / (f.fins === "Flowing" ? 385 : 340), h / 315) * f.size) /
            100;
      const x = w * 0.5 + scale * (f.species === 0 ? 32 : 10),
        y = h * (mini ? 0.5 : 0.44);
      if (!mini) {
        water(c, w, h, t);
        glow(c, x, y, 130, f.palette[1] + "37");
      }
      fish(
        c,
        {
          ...f,
          x,
          y,
          beat: t * 2.3 * f.pace,
          rays: mini || !preset.tier ? 6 : 0,
          simple: mini || !preset.tier,
        },
        t,
        scale,
        1,
      );
      if (!mini && motion && !reduce.matches && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      if (now - prev + 1 < 1000 / preset.fps)
        frame = requestAnimationFrame(tick);
      else draw(now);
    }
    const reset = () => draw(),
      ro = new ResizeObserver(reset);
    ro.observe(canvas);
    reduce.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    draw();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [
    quality,
    style.color,
    style.palette[1],
    style.pattern,
    style.fins,
    style.swim,
    style.size,
    style.species,
    mini,
    motion,
  ]);
  return h("canvas", {
    ref,
    style: mini ? { width: 40, height: 28 } : undefined,
    "aria-hidden": true,
  });
}
function Watch({ controls, open, rows }) {
  const ref = useRef(null),
    send = useRef(null);
  useEffect(
    () =>
      aquarium(
        ref.current,
        controls,
        true,
        open,
        () => {},
        true,
        (receive) => {
          send.current = receive;
          return () => {
            send.current = null;
          };
        },
      ),
    [controls],
  );
  useEffect(() => send.current?.(rows), [rows]);
  return h("canvas", { className: "aq-reef", ref, role: "img" });
}
function Studio({ controls, rows: home, selected, open }) {
  const [, refresh] = useState(0);
  const [sources, setSources] = useState([]),
    [source, setSource] = useState(""),
    [query, search] = useState(""),
    [page, setPage] = useState(0),
    [list, toggle] = useState(false);
  const [data, setData] = useState({
    rows: home,
    info: { status: "loading", other: [] },
  });
  useEffect(() => {
    let alive = true;
    if (host.connections)
      host
        .connections()
        .then((items) => {
          if (alive) setSources(items);
        })
        .catch(() => {});
    for (const pause of controls.background) pause(true);
    return () => {
      alive = false;
      for (const pause of controls.background) pause(false);
    };
  }, [controls]);
  useEffect(
    () =>
      school(
        host,
        controls,
        (rows, info) => {
          assignLooks(rows, controls);
          setData({ rows, info });
        },
        source || undefined,
      ),
    [source, controls],
  );
  const { rows, info } = data;
  const row = rows.find((f) => f.key === selected) ?? rows[0];
  const style = row && look(row, controls),
    watch = selected === null || !row;
  function change(value) {
    if (value)
      controls.styles[style.id] = { ...controls.styles[style.id], ...value };
    else delete controls.styles[style.id];
    controls.save();
    refresh((n) => n + 1);
  }
  const close = () => open(undefined);
  const button = (title, action, extras = {}) =>
    h("button", { type: "button", onClick: action, ...extras }, title);
  const picker = (title, value, items, onChange) =>
    h(
      "label",
      { className: "aq-picker" },
      title,
      h(
        "select",
        {
          "aria-label": title,
          value,
          onChange: (e) => onChange(e.target.value),
        },
        items.map((item) => h("option", { key: item, value: item }, item)),
      ),
    );
  const matches = rows.filter((f) =>
    (f.title + " " + f.key).toLowerCase().includes(query.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(matches.length / 12)),
    currentPage = Math.min(page, pages - 1);
  const other = info.other.reduce((sum, [, count]) => sum + count, 0);
  const reef = h(
    "div",
    null,
    h(
      "div",
      { className: "aq-watchbar" },
      h(
        "div",
        null,
        h(DialogTitle, null, "The reef"),
        h(
          "p",
          { className: "aq-sub" },
          info.status === "offline"
            ? "Connection unavailable · Last known agents"
            : rows.length +
                (rows.length === 1 ? " agent · " : " agents · ") +
                rows.filter((f) => f.active).length +
                " working" +
                (other ? " · " + other + " working elsewhere" : ""),
        ),
      ),
      h(
        "div",
        { className: "aq-controls", style: { padding: 0 } },
        h(
          "div",
          { className: "aq-actions", style: { border: 0, padding: 0 } },
          button(list ? "View reef" : "All agents", () => {
            toggle(!list);
            search("");
            setPage(0);
          }),
          button("Edit fish", () => open(row.key), { disabled: !row }),
          button("Done", close),
        ),
      ),
    ),
    list
      ? h(
          "div",
          { className: "aq-index" },
          h("input", {
            type: "search",
            "aria-label": "Search agents",
            placeholder: "Search agents",
            value: query,
            onChange: (e) => {
              search(e.target.value);
              setPage(0);
            },
          }),
          h(
            "div",
            { className: "aq-list" },
            matches.length
              ? matches
                  .slice(currentPage * 12, currentPage * 12 + 12)
                  .map((f) => {
                    const lookNow = look(f, controls);
                    return button(
                      [
                        h(Portrait, {
                          key: "image",
                          style: lookNow,
                          mini: true,
                        }),
                        h(
                          "span",
                          { key: "title" },
                          (lookNow.pinned ? "★ " : "") + f.title,
                        ),
                        h(
                          "small",
                          { key: "status", "data-live": f.active },
                          f.active ? "Working" : "Idle",
                        ),
                      ],
                      () => open(f.key),
                      { key: lookNow.id, title: f.title + " · " + f.key },
                    );
                  })
              : h("p", null, "No matching agents"),
          ),
          pages > 1
            ? h(
                "div",
                { className: "aq-pages" },
                button("Previous", () => setPage(currentPage - 1), {
                  disabled: !currentPage,
                }),
                "Page " + (currentPage + 1) + " of " + pages,
                button("Next", () => setPage(currentPage + 1), {
                  disabled: currentPage >= pages - 1,
                }),
              )
            : null,
        )
      : rows.length
        ? h(Watch, { controls, open, rows })
        : h(
            "p",
            { className: "aq-index" },
            info.status === "loading"
              ? "Looking for agents…"
              : "No agents available",
          ),
    h(
      "div",
      { className: "aq-toolbar" },
      sources.length > 1
        ? h(
            "select",
            {
              "aria-label": "Connection",
              value: source,
              onChange: (e) => {
                setSource(e.target.value);
                search("");
                setPage(0);
                open(null);
              },
            },
            h("option", { value: "" }, "Follow current connection"),
            sources.map((s) =>
              h(
                "option",
                { key: s.id, value: s.id },
                (s.label || s.id) +
                  (info.other.find(([id]) => id === s.id)?.[1]
                    ? " · Working"
                    : ""),
              ),
            ),
          )
        : null,
      picker(
        "Quality",
        controls.quality,
        ["Auto", "Eco", "Balanced", "Cinematic"],
        (value) => {
          controls.set("quality", value);
          refresh((n) => n + 1);
        },
      ),
      button(controls.enabled ? "Pause motion" : "Resume motion", () => {
        controls.set("enabled", !controls.enabled);
        refresh((n) => n + 1);
      }),
    ),
  );
  return h(
    Dialog,
    {
      open: true,
      onOpenChange: (on) => {
        if (!on) close();
      },
    },
    h(
      DialogContent,
      {
        className: "aq-dialog",
        bodyClassName: "aq-body",
        showCloseButton: false,
        "aria-describedby": undefined,
      },
      watch
        ? reef
        : h(
            "div",
            { className: "aq-layout" },
            h(
              "div",
              { className: "aq-scene" },
              h(Portrait, {
                style,
                quality: controls.quality,
                motion: controls.enabled,
              }),
              h(
                "div",
                { className: "aq-caption" },
                h("strong", null, row.title),
                species[style.species] +
                  "  ·  " +
                  (row.active ? "Working" : "Idle"),
              ),
            ),
            h(
              "div",
              { className: "aq-controls" },
              h(DialogTitle, null, "Fish studio"),
              h(
                "div",
                null,
                h("label", { htmlFor: "aq-profile" }, "Agent"),
                h(
                  "select",
                  {
                    id: "aq-profile",
                    value: row.key,
                    onChange: (e) => open(e.target.value),
                  },
                  rows.map((r) =>
                    h("option", { key: r.key, value: r.key }, r.title),
                  ),
                ),
              ),
              h(
                "fieldset",
                null,
                h("legend", null, "Species"),
                h(
                  "div",
                  { className: "aq-shapes" },
                  species.map((name, i) =>
                    button(
                      [
                        h(Portrait, {
                          key: i,
                          mini: true,
                          style: { ...style, species: i },
                        }),
                        name,
                      ],
                      () => change({ species: i }),
                      { key: name, "aria-pressed": style.species === i },
                    ),
                  ),
                ),
              ),
              h(
                "fieldset",
                null,
                h("legend", null, "Colour"),
                h(
                  "div",
                  { className: "aq-swatches" },
                  shades.map((name, i) =>
                    button(null, () => change({ color: i }), {
                      key: name,
                      "aria-label": name,
                      title: name,
                      style: {
                        background:
                          "linear-gradient(140deg," +
                          colors[i][1] +
                          "," +
                          colors[i][2] +
                          ")",
                      },
                      "aria-pressed": style.color === i,
                    }),
                  ),
                  h("input", {
                    type: "color",
                    "aria-label": "Custom colour",
                    title: "Custom colour",
                    value: style.palette[2],
                    onChange: (e) => change({ color: e.target.value }),
                  }),
                ),
              ),
              h(
                "div",
                null,
                h(
                  "label",
                  { htmlFor: "aq-size" },
                  "Size",
                  h("span", null, style.size + "%"),
                ),
                h("input", {
                  id: "aq-size",
                  type: "range",
                  min: 60,
                  max: 140,
                  step: 5,
                  value: style.size,
                  onChange: (e) => change({ size: Number(e.target.value) }),
                }),
              ),
              h(
                "div",
                { className: "aq-custom" },
                picker(
                  "Markings",
                  style.pattern,
                  ["Natural", "Stripes", "Spots"],
                  (pattern) => change({ pattern }),
                ),
                picker(
                  "Fins",
                  style.fins,
                  ["Natural", "Short", "Flowing"],
                  (fins) => change({ fins }),
                ),
                picker(
                  "Swimming",
                  style.swim,
                  ["Gentle", "Curious", "Playful"],
                  (swim) => change({ swim }),
                ),
                h(
                  "label",
                  { className: "aq-picker" },
                  "Accent",
                  h("input", {
                    type: "color",
                    "aria-label": "Accent colour",
                    value: style.palette[1],
                    onChange: (e) => change({ accent: e.target.value }),
                  }),
                ),
              ),
              h(
                "label",
                { className: "aq-pin" },
                h("input", {
                  type: "checkbox",
                  checked: style.pinned,
                  onChange: (e) => change({ pinned: e.target.checked }),
                }),
                "Pin to foreground",
              ),
              h(
                "div",
                { className: "aq-actions" },
                button("Reset fish", () => change(null)),
                button("View reef", () => {
                  toggle(false);
                  open(null);
                }),
                button("Done", close),
              ),
            ),
          ),
    ),
  );
}

// Cache the expensive water pass separately from the swimmers.
function aquarium(
  canvas,
  controls,
  night,
  open,
  onRows,
  watch = false,
  feed = null,
) {
  const c = canvas.getContext("2d"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const layer = document.createElement("canvas"),
    wash = layer.getContext("2d");
  const meter = { level: 1, total: 0, slow: 0, fast: 0, good: 0 };
  let w = 0,
    h = 0,
    d = 1,
    t = 0,
    prev = 0,
    frame = 0,
    shoal = [],
    front = [],
    back = [],
    pointer = null,
    visible = true,
    waterAt = -1,
    side = false,
    small = false,
    quality,
    paused = false;
  const moving = () => controls.enabled && !reduce.matches;
  const sea = watch ? null : (controls.ocean ??= ocean(controls));
  let quiet = false,
    migration = null,
    lastBox,
    lastMode;
  const pane = {
    rest(value) {
      quiet = value;
      if (!value && !paused) draw();
    },
  };
  function settle() {
    migration?.clear();
    migration = null;
  }
  function syncWater() {
    sea?.update(
      pane,
      visible && w > 0 && h > 0,
      shoal.some((f) => f.active),
      quality.tier,
    );
  }
  function label(text, x, y, maxWidth, bright) {
    if (maxWidth < 32) return;
    if (c.measureText(text).width > maxWidth - 20) {
      const suffix = bright && maxWidth >= 102 ? " · Working" : "";
      let word = Array.from(
        suffix ? text.slice(0, -suffix.length) : text,
      ).slice(0, 80);
      while (
        word.length &&
        c.measureText(word.join("") + "…" + suffix).width > maxWidth - 20
      )
        word.pop();
      text = word.join("") + "…" + suffix;
    }
    const width = c.measureText(text).width + 20;
    x = max(width / 2 + 1, min(w - width / 2 - 1, x));
    c.fillStyle = bright
      ? "#9bf8eb"
      : night || !small
        ? "#031829e8"
        : "#ffffffed";
    c.beginPath();
    c.roundRect(x - width / 2, y - 11, width, 22, 11);
    c.fill();
    c.fillStyle = bright ? "#032d37" : night || !small ? "#edfbff" : "#103145";
    c.fillText(text, x, y + 4);
  }
  function paintFish(f, size, dir, live) {
    f.simple = size < 0.48 || quality.tier === 0;
    f.rays = f.simple ? 6 : size < 0.88 ? 11 : 0;
    if (live || !moving() || quality.tier === 2 || abs(dir) < 0.95) {
      fish(c, f, t, size, dir);
      return;
    }
    // Idle fins refresh at a lower cadence, while position updates every frame.
    const scale = Math.min(3, Math.ceil(size * d * 4) / 4),
      width = Math.ceil(320 * scale),
      height = Math.ceil(184 * scale);
    const sprite = (f.sprite ??= document.createElement("canvas"));
    if (
      sprite.width !== width ||
      !f.until ||
      t >= f.until ||
      Math.sign(dir) !== f.facing
    ) {
      if (sprite.width !== width) {
        sprite.width = width;
        sprite.height = height;
      }
      const sc = sprite.getContext("2d");
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.clearRect(0, 0, width, height);
      fish(sc, { ...f, x: width / 2, y: height / 2 }, t, scale, dir);
      f.until = t + (quality.tier ? 0.115 : 0.23) + (f.seed % 10) * 0.002;
      f.facing = Math.sign(dir);
    }
    c.drawImage(
      sprite,
      f.x - 160 * size,
      f.y - 92 * size,
      320 * size,
      184 * size,
    );
  }
  function draw(now = 0) {
    cancelAnimationFrame(frame);
    frame = 0;
    if (paused || !visible || document.hidden || w < 1 || h < 1) {
      settle();
      prev = 0;
      return;
    }
    const start = performance.now(),
      elapsed = prev && now ? now - prev : 0,
      dt = moving() ? min(0.15, elapsed / 1000) : 0;
    prev = now;
    t += dt;
    c.clearRect(0, 0, w, h);
    if (!small && !side) {
      if (waterAt < 0 || t - waterAt >= [0.5, 0.1, 0.066][quality.tier]) {
        wash.clearRect(0, 0, w, h);
        water(wash, w, h, t);
        waterAt = t;
      }
      c.drawImage(layer, 0, 0, w, h);
    }
    const count = front.length,
      cols = small ? count : min(count, w >= 450 ? 2 : 1),
      rows = Math.ceil(count / (cols || 1));
    const top = small || watch || side ? 0 : min(38, h * 0.19),
      cw = w / (cols || 1),
      ch = (h - top) / (rows || 1);
    const idleFade = 1 - Math.exp(-dt * 3);
    for (const [index, f] of back.entries()) {
      f.phase += dt * 0.127 * f.pace;
      f.beat += dt * 1.7;
      f.x = w * ((index + 0.5 + 0.34 * sin(f.phase)) / back.length);
      f.y = top + (h - top) * (0.46 + 0.115 * cos(f.seed + f.phase));
      const size = (min(w / 2600, h / 1050) * f.size) / 140;
      c.save();
      c.globalAlpha = 0.56;
      paintFish(f, size, Math.tanh(6 * cos(f.phase)), false);
      c.restore();
    }
    for (let i = 0; i < count; i++) {
      const f = front[i],
        row = Math.floor(i / cols),
        col = i % cols;
      const caption =
        small && (count === 1 || f.active || controls.labels || watch);
      const reserve = caption ? min(cw * 0.63, 138) : 0;
      const depth = f.active || f.focus || f.pinned || watch ? 1 : 0.91;
      f.depth =
        moving() && f.depth ? f.depth + (depth - f.depth) * idleFade : depth;
      const factor = f.fins === "Flowing" ? 1.13 : 1;
      const relative =
        f.size <= 100
          ? 0.54 + (0.32 * (f.size - 60)) / 40
          : 0.86 + (0.14 * (f.size - 100)) / 40;
      const labelSpace = small
        ? 0
        : watch || controls.labels || f.active
          ? 25
          : 8;
      const maxH = max(10, ch - labelSpace);
      const size =
        (relative *
          f.depth *
          (small
            ? min(0.3, (cw - reserve) / 270)
            : min(
                [2.65, 2.24, 2.28, 2.36][f.species],
                maxH / [119, 159, 107, 102][f.species],
                cw / [272, 188, 191, 221][f.species],
              ))) /
        factor;
      const rate = (f.active ? 0.84 : 0.15) * f.pace * (side ? 0.65 : 1);
      f.speed =
        f.speed === undefined || !moving()
          ? rate
          : f.speed + (rate - f.speed) * idleFade;
      f.phase += dt * f.speed;
      f.beat += dt * (f.active ? 7 : 2.1) * f.pace;
      const center =
        (col + 0.5 + (cols - min(cols, count - row * cols)) / 2) * cw;
      const extent = size * factor * [127, 78, 89, 99][f.species];
      const travel = max(0, (cw - reserve) * 0.46 - extent);
      const turn = cos(f.phase),
        dir = Math.tanh((f.active ? 3.6 : 8) * turn);
      f.x =
        center +
        reserve / 2 +
        travel * sin(f.phase) +
        size * (f.species === 0 ? 22 : 0) * dir;
      f.y = small
        ? h / 2
        : top +
          ch * row +
          maxH * (0.5 + 0.043 * sin(f.phase * 2 + f.seed) + 0.018 * sin(t + i));
      if (side) {
        const drift = sin(f.phase + f.seed) * 0.19 + 0.045 * cos(t * 0.43 + i);
        const room = max(
          0,
          maxH / 2 - size * factor * [60, 80, 54, 51][f.species],
        );
        f.y = ch * row + maxH / 2 + drift * min(maxH, room * 4);
      }
      if (migration?.paint(f, size, dir, t, i)) continue;
      const over =
        pointer &&
        abs(pointer.x - f.x) < size * 105 &&
        abs(pointer.y - f.y) < size * 62;
      const [pearl, gold] = f.palette;
      if (f.active || over || (!small && f.focus))
        glow(
          c,
          f.x,
          f.y,
          max(1, min(size * 76, f.y, h - f.y)),
          gold + (f.active ? "80" : over ? "55" : "2d"),
        );
      if (f.active)
        for (let j = 0; j < (quality.tier === 0 || small ? 6 : 15); j++) {
          const q = (j * 0.618 + t * 0.72) % 1;
          c.globalAlpha = 1 - q;
          dot(
            c,
            f.x - dir * size * (48 + q * 99),
            f.y + size * (sin(j * 3 + t * 3) * 14 - q * 26),
            size * (1 + (j % 3)),
            pearl,
          );
        }
      c.globalAlpha = 1;
      paintFish(
        f,
        size,
        dir,
        over || f.active || (f.focus && !small && quality.tier > 0),
      );
      f.hit = { x: f.x, y: f.y, size, dir };
      if (watch || caption || over || f.active || controls.labels) {
        let text =
          (f.pinned ? "★ " : "") +
          f.title +
          (f.active ? " · Working" : small || watch ? " · Idle" : "");
        if (side && f.active && c.measureText(text).width + 28 > cw)
          text = over ? f.title : "Working";
        const y = small
          ? h / 2
          : min(
              top + ch * (row + 1) - 12,
              f.y + size * (f.species === 1 ? 71 : 56) * factor + 12,
            );
        const width = reserve || min(cw - 6, c.measureText(text).width + 22);
        label(
          text,
          reserve
            ? center - cw / 2 + reserve / 2
            : max(
                center - (cw - width) / 2,
                min(center + (cw - width) / 2, f.x),
              ),
          y,
          width,
          f.active,
        );
      }
    }
    if (migration?.done) settle();
    if (moving() && count) {
      if (
        controls.quality === "Auto" &&
        !small &&
        !side &&
        !quiet &&
        !migration &&
        elapsed &&
        adapt(meter, performance.now() - start, elapsed, 1000 / quality.fps)
      ) {
        resize();
        return;
      }
      frame = requestAnimationFrame(limit);
    }
  }
  function limit(now) {
    const fps = migration ? 30 : quiet ? min(5, quality.fps) : quality.fps;
    if (now - prev + 1 < 1000 / fps) frame = requestAnimationFrame(limit);
    else draw(now);
  }
  function resize() {
    if (paused) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    side = getComputedStyle(canvas).getPropertyValue("--aq-side") === "1";
    small = h < 70;
    quality = qualityFor(
      controls.quality,
      meter.level,
      small || side,
      shoal.some((f) => f.active),
    );
    d = min(
      devicePixelRatio,
      quality.ratio,
      Math.sqrt(quality.pixels / max(1, w * h)),
    );
    const mode = side ? "side" : small ? "strip" : "landing";
    const leaving =
      sea &&
      lastMode === "landing" &&
      mode !== "landing" &&
      moving() &&
      visible &&
      !document.hidden &&
      w &&
      h;
    const origin = new Map();
    if (leaving) {
      for (const f of front) {
        if (f.hit)
          origin.set(f.id, {
            ...f.hit,
            x: lastBox.left + f.hit.x,
            y: lastBox.top + f.hit.y,
          });
      }
    }
    if (mode !== lastMode || !moving() || !w || !h) settle();
    if (w && h && sea) {
      lastMode = mode;
      lastBox = canvas.getBoundingClientRect();
    }
    for (const f of shoal) {
      Object.assign(f, look(f, controls));
      f.hit = null;
      f.until = 0;
    }
    front = cast(
      shoal,
      capacity(w, h, side),
      front.map((f) => f.id),
    );
    migration?.retain(front);
    if (origin.size) migration = crossing(origin, front, canvas, quality);
    syncWater();
    back =
      small || watch || quality.tier === 0 || w < 600 || h < 260
        ? []
        : shoal.filter((f) => !front.includes(f) && !f.active).slice(0, 4);
    for (const f of shoal)
      if (!front.includes(f) && !back.includes(f)) f.sprite = null;
    const hidden = shoal.length - front.length;
    canvas.dataset.visible = String(front.length);
    canvas.dataset.quality = ["Eco", "Balanced", "Cinematic"][quality.tier];
    canvas.dataset.hidden = String(hidden);
    canvas.dataset.busy = String(
      shoal.filter((f) => f.active && !front.includes(f)).length,
    );
    canvas.dispatchEvent(new Event("aq-count"));
    canvas.width = max(1, Math.round(w * d));
    canvas.height = max(1, Math.round(h * d));
    c.setTransform(d, 0, 0, d, 0, 0);
    c.font = "500 12px system-ui";
    c.textAlign = "center";
    const wd = small || side ? 0 : min(d, 1);
    layer.width = Math.ceil(w * wd);
    layer.height = Math.ceil(h * wd);
    if (wd) wash.setTransform(wd, 0, 0, wd, 0, 0);
    waterAt = -1;
    draw();
  }
  function receive(rows, info) {
    assignLooks(rows, controls);
    onRows(rows, info);
    const old = new Map(shoal.map((f) => [f.id, f]));
    shoal = rows.map((row) => {
      const style = look(row, controls),
        seed = style.seed;
      return {
        phase:
          (row.focus ? -1.02 : seed % 2 ? 0.45 : 2.75) +
          ((seed % 83) / 83 - 0.5) * 0.86,
        beat: seed % 7,
        ...old.get(style.id),
        ...row,
        ...style,
      };
    });
    canvas.setAttribute(
      "aria-label",
      rows.map((f) => f.title + (f.active ? " working" : " idle")).join(", "),
    );
    resize();
  }
  const stop = feed ? feed(receive) : school(host, controls, receive);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncWater();
    draw();
  });
  io.observe(canvas);
  const events = new AbortController(),
    opts = { signal: events.signal };
  canvas.addEventListener(
    "click",
    (e) => {
      const hit = front.find(
        ({ hit: b }) =>
          b &&
          abs(e.offsetX - b.x) < b.size * 105 &&
          abs(e.offsetY - b.y) < b.size * 62,
      );
      if (hit) open(hit.key);
    },
    opts,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      pointer = { x: e.offsetX, y: e.offsetY };
      if (!moving()) draw();
    },
    opts,
  );
  canvas.addEventListener(
    "pointerleave",
    () => {
      pointer = null;
      draw();
    },
    opts,
  );
  document.addEventListener("visibilitychange", resize, opts);
  reduce.addEventListener("change", resize, opts);
  function suspend(value) {
    paused = value;
    if (paused) draw();
    else resize();
  }
  if (!watch) controls.background.add(suspend);
  controls.panes.add(resize);
  resize();
  return () => {
    stop();
    settle();
    sea?.remove(pane);
    events.abort();
    io.disconnect();
    ro.disconnect();
    controls.panes.delete(resize);
    controls.background.delete(suspend);
    cancelAnimationFrame(frame);
  };
}
function Tank({ controls }) {
  const { theme, renderedMode } = useTheme(),
    ref = useRef(null);
  const [selected, open] = useState(undefined),
    [rows, setRows] = useState([]),
    [summary, setSummary] = useState({}),
    [elsewhere, setElsewhere] = useState(0);
  const base = theme.name.replace(/-(dark|light)$/, "");
  const active = base === id || base.startsWith(id + "-accent-");
  useEffect(() => {
    if (!active) {
      open(undefined);
      return;
    }
    controls.editors.add(open);
    const el = ref.current;
    const count = () =>
      setSummary({
        hidden: Number(el.dataset.hidden),
        busy: Number(el.dataset.busy),
      });
    el.addEventListener("aq-count", count);
    const cleanup = aquarium(
      ref.current,
      controls,
      renderedMode === "dark",
      open,
      (rows, info) => {
        setRows(rows);
        setElsewhere(info.other.reduce((n, [, v]) => n + v, 0));
      },
    );
    return () => {
      el.removeEventListener("aq-count", count);
      controls.editors.delete(open);
      cleanup();
    };
  }, [active, controls, renderedMode]);
  return active
    ? h(
        "div",
        { className: "aq-tank" },
        h("canvas", { ref, role: "img" }),
        h(
          "button",
          {
            className: "aq-open",
            type: "button",
            "aria-label": "Open aquarium",
            title:
              "Open aquarium" +
              (summary.hidden
                ? " · " + summary.hidden + " more, " + summary.busy + " working"
                : "") +
              (elsewhere ? " · " + elsewhere + " working elsewhere" : ""),
            onClick: () => open(null),
          },
          h(
            "svg",
            {
              viewBox: "0 0 24 24",
              width: 17,
              height: 17,
              fill: "none",
              stroke: "currentColor",
              strokeWidth: 1.7,
            },
            h("path", {
              d: "M2 6L7 10Q15 2 22 12Q15 22 7 14L2 18Z M7 10L7 14 M16 8Q13 12 16 16",
            }),
            h("circle", { cx: 18, cy: 11, r: 0.65 }),
          ),
          h(
            "span",
            null,
            "Aquarium" +
              (elsewhere ? " · " + elsewhere + " working elsewhere" : ""),
          ),
          summary.hidden
            ? h("b", null, "+" + summary.hidden + (summary.busy ? " •" : ""))
            : null,
        ),
        selected !== undefined
          ? h(Studio, { controls, rows, selected, open })
          : null,
      )
    : null;
}
export default {
  id,
  name: label,
  register(ctx) {
    const controls = {
      defaults: new Map(ctx.storage.get("looks-v2", [])),
      remember() {
        ctx.storage.set("looks-v2", [...this.defaults].slice(-512));
      },
      owners: new Map(),
      background: new Set(),
      quality: ctx.storage.get("quality", "Auto"),
      set(key, value) {
        this[key] = value;
        ctx.storage.set(key === "enabled" ? "motion" : key, value);
        for (const resize of this.panes) resize();
      },
      editors: new Set(),
      styles: ctx.storage.get("fish-v1", {}),
      save() {
        ctx.storage.set("fish-v1", { ...controls.styles });
        for (const refresh of controls.panes) refresh();
      },
      panes: new Set(),
      enabled: ctx.storage.get("motion", true),
      labels: ctx.storage.get("labels", false),
    };
    ctx.register({ id, area: THEMES_AREA, data: theme });
    ctx.register({
      id: "reef",
      area: COMPOSER_AREAS.underside,
      render: () => h(Tank, { controls }),
    });
    ctx.register({
      id: "studio",
      area: PALETTE_AREA,
      data: {
        id: "aquarium.studio",
        label: "Aquarium: Edit fish",
        keywords: ["color", "size", "species"],
        run() {
          [...controls.editors].at(-1)?.("");
        },
      },
    });
    for (const [key, prop, name] of [
      ["motion", "enabled", "motion"],
      ["labels", "labels", "agent names"],
    ]) {
      ctx.register({
        id: key,
        area: PALETTE_AREA,
        data: {
          id: id + "." + key,
          label: "Aquarium: Toggle " + name,
          keywords: ["aquarium", key, "fish"],
          detail: () => (controls[prop] ? "On" : "Off"),
          detailVariant: "state",
          run() {
            controls[prop] = !controls[prop];
            ctx.storage.set(key, controls[prop]);
            for (const resize of controls.panes) resize();
          },
        },
      });
    }
  },
};
