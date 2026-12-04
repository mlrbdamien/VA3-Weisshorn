/* Weisshorn · Vision alignment 3 */
(function () {
  "use strict";

  /* Top bar: transparent over the cover, solid once the page scrolls */
  var bar = document.querySelector(".bar");
  var hero = document.querySelector(".hero");

  function paintBar() {
    var limit = hero ? hero.offsetHeight - bar.offsetHeight : 0;
    bar.classList.toggle("is-solid", window.scrollY > limit);
  }

  paintBar();
  window.addEventListener("scroll", paintBar, { passive: true });
  window.addEventListener("resize", paintBar);

  /* The train enters once, when Sam's card comes into view */
  var track = document.querySelector(".track");

  if (track) {
    if ("IntersectionObserver" in window) {
      var seen = new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting) {
            track.classList.add("is-in");
            seen.disconnect();
          }
        },
        { threshold: 0.6 }
      );
      seen.observe(track);
    } else {
      track.classList.add("is-in");
    }
  }

  /* The evening: one stop on screen at a time */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".rail__stop"));
  var stops = Array.prototype.slice.call(document.querySelectorAll(".stop"));
  var prev = document.querySelector("[data-go='prev']");
  var next = document.querySelector("[data-go='next']");
  var evening = document.getElementById("evening");
  var current = 0;

  function nameOf(index) {
    return tabs[index].getAttribute("data-name");
  }

  function show(index, options) {
    options = options || {};
    current = Math.max(0, Math.min(stops.length - 1, index));

    stops.forEach(function (stop, i) {
      var active = i === current;
      stop.hidden = !active;
      if (!active) {
        var video = stop.querySelector("video");
        if (video) {
          video.pause();
        }
      }
    });

    tabs.forEach(function (tab, i) {
      var active = i === current;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
    });

    prev.hidden = current === 0;
    next.hidden = current === stops.length - 1;
    if (!prev.hidden) {
      prev.querySelector("b").textContent = nameOf(current - 1);
    }
    if (!next.hidden) {
      next.querySelector("b").textContent = nameOf(current + 1);
    }

    if (options.hash !== false && window.history && history.replaceState) {
      history.replaceState(null, "", "#" + stops[current].id);
    }
    if (options.focus) {
      tabs[current].focus();
    }
    if (options.scroll) {
      evening.scrollIntoView();
    }
  }

  function indexFromHash() {
    var id = window.location.hash.slice(1);
    for (var i = 0; i < stops.length; i += 1) {
      if (stops[i].id === id) {
        return i;
      }
    }
    return -1;
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      show(i);
    });
    tab.addEventListener("keydown", function (event) {
      var to = -1;
      if (event.key === "ArrowRight") {
        to = (i + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        to = (i + tabs.length - 1) % tabs.length;
      } else if (event.key === "Home") {
        to = 0;
      } else if (event.key === "End") {
        to = tabs.length - 1;
      }
      if (to > -1) {
        event.preventDefault();
        show(to, { focus: true });
      }
    });
  });

  prev.addEventListener("click", function () {
    show(current - 1, { scroll: true });
  });
  next.addEventListener("click", function () {
    show(current + 1, { scroll: true });
  });

  /* Links elsewhere on the page that point to a stop */
  document.querySelectorAll("a[data-stop]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      var target = document.getElementById(link.getAttribute("data-stop"));
      var index = stops.indexOf(target);
      if (index > -1) {
        event.preventDefault();
        show(index, { scroll: true });
      }
    });
  });

  window.addEventListener("hashchange", function () {
    var index = indexFromHash();
    if (index > -1) {
      show(index, { hash: false, scroll: true });
    }
  });

  var first = indexFromHash();
  show(first > -1 ? first : 0, { hash: false, scroll: first > -1 });

  /* Roadmap: the points on the mountain and the buttons below show the same step */
  var stepButtons = Array.prototype.slice.call(document.querySelectorAll("[data-step]"));
  var detailTitle = document.getElementById("step-title");
  var detailText = document.getElementById("step-text");

  function pick(key) {
    stepButtons.forEach(function (button) {
      var on = button.getAttribute("data-step") === key;
      button.setAttribute("aria-pressed", on ? "true" : "false");
      if (on && button.classList.contains("step")) {
        detailTitle.textContent = button.getAttribute("data-title");
        detailText.textContent = button.getAttribute("data-text");
      }
    });
  }

  stepButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      pick(button.getAttribute("data-step"));
    });
  });

  if (stepButtons.length) {
    pick("today");
  }
})();
