import { renderHero, renderSections, renderForms, renderMenu, lines } from "./render.js";
import { hash } from "./hash.js";

// the site and the bot API live on different hosts, the address comes from build.mjs
const API = document.querySelector('meta[name="api"]')?.content || "";

const root = document.documentElement;
root.classList.add("js");

// screen height in px, on touch screens recalculated only when the width changes (Telegram in-app browser jumps otherwise)
const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
let lastW = 0;
function setVh() {
  if (window.innerWidth === lastW && !mouse.matches) return;
  lastW = window.innerWidth;
  root.style.setProperty("--vh", window.innerHeight / 100 + "px");
  root.classList.toggle("short", window.innerHeight < 600);
  root.classList.toggle("low", window.innerHeight < 700);
}
setVh();
window.addEventListener("resize", setVh);
document.addEventListener("touchstart", () => {}, { passive: true });

// on localhost and previews without an API address leads are not sent anywhere
const MOCK = !API || ["localhost", "127.0.0.1", ""].includes(location.hostname);

let content = null;

// live texts from the bot: if they changed since the page was built, redraw
(async () => {
  if (MOCK) return;
  try {
    const r = await fetch(API + "/api/content", { headers: { accept: "application/json" } });
    if (!r.ok) return;
    const c = await r.json();
    content = c;
    const built = document.querySelector('meta[name="content-hash"]')?.content;
    if (hash(JSON.stringify(c)) === built) return;
    document.getElementById("hero").innerHTML = renderHero(c).replace("<h1>", '<h1 id="hero-h">');
    document.getElementById("sections").innerHTML = renderSections(c);
    if (!document.querySelector("dialog[open]")) document.getElementById("forms").innerHTML = renderForms(c);
    document.querySelectorAll(".top-nav, .mnav-list").forEach((n) => (n.innerHTML = renderMenu(c)));
  } catch {}
})();

async function doneText(kind) {
  if (!content) {
    try {
      content = await (await fetch("/grow-care-preview/assets/content.json")).json();
    } catch {}
  }
  return content?.done?.[kind] || "Thank you! Our team will contact you shortly.";
}

/* header */
const top = document.getElementById("top");
const onScroll = () => top.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* hero gallery: three photos, crossfade every 5.5 s */
const gal = document.querySelector(".gallery");
if (gal) {
  const imgs = [...gal.querySelectorAll(".gal-img")];
  const dots = [...gal.querySelectorAll(".gal-dots i")];
  const cap = gal.querySelector(".gal-text");
  let k = 0;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (imgs.length > 1 && !still)
    setInterval(() => {
      if (document.hidden) return;
      imgs[k].classList.remove("on");
      dots[k]?.classList.remove("on");
      k = (k + 1) % imgs.length;
      imgs[k].loading = "eager";
      imgs[k].classList.add("on");
      dots[k]?.classList.add("on");
      if (cap) cap.textContent = imgs[k].dataset.cap || "";
    }, 5500);
}

/* mobile menu */
const mnav = document.getElementById("mnav");
const burger = document.querySelector(".burger");
function menu(open) {
  mnav.classList.toggle("open", open);
  mnav.setAttribute("aria-hidden", String(!open));
  mnav.inert = !open;
  burger.setAttribute("aria-expanded", String(open));
  root.classList.toggle("lock", open);
  if (open) mnav.querySelector(".mnav-x").focus();
  else burger.focus({ preventScroll: true });
}
burger.addEventListener("click", () => menu(true));
mnav.querySelector(".mnav-x").addEventListener("click", () => menu(false));
mnav.addEventListener("click", (e) => {
  if (e.target.closest(".mnav-list a")) menu(false);
});
// the burger is gone on wide screens, an open menu must not stay there
window.matchMedia("(min-width: 1024px)").addEventListener("change", (e) => {
  if (e.matches && mnav.classList.contains("open")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mnav.classList.contains("open")) menu(false);
});

/* forms in dialogs */
let opener = null;
function openForm(key, from) {
  const d = document.getElementById("dlg-" + key);
  if (!d) return;
  if (mnav.classList.contains("open")) menu(false);
  opener = from;
  reset(d);
  d.showModal();
  d.querySelector(".dlg-x").focus({ preventScroll: true });
  root.classList.add("lock");
  d.querySelector(".dlg-card").scrollTop = 0;
}
function reset(d) {
  d.querySelector(".dlg-state").hidden = false;
  d.querySelector(".dlg-done").hidden = true;
}
document.addEventListener("click", (e) => {
  const o = e.target.closest("[data-open]");
  if (o) return openForm(o.dataset.open, o);
  const x = e.target.closest("[data-close]");
  if (x) return x.closest("dialog").close();
  // tap on the backdrop closes
  if (e.target.matches("dialog.dlg")) e.target.close();
});
document.addEventListener(
  "close",
  (e) => {
    if (!e.target.matches?.("dialog.dlg")) return;
    root.classList.remove("lock");
    const f = e.target.querySelector("form");
    if (!e.target.querySelector(".dlg-done").hidden) f.reset();
    opener?.focus({ preventScroll: true });
  },
  true
);

