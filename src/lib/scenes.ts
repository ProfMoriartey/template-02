/**
 * Built-in placeholder product shots, drawn in code. Each one is a bottle, jar or tube on a tabletop,
 * lit by one key light from the upper left. Curved surfaces are shaded across their width with
 * diffuse light, a specular highlight and a bounce of backdrop colour on the shadow side; glass darkens
 * towards its edges and throws a tinted glow on the table. Contact and cast shadows ground it.
 * Swap any slot for a real photo in src/content/site.ts. Written by Chrollo.
 */
import type { Media, SceneFinish } from "@/content/site";
import { cssColor, hashString, rng } from "@/lib/math";

type Ctx = CanvasRenderingContext2D;
type RGB = [number, number, number];
type SceneMedia = Extract<Media, { type: "scene" }>;

/** Light travels from the upper left and slightly in front: x right, y up, z towards the viewer. */
const LIGHT = norm([-0.62, 0.55, 0.56]);
const HALF = norm([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);
const AMBIENT = 0.4;

function norm(v: number[]): [number, number, number] {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scale = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
const css = (c: RGB, a = 1) =>
  `rgba(${Math.round(Math.max(0, Math.min(255, c[0])))},${Math.round(Math.max(0, Math.min(255, c[1])))},${Math.round(Math.max(0, Math.min(255, c[2])))},${a})`;
const WHITE: RGB = [255, 255, 255];

type Material = {
  base: RGB;
  /** Specular sharpness and strength */
  gloss: number;
  spec: number;
  /** Glass: edges darken, background shows through, table gets a tinted glow */
  glass: boolean;
};

function material(finish: SceneFinish): Material {
  const base = cssColor(`--finish-${finish}`);
  switch (finish) {
    case "amber":
      return { base, gloss: 45, spec: 1.3, glass: true };
    case "aqua":
    case "lilac":
    case "frost":
      return { base, gloss: 40, spec: 1.15, glass: true };
    default:
      return { base, gloss: 14, spec: 0.45, glass: false };
  }
}

/**
 * Horizontal gradient for a vertical cylinder between x0 and x1.
 * Each stop is the colour of the surface whose normal points at that angle.
 */
function cylinder(c: Ctx, x0: number, x1: number, m: Material, bounce: RGB, mute = 1) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const th = (u - 0.5) * Math.PI * 0.96;
    const n = [Math.sin(th), 0, Math.cos(th)];
    const diffuse = Math.max(0, n[0] * LIGHT[0] + n[2] * LIGHT[2]);
    const spec = Math.pow(Math.max(0, n[0] * HALF[0] + n[2] * HALF[2]), m.gloss) * m.spec;
    // Light bounced off the backdrop and table fills the shadow side
    const rim = Math.pow(Math.max(0, Math.sin(th)), 3) * 0.35;
    let col = scale(m.base, (AMBIENT + diffuse * 0.9) * mute);
    col = mix(col, bounce, rim);
    if (m.glass) {
      // Fresnel: glass reads darker and more saturated towards its silhouette
      const edge = Math.pow(1 - Math.cos(th), 2.2);
      col = scale(col, 1 - edge * 0.45);
      // A soft second reflection of the room on the right side
      const env = Math.exp(-Math.pow((u - 0.8) / 0.05, 2)) * 0.22;
      col = mix(col, WHITE, env);
    }
    col = mix(col, WHITE, Math.min(1, spec));
    g.addColorStop(u, css(col));
  }
  return g;
}

/** Brightness of a flat top facing up (lids, shoulders) */
const topShade = (m: Material, mute = 1) => scale(m.base, (AMBIENT + Math.max(0, LIGHT[1]) * 0.9) * mute * 1.05);

type Box = { cx: number; w: number; top: number; bottom: number };

/**
 * A cylinder seen from slightly above: straight sides, rounded shoulders and an elliptical base.
 * `ry` is the half-height of the base ellipse (the camera's view angle).
 */
function bodyPath(c: Ctx, b: Box, shoulder: number, ry: number) {
  const x0 = b.cx - b.w / 2;
  const x1 = b.cx + b.w / 2;
  const r = Math.min(shoulder, b.w / 2);
  c.beginPath();
  c.moveTo(x0, b.bottom - ry);
  c.lineTo(x0, b.top + r);
  c.quadraticCurveTo(x0, b.top, x0 + r, b.top);
  c.lineTo(x1 - r, b.top);
  c.quadraticCurveTo(x1, b.top, x1, b.top + r);
  c.lineTo(x1, b.bottom - ry);
  c.ellipse(b.cx, b.bottom - ry, b.w / 2, ry, 0, 0, Math.PI, false);
  c.closePath();
}

