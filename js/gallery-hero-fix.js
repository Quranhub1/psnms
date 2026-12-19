(function () {
  "use strict";

  const IMAGE_URL = "https://prosper-shs-api.kaigwaakram123.workers.dev/api/media/uploads%2Ffcb3dc5b-0d3c-4a05-9590-a8b21428c75f.png";

  function applyCampusGalleryHero() {
    const hero = document.querySelector(".pagehero");
    const bgImg = document.querySelector(".pagehero-background");
    const shade = document.querySelector(".pagehero-shade");

    if (!hero || !bgImg) return;

    hero.style.backgroundImage = "none";
    hero.style.backgroundColor = "#45101a";

    bgImg.src = IMAGE_URL;
    bgImg.hidden = false;
    Object.assign(bgImg.style, {
      display: "block",
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      objectFit: "cover",
      zIndex: "0",
      opacity: "1"
    });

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
      console.warn("Campus Gallery hero image could not be loaded:", IMAGE_URL);
    }, { once: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyCampusGalleryHero, { once: true });
  } else {
    applyCampusGalleryHero();
  }
})();
