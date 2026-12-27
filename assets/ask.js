/* Ask: sends one question to our own server and shows the answer with the page it came from. Nothing is stored. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, form = $("ask-form"), box = $("ask-q"), go = $("ask-go"), out = $("ask-out"), before = [], busy = false;
  var END = form.getAttribute("data-endpoint"), DOWN = "I can\u2019t answer right now. WhatsApp or text Raj on 0469 313 323.";
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function wa(q) { return "https://wa.me/61469313323?text=" + encodeURIComponent("Hi Raj. " + q); }
  function ask(q) {
    q = q.replace(/\s+/g, " ").trim(); if (busy) return; if (q.length < 2) { box.focus(); return; }
    busy = true; go.disabled = true; box.value = ""; $("ask-ex").hidden = true;
    var card = el("article", "ans-card"), a = el("p", "aa"), w = el("span", "wait", "Reading our pages"); a.appendChild(w);
    card.appendChild(el("p", "aq", q)); card.appendChild(a); out.insertBefore(card, out.firstChild); card.scrollIntoView({ block: "nearest" });
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
    fetch(END, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: q, before: before.slice(-3) }), signal: stop ? stop.signal : undefined })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw 0; return j; }).catch(function () { return { reply: DOWN, pages: [], raj: true, failed: true }; })
      .then(function (j) {
        clearTimeout(timer); a.textContent = j.reply; var f = el("div", "af");
        if (j.pages && j.pages.length) { var p = el("p", "", "From: "); j.pages.forEach(function (x, i) { if (!/^https:\/\/synarka\.pro\//.test(x.url)) return; if (i) p.appendChild(document.createTextNode(", ")); var l = el("a", "", x.title); l.href = x.url; p.appendChild(l); }); f.appendChild(p); }
        if (j.raj) { var b = el("a", "btn", "Send this to Raj"); b.href = wa(q); b.target = "_blank"; b.rel = "noopener"; f.appendChild(b); }
        if (f.childNodes.length) card.appendChild(f);
        if (!j.failed && !j.capped) before.push(q); else if (j.failed) box.value = q;
        busy = false; go.disabled = false;
      });
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); ask(box.value); });
  box.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(box.value); } });
  Array.prototype.forEach.call(document.querySelectorAll("#ask-ex button"), function (b) { b.addEventListener("click", function () { ask(b.textContent); }); });
  var m = /[?&]q=([^&]+)/.exec(location.search); if (m) { try { box.value = decodeURIComponent(m[1].replace(/\+/g, " ")).slice(0, 400); } catch (e) {} }
})();
