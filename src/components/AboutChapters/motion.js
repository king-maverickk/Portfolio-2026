// The maths behind the About section. Everything here is plain numbers in,
// plain numbers out, so it can be tested without a browser.
//
// The section is drawn on a fixed-size board (LAYOUTS below) that is scaled to
// fit the screen. Scroll moves one number, `p`:
//   p = -1    the name, before any chapter
//   p = 0..3  chapter 1..4 is in focus (its picture docked, its card built)
//   p = 4     every card has gone home and the name is back
// Between two whole numbers the old card shrinks home while the next picture
// flies forward.

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => 1 - (1 - k) ** 3;

// How far `p` runs, from the first frame to the last.
// How bright the pictures are while they wait or rest (1 = as shot), and how
// much colour the dimmed ones get back.
export const LIGHT = { waiting: 0.55, read: 0.72, extra: 0.48, colour: 1.15 };

export const P_START = -1.2;
export const P_END = 4.2;

// Each layout is a board of `width` x `height`. `card` is the white card when
// it's in focus, `photo` the picture docked at its top (`dock` is the
// picture's centre). `homes` are where each chapter waits in the dark, in
// chapter order; `extras` are the photos that only drift.
export const LAYOUTS = {
  desktop: {
    width: 1440,
    height: 900,
    // `height` is only the first guess: each card grows or shrinks to fit its
    // words, with `padBottom` of room under the last line.
    card: { left: 400, top: 140, width: 640, height: 560, radius: 44, padBottom: 44 },
    photo: { width: 640, height: 380, radius: 22 },
    dock: { x: 720, y: 330 },
    text: { left: 48, top: 352, width: 544 },
    homes: [
      { x: 1180, y: 190, r: -5 },
      { x: 250, y: 180, r: 6 },
      { x: 1230, y: 720, r: 4 },
      { x: 260, y: 730, r: -4 },
    ],
    homeScale: 0.3,
    extras: [
      { x: 720, y: 90, s: 0.26, r: 3 },
      { x: 110, y: 460, s: 0.3, r: -7 },
      { x: 1350, y: 450, s: 0.28, r: 6 },
      { x: 640, y: 830, s: 0.24, r: -3 },
      { x: 1140, y: 530, s: 0.55, r: -6, w: 260, h: 366, b: 0.7, blur: 1 },
      { x: 1100, y: 800, s: 0.36, r: 8, w: 300, h: 300, b: 0.75, blur: 1, bare: true },
    ],
  },
  phone: {
    width: 390,
    height: 844,
    card: { left: 14, top: 112, width: 362, height: 480, radius: 28, padBottom: 24 },
    photo: { width: 362, height: 210, radius: 14 },
    dock: { x: 195, y: 217 },
    text: { left: 20, top: 186, width: 322 },
    homes: [
      { x: 300, y: 175, r: -5 },
      { x: 85, y: 195, r: 6 },
      { x: 315, y: 700, r: 4 },
      { x: 80, y: 715, r: -4 },
    ],
    homeScale: 0.34,
    extras: [
      { x: 200, y: 96, s: 0.3, r: 3 },
      { x: 20, y: 470, s: 0.34, r: -7 },
      { x: 380, y: 430, s: 0.32, r: 6 },
      { x: 200, y: 800, s: 0.26, r: -3 },
      { x: 370, y: 560, s: 0.34, r: -6, w: 260, h: 366, b: 0.7, blur: 1 },
      { x: 25, y: 610, s: 0.22, r: 8, w: 300, h: 300, b: 0.75, blur: 1, bare: true },
    ],
  },
};

// Scroll progress (0 at the top of the section, 1 at the bottom) to `p`.
// Each chapter holds still for a moment, so there's time to read it.
export function progressToP(t) {
  const raw = lerp(P_START, P_END, clamp(t));
  const base = Math.floor(raw);
  const k = clamp((raw - base - 0.2) / 0.6);
  return base + k * k * (3 - 2 * k);
}

// Where chapter `index` sits: `d` is how far it is from being in focus
// (negative: still coming, positive: already passed). `open` is the chapter
// someone clicked at the end, and `grow` (0..1) how far it has grown back.
export function chapterDistance(p, index, open, grow) {
  if (index === open) return Math.min(1, p - index) * (1 - grow);
  return p - index;
}

