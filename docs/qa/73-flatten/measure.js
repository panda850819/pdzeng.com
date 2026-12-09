() => {
  const root = document.querySelector("main") || document.body;
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") return false;
      if (n.hidden) return false;
    }
    return true;
  };
  const alpha = (c) => { const m = c.match(/rgba?\(([^)]+)\)/) || c.match(/color\([^)]*\/\s*([\d.]+)\)/); if (!m) return c === "transparent" ? 0 : 1; const p = m[1].split(/[ ,\/]+/).filter(Boolean); return p.length >= 4 ? parseFloat(p[3]) : (c.startsWith("color(") ? parseFloat(m[1]) : 1); };
  const hasBorder = (s) => ["Top","Right","Bottom","Left"].some((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none" && alpha(s[`border${k}Color`]) > 0);
  const hasBg = (s) => alpha(s.backgroundColor) > 0 || s.backgroundImage !== "none";
  const all = [root, ...root.querySelectorAll("*")].filter(vis);
  const cardLike = new Set(all.filter((el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return (hasBorder(s) || hasBg(s)) && parseFloat(s.borderTopLeftRadius) > 0 && r.width > 40 && r.height > 24 && el.tagName !== "IMG" && el.tagName !== "BUTTON"; }));
  const nested = [...cardLike].filter((el) => { for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) if (cardLike.has(p)) return true; return false; });
  const borders = all.filter((el) => hasBorder(getComputedStyle(el)));
  const small = all.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) < 13);
  return { scope: root.tagName, borders: borders.length, cardLike: cardLike.size, nested: nested.length, smallText: small.length,
    smallSamples: [...new Set(small.map((e) => e.textContent.trim().slice(0, 20)))].slice(0, 12) };
}
