/* ============================================================
   王肚皮 · Happy Birthday
   - 两个歌曲按钮，同一时间只播放一首
   - 彩纸背景
   ============================================================ */

(() => {
  "use strict";

  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const buttons = Array.from(
    document.querySelectorAll(".track[data-audio], .bgm__toggle[data-audio]")
  );
  const messageEl = document.getElementById("audioMessage");
  const tracks = new Map();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  function init() {
    initTracks();
    initConfetti();
  }

  function setMessage(text) {
    if (messageEl) messageEl.textContent = text;
  }

  function setButtonState(button, state) {
    const label = button.dataset.label || "歌曲";
    button.classList.toggle("is-playing", state === "playing");
    button.classList.toggle("is-loading", state === "loading");
    button.setAttribute(
      "aria-label",
      state === "playing" ? `暂停 · ${label}` : `播放 · ${label}`
    );
  }

  function setProgress(button, ratio) {
    const fill = button.querySelector(".track__progress i");
    if (!fill) return;
    const safeRatio = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : 0;
    fill.style.width = `${safeRatio * 100}%`;
  }

  function initTracks() {
    buttons.forEach((button) => {
      const audio = document.getElementById(button.dataset.audio);
      if (!audio) return;
      tracks.set(button, audio);

      button.addEventListener("click", () => {
        if (button.classList.contains("is-loading")) return;

        if (!audio.paused) {
          audio.pause();
          return;
        }

        // 同一时间只播放一首歌。
        tracks.forEach((otherAudio, otherButton) => {
          if (otherAudio !== audio && !otherAudio.paused) {
            otherAudio.pause();
          }
        });

        setMessage("");
        if (audio.ended) audio.currentTime = 0;
        setButtonState(button, "loading");

        const playResult = audio.play();
        if (playResult && typeof playResult.catch === "function") {
          playResult.catch((error) => {
            if (error && error.name === "AbortError") return;
            setButtonState(button, "paused");
            setMessage("这首歌暂时没有加载出来，检查网络后再试一次。");
          });
        }
      });

      audio.addEventListener("playing", () => {
        setButtonState(button, "playing");
        setMessage("");
      });

      audio.addEventListener("pause", () => {
        if (!audio.ended) {
          setButtonState(button, "paused");
        }
      });

      audio.addEventListener("ended", () => {
        setButtonState(button, "paused");
        audio.currentTime = 0;
        setProgress(button, 0);
      });

      audio.addEventListener("timeupdate", () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setProgress(button, audio.currentTime / audio.duration);
        }
      });

      audio.addEventListener("error", () => {
        setButtonState(button, "paused");
        setMessage("这首歌暂时没有加载出来，检查网络后再试一次。");
      });
    });

    setMessage("");
  }

  function initConfetti() {
    const wrap = document.getElementById("confetti");
    if (!wrap || reduceMotion) return;

    const colors = ["#c98466", "#e7b08f", "#a98be0", "#f1d2b8", "#d9b8d0", "#b99ae8", "#f4c8a9"];
    const count = window.innerWidth < 700 ? 22 : 36;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("i");
      piece.className = "confetti__piece";

      const baseSize = 6 + Math.random() * 8;
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.width = `${baseSize}px`;
      piece.style.height = `${baseSize * (0.55 + Math.random() * 1.1)}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.borderRadius = Math.random() > 0.48 ? "999px" : "2px";
      piece.style.setProperty("--duration", `${10 + Math.random() * 11}s`);
      piece.style.setProperty("--delay", `${-Math.random() * 21}s`);
      piece.style.setProperty("--sway", `${(Math.random() * 2 - 1) * 140}px`);
      piece.style.setProperty("--spin", `${(Math.random() * 2 - 1) * 900}deg`);
      piece.style.setProperty("--opacity", (0.28 + Math.random() * 0.4).toFixed(2));

      fragment.appendChild(piece);
    }

    wrap.appendChild(fragment);
  }
})();
