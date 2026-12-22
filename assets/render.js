// Turns the bot texts (WhatsApp marks) into page markup. Used by build.mjs and in the browser.

import { typo } from "./typo.js";

const EMOJI = "\\p{Extended_Pictographic}\\uFE0F?(?:\\u200D\\p{Extended_Pictographic}\\uFE0F?)*";
const LEAD_EMOJI = new RegExp(`^\\s*(${EMOJI})\\s*`, "u");
const TAIL_EMOJI = new RegExp(`(?:\\s*${EMOJI})+\\s*$`, "u");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// short words and "&" stick to the next word, the name never breaks (typo.js)
const glue = (s) => typo(s.replace(/\s+·\s+/g, ", "));

// *bold* _italic_ ~strike~ → strong / em / s
export function inline(raw) {
  let s = esc(raw);
  s = s.replace(/\*([^*\n]+)\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s.,!?)])/g, "$1<em>$2</em>");
  s = s.replace(/~([^~\n]+)~/g, "<s>$1</s>");
  return glue(s);
}

export function splitEmoji(line) {
  const m = line.match(LEAD_EMOJI);
  const icon = m ? m[1] : "";
  const rest = (m ? line.slice(m[0].length) : line).replace(TAIL_EMOJI, "").trim();
  return { icon, text: rest };
}

export const plainTitle = (t) => splitEmoji(t).text;

// line icons in the style of the brand highlights, drawn instead of chat emoji
const P = {
  leaf: '<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
  sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4-3-7-7-7 0 4 3 7 7 7Z"/><path d="M12 14c0-4 3-7 7-7 0 4-3 7-7 7Z"/>',
  branch: '<path d="M6 21c2-7 6-13 13-17"/><path d="M10 14c-4 0-6-2-6-6 4 0 6 2 6 6Z"/><path d="M14 9c0-3 2-5 6-5 0 3-2 5-6 5Z"/><path d="M13 16c3-2 6-2 8 0-2 2-5 2-8 0Z"/>',
  tree: '<path d="M12 21v-6"/><path d="M12 15c-4 0-7-2-7-6a7 7 0 0 1 14 0c0 4-3 6-7 6Z"/><path d="m12 13-3-3M12 11l2-2"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  sunrise: '<path d="M7 16a5 5 0 0 1 10 0"/><path d="M3 20h18M12 6v3M5 9l2 2M19 9l-2 2"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  spark: '<path d="M12 4c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6Z"/><path d="M19 3v3M17.5 4.5h3"/>',
  book: '<path d="M12 7c-2-1.5-5-2-8-2v12c3 0 6 .5 8 2 2-1.5 5-2 8-2V5c-3 0-6 .5-8 2Z"/><path d="M12 7v12"/>',
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/><path d="M12 20v-3a2 2 0 0 0-2-2"/><path d="M14.5 14.5c0-1.5 1-2.5 2.5-2.5"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z"/><path d="M12 13s-3-1.8-3-3.8a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2-3 3.8-3 3.8Z"/>',
  rainbow: '<path d="M3 17a9 9 0 0 1 18 0"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M11 17a1 1 0 0 1 2 0"/>',
  run: '<circle cx="14" cy="5" r="2"/><path d="m7 21 3-6 3 2v4"/><path d="m6 11 3-3h4l2 4 3 1"/><path d="m10 15 1-5"/>',
  palette: '<path d="M12 4a8 8 0 0 0 0 16c1.5 0 2-1 1.5-2s0-2 1.5-2H17a3 3 0 0 0 3-3c0-5-3.6-9-8-9Z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="8" r="1"/><circle cx="15" cy="9" r="1"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1v1h6v-1c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3Z"/>',
  people: '<circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8" r="2.5"/><path d="M3 19c0-3 2.2-5 5-5s5 2 5 5"/><path d="M13 14.5c.8-.3 1.9-.5 3-.5 2.8 0 5 2 5 5"/>',
  yoga: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6"/><path d="M5 11c2.5 0 4.5-1 7-3 2.5 2 4.5 3 7 3"/><path d="M6 19c2-2 4-3 6-3s4 1 6 3"/>',
  puzzle: '<path d="M5 9h3a2 2 0 1 1 4 0h3v3a2 2 0 1 1 0 4v3H5v-3a2 2 0 1 0 0-4Z"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  chat: '<path d="M5 18V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8l-3 2Z"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="3"/><path d="M11 18h2"/>',
  child: '<circle cx="12" cy="7" r="3"/><path d="M7 21v-3a5 5 0 0 1 10 0v3"/>',
  check: '<path d="m6 12.5 4 4 8-9"/>',
};
// shift of a drawing so its ink sits in the middle of the circle (bbox centre minus 12)
const OFF = { spark: [1.25, -2.5], sprout: [0, 1], heart: [0, 1], sunrise: [0, 1], puzzle: [-1, 1], yoga: [0, -1], tree: [0, -0.5], rainbow: [0, 0.5], branch: [0.5, 0.5], calendar: [0, -0.5], chat: [0, -0.5], child: [0, 0.5], people: [0, 0.25] };
const EMO = {
  "🌿": "leaf", "💚": "heart", "💛": "heart", "✨": "spark", "🎉": "spark", "🌞": "sun", "🌤": "sunrise", "🕘": "clock",
  "🐣": "sprout", "🐰": "branch", "🦊": "tree", "🌈": "rainbow", "💪": "run", "🎨": "palette", "🧠": "bulb", "🤝": "people",
  "🧘": "yoga", "🧩": "puzzle", "🏡": "home", "🌱": "sprout", "👶": "child", "📅": "calendar", "💬": "chat", "📱": "phone", "✅": "check",
};
export const svgIcon = (name) =>
  `<svg viewBox="${(OFF[name] || [0, 0]).join(" ")} 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.leaf}</svg>`;
