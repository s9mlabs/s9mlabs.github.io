// First-visit opening: the mark grows like a cell, a signal runs through it,
// the name resolves, and the logo moves into the header. Plays once per browser.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains("intro-on")) return;

  var KEY = "s9m-intro-seen";
  var NS = "http://www.w3.org/2000/svg";
  var done = false;

  function finish() {
    if (done) return;
    done = true;
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    root.classList.remove("intro-on");
    var el = document.getElementById("intro");
    if (el) el.remove();
    removeEventListener("keydown", skip);
  }

  if (!Element.prototype.animate) { finish(); return; }

  var overlay = document.createElement("div");
  overlay.id = "intro";
  overlay.className = "intro";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML =
    '<div class="lockup intro-lockup">' +
      '<svg class="intro-mark" viewBox="0 0 306 369" aria-hidden="true" focusable="false">' +
        '<g fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">' +
          '<path class="g1" d="M152.5 234 V148.5" pathLength="1"/>' +
          '<path class="g1" d="M152.5 234 V292.5" pathLength="1"/>' +
          '<path class="g2" d="M152.5 148.5 L98.5 94.5" pathLength="1"/>' +
          '<path class="g2" d="M152.5 148.5 L206.5 94.5" pathLength="1"/>' +
          '<path class="g2" d="M152.5 292.5 L127.1 317.9" pathLength="1"/>' +
          '<path class="g2" d="M152.5 292.5 L177.9 317.9" pathLength="1"/>' +
          '<path class="g3" d="M98.5 94.5 V64" pathLength="1"/>' +
          '<path class="g3" d="M98.5 94.5 L61.1 57.1" pathLength="1"/>' +
          '<path class="g3" d="M206.5 94.5 V64" pathLength="1"/>' +
          '<path class="g3" d="M206.5 94.5 L243.9 57.1" pathLength="1"/>' +
        '</g>' +
        '<g fill="none" stroke="currentColor" stroke-width="13.7">' +
          '<circle class="rb" cx="110.5" cy="334.5" r="16.6"/><circle class="rb" cx="194.5" cy="334.5" r="16.6"/>' +
          '<circle class="rt" cx="44.5" cy="40.5" r="16.6"/><circle class="rt" cx="98.5" cy="40.5" r="16.6"/>' +
          '<circle class="rt" cx="206.5" cy="40.5" r="16.6"/><circle class="rt" cx="260.5" cy="40.5" r="16.6"/>' +
        '</g>' +
        '<circle class="node" cx="152.5" cy="234" r="30" fill="currentColor"/>' +
        '<g class="signals"></g>' +
      '</svg>' +
      '<span class="wordmark intro-word"></span>' +
    '</div>' +
    '<button class="intro-skip" type="button" tabindex="-1">Skip</button>';
  document.body.appendChild(overlay);

  var lockup = overlay.querySelector(".intro-lockup");
  var svg = overlay.querySelector("svg");
  var word = overlay.querySelector(".intro-word");
  var signals = overlay.querySelector(".signals");

  "s9m LABS".split("").forEach(function (ch) {
    var s = document.createElement("span");
    s.className = "ch";
    s.textContent = ch === " " ? " " : ch;
    word.appendChild(s);
  });

  var ease = "cubic-bezier(.25,.7,.2,1)";
  function draw(sel, delay, dur) {
    svg.querySelectorAll(sel).forEach(function (p) {
      p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { duration: dur, delay: delay, easing: ease, fill: "both" });
    });
  }
  function pop(sel, delay, step) {
    svg.querySelectorAll(sel).forEach(function (c, i) {
      c.animate([{ transform: "scale(0)" }, { transform: "scale(1.18)", offset: 0.7 }, { transform: "scale(1)" }],
        { duration: 420, delay: delay + i * (step || 0), easing: "ease-out", fill: "both" });
    });
  }

  // 1. The cell, then the branches grow out of it.
  pop(".node", 0);
  draw(".g1", 260, 420);
  draw(".g2", 620, 420);
  pop(".rb", 980, 60);
  draw(".g3", 960, 380);
  pop(".rt", 1280, 50);

  // 2. Signals run from the bottom terminals, up the trunk, out to the top.
  var routes = [
    [[110.5, 334.5], [152.5, 292.5], [152.5, 148.5], [98.5, 94.5], [44.5, 40.5]],
    [[194.5, 334.5], [152.5, 292.5], [152.5, 148.5], [206.5, 94.5], [260.5, 40.5]],
    [[110.5, 334.5], [152.5, 292.5], [152.5, 148.5], [98.5, 94.5], [98.5, 40.5]],
    [[194.5, 334.5], [152.5, 292.5], [152.5, 148.5], [206.5, 94.5], [206.5, 40.5]]
  ];
  routes.forEach(function (pts, i) {
    var dot = document.createElementNS(NS, "circle");
    dot.setAttribute("r", "11");
    dot.setAttribute("cx", "0");
    dot.setAttribute("cy", "0");
    signals.appendChild(dot);
    var frames = pts.map(function (p, k) {
      return {
        transform: "translate(" + p[0] + "px," + p[1] + "px)",
        opacity: k === 0 || k === pts.length - 1 ? 0 : 1
      };
    });
    dot.animate(frames, { duration: 900, delay: 1500 + i * 120, easing: "ease-in-out", fill: "both" });
  });

  // 3. The name resolves, letter by letter.
  word.querySelectorAll(".ch").forEach(function (c, i) {
    c.animate([{ opacity: 0, transform: "translateY(0.25em)", filter: "blur(6px)" },
               { opacity: 1, transform: "none", filter: "blur(0)" }],
      { duration: 520, delay: 2050 + i * 55, easing: ease, fill: "both" });
  });

  // 4. The logo moves into the header and the page appears.
  var MOVE = 2900, MOVE_DUR = 800;
  function settle() {
    var target = document.querySelector(".site-head .lockup");
    if (!target) { finish(); return; }
    var a = lockup.getBoundingClientRect();
    var b = target.getBoundingClientRect();
    var s = b.height / a.height;
    var dx = b.left - a.left, dy = b.top - a.top;
    lockup.animate([{ transform: "none" },
                    { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")" }],
      { duration: MOVE_DUR, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" });
    overlay.animate([{ backgroundColor: getComputedStyle(overlay).backgroundColor }, { backgroundColor: "transparent" }],
      { duration: MOVE_DUR * 0.8, delay: MOVE_DUR * 0.35, easing: "ease", fill: "forwards" });
    root.classList.add("intro-reveal");
    setTimeout(finish, MOVE_DUR + 80);
  }
  var timer = setTimeout(settle, MOVE);

  function skip(e) {
    if (e && e.type === "keydown" && !/^(Escape|Enter| )$/.test(e.key)) return;
    clearTimeout(timer);
    finish();
  }
  overlay.querySelector(".intro-skip").addEventListener("click", skip);
  overlay.addEventListener("pointerdown", skip);
  addEventListener("keydown", skip);
})();