function fillBody(c: Ctx, b: Box, m: Material, bounce: RGB, shoulder: number, ry: number, mute = 1) {
  c.save();
  bodyPath(c, b, shoulder, ry);
  c.fillStyle = cylinder(c, b.cx - b.w / 2, b.cx + b.w / 2, m, bounce, mute);
  c.fill();
  c.clip();
  // Ambient occlusion towards the base, a touch more light towards the top
  const v = c.createLinearGradient(0, b.top, 0, b.bottom);
  v.addColorStop(0, "rgba(255,255,255,0.10)");
  v.addColorStop(0.55, "rgba(255,255,255,0)");
  v.addColorStop(1, "rgba(20,12,30,0.22)");
  c.fillStyle = v;
  c.fillRect(b.cx - b.w, b.top, b.w * 2, b.bottom - b.top);
  if (m.glass) {
    // Liquid line: the top of the contents, slightly darker below it
    const liquid = b.top + (b.bottom - b.top) * 0.16;
    c.fillStyle = "rgba(20,10,10,0.10)";
    c.fillRect(b.cx - b.w, liquid, b.w * 2, b.bottom - liquid);
    c.strokeStyle = "rgba(255,255,255,0.25)";
    c.lineWidth = Math.max(1, b.w * 0.01);
    c.beginPath();
    c.ellipse(b.cx, liquid, b.w / 2, ry * 0.8, 0, 0, Math.PI);
    c.stroke();
  }
  c.restore();
}

/** A plain cylinder part (collar, cap, neck) with a lit top ellipse */
function part(c: Ctx, cx: number, w: number, top: number, h: number, m: Material, bounce: RGB, ry: number) {
  c.save();
  c.beginPath();
  c.moveTo(cx - w / 2, top);
  c.lineTo(cx - w / 2, top + h);
  c.ellipse(cx, top + h, w / 2, ry, 0, Math.PI, 0, true);
  c.lineTo(cx + w / 2, top);
  c.closePath();
  c.fillStyle = cylinder(c, cx - w / 2, cx + w / 2, m, bounce);
  c.fill();
  c.beginPath();
  c.ellipse(cx, top, w / 2, ry, 0, 0, Math.PI * 2);
  c.fillStyle = css(topShade(m));
  c.fill();
  c.restore();
}

function label(c: Ctx, b: Box, text: string, paper: RGB, ink: RGB, bounce: RGB, fonts: { mono: string; display: string }, glassBody: boolean) {
  const h = b.bottom - b.top;
  const top = b.top + h * 0.3;
  const bottom = b.bottom - h * 0.16;
  const paperMat: Material = { base: paper, gloss: 12, spec: glassBody ? 0.2 : 0.15, glass: false };
  c.save();
  c.beginPath();
  c.rect(b.cx - b.w / 2, top, b.w, bottom - top);
  c.clip();
  c.fillStyle = cylinder(c, b.cx - b.w / 2, b.cx + b.w / 2, paperMat, bounce);
  c.fillRect(b.cx - b.w / 2, top, b.w, bottom - top);
  // Type is printed flat on the curve: squeeze it a little so it reads as wrapping
  const size = Math.min(b.w * 0.34, (bottom - top) * 0.42) * (text.length > 3 ? 0.78 : 1);
  c.fillStyle = css(scale(ink, 0.95), 0.92);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.font = `500 ${size}px ${fonts.display}`;
  c.save();
  c.translate(b.cx, top + (bottom - top) * 0.62);
  c.scale(0.9, 1);
  c.fillText(text, 0, 0);
  c.restore();
  c.font = `500 ${Math.max(6, b.w * 0.075)}px ${fonts.mono}`;
  c.fillStyle = css(ink, 0.7);
  c.fillText("VIDAKAI", b.cx, top + (bottom - top) * 0.22);
  // Shade the type with the curve as well
  const shade = c.createLinearGradient(b.cx - b.w / 2, 0, b.cx + b.w / 2, 0);
  shade.addColorStop(0, "rgba(20,12,30,0.10)");
  shade.addColorStop(0.35, "rgba(20,12,30,0)");
  shade.addColorStop(0.75, "rgba(20,12,30,0.04)");
  shade.addColorStop(1, "rgba(20,12,30,0.28)");
  c.fillStyle = shade;
  c.fillRect(b.cx - b.w / 2, top, b.w, bottom - top);
  c.restore();
}