const iconOf = (e) => EMO[e.replace(/️/g, "")] || "leaf";
const ico = (e) => (e ? `<span class="ico" aria-hidden="true">${svgIcon(iconOf(e))}</span>` : "");
// section icons follow the brand highlights (About us, Programs, Schedule, Contacts)
const SEC_ICON = { prices: "sun", programs: "book", about: "leaf", enroll: "pin" };
const isUpper = (s) => /[A-Z]/.test(s) && !/[a-z]/.test(s);
// source headings are written in caps for the chat; on the page they are sentence case
const sentence = (s) => s.charAt(0) + s.slice(1).toLowerCase();

// "🐣 *TODDLERS* · _1.5–3 years_" → heading of a card
const HEAD = /^\*([^*]+)\*(?:\s*·\s*_([^_]+)_)?$/;

function classify(group, index) {
  const lines = group.split("\n").filter((l) => l.trim());
  const first = splitEmoji(lines[0]);
  const h = first.text.match(HEAD);
  if (h && isUpper(h[1])) return { type: "card", icon: first.icon, title: sentence(h[1]), meta: h[2] || "", lines: lines.slice(1) };
  if (h && lines.length > 1) return { type: index === 0 ? "intro" : "note", icon: first.icon, title: h[1], lines: lines.slice(1) };
  return { type: "text", lines };
}

function lineHtml(line, next) {
  const { icon, text } = splitEmoji(line);
  if (/^~[^~]+~$/.test(text)) return `<p class="was">${inline(text)}</p>`;
  const cls = next && /^~[^~]+~$/.test(splitEmoji(next).text) ? "row price" : "row";
  // wide screens put the price on its own line
  const body = cls === "row" ? inline(text) : inline(text).replace("<strong>", '<br class="wide-br"><strong>');
  return icon ? `<p class="${cls}">${ico(icon)}<span>${body}</span></p>` : `<p>${inline(text)}</p>`;
}

function bodyHtml(lines) {
  const list = lines.filter((l) => LEAD_EMOJI.test(l));
  if (list.length >= 4) {
    const before = lines.filter((l) => !LEAD_EMOJI.test(l));
    const items = list
      .map((l) => {
        const { icon, text } = splitEmoji(l);
        return `<li>${ico(icon)}<span>${inline(text)}</span></li>`;
      })
      .join("");
    return before.map((l) => `<p>${inline(l)}</p>`).join("") + `<ul class="feat">${items}</ul>`;
  }
  return lines.map((l, i) => lineHtml(l, lines[i + 1])).join("");
}

export function richText(text) {
  const blocks = text.split(/\n\s*\n/).map(classify);
  let out = "";
  let cards = [];
  const flush = () => {
    if (!cards.length) return;
    const wide = cards.length === 1;
    out += `<div class="cards${wide ? " cards-one" : ""} n${cards.length}">${cards.join("")}</div>`;
    cards = [];
  };
  for (const b of blocks) {
    if (b.type === "card") {
      const isList = b.lines.filter((l) => LEAD_EMOJI.test(l)).length >= 4;
      const meta = b.meta ? `<p class="meta">${inline(b.meta)}</p>` : "";
      const card = `<article class="card${isList ? " card-list" : ""}"><div class="card-head">${ico(b.icon)}<div><h3>${inline(b.title)}</h3>${meta}</div></div><div class="card-body">${bodyHtml(b.lines)}</div></article>`;
      if (isList) {
        flush();
        cards.push(card);
        flush();
      } else cards.push(card);
      continue;
    }
    flush();
    if (b.type === "intro") out += `<div class="text"><p class="text-title">${inline(b.title)}</p>${b.lines.map((l) => `<p>${inline(plainLine(l))}</p>`).join("")}</div>`;
    else if (b.type === "note") out += `<div class="note">${ico(b.icon)}<div><p class="text-title">${inline(b.title)}</p>${b.lines.map((l) => `<p>${inline(plainLine(l))}</p>`).join("")}</div></div>`;
    else out += `<div class="text">${b.lines.map((l) => `<p>${inline(plainLine(l))}</p>`).join("")}</div>`;
  }
  flush();
  return out;
}

