/**
 * pi-slides — the live-presentation runtime for generated HTML decks.
 *
 * A classic (non-module) script: it defines `window.PiSlides` and, in a
 * browser, upgrades every `<pi-deck>`. The pure helpers below are the
 * tested core; the DOM wiring only reads the contract:
 *
 *   <pi-deck data-fit="canvas|viewport" data-design-width data-design-height>
 *     <section class="slide">… elements with [data-build] …</section>
 *     …
 *   </pi-deck>
 *   <script type="application/json" id="speaker-notes">["…"]
 *
 * (The notes block is a JSON array; the closing script tag is written the
 * usual way. This comment deliberately avoids that literal sequence so the
 * runtime can be inlined into a `<script>` block without ending it early.)
 *
 * Keys: →/↓/Space/Enter/PgDn advance (revealing builds first); ←/↑/PgUp back;
 * Home/End; digits jump; Esc overview; N notes; L laser; B blackout; F fullscreen.
 * The runtime only touches its own `pi-`-namespaced classes and handles.
 */
(function () {
  "use strict";

  // ----- pure helpers (unit-tested) -----

  function fitScale(designW, designH, viewW, viewH) {
    if (!(designW > 0) || !(designH > 0) || !(viewW > 0) || !(viewH > 0)) {
      return { scale: 1, x: 0, y: 0 };
    }
    var scale = Math.min(viewW / designW, viewH / designH);
    return { scale: scale, x: (viewW - designW * scale) / 2, y: (viewH - designH * scale) / 2 };
  }

  function clampIndex(index, count) {
    if (count <= 0) return 0;
    if (index < 0) return 0;
    if (index > count - 1) return count - 1;
    return index;
  }

  function advance(state, buildCounts) {
    var count = buildCounts.length;
    var builds = buildCounts[state.index] || 0;
    if (state.step < builds) return { index: state.index, step: state.step + 1 };
    if (state.index < count - 1) return { index: state.index + 1, step: 0 };
    return { index: state.index, step: state.step };
  }

  function retreat(state, buildCounts) {
    if (state.step > 0) return { index: state.index, step: state.step - 1 };
    if (state.index > 0) {
      var prev = state.index - 1;
      return { index: prev, step: buildCounts[prev] || 0 };
    }
    return { index: state.index, step: state.step };
  }

  function hashToIndex(hash, count) {
    var m = /^#\/(\d+)$/.exec(hash || "");
    if (!m) return null;
    var n = parseInt(m[1], 10);
    if (n < 1 || n > count) return null;
    return n - 1;
  }

  function indexToHash(index) {
    return "#/" + (index + 1);
  }

  function notesFor(notes, index) {
    if (!notes || index < 0 || index >= notes.length) return "";
    var v = notes[index];
    return typeof v === "string" ? v : "";
  }

  // ----- DOM runtime -----

  var NEXT_KEYS = ["ArrowRight", "ArrowDown", " ", "Enter", "PageDown"];
  var PREV_KEYS = ["ArrowLeft", "ArrowUp", "PageUp"];
  var IDLE_MS = 1800;

  function el(tag, cls) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  function isTyping(target) {
    if (!target || !target.tagName) return false;
    var t = target.tagName.toLowerCase();
    return t === "input" || t === "textarea" || t === "select" || target.isContentEditable;
  }

  function toArray(list) {
    return Array.prototype.slice.call(list);
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function mount(deck) {
    if (!deck || deck.__piMounted) return;
    deck.__piMounted = true;

    var slides = toArray(deck.querySelectorAll(":scope > .slide"));
    if (slides.length === 0) slides = toArray(deck.querySelectorAll(".slide"));
    if (slides.length === 0) return;

    var buildCounts = slides.map(function (slide) {
      var builds = toArray(slide.querySelectorAll("[data-build]"));
      builds.forEach(function (b) {
        b.classList.add("pi-step-hidden");
        b.classList.remove("pi-built");
      });
      return builds.length;
    });

    var notes = null;
    var notesNode = document.getElementById("speaker-notes");
    if (notesNode) {
      try {
        var parsed = JSON.parse(notesNode.textContent || "[]");
        if (Array.isArray(parsed)) notes = parsed;
      } catch (e) {
        notes = null;
      }
    }

    var fit = deck.getAttribute("data-fit") || "viewport";
    var designW = parseInt(deck.getAttribute("data-design-width") || "1920", 10);
    var designH = parseInt(deck.getAttribute("data-design-height") || "1080", 10);

    var state = { index: 0, step: 0 };
    var overviewOpen = false;
    var idleTimer = null;

    var chrome = el("div", "pi-chrome");
    chrome.appendChild(el("div", "pi-progress"));
    chrome.appendChild(el("div", "pi-counter"));
    var progress = chrome.querySelector(".pi-progress");
    var counter = chrome.querySelector(".pi-counter");

    var notesPanel = el("div", "pi-notes");
    notesPanel.hidden = true;
    var laser = el("div", "pi-laser");
    laser.hidden = true;
    var blackout = el("div", "pi-blackout");
    blackout.hidden = true;
    var overview = el("div", "pi-overview");
    overview.hidden = true;

    [chrome, notesPanel, laser, blackout, overview].forEach(function (node) {
      document.body.appendChild(node);
    });

    function pulse() {
      chrome.classList.add("pi-visible");
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(function () {
        chrome.classList.remove("pi-visible");
      }, IDLE_MS);
    }

    function render() {
      slides.forEach(function (slide, i) {
        var active = i === state.index;
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        toArray(slide.querySelectorAll("[data-build]")).forEach(function (b, bi) {
          var shown = active && bi < state.step;
          b.classList.toggle("pi-step-hidden", !shown);
          b.classList.toggle("pi-built", shown);
        });
      });
      progress.style.width = ((state.index + 1) / slides.length) * 100 + "%";
      counter.textContent = pad2(state.index + 1) + " / " + pad2(slides.length);
      var note = notesFor(notes, state.index);
      notesPanel.textContent = note || "(no notes for this slide)";
      writeHash();
    }

    function apply(next) {
      if (next.index === state.index && next.step === state.step) return;
      state = next;
      render();
      pulse();
    }

    function next() {
      apply(advance(state, buildCounts));
    }

    function prev() {
      apply(retreat(state, buildCounts));
    }

    function goto(i) {
      var idx = clampIndex(i, slides.length);
      apply({ index: idx, step: buildCounts[idx] });
    }

    function writeHash() {
      var hash = indexToHash(state.index);
      if (location.hash === hash) return;
      try {
        history.replaceState(null, "", hash);
      } catch (e) {
        location.hash = hash;
      }
    }

    function readHash() {
      var i = hashToIndex(location.hash, slides.length);
      if (i != null) apply({ index: i, step: buildCounts[i] });
    }

    function fitCanvas() {
      if (fit !== "canvas") return;
      var s = fitScale(designW, designH, window.innerWidth, window.innerHeight);
      deck.style.width = designW + "px";
      deck.style.height = designH + "px";
      deck.style.transformOrigin = "top left";
      deck.style.transform = "translate(" + s.x + "px," + s.y + "px) scale(" + s.scale + ")";
    }

    function scaleThumbs() {
      toArray(overview.querySelectorAll(".pi-thumb-inner")).forEach(function (wrap) {
        var box = wrap.querySelector(".pi-thumb-canvas");
        if (box && wrap.clientWidth > 0) {
          box.style.transform = "scale(" + wrap.clientWidth / designW + ")";
        }
      });
    }

    function buildOverview() {
      overview.innerHTML = "";
      slides.forEach(function (slide, i) {
        var thumb = el("button", "pi-thumb");
        thumb.type = "button";
        var wrap = el("div", "pi-thumb-inner");
        var box = el("div", "pi-thumb-canvas");
        var clone = slide.cloneNode(true);
        clone.classList.remove("active");
        clone.removeAttribute("id");
        toArray(clone.querySelectorAll("[id]")).forEach(function (n) {
          n.removeAttribute("id");
        });
        // A thumbnail shows the whole slide: reveal every build in the clone.
        toArray(clone.querySelectorAll("[data-build]")).forEach(function (b) {
          b.classList.remove("pi-step-hidden");
          b.classList.add("pi-built");
        });
        box.appendChild(clone);
        wrap.appendChild(box);
        thumb.appendChild(wrap);
        thumb.addEventListener("click", function () {
          toggleOverview(false);
          goto(i);
        });
        overview.appendChild(thumb);
      });
      requestAnimationFrame(scaleThumbs);
    }

    function toggleOverview(force) {
      overviewOpen = force == null ? !overviewOpen : force;
      if (overviewOpen) buildOverview();
      overview.hidden = !overviewOpen;
      document.body.classList.toggle("pi-overview-open", overviewOpen);
      if (overviewOpen) scaleThumbs();
    }

    function toggleNotes(force) {
      var open = force == null ? notesPanel.hidden : force;
      notesPanel.hidden = !open;
      document.body.classList.toggle("pi-notes-open", open);
    }

    function toggleLaser(force) {
      laser.hidden = force == null ? !laser.hidden : !force;
    }

    function toggleBlackout(force) {
      blackout.hidden = force == null ? !blackout.hidden : !force;
    }

    function toggleFullscreen() {
      if (document.fullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
    }

    document.addEventListener("keydown", function (e) {
      if (isTyping(e.target)) return;
      var key = e.key;
      if (NEXT_KEYS.indexOf(key) !== -1) {
        e.preventDefault();
        next();
      } else if (PREV_KEYS.indexOf(key) !== -1) {
        e.preventDefault();
        prev();
      } else if (key === "Home") {
        e.preventDefault();
        apply({ index: 0, step: 0 });
      } else if (key === "End") {
        e.preventDefault();
        var last = slides.length - 1;
        apply({ index: last, step: buildCounts[last] });
      } else if (/^[0-9]$/.test(key)) {
        var n = parseInt(key, 10);
        if (n >= 1 && n <= slides.length) goto(n - 1);
      } else if (key === "Escape") {
        var anyOpen = overviewOpen || !notesPanel.hidden || !laser.hidden || !blackout.hidden;
        if (anyOpen) {
          toggleOverview(false);
          toggleNotes(false);
          toggleLaser(false);
          toggleBlackout(false);
        } else {
          toggleOverview(true);
        }
      } else if (key === "f" || key === "F") {
        toggleFullscreen();
      } else if (key === "n" || key === "N") {
        toggleNotes();
      } else if (key === "l" || key === "L") {
        toggleLaser();
      } else if (key === "b" || key === "B") {
        toggleBlackout();
      }
    });

    deck.addEventListener("click", function (e) {
      if (overviewOpen) return;
      if (e.target.closest && e.target.closest("a,button,input,textarea,select,[data-no-advance]")) return;
      if (e.clientX > window.innerWidth / 2) next();
      else prev();
    });

    var touchX = null;
    var touchY = null;
    deck.addEventListener(
      "touchstart",
      function (e) {
        touchX = e.changedTouches[0].clientX;
        touchY = e.changedTouches[0].clientY;
      },
      { passive: true },
    );
    deck.addEventListener(
      "touchend",
      function (e) {
        if (touchX == null) return;
        var dx = e.changedTouches[0].clientX - touchX;
        var dy = e.changedTouches[0].clientY - touchY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) next();
          else prev();
        }
        touchX = null;
        touchY = null;
      },
      { passive: true },
    );

    window.addEventListener("mousemove", function (e) {
      if (laser.hidden) return;
      laser.style.left = e.clientX + "px";
      laser.style.top = e.clientY + "px";
      pulse();
    });

    window.addEventListener("resize", function () {
      fitCanvas();
      if (overviewOpen) scaleThumbs();
    });
    window.addEventListener("hashchange", readHash);

    var start = hashToIndex(location.hash, slides.length);
    state = start == null ? { index: 0, step: 0 } : { index: start, step: buildCounts[start] };
    fitCanvas();
    render();
    pulse();
  }

  function init() {
    toArray(document.querySelectorAll("pi-deck")).forEach(mount);
  }

  var PiSlides = {
    fitScale: fitScale,
    clampIndex: clampIndex,
    advance: advance,
    retreat: retreat,
    hashToIndex: hashToIndex,
    indexToHash: indexToHash,
    notesFor: notesFor,
    mount: mount,
  };

  if (typeof window !== "undefined") window.PiSlides = PiSlides;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