function shadows(c: Ctx, cx: number, base: number, w: number, H: number, m: Material) {
  // Long soft shadow thrown to the right, away from the light
  c.save();
  c.translate(cx + w * 0.75, base - w * 0.02);
  c.scale(1, 0.16);
  let g = c.createRadialGradient(0, 0, 0, 0, 0, w * 1.5);
  g.addColorStop(0, "rgba(30,18,40,0.28)");
  g.addColorStop(0.5, "rgba(30,18,40,0.12)");
  g.addColorStop(1, "rgba(30,18,40,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, w * 1.5, 0, Math.PI * 2);
  c.fill();
  c.restore();
  // Light through coloured glass lands on the table as a tinted glow
  if (m.glass) {
    c.save();
    c.translate(cx + w * 0.55, base + H * 0.01);
    c.scale(1, 0.18);
    g = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.8);
    g.addColorStop(0, css(mix(m.base, WHITE, 0.35), 0.45));
    g.addColorStop(1, css(m.base, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, w * 0.8, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  // Contact shadow: tight and dark right under the base
  c.save();
  c.translate(cx + w * 0.04, base);
  c.scale(1, 0.2);
  g = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.62);
  g.addColorStop(0, "rgba(20,10,30,0.45)");
  g.addColorStop(0.7, "rgba(20,10,30,0.18)");
  g.addColorStop(1, "rgba(20,10,30,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, w * 0.62, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function backdrop(c: Ctx, W: number, H: number, back: RGB, horizon: number) {
  // Wall: lit from the upper left, falling off to the lower right
  let g = c.createRadialGradient(W * 0.18, -H * 0.1, 0, W * 0.18, -H * 0.1, Math.hypot(W, H) * 1.05);
  g.addColorStop(0, css(mix(back, WHITE, 0.45)));
  g.addColorStop(0.55, css(back));
  g.addColorStop(1, css(scale(back, 0.8)));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // Tabletop: a touch darker, with a pool of light on the left that fades towards the viewer
  g = c.createLinearGradient(0, horizon, 0, H);
  g.addColorStop(0, css(scale(back, 0.86)));
  g.addColorStop(0.35, css(scale(back, 0.95)));
  g.addColorStop(1, css(scale(back, 0.84)));
  c.fillStyle = g;
  c.fillRect(0, horizon, W, H - horizon);
  c.save();
  c.translate(W * 0.3, horizon + (H - horizon) * 0.45);
  c.scale(1, 0.3);
  g = c.createRadialGradient(0, 0, 0, 0, 0, W * 0.55);
  g.addColorStop(0, "rgba(255,255,255,0.32)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, W * 0.55, 0, Math.PI * 2);
  c.fill();
  c.restore();
  // Soft horizon where wall meets table
  g = c.createLinearGradient(0, horizon - H * 0.03, 0, horizon + H * 0.03);
  g.addColorStop(0, css(back, 0));
  g.addColorStop(0.5, css(scale(back, 0.78), 0.35));
  g.addColorStop(1, css(back, 0));
  c.fillStyle = g;
  c.fillRect(0, horizon - H * 0.03, W, H * 0.06);
}

let grainTile: HTMLCanvasElement | null = null;
function grain(c: Ctx, W: number, H: number) {
  if (!grainTile) {
    grainTile = document.createElement("canvas");
    grainTile.width = grainTile.height = 128;
    const g = grainTile.getContext("2d")!;
    const img = g.createImageData(128, 128);
    const r = rng(7);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  c.save();
  c.globalAlpha = 0.05;
  c.globalCompositeOperation = "overlay";
  c.fillStyle = c.createPattern(grainTile, "repeat")!;
  c.fillRect(0, 0, W, H);
  c.restore();
  // Vignette
  const v = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.hypot(W, H) * 0.62);
  v.addColorStop(0, "rgba(20,10,30,0)");
  v.addColorStop(1, "rgba(20,10,30,0.18)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}

function fontFamilies() {
  const s = getComputedStyle(document.documentElement);
  const pick = (name: string, fallback: string) => {
    const v = s.getPropertyValue(name).trim();
    return v ? `${v}, ${fallback}` : fallback;
  };
  return { mono: pick("--font-dm-mono", "ui-monospace, monospace"), display: pick("--font-bricolage", "Helvetica, Arial, sans-serif") };
}

/** Draws one product shot into a canvas of w × h device pixels. */
export function drawScene(canvas: HTMLCanvasElement, media: SceneMedia, w: number, h: number) {
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) return;
  const r = rng(hashString(media.label + media.shape + media.finish));
  // Without a backdrop (on a stage), the bounce light takes the stage's colour
  const bare = media.backdrop === "none";
  const back = bare ? cssColor("--serum-2") : cssColor(`--scene-${media.backdrop}`);
  const m = material(media.finish);
  const capMat: Material = { base: cssColor("--finish-cap"), gloss: 30, spec: 0.5, glass: false };
  const paper = cssColor("--finish-milk");
  const ink = cssColor("--finish-cap");
  const fonts = fontFamilies();

  const W = w;
  const H = h;
  const horizon = H * (0.5 + r() * 0.04);
  if (!bare) backdrop(c, W, H, back, horizon);

  // Object scale and placement: a little left of centre, so the cast shadow has room on the right
  // Fit the height, and also the width, so wide shapes stay inside portrait crops
  const widest = { dropper: 0.42, pump: 0.5, jar: 0.8, tube: 0.44, spray: 0.36 }[media.shape];
  const s = Math.min(H * 0.84, (W * 0.66) / widest);
  const cx = W * (bare ? 0.5 : 0.44 + r() * 0.05);
  const base = H * 0.9;

  // Close-ups: scale the whole picture about the label
  const zoom = media.zoom ?? 1;
  c.save();
  if (zoom !== 1) {
    const fy = base - s * 0.3;
    c.translate(cx, fy);
    c.scale(zoom, zoom);
    c.translate(-cx, -fy);
    if (!bare) backdrop(c, W, H, back, horizon);
  }
  const ry = s * 0.035;
  const bounce = mix(back, WHITE, 0.2);

  const shapeWidth = { dropper: 0.42, pump: 0.36, jar: 0.8, tube: 0.4, spray: 0.36 }[media.shape] * s;
  shadows(c, cx, base, shapeWidth, H, m);

  if (media.shape === "dropper") {
    const b: Box = { cx, w: 0.42 * s, top: base - 0.52 * s, bottom: base };
    fillBody(c, b, m, bounce, 0.1 * s, ry, 1);
    label(c, b, media.label, paper, ink, bounce, fonts, m.glass);
    part(c, cx, 0.17 * s, b.top - 0.05 * s, 0.07 * s, m, bounce, ry * 0.45);
    part(c, cx, 0.22 * s, b.top - 0.15 * s, 0.11 * s, capMat, bounce, ry * 0.55);
    // Rubber bulb: a rounded top on a short cylinder
    const bw = 0.15 * s;
    const bTop = b.top - 0.38 * s;
    c.save();
    c.beginPath();
    c.moveTo(cx - bw / 2, b.top - 0.15 * s);
    c.lineTo(cx - bw / 2, bTop + bw / 2);
    c.arc(cx, bTop + bw / 2, bw / 2, Math.PI, 0);
    c.lineTo(cx + bw / 2, b.top - 0.15 * s);
    c.closePath();
    c.fillStyle = cylinder(c, cx - bw / 2, cx + bw / 2, { ...capMat, gloss: 14, spec: 0.25 }, bounce, 0.9);
    c.fill();
    const hl = c.createRadialGradient(cx - bw * 0.2, bTop + bw * 0.3, 0, cx - bw * 0.2, bTop + bw * 0.3, bw * 0.45);
    hl.addColorStop(0, "rgba(255,255,255,0.35)");
    hl.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = hl;
    c.fill();
    c.restore();
  } else if (media.shape === "pump") {
    const b: Box = { cx, w: 0.36 * s, top: base - 0.66 * s, bottom: base };
    fillBody(c, b, m, bounce, 0.07 * s, ry, 1);
    label(c, b, media.label, paper, ink, bounce, fonts, m.glass);
    part(c, cx, 0.2 * s, b.top - 0.08 * s, 0.09 * s, capMat, bounce, ry * 0.5);
    part(c, cx, 0.06 * s, b.top - 0.15 * s, 0.08 * s, capMat, bounce, ry * 0.2);
    // Pump head with its nozzle pointing left, into the light
    const headTop = b.top - 0.22 * s;
    part(c, cx, 0.2 * s, headTop, 0.07 * s, capMat, bounce, ry * 0.45);
    c.save();
    const nz = c.createLinearGradient(0, headTop, 0, headTop + 0.05 * s);
    nz.addColorStop(0, css(topShade(capMat)));
    nz.addColorStop(1, css(scale(capMat.base, 0.55)));
    c.fillStyle = nz;
    c.beginPath();
    c.roundRect(cx - 0.27 * s, headTop + 0.01 * s, 0.2 * s, 0.045 * s, 0.02 * s);
    c.fill();
    c.restore();
  } else if (media.shape === "jar") {
    const b: Box = { cx, w: 0.78 * s, top: base - 0.34 * s, bottom: base };
    fillBody(c, b, m, bounce, 0.03 * s, ry * 2, 1);
    label(c, { ...b, top: b.top - 0.02 * s }, media.label, paper, ink, bounce, fonts, m.glass);
    // Lid sits on top of the body; its lower edge just overlaps the jar's rim
    const lid: Material = { ...m, glass: false, gloss: 26, spec: 0.5, base: mix(m.base, capMat.base, m.glass ? 0.85 : 0.2) };
    part(c, cx, 0.8 * s, b.top - 0.14 * s, 0.14 * s, lid, bounce, ry * 1.6);
  } else if (media.shape === "tube") {
    // Stands on its cap. Body widens upwards to a flat crimped seal.
    const capH = 0.14 * s;
    part(c, cx, 0.25 * s, base - capH, capH, capMat, bounce, ry * 0.6);
    const bottomW = 0.28 * s;
    const topW = 0.44 * s;
    const top = base - capH - 0.7 * s;
    const bot = base - capH - ry * 0.5;
    c.save();
    c.beginPath();
    c.moveTo(cx - bottomW / 2, bot);
    c.bezierCurveTo(cx - bottomW / 2, bot - 0.25 * s, cx - topW / 2, top + 0.25 * s, cx - topW / 2, top + 0.02 * s);
    c.lineTo(cx + topW / 2, top + 0.02 * s);
    c.bezierCurveTo(cx + topW / 2, top + 0.25 * s, cx + bottomW / 2, bot - 0.25 * s, cx + bottomW / 2, bot);
    c.closePath();
    c.fillStyle = cylinder(c, cx - topW / 2, cx + topW / 2, { ...m, glass: false, gloss: 22, spec: 0.45 }, bounce);
    c.fill();
    c.clip();
    // The tube flattens towards the seal: less curve shading up top
    const flat = c.createLinearGradient(0, top, 0, bot);
    flat.addColorStop(0, "rgba(255,255,255,0.18)");
    flat.addColorStop(0.4, "rgba(255,255,255,0)");
    flat.addColorStop(1, "rgba(20,12,30,0.18)");
    c.fillStyle = flat;
    c.fillRect(cx - topW, top, topW * 2, bot - top);
    c.restore();
    label(c, { cx, w: 0.34 * s, top: top + 0.08 * s, bottom: bot - 0.02 * s }, media.label, paper, ink, bounce, fonts, false);
    // Crimped seal
    c.fillStyle = css(scale(m.base, 0.82));
    c.fillRect(cx - topW / 2, top - 0.02 * s, topW, 0.05 * s);
    c.fillStyle = "rgba(255,255,255,0.25)";
    for (let i = 0; i < 9; i++) c.fillRect(cx - topW / 2 + (i + 0.5) * (topW / 9), top - 0.02 * s, Math.max(1, s * 0.004), 0.05 * s);
  } else {
    const b: Box = { cx, w: 0.36 * s, top: base - 0.6 * s, bottom: base };
    fillBody(c, b, m, bounce, 0.12 * s, ry, 1);
    label(c, b, media.label, paper, ink, bounce, fonts, m.glass);
    part(c, cx, 0.2 * s, b.top - 0.08 * s, 0.09 * s, capMat, bounce, ry * 0.5);
    part(c, cx, 0.16 * s, b.top - 0.22 * s, 0.14 * s, capMat, bounce, ry * 0.4);
    c.fillStyle = "rgba(0,0,0,0.55)";
    c.beginPath();
    c.arc(cx - 0.05 * s, b.top - 0.15 * s, 0.012 * s, 0, Math.PI * 2);
    c.fill();
  }

  c.restore();
  if (!bare) grain(c, W, H);
}