// The picture of one chapter.
export function photoState(d, home, layout) {
  const { dock, homeScale } = layout;
  let x = home.x;
  let y = home.y;
  let scale = homeScale;
  let brightness = LIGHT.waiting;
  let blur = 2;

  if (d > -1 && d <= 0) {
    const u = ease(d + 1);
    x = lerp(home.x, dock.x, u);
    y = lerp(home.y, dock.y, u);
    scale = lerp(homeScale, 1, u);
    brightness = lerp(LIGHT.waiting, 1, u);
    blur = lerp(2, 0, u);
  } else if (d > 0 && d < 1) {
    // Once read, it shrinks back home with its card, the reverse of arriving.
    const u = 1 - ease(d);
    x = lerp(home.x, dock.x, u);
    y = lerp(home.y, dock.y, u);
    scale = lerp(homeScale, 1, u);
    brightness = lerp(LIGHT.read, 1, u);
    blur = 0;
  } else if (d >= 1) {
    brightness = LIGHT.read;
    blur = 0;
  }

  // Near the card it stops drifting and straightens out.
  const tilt = d > 0 ? 0 : clamp(Math.abs(d) / 0.6);
  // How far it has become the top of the card: rounder top corners, square
  // bottom corners, and a bottom edge that melts into the white.
  const merged = d > 0 ? 1 : clamp(1 - Math.abs(d) / 0.35);

  return {
    x,
    y,
    scale,
    brightness,
    // Dimmed pictures get a little extra colour, fading out as they light up.
    saturate: 1 + (LIGHT.colour - 1) * clamp((1 - brightness) / (1 - LIGHT.read)),
    blur,
    rotate: home.r * tilt,
    drifting: tilt >= 1,
    merged,
    fade: d > 0 ? 0 : 1 - merged,
    flat: Math.abs(d) < 0.05 || d > 0,
    z: d > 0 ? 5 + Math.round(scale * 40) : 10 + Math.round(scale * 100),
  };
}

// The white card and the words of one chapter.
export function cardState(d, home, layout) {
  const { dock, homeScale } = layout;
  const out = d > 0;
  const built = out ? 1 : clamp(1 - Math.abs(d) / 0.35);
  const back = out ? 1 - ease(Math.min(d, 1)) : 1;
  const scale = out ? lerp(homeScale, 1, back) : 1;
  const line = (delay) => clamp(built * 3 - delay);

  return {
    built,
    // The card grows down from under the picture.
    scaleX: lerp(0.96, 1, built),
    scaleY: lerp(0.62, 1, ease(built)),
    // The whole card travels home with its picture once it has been read.
    shiftX: out ? lerp(home.x, dock.x, back) - dock.x : 0,
    shiftY: out ? lerp(home.y, dock.y, back) - dock.y : 0,
    scale,
    brightness: out ? lerp(LIGHT.read, 1, back) : 1,
    lines: [line(0.6), line(1.0), line(1.4)],
    inFocus: !out && built > 0.8,
    zCard: out ? 4 + Math.round(scale * 40) : 105,
    zText: out ? 6 + Math.round(scale * 40) : 300,
  };
}

// The name: shown first, and again once the last card has gone home.
export function nameState(p, grow) {
  const atStart = clamp((-p - 0.3) / 0.5);
  const atEnd = clamp((p - 3.4) / 0.5) * (1 - grow);
  const zoom = p > 1.5 ? Math.max(0, 4 - p) : Math.max(0, p + 1.2);
  return {
    opacity: Math.max(atStart, atEnd),
    scale: 1 + zoom * 0.15,
    hint: atStart,
    end: atEnd,
  };
}

// The rectangle a chapter's small card covers once it's home, for the button
// that grows it back.
export function homeRect(home, layout, cardHeight = layout.card.height) {
  const { card, dock, homeScale: s } = layout;
  return {
    left: home.x + (card.left - dock.x) * s,
    top: home.y + (card.top - dock.y) * s,
    width: card.width * s,
    height: cardHeight * s,
  };
}

// A card's height for words that are `textHeight` tall: down to the end of the
// words plus some room, and never shorter than the picture on top.
export function fitCardHeight(layout, textHeight) {
  const { card, photo, text } = layout;
  if (!textHeight) return card.height;
  return Math.max(photo.height, Math.ceil(text.top + textHeight + card.padBottom));
}