const PHONE = /^\+?[\d\s()-]{7,25}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MSG = {
  phone: "Please enter a phone number with country code, for example +62 812 3456 7890",
  email: "Please check the email address",
  required: "Please fill in this field",
  choice: "Please choose one option",
};

function fieldError(form, name, text) {
  const box = form.querySelector(`[data-field="${name}"]`);
  if (!box) return false;
  box.classList.add("bad");
  const err = box.querySelector(".err");
  err.textContent = text;
  err.hidden = false;
  box.querySelectorAll("input,textarea").forEach((i) => i.setAttribute("aria-invalid", "true"));
  return box;
}
function clearErrors(form) {
  form.querySelectorAll(".bad").forEach((b) => b.classList.remove("bad"));
  form.querySelectorAll(".err").forEach((e) => (e.hidden = true));
  form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
  const m = form.querySelector(".form-msg");
  m.hidden = true;
}
function focusBox(box) {
  const el = box.querySelector("input:not([type=radio]),textarea") || box.querySelector("input:checked") || box.querySelector("input");
  el?.focus();
  box.scrollIntoView({ block: "center", behavior: "smooth" });
}

function validate(form, data) {
  let first = null;
  form.querySelectorAll("[data-field]").forEach((box) => {
    const name = box.dataset.field;
    const v = (data[name] || "").trim();
    const radio = box.querySelector("input[type=radio]");
    const ctl = box.querySelector("input,textarea");
    let msg = "";
    if (radio) msg = v ? "" : MSG.choice;
    else if (ctl.required && !v) msg = MSG.required;
    else if (name === "phone" && (!PHONE.test(v) || v.replace(/\D/g, "").length < 7)) msg = MSG.phone;
    else if (name === "email" && v && !EMAIL.test(v)) msg = MSG.email;
    if (msg) {
      const b = fieldError(form, name, msg);
      first ||= b;
    }
  });
  return first;
}

async function send(body) {
  if (MOCK) {
    await new Promise((r) => setTimeout(r, 600));
    if (/429/.test(body.name)) return { status: 429, json: { ok: false, error: "too_many" } };
    if (/400/.test(body.name)) return { status: 400, json: { ok: false, error: "invalid", field: "phone" } };
    return { status: 200, json: { ok: true, message: await doneText(body.kind) } };
  }
  const r = await fetch(API + "/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  let json = {};
  try {
    json = await r.json();
  } catch {}
  return { status: r.status, json };
}

document.addEventListener("input", (e) => {
  const box = e.target.closest?.("[data-field].bad");
  if (!box) return;
  box.classList.remove("bad");
  box.querySelector(".err").hidden = true;
  box.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
});

document.addEventListener("submit", async (e) => {
  const form = e.target.closest("form.lead");
  if (!form) return;
  e.preventDefault();
  if (form.classList.contains("busy")) return;
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form));
  const bad = validate(form, data);
  if (bad) return focusBox(bad);

  const body = { kind: form.dataset.kind, website: data.website || "" };
  for (const [k, v] of Object.entries(data)) if (k !== "website" && String(v).trim()) body[k] = String(v).trim();

  const btn = form.querySelector("[type=submit]");
  const label = btn.textContent;
  form.classList.add("busy");
  btn.disabled = true;
  btn.textContent = "Sending…";
  const msg = form.querySelector(".form-msg");
  try {
    const { status, json } = await send(body);
    if (status === 200 && json.ok) {
      const d = form.closest("dialog");
      d.querySelector(".done-text").innerHTML = lines(json.message || (await doneText(body.kind)));
      d.querySelector(".dlg-state").hidden = true;
      d.querySelector(".dlg-done").hidden = false;
      d.querySelector(".dlg-card").scrollTop = 0;
      d.querySelector(".dlg-done .btn").focus();
    } else if (status === 400 && json.field) {
      const b = fieldError(form, json.field, MSG[json.field] || "Please check this field");
      if (b) focusBox(b);
      else {
        msg.textContent = "Please check the form and try again";
        msg.hidden = false;
      }
    } else if (status === 429) {
      msg.textContent = "Please try again in a few minutes";
      msg.hidden = false;
    } else {
      msg.textContent = "Something went wrong. Please try again in a moment";
      msg.hidden = false;
    }
  } catch {
    msg.textContent = "No connection. Please check your internet and try again";
    msg.hidden = false;
  } finally {
    form.classList.remove("busy");
    btn.disabled = false;
    btn.textContent = label;
  }
});
