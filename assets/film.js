// 紙上乘時: six chapter buttons and the gold ruler jump in the film.
(function () {
  var box = document.querySelector("[data-film]");
  if (!box) return;
  var v = box.querySelector("video"), rule = box.querySelector(".film-rule"), needle = box.querySelector(".film-needle");
  var err = box.querySelector(".film-err"), btn = Array.from(box.querySelectorAll(".film-chapters button"));
  var D = +box.dataset.film, whole = null;
  function paint() {
    var t = v.currentTime, k = -1;
    needle.style.left = t / D * 100 + "%";
    btn.forEach(function (b, i) { if (t >= +b.dataset.s - 0.05) k = i; });
    btn.forEach(function (b, i) { b.setAttribute("aria-current", String(i === k)); });
  }
  function once(ev) { return new Promise(function (ok, no) { v.addEventListener(ev, ok, { once: true }); v.addEventListener("error", no, { once: true }); }); }
  function meta() { if (v.readyState > 0) return Promise.resolve(); var p = once("loadedmetadata"); v.load(); return p; }
  // A server without byte ranges cannot seek: fetch the whole file once, then jump.
  function seekable() {
    if (v.seekable.length && v.seekable.end(0) > 1) return Promise.resolve();
    whole = whole || fetch(v.currentSrc || v.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) { var p = once("loadedmetadata"); v.src = URL.createObjectURL(b); return p; })
      .catch(function (e) { whole = null; throw e; });
    return whole;
  }
  async function jump(s, play) {
    try {
      await meta(); await seekable();
      v.currentTime = s;
      if (play) v.play().catch(function () {});
      err.hidden = true;
    } catch (e) { err.hidden = false; }
    paint();
  }
  btn.forEach(function (b) {
    b.addEventListener("click", function () {
      jump(+b.dataset.s, true);
      v.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  });
  function at(e) { var r = rule.getBoundingClientRect(); return Math.max(0, Math.min(D - 0.1, (e.clientX - r.left) / r.width * D)); }
  rule.addEventListener("pointerdown", function (e) { rule.setPointerCapture(e.pointerId); jump(at(e), !v.paused); });
  rule.addEventListener("pointermove", function (e) { if (e.buttons) jump(at(e), !v.paused); });
  ["timeupdate", "seeking", "seeked", "loadedmetadata"].forEach(function (k) { v.addEventListener(k, paint); });
  paint();
})();
