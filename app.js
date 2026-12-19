
    (() => {
      "use strict";

      const card = document.getElementById("card");
      const questionView = document.getElementById("questionView");
      const questionEl = questionView.querySelector(".question");
      const actionsEl = document.getElementById("actions");
      const thankYouView = document.getElementById("thankYouView");
      const yesBtn = document.getElementById("yesBtn");
      const noBtn = document.getElementById("noBtn");
      const noWrap = document.getElementById("noWrap");
      const bgMusic = document.getElementById("bgMusic");
      const musicToggle = document.getElementById("musicToggle");
      const musicText = document.getElementById("musicText");
      const lyricsBar = document.getElementById("lyricsBar");
      const lyricsLine = document.getElementById("lyricsLine");
      const lyricBubblesLayer = document.getElementById("lyricBubblesLayer");
      const noSound = document.getElementById("noSound");
      const floatingCharactersLayer = document.getElementById("floatingCharacters");
      const confettiLayer = document.getElementById("confettiLayer");
      const pleaseFloatLayer = document.getElementById("pleaseFloatLayer");
      const PLEASE_IMAGE_SRC = "image/please.jpg";
      const pleaseImagePreload = new Image();
      pleaseImagePreload.src = PLEASE_IMAGE_SRC;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const compactQuery = window.matchMedia("(orientation: landscape) and (max-height: 640px)");

      const NO_SCALES = [1, 0.8, 0.62, 0.45, 0.28, 0];
      const MAX_NO_CLICKS = NO_SCALES.length - 1;
      const TARGET_YES_MAX_SCALE = 2.35;
      const HEART_COLORS = ["#ff4f93", "#ff6fa8", "#ff8fbd", "#ffa9cd", "#ffc4dc", "#ffffff", "#f43f86", "#ffd36e"];
      const AVATAR_PALETTES = [
        { skin: "#ffd6c4", hair: "#59354f", shirt: "#ff5d9e", pants: "#8b5a8e" },
        { skin: "#f4c7a8", hair: "#a34f75", shirt: "#ff9fc4", pants: "#66517f" },
        { skin: "#ffe0c9", hair: "#46364e", shirt: "#f078a8", pants: "#aa6d9a" },
        { skin: "#dca98c", hair: "#793f6d", shirt: "#f7a8c9", pants: "#755b9b" },
      ];

      const HEART_PATH = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
      const SPARKLE_PATH = "M12 0c.9 7.6 4.4 11.1 12 12-7.6.9-11.1 4.4-12 12-.9-7.6-4.4-11.1-12-12C7.6 11.1 11.1 7.6 12 0z";

      const HEART_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}"/></svg>`;
      const SPARKLE_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${SPARKLE_PATH}"/></svg>`;

      function randomBetween(min, max) {
        return Math.random() * (max - min) + min;
      }

      const rand = randomBetween;
      const pick = (list) => list[Math.floor(randomBetween(0, list.length))];
      const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

      function forceReflow(element) {
        return element.offsetWidth;
      }

      const state = {
        noClicks: 0,
        noGone: false,
        answered: false,
        musicStarted: false,
        musicManuallyPaused: false,
        musicAutoplayBlocked: false,
        lyrics: [],
        activeLyricIndex: -1,
        lyricRafId: 0,
      };

      const FALLBACK_LYRICS_SRT = `1
00:00:00,000 --> 00:00:02,800
You are the best

2
00:00:02,800 --> 00:00:06,200
And yes, I do regret

3
00:00:06,200 --> 00:00:09,800
How I could let myself

4
00:00:09,800 --> 00:00:14,500
Let you go, oh now

5
00:00:14,500 --> 00:00:17,800
Now the lesson's learned

6
00:00:17,800 --> 00:00:21,200
I touched it, I was burned

7
00:00:21,200 --> 00:00:24,500
Oh, I think you should know

8
00:00:24,500 --> 00:00:30,000
'Cause I am thinking of you

9
00:00:30,000 --> 00:00:33,500
Thinking of you

10
00:00:33,500 --> 00:00:36,500
What you would do

11
00:00:36,500 --> 00:00:39,500
If you were the one who was

12
00:00:39,500 --> 00:00:42,500
Spending the night

13
00:00:42,500 --> 00:00:46,000
Oh, I wish that I

14
00:00:46,000 --> 00:00:49,500
Was looking into your eyes`;

      function getFloatySize(isSoft) {
        return isSoft ? rand(30, 48) : rand(24, 38);
      }

      function getFloatyAlpha(isSoft) {
        return isSoft ? rand(0.2, 0.36) : rand(0.32, 0.58);
      }

      function buildCharacterElement(index) {
        const isSoft = index % 5 === 4;
        const el = document.createElement("span");
        const duration = rand(16, 30);
        const size = getFloatySize(isSoft);
        const alpha = getFloatyAlpha(isSoft);
        const palette = AVATAR_PALETTES[index % AVATAR_PALETTES.length];

        el.classList.add("floaty", "floaty--avatar");
        if (isSoft) el.classList.add("floaty--soft");

        el.style.setProperty("--x", `${rand(3, 95).toFixed(1)}%`);
        el.style.setProperty("--size", `${size.toFixed(1)}px`);
        el.style.setProperty("--avatar-skin", palette.skin);
        el.style.setProperty("--avatar-hair", palette.hair);
        el.style.setProperty("--avatar-shirt", palette.shirt);
        el.style.setProperty("--avatar-pants", palette.pants);
        el.style.setProperty("--alpha", alpha.toFixed(2));
        el.style.setProperty("--dur", `${duration.toFixed(1)}s`);
        el.style.setProperty("--delay", `${(-rand(0, duration)).toFixed(1)}s`);
        el.style.setProperty("--drift", `${rand(-90, 90).toFixed(0)}px`);
        el.style.setProperty("--rot1", `${rand(-28, 28).toFixed(0)}deg`);
        el.style.setProperty("--rot2", `${rand(-55, 55).toFixed(0)}deg`);

        el.innerHTML = `<svg viewBox="0 0 24 30" aria-hidden="true" focusable="false">
          <rect class="avatar-hair" x="6" y="1" width="12" height="5" rx="1"/>
          <rect class="avatar-hair" x="6" y="4" width="2" height="4"/>
          <rect class="avatar-hair" x="16" y="4" width="2" height="4"/>
          <rect class="avatar-skin" x="7" y="4" width="10" height="9" rx="1"/>
          <rect class="avatar-face-detail" x="9" y="7" width="1.5" height="1.5"/>
          <rect class="avatar-face-detail" x="13.5" y="7" width="1.5" height="1.5"/>
          <rect class="avatar-face-detail" x="10" y="10" width="4" height="1"/>
          <rect class="avatar-shirt" x="6" y="13" width="12" height="8" rx="1"/>
          <rect class="avatar-shirt" x="3" y="13" width="3" height="7"/>
          <rect class="avatar-shirt" x="18" y="13" width="3" height="7"/>
          <rect class="avatar-skin" x="3" y="20" width="3" height="2"/>
          <rect class="avatar-skin" x="18" y="20" width="3" height="2"/>
          <rect class="avatar-pants" x="7" y="21" width="4.5" height="7"/>
          <rect class="avatar-pants" x="12.5" y="21" width="4.5" height="7"/>
          <rect class="avatar-face-detail" x="7" y="27" width="4.5" height="2"/>
          <rect class="avatar-face-detail" x="12.5" y="27" width="4.5" height="2"/>
        </svg>`;
        return el;
      }

      function createFloatingCharacters() {
        const isSmallScreen = window.matchMedia("(max-width: 520px)").matches;
        const count = isSmallScreen ? 14 : 22;

        for (let i = 0; i < count; i++) {
          floatingCharactersLayer.appendChild(buildCharacterElement(i));
        }
      }

      function toPx(value, rootFontPx) {
        const num = Number.parseFloat(value);
        if (!Number.isFinite(num)) return 0;
        return value.trim().endsWith("rem") ? num * rootFontPx : num;
      }

      function computeMaxYesScale() {
        const rootFontPx = Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
        const yesStyles = window.getComputedStyle(yesBtn);
        const cardStyles = window.getComputedStyle(card);

        const baseFontPx = toPx(yesStyles.getPropertyValue("--yes-base-font"), rootFontPx);
        const basePadX = toPx(yesStyles.getPropertyValue("--yes-base-pad-x"), rootFontPx);
        const basePadY = toPx(yesStyles.getPropertyValue("--yes-base-pad-y"), rootFontPx);
        const basePadB = toPx(yesStyles.getPropertyValue("--yes-base-pad-b"), rootFontPx);
        const baseMinW = toPx(yesStyles.getPropertyValue("--yes-base-min-w"), rootFontPx);

        const baseW = Math.max(baseMinW, baseFontPx * 2.2 + basePadX * 2);
        const baseH = baseFontPx * 1.15 + basePadY + basePadB;

        const cardPadX = Number.parseFloat(cardStyles.paddingLeft) + Number.parseFloat(cardStyles.paddingRight);
        const cardPadY = Number.parseFloat(cardStyles.paddingTop) + Number.parseFloat(cardStyles.paddingBottom) + 3;
        const cardInnerW = Math.max(baseW, card.clientWidth - cardPadX);
        const noHeight = state.noGone ? 0 : noWrap.offsetHeight + (Number.parseFloat(window.getComputedStyle(noWrap).marginTop) || 0);

        let availableW;
        let availableH;
        if (compactQuery.matches) {
          const viewGap = Number.parseFloat(window.getComputedStyle(questionView).columnGap) || 16;
          availableW = Math.max(baseW, cardInnerW - questionEl.offsetWidth - viewGap);
          availableH = Math.max(baseH, window.innerHeight - 72 - cardPadY - noHeight);
        } else {
          const actionsMarginTop = Number.parseFloat(window.getComputedStyle(actionsEl).marginTop) || 0;
          availableW = cardInnerW;
          availableH = Math.max(
            baseH,
            window.innerHeight - 92 - cardPadY - questionEl.offsetHeight - actionsMarginTop - noHeight
          );
        }

        const maxByW = availableW / baseW;
        const maxByH = availableH / baseH;
        return clamp(Math.min(TARGET_YES_MAX_SCALE, maxByW, maxByH), 1.1, TARGET_YES_MAX_SCALE);
      }

      function applyButtonScales() {
        const step = clamp(state.noClicks, 0, MAX_NO_CLICKS);
        const noScale = NO_SCALES[step];
        noBtn.style.setProperty("--no-scale", noScale.toFixed(4));

        const maxYesScale = computeMaxYesScale();
        const progress = step / MAX_NO_CLICKS;
        const yesScale = 1 + (maxYesScale - 1) * Math.pow(progress, 1.1);
        yesBtn.style.setProperty("--yes-scale", yesScale.toFixed(4));
      }

      function removeNoButton() {
        if (state.noGone) return;
        state.noGone = true;

        const hadFocus = document.activeElement === noBtn;
        noBtn.disabled = true;
        noBtn.tabIndex = -1;
        noWrap.setAttribute("aria-hidden", "true");

        if (reduceMotion.matches) {
          noWrap.hidden = true;
        } else {
          noWrap.style.maxHeight = `${noWrap.offsetHeight}px`;
          forceReflow(noWrap);
          noWrap.classList.add("is-gone");

          const hideNoWrap = () => {
            noWrap.hidden = true;
          };
          noWrap.addEventListener("transitionend", (event) => {
            if (event.target === noWrap && event.propertyName === "max-height") {
              hideNoWrap();
            }
          }, { once: true });
          window.setTimeout(hideNoWrap, 450);
        }

        if (hadFocus) {
          yesBtn.focus({ preventScroll: true });
        }
      }

      function spawnPleaseImage(originX, originY) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const size = clamp(rand(76, 106), 64, Math.min(vw, vh) * 0.28);
        const startX = clamp(originX + rand(-28, 28), size / 2 + 12, vw - size / 2 - 12);
        const startY = clamp(originY - 12, size / 2 + 12, vh - size / 2 - 12);

        const floater = document.createElement("div");
        floater.className = "please-float";
        floater.style.width = `${size}px`;
        floater.style.height = `${size}px`;
        floater.style.left = `${startX}px`;
        floater.style.top = `${startY}px`;

        const img = document.createElement("img");
        img.src = PLEASE_IMAGE_SRC;
        img.alt = "";
        img.decoding = "async";
        floater.appendChild(img);
        pleaseFloatLayer.appendChild(floater);

        if (reduceMotion.matches) {
          playAndRemove(floater, [
            { transform: "translate(-50%, -50%) scale(0.95)", opacity: 0 },
            { offset: 0.18, transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
            { offset: 0.78, transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
            { transform: "translate(-50%, -50%) scale(0.98)", opacity: 0 },
          ], {
            duration: 1400,
            easing: "ease-out",
            fill: "both",
          }, 1600);
          return;
        }

        const driftX = clamp(rand(-52, 52), -(startX - size / 2 - 8), vw - size / 2 - 8 - startX);
        const rise = clamp(vh * rand(0.24, 0.36), 140, 260);
        const tilt = rand(-14, 14);
        const duration = rand(2100, 2650);

        playAndRemove(floater, [
          {
            transform: "translate(-50%, -50%) translate3d(0px, 0px, 0) scale(0.35) rotate(0deg)",
            opacity: 0,
          },
          {
            offset: 0.14,
            transform: `translate(-50%, -50%) translate3d(${driftX * 0.18}px, ${-rise * 0.16}px, 0) scale(1.12) rotate(${tilt * 0.6}deg)`,
            opacity: 1,
          },
          {
            offset: 0.45,
            transform: `translate(-50%, -50%) translate3d(${driftX * 0.55}px, ${-rise * 0.5}px, 0) scale(1) rotate(${-tilt * 0.45}deg)`,
            opacity: 1,
          },
          {
            offset: 0.78,
            transform: `translate(-50%, -50%) translate3d(${driftX * 0.85}px, ${-rise * 0.82}px, 0) scale(0.96) rotate(${tilt * 0.5}deg)`,
            opacity: 0.88,
          },
          {
            transform: `translate(-50%, -50%) translate3d(${driftX}px, ${-rise}px, 0) scale(0.82) rotate(${tilt}deg)`,
            opacity: 0,
          },
        ], {
          duration,
          easing: "cubic-bezier(0.22, 0.78, 0.38, 1)",
          fill: "both",
        }, duration + 250);
      }

      function handleNoClick() {
        if (state.answered || state.noGone) return;

        const rect = noBtn.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;

        noSound.pause();
        noSound.currentTime = 0;
        noSound.play().catch((error) => {
          console.error("Unable to play the No sound:", error);
        });

        spawnPleaseImage(originX, originY);

        state.noClicks += 1;
        if (state.noClicks >= MAX_NO_CLICKS) {
          removeNoButton();
        }
        applyButtonScales();
      }

      function handleResize() {
        if (state.answered) return;

        if (state.noClicks > 0) {
          applyButtonScales();
        }
      }

      function makeConfettiPiece(x, y, size, kind, color) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.width = `${size}px`;
        piece.style.height = `${size}px`;
        piece.style.left = `${x}px`;
        piece.style.top = `${y}px`;
        piece.style.color = color;
        piece.innerHTML = kind === "sparkle" ? SPARKLE_SVG : HEART_SVG;
        confettiLayer.appendChild(piece);
        return piece;
      }

      function playAndRemove(piece, keyframes, options, maxLifetime) {
        const animation = piece.animate(keyframes, options);
        const remove = () => piece.remove();
        animation.addEventListener("finish", remove, { once: true });
        window.setTimeout(remove, maxLifetime);
      }

      function launchCelebration(originX, originY) {
        if (reduceMotion.matches) return;

        confettiLayer.replaceChildren();

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const areaScale = clamp(Math.min(vw, vh) / 700, 0.68, 1.15);
        const burstCount = Math.round(clamp(vw / 34, 22, 46));
        const rainCount = Math.round(clamp(vw / 60, 14, 26));

        for (let i = 0; i < burstCount; i++) {
          const size = rand(12, 30);
          const kind = i % 5 === 0 ? "sparkle" : "heart";
          const x = originX + rand(-14, 14);
          const y = originY + rand(-10, 10);
          const piece = makeConfettiPiece(x, y, size, kind, pick(HEART_COLORS));

          const angle = rand(-Math.PI * 1.08, Math.PI * 0.08);
          const distance = rand(110, 330) * areaScale;
          const dx = Math.cos(angle) * distance * 1.15;
          const dy = Math.sin(angle) * distance;
          const spin = rand(-360, 360);
          const endScale = rand(0.72, 1.25);
          const duration = rand(1500, 2500);
          const delay = rand(0, 140);

          playAndRemove(piece, [
            {
              transform: "translate(-50%, -50%) translate(0px, 0px) rotate(0deg) scale(0.2)",
              opacity: 0,
            },
            {
              offset: 0.14,
              opacity: 1,
              transform: `translate(-50%, -50%) translate(${dx * 0.28}px, ${dy * 0.28}px) rotate(${spin * 0.18}deg) scale(1.16)`,
            },
            {
              offset: 0.58,
              opacity: 1,
              transform: `translate(-50%, -50%) translate(${dx * 0.82}px, ${dy * 0.82}px) rotate(${spin * 0.55}deg) scale(1)`,
            },
            {
              transform: `translate(-50%, -50%) translate(${dx}px, ${dy + 250}px) rotate(${spin}deg) scale(${endScale})`,
              opacity: 0,
            },
          ], {
            duration,
            delay,
            easing: "cubic-bezier(0.16, 0.72, 0.3, 1)",
            fill: "both",
          }, duration + delay + 300);
        }

        for (let i = 0; i < rainCount; i++) {
          const size = rand(14, 32);
          const kind = i % 4 === 0 ? "sparkle" : "heart";
          const startX = rand(20, vw - 20);
          const piece = makeConfettiPiece(startX, -40, size, kind, pick(HEART_COLORS));

          const drift = rand(-100, 100);
          const spin = rand(-240, 240) * (randomBetween(0, 1) > 0.5 ? 1 : -1);
          const duration = rand(2500, 4200);
          const delay = rand(0, 800);
          const fallY = vh + 110;
          const midScale = rand(0.9, 1.18);

          playAndRemove(piece, [
            {
              transform: "translate(-50%, -50%) translate(0px, 0px) rotate(0deg) scale(0.75)",
              opacity: 0,
            },
            {
              offset: 0.09,
              opacity: 1,
              transform: `translate(-50%, -50%) translate(${drift * 0.08}px, ${fallY * 0.07}px) rotate(${spin * 0.12}deg) scale(${midScale})`,
            },
            {
              offset: 0.55,
              opacity: 1,
              transform: `translate(-50%, -50%) translate(${drift * 0.55}px, ${fallY * 0.55}px) rotate(${spin * 0.55}deg) scale(1)`,
            },
            {
              transform: `translate(-50%, -50%) translate(${drift}px, ${fallY}px) rotate(${spin}deg) scale(0.9)`,
              opacity: 0,
            },
          ], {
            duration,
            delay,
            easing: "cubic-bezier(0.3, 0.12, 0.55, 0.9)",
            fill: "both",
          }, duration + delay + 300);
        }
      }

      function handleYesClick() {
        if (state.answered) return;
        state.answered = true;

        const rect = yesBtn.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;

        card.classList.add("is-celebrating");
        pleaseFloatLayer.replaceChildren();
        questionView.hidden = true;
        thankYouView.hidden = false;

        thankYouView.style.animation = "none";
        forceReflow(thankYouView);
        thankYouView.style.animation = "";

        thankYouView.focus({ preventScroll: true });

        launchCelebration(originX, originY);
      }

      function parseSrtTimestamp(timestamp) {
        const match = /^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/.exec(timestamp.trim());
        if (!match) return 0;
        const hours = Number.parseInt(match[1], 10);
        const minutes = Number.parseInt(match[2], 10);
        const seconds = Number.parseInt(match[3], 10);
        const millis = Number.parseInt(match[4], 10);
        return hours * 3600 + minutes * 60 + seconds + millis / 1000;
      }

      function parseSrt(srtText) {
        const normalized = srtText.replace(/\r\n?/g, "\n").trim();
        if (!normalized) return [];

        const cues = [];
        const blocks = normalized.split(/\n{2,}/);
        for (const block of blocks) {
          const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
          const timeLineIndex = lines.findIndex((line) => line.includes("-->"));
          if (timeLineIndex === -1) continue;

          const times = lines[timeLineIndex].split("-->");
          if (times.length !== 2) continue;

          const start = parseSrtTimestamp(times[0]);
          const end = parseSrtTimestamp(times[1]);
          const text = lines.slice(timeLineIndex + 1).join(" ").trim();
          if (text && end > start) {
            cues.push({ start, end, text });
          }
        }
        return cues;
      }

      function findActiveLyricIndex(timeSeconds, cues) {
        for (let i = 0; i < cues.length; i++) {
          if (timeSeconds >= cues[i].start && timeSeconds < cues[i].end) {
            return i;
          }
        }
        return -1;
      }

      function hideLyrics() {
        lyricsBar.classList.remove("is-active");
        state.activeLyricIndex = -1;
      }

      function renderLyricPieces(text) {
        const words = text.trim().split(/\s+/).filter(Boolean);
        const fragment = document.createDocumentFragment();
        words.forEach((word, index) => {
          if (index > 0) {
            fragment.appendChild(document.createTextNode(" "));
          }
          const span = document.createElement("span");
          span.className = "lyric-piece";
          span.textContent = word;
          fragment.appendChild(span);
        });
        lyricsLine.replaceChildren(fragment);
      }

      function spawnLyricBubblePiece(text, pieceRect, lineCenterX) {
        if (reduceMotion.matches || !text || pieceRect.width === 0) return;

        const centerX = pieceRect.left + pieceRect.width / 2;
        const centerY = pieceRect.top + pieceRect.height / 2;
        const bubble = document.createElement("span");
        bubble.className = "lyric-bubble";
        bubble.textContent = text;
        bubble.style.left = `${centerX}px`;
        bubble.style.top = `${centerY}px`;
        lyricBubblesLayer.appendChild(bubble);

        const spreadX = (centerX - lineCenterX) * 0.65 + rand(-36, 36);
        const midX = spreadX * 0.45 + rand(-18, 18);
        const rise = clamp(window.innerHeight * rand(0.26, 0.44), 140, 320);
        const spin = rand(-18, 18);
        const duration = rand(1950, 2850);
        const delay = rand(0, 140);

        playAndRemove(bubble, [
          {
            transform: "translate(-50%, -50%) translate3d(0px, 0px, 0) scale(1) rotate(0deg)",
            opacity: 0.96,
          },
          {
            offset: 0.35,
            transform: `translate(-50%, -50%) translate3d(${midX}px, ${-rise * 0.38}px, 0) scale(1.06) rotate(${spin * 0.45}deg)`,
            opacity: 0.85,
          },
          {
            offset: 0.72,
            transform: `translate(-50%, -50%) translate3d(${spreadX}px, ${-rise * 0.76}px, 0) scale(0.95) rotate(${spin}deg)`,
            opacity: 0.48,
          },
          {
            transform: `translate(-50%, -50%) translate3d(${spreadX * 1.1}px, ${-rise}px, 0) scale(0.76) rotate(${spin * 1.25}deg)`,
            opacity: 0,
          },
        ], {
          duration,
          delay,
          easing: "cubic-bezier(0.22, 0.78, 0.38, 1)",
          fill: "both",
        }, duration + delay + 250);
      }

      function releaseCurrentLyricAsBubble() {
        if (state.activeLyricIndex === -1 || reduceMotion.matches) return;
        const pieces = lyricsLine.querySelectorAll(".lyric-piece");
        if (pieces.length === 0) return;

        const lineRect = lyricsLine.getBoundingClientRect();
        const lineCenterX = lineRect.left + lineRect.width / 2;
        const snapshots = Array.from(pieces, (piece) => ({
          text: piece.textContent,
          rect: piece.getBoundingClientRect(),
        }));

        for (const item of snapshots) {
          spawnLyricBubblePiece(item.text, item.rect, lineCenterX);
        }
      }

      function syncLyrics() {
        if (bgMusic.paused || state.lyrics.length === 0) {
          hideLyrics();
          return;
        }

        const nextIndex = findActiveLyricIndex(bgMusic.currentTime, state.lyrics);
        if (nextIndex === -1) {
          if (state.activeLyricIndex !== -1) {
            releaseCurrentLyricAsBubble();
            lyricsBar.classList.add("is-releasing");
            hideLyrics();
            forceReflow(lyricsBar);
            lyricsBar.classList.remove("is-releasing");
          }
          return;
        }

        if (nextIndex !== state.activeLyricIndex) {
          if (state.activeLyricIndex !== -1) {
            releaseCurrentLyricAsBubble();
          }
          state.activeLyricIndex = nextIndex;
          renderLyricPieces(state.lyrics[nextIndex].text);
          lyricsBar.classList.add("is-active");
          lyricsLine.classList.remove("is-entering");
          forceReflow(lyricsLine);
          lyricsLine.classList.add("is-entering");
        }
      }

      function stopLyricLoop() {
        if (state.lyricRafId) {
          window.cancelAnimationFrame(state.lyricRafId);
          state.lyricRafId = 0;
        }
      }

      function startLyricLoop() {
        if (state.lyricRafId || bgMusic.paused) return;
        const tick = () => {
          state.lyricRafId = 0;
          syncLyrics();
          if (!bgMusic.paused) {
            state.lyricRafId = window.requestAnimationFrame(tick);
          }
        };
        state.lyricRafId = window.requestAnimationFrame(tick);
      }

      function loadLyrics() {
        state.lyrics = parseSrt(FALLBACK_LYRICS_SRT);
        if (!window.location.protocol.startsWith("http")) return;

        fetch("audio/thinkingofyou.srt", { cache: "no-store" })
          .then((response) => (response.ok ? response.text() : ""))
          .then((text) => {
            const parsed = parseSrt(text);
            if (parsed.length > 0) {
              state.lyrics = parsed;
              state.activeLyricIndex = -1;
              syncLyrics();
            }
          })
          .catch(() => {});
      }

      const FIRST_GESTURE_EVENTS = ["pointerdown", "pointerup", "touchend", "click", "keydown"];

      function removeFirstGestureListeners() {
        for (const eventName of FIRST_GESTURE_EVENTS) {
          document.removeEventListener(eventName, handleFirstGesture);
        }
      }

      function updateMusicUI(isPlaying) {
        musicToggle.setAttribute("aria-pressed", String(isPlaying));
        musicToggle.setAttribute(
          "aria-label",
          isPlaying ? "Turn off background music" : "Turn on background music"
        );
        musicToggle.setAttribute("title", isPlaying ? "Turn off song" : "Turn on song");
        if (isPlaying) {
          musicText.textContent = "Song on";
        } else {
          musicText.textContent = state.musicAutoplayBlocked ? "Tap for song" : "Song off";
        }
      }

      function startBgMusic() {
        bgMusic.volume = 0.55;
        return bgMusic.play().then(() => {
          if (state.musicManuallyPaused) {
            bgMusic.pause();
            updateMusicUI(false);
            return false;
          }
          state.musicStarted = true;
          state.musicAutoplayBlocked = false;
          removeFirstGestureListeners();
          updateMusicUI(true);
          syncLyrics();
          startLyricLoop();
          return true;
        }).catch((error) => {
          if (error && error.name === "NotAllowedError") {
            state.musicAutoplayBlocked = true;
          }
          updateMusicUI(false);
          return false;
        });
      }

      function handleMusicToggle() {
        if (bgMusic.paused) {
          state.musicManuallyPaused = false;
          state.musicAutoplayBlocked = false;
          startBgMusic();
          return;
        }
        state.musicManuallyPaused = true;
        state.musicAutoplayBlocked = false;
        bgMusic.pause();
        stopLyricLoop();
        hideLyrics();
        updateMusicUI(false);
      }

      function handleFirstGesture(event) {
        if (state.musicStarted || state.musicManuallyPaused || !bgMusic.paused) return;
        if (musicToggle.contains(event.target)) return;
        startBgMusic();
      }

      noBtn.addEventListener("click", handleNoClick);
      yesBtn.addEventListener("click", handleYesClick);
      musicToggle.addEventListener("click", handleMusicToggle);
      bgMusic.volume = 0.55;
      bgMusic.addEventListener("play", () => {
        if (state.musicManuallyPaused) {
          bgMusic.pause();
          return;
        }
        state.musicStarted = true;
        state.musicAutoplayBlocked = false;
        removeFirstGestureListeners();
        updateMusicUI(true);
        syncLyrics();
        startLyricLoop();
      });
      bgMusic.addEventListener("pause", () => {
        stopLyricLoop();
        hideLyrics();
        updateMusicUI(false);
      });
      bgMusic.addEventListener("canplay", () => {
        if (!state.musicStarted && !state.musicManuallyPaused && bgMusic.paused) {
          startBgMusic();
        }
      });
      bgMusic.addEventListener("seeked", () => {
        state.activeLyricIndex = -1;
        syncLyrics();
      });
      for (const eventName of FIRST_GESTURE_EVENTS) {
        document.addEventListener(eventName, handleFirstGesture, { passive: true });
      }
      window.addEventListener("pageshow", () => {
        if (!state.musicManuallyPaused && bgMusic.paused) {
          startBgMusic();
        }
      });
      window.addEventListener("resize", handleResize, { passive: true });
      window.addEventListener("orientationchange", handleResize, { passive: true });

      createFloatingCharacters();
      loadLyrics();
      startBgMusic();

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (!state.answered && state.noClicks > 0) applyButtonScales();
        });
      }
    })();
  