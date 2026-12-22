// English typography on html strings: short words and "&" stick to the next word,
// "Grow & Care" never breaks. Only text between tags is touched, attributes stay as they are.
// Based on агенты/разраб/инструменты/figma_channel/typo.mjs, word list for English.
const NB = " ";
// prepositions, conjunctions, articles only: pronouns would chain into long unbreakable runs
const SHORT = "a|an|the|to|of|in|on|at|by|for|or|and|nor|but|as|if|with|from|into|per|via|&amp;|&|IDR";
const RE_SHORT = new RegExp(`(^|[\\s(\\[«"“'‘/])(${SHORT})[ \\t\\n]+(?=\\S|$)`, "gi");
const RE_NAME = /\bGrow[ \t\n]+(&amp;|&)/g;
const RE_NUM = /(\d)[ \t]+(years|AM|PM|min)\b/g;
const RE_DASH = /[ \t]+([–—-])[ \t]+/g;
// Safari breaks "problem-solving" at the hyphen: a word joiner on both sides keeps it whole
const RE_HYPHEN = /([a-z])-(?=[a-z])/gi;
// tags inside a line of text: a space before them may still be glued
const INLINE = /^<\/?(span|strong|em|s|b|i|a|small)\b/i;

function fix(t) {
  let s = t.replace(RE_NAME, `Grow${NB}$1`);
  for (let i = 0; i < 3; i++) s = s.replace(RE_SHORT, (m, pre, w) => `${pre}${w}${NB}`);
  return s.replace(RE_NUM, `$1${NB}$2`).replace(RE_DASH, `${NB}$1 `).replace(RE_HYPHEN, "$1\u2060-\u2060");
}

export function typo(html) {
  const parts = String(html).split(/(<[^>]*>)/);
  let skip = false;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (i % 2) {
      if (/^<(script|style)\b/i.test(p)) skip = true;
      else if (/^<\/(script|style)/i.test(p)) skip = false;
      continue;
    }
    if (skip || !p.trim()) continue;
    // trailing space before an inline tag and more words: let the word at the end glue across the tag
    let glueEnd = false;
    if (/[ \t\n]$/.test(p)) {
      for (let j = i + 1; j < parts.length; j++) {
        if (j % 2) { if (!INLINE.test(parts[j])) break; continue; }
        if (parts[j] === "") continue;
        glueEnd = /^\S/.test(parts[j]);
        break;
      }
    }
    let s = fix(glueEnd ? p.replace(/[ \t\n]+$/, "\u0001") : p);
    if (glueEnd) {
      const name = /\bGrow\u0001$/.test(s) && /^(&amp;|&)/.test(parts.slice(i + 1).find((x, k) => k % 2 === 1 && x !== "") || "");
      s = new RegExp(`(^|[\\s(])(${SHORT})\\u0001$`, "i").test(s) || name ? s.replace(/\u0001$/, NB) : s.replace(/\u0001$/, " ");
    }
    parts[i] = s;
  }
  return parts.join("");
}