const plainLine = (l) => splitEmoji(l).text;

// one paragraph per line, emoji dropped (used for prompts, intros, done messages)
export const lines = (text) =>
  text
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => {
      const t = plainLine(l);
      // a whole line in _italics_ is the fine print under a confirmation
      if (/^_[^_]+_$/.test(t)) return `<p class="small">${inline(t.slice(1, -1))}</p>`;
      return `<p>${inline(t)}</p>`;
    })
    .join("");

// last word of a heading in terracotta, like "OUR SPACE" in the posts
function accent(text) {
  const m = esc(text).match(/^(.*\S)\s+(\S+)$/);
  return m ? glue(`${m[1]} <span class="acc">${m[2]}</span>`) : glue(esc(text));
}

const PHOTOS = {
  about: [
    { src: "zone_2", w: 1024, h: 1280, sizes: [640, 960], alt: "Play hall with a climbing house and slides" },
    { src: "zone_6", w: 1280, h: 678, sizes: [960, 1280], alt: "Activity wall with busy boards in the club" },
  ],
};
// "Grow & Care!" → "Grow" olive, "& Care!" terracotta, as in the posts
function accentBrand(t) {
  const m = esc(t).match(/^(.*?)\s+(&amp;.*)$/);
  return m ? `${m[1]} <span class="acc">${m[2].replace(/\s+/g, " ")}</span>` : inline(t);
}

function photoHtml(p, sizes) {
  const set = p.sizes.map((w) => `/assets/img/${p.src}-${w}.webp ${w}w`).join(", ");
  return `<img src="/grow-care-preview/assets/img/${p.src}-${p.sizes[0]}.webp" srcset="${set}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${p.alt}" loading="lazy" decoding="async">`;
}
function photosHtml(id) {
  const ps = PHOTOS[id];
  if (!ps) return "";
  return `<div class="photos">${ps.map((p) => `<figure class="ph">${photoHtml(p, "(min-width: 1024px) 56vw, 100vw")}</figure>`).join("")}</div>`;
}

const NEXT = {
  reserve: { label: "Reserve My Spot", open: "reserve" },
  tour: { label: "Book a Club Tour", open: "tour" },
  ask: { label: "Ask a Question", open: "ask" },
};

function nextButton(id, i, menu, forms) {
  const cls = i === 0 ? "btn btn-primary" : "btn btn-secondary";
  if (forms[id]) return `<button type="button" class="${cls}" data-open="${id}">${glue(esc(plainTitle(forms[id].title)))}</button>`;
  const m = menu.find((x) => x.id === id);
  if (m) return `<a class="${cls}" href="#${id}">${glue(esc(plainTitle(m.title)))}</a>`;
  return NEXT[id] ? `<button type="button" class="${cls}" data-open="${id}">${NEXT[id].label}</button>` : "";
}

export function renderSections(c) {
  return c.menu
    .map((m, i) => {
      const { text } = splitEmoji(m.title);
      const prompt = m.prompt ? `<div class="next-text">${lines(m.prompt)}</div>` : "";
      const icon = `<span class="ico" aria-hidden="true">${svgIcon(SEC_ICON[m.id] || "leaf")}</span>`;
      return `<section class="sec sec-${i % 4}${i % 2 ? " sec-alt" : ""}" id="${m.id}" aria-labelledby="${m.id}-h">
<div class="wrap">
<header class="sec-head">${icon}<h2 id="${m.id}-h">${accent(text)}</h2></header>
<div class="sec-body">${richText(m.text)}${photosHtml(m.id)}</div>
<div class="next">${prompt}<div class="btns">${m.next.map((n, k) => nextButton(n, k, c.menu, c.forms)).join("")}</div></div>
</div>
</section>`;
    })
    .join("\n");
}

