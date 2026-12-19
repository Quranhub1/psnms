(function () {
  "use strict";

  const baseUrl = "https://prosper-shs-api.kaigwaakram123.workers.dev";
  const path = "/api/media/uploads%2Ffcb3dc5b-0d3c-4a05-9590-a8b21428c75f.png";

  function applyCampusGalleryHero() {
    const hero = document.querySelector(".pagehero");
    const bgImg = document.querySelector(".pagehero-background");
    const shade = document.querySelector(".pagehero-shade");

    if (!hero || !bgImg) return false;

    hero.style.backgroundImage = "none";
    hero.style.backgroundColor = "#45101a";

    bgImg.src = baseUrl + path;
    bgImg.hidden = false;
    bgImg.style.display = "block";
    bgImg.style.position = "absolute";
    bgImg.style.inset = "0";
    bgImg.style.width = "100%";
    bgImg.style.height = "100%";
    bgImg.style.objectFit = "cover";
    bgImg.style.zIndex = "0";
    bgImg.style.opacity = "1";

    if (shade) {
      shade.style.zIndex = "1";
      shade.style.pointerEvents = "none";
    }

    const container = hero.querySelector(".container");
    if (container) {
      container.style.position = "relative";
      container.style.zIndex = "2";
    }

    bgImg.addEventListener("error", function () {
      bgImg.hidden = true;
      hero.style.backgroundColor = "#45101a";
      hero.classList.add("image-unavailable");
      console.warn("Campus Gallery hero image could not be loaded:", baseUrl + path);
    }, { once: true });

    return true;
  }

  function start() {
    if (applyCampusGalleryHero()) return;

    const observer = new MutationObserver(function () {
      if (applyCampusGalleryHero()) observer.disconnect();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });

    // A final bounded retry covers pages whose hero is inserted after initial rendering.
    let attempts = 0;
    const retry = window.setInterval(function () {
      attempts += 1;
      if (applyCampusGalleryHero() || attempts >= 20) {
        window.clearInterval(retry);
        observer.disconnect();
      }
    }, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