export function renderHero(c) {
  const groups = c.welcome.split(/\n\s*\n/);
  const head = groups[0].split("\n");
  const ask = groups[groups.length - 1];
  const mid = groups.slice(1, -1);
  const offer = mid
    .map((g) => g.split("\n").map((l, i) => `<p${i === 0 && /^\*.+\*$/.test(plainLine(l)) ? ' class="text-title"' : ""}>${inline(plainLine(l))}</p>`).join(""))
    .join("");
  const tiles = c.menu
    .map((m) => {
      const { text } = splitEmoji(m.title);
      return `<a class="tile" href="#${m.id}"><span class="ico" aria-hidden="true">${svgIcon(SEC_ICON[m.id] || "leaf")}</span><span>${glue(esc(text))}</span></a>`;
    })
    .join("");
  const h1 = plainLine(head[0]).replace(/^\*|\*$/g, "");
  const hw = h1.match(/^(Welcome to)\s+(.+)$/i);
  const h1Html = hw ? `<span class="pre">${esc(hw[1])}</span> ${accentBrand(hw[2])}` : inline(h1);
  return `<div class="hero-text">
<h1>${h1Html}</h1>
${head.slice(1).map((l) => `<p class="sub">${inline(plainLine(l))}</p>`).join("")}
</div>
<div class="offer">${ico(splitEmoji(mid[0] || "").icon)}<div>${offer}</div></div>
<nav class="hero-menu" aria-labelledby="hero-ask">
<p class="hero-ask" id="hero-ask">${inline(plainLine(ask))}</p>
<div class="tiles">${tiles}</div>
</nav>`;
}

function labelHtml(label) {
  const ls = label.split("\n");
  const hint = ls.slice(1).map((l) => inline(plainLine(l).replace(/^_|_$/g, ""))).join(" ");
  return { main: inline(plainLine(ls[0])), hint };
}

function fieldHtml(form, f, required) {
  const id = `${form}-${f.name}`;
  const { main, hint } = labelHtml(f.label);
  const hintHtml = hint ? `<span class="hint" id="${id}-hint">${hint}</span>` : "";
  const err = `<span class="err" id="${id}-err" hidden>Please check this field</span>`;
  const desc = `${hint ? `${id}-hint ` : ""}${id}-err`;
  if (f.type === "choice") {
    const opts = f.options
      .map((o, i) => `<label class="chip"><input type="radio" name="${f.name}" value="${esc(o)}"${i === 0 && required ? " required" : ""}><span>${esc(o)}</span></label>`)
      .join("");
    return `<fieldset class="field" data-field="${f.name}" aria-describedby="${desc}"><legend>${main}</legend>${hintHtml}<div class="chips">${opts}</div>${err}</fieldset>`;
  }
  const req = required ? " required" : "";
  const extra =
    f.type === "tel" ? ' autocomplete="tel" inputmode="tel"' : f.type === "email" ? ' autocomplete="email"' : f.name === "name" ? ' autocomplete="name"' : ' autocomplete="off"';
  const ctl =
    f.type === "textarea"
      ? `<textarea id="${id}" name="${f.name}" rows="4" maxlength="1000"${req} aria-describedby="${desc}"></textarea>`
      : `<input id="${id}" name="${f.name}" type="${f.type}"${extra}${req} aria-describedby="${desc}">`;
  return `<div class="field" data-field="${f.name}"><label for="${id}">${main}</label>${hintHtml}${ctl}${err}</div>`;
}

const SUBMIT = { early_bird: "Send my request", tour: "Request my tour", question: "Send my question" };

export function renderForms(c) {
  return Object.entries(c.forms)
    .map(([key, f]) => {
      const title = plainTitle(f.title);
      const fields = f.fields.map((x) => fieldHtml(key, x, true)).join("");
      const contacts = c.contactFields.map((x) => fieldHtml(key, x, x.required)).join("");
      return `<dialog class="dlg" id="dlg-${key}" aria-labelledby="dlg-${key}-h">
<div class="dlg-card">
<button type="button" class="dlg-x" data-close aria-label="Close">×</button>
<div class="dlg-state">
<h2 class="dlg-h" id="dlg-${key}-h">${glue(esc(title))}</h2>
<div class="dlg-intro">${lines(f.intro)}</div>
<form class="lead" data-kind="${f.kind}" novalidate>
<div class="group">${fields}</div>
<div class="group group-contacts"><p class="group-h">How can we reach you?</p>${contacts}</div>
<div class="trap" aria-hidden="true"><label for="${key}-website">Website</label><input id="${key}-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
<div class="form-end">
<p class="form-msg" role="alert" hidden></p>
<button type="submit" class="btn btn-primary btn-block">${SUBMIT[f.kind] || "Send"}</button>
<p class="fine">By sending, you agree to our <a href="https://kidsclub.unit.now/privacy">privacy policy</a></p>
</div>
</form>
</div>
<div class="dlg-done" hidden>
<span class="ico ico-lg" aria-hidden="true">${svgIcon("check")}</span>
<div class="done-text" role="status"></div>
<button type="button" class="btn btn-secondary btn-block" data-close>Back to the page</button>
</div>
</div>
</dialog>`;
    })
    .join("\n");
}

export function renderMenu(c) {
  return c.menu.map((m) => `<a href="#${m.id}">${glue(esc(plainTitle(m.title)))}</a>`).join("");
}
