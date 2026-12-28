// Shared Stage Manager & Two-Thread Shot-Silk Renderer (ARUVI)
(function () {
  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function mixRgb(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  function rgbStr(c, alpha = 1) {
    return alpha < 1
      ? `rgba(${c[0]},${c[1]},${c[2]},${alpha})`
      : `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  // Draws a hanging two-thread silk cloth with vertical folds, specular silk sheen,
  // woven zari motifs, and a stepped gold temple border at the bottom.
  function drawSilkCloth(ctx, w, h, opts) {
    const {
      warp,
      weft,
      zari,
      border,
      time = 0,
      pointerX = 0.5,
      pointerY = 0.5,
      foldScale = 1,
      clipXStart = 0,
      clipXEnd = w
    } = opts;

    const cWarp = hexToRgb(warp);
    const cWeft = hexToRgb(weft);
    const cZari = hexToRgb(zari);
    const cBorder = hexToRgb(border || weft);

    ctx.save();
    ctx.beginPath();
    ctx.rect(clipXStart, 0, Math.max(0, clipXEnd - clipXStart), h);
    ctx.clip();

    const cols = Math.max(48, Math.floor(w / 14));
    const colW = w / cols;
    const borderH = Math.max(44, h * 0.115);

    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      const x = u * w;

      // Cloth wave combining slow breeze + pointer push
      const distP = u - pointerX;
      const push = Math.exp(-distP * distP * 14) * (pointerY - 0.5) * 0.55;
      const wave =
        Math.sin(u * 13.5 + time * 1.15) * 0.52 +
        Math.sin(u * 23.0 - time * 0.8 + 1.4) * 0.28 +
        Math.cos(u * 6.5 + time * 0.55) * 0.2 +
        push;

      const slope =
        Math.cos(u * 13.5 + time * 1.15) * 0.55 +
        Math.cos(u * 23.0 - time * 0.8 + 1.4) * 0.3;

      // Shot-silk two-thread colour mixing based on fold angle
      const weftMix = Math.min(1, Math.max(0, 0.45 + slope * 0.45 * foldScale));
      let col = mixRgb(cWarp, cWeft, weftMix);

      // Anisotropic silk sheen stripe across the crest of each fold
      const crest = Math.max(0, 1 - Math.abs(slope) * 1.9);
      const sheen = Math.pow(crest, 3) * 0.34;
      col = mixRgb(col, [255, 240, 220], sheen);

      // Shadow in fold valleys
      const shade = Math.max(0, -wave * 0.28);
      col = mixRgb(col, [12, 5, 10], shade);

      ctx.fillStyle = rgbStr(col);
      ctx.fillRect(x, 0, colW + 1.2, h - borderH + 2);

      // Temple border band at bottom
      const bCol = mixRgb(cBorder, cZari, Math.max(0, sheen * 1.2));
      ctx.fillStyle = rgbStr(bCol);
      ctx.fillRect(x, h - borderH, colW + 1.2, borderH);

      // Stepped zari temple teeth along border edge
      const tooth = (i % 4 < 2) ? 12 : 4;
      const zariGlow = mixRgb(cZari, [255, 248, 214], Math.min(1, sheen * 2.1));
      ctx.fillStyle = rgbStr(zariGlow, 0.88);
      ctx.fillRect(x, h - borderH - tooth, colW + 1, tooth + 4);
      ctx.fillRect(x, h - borderH + 10, colW + 1, 3);
      ctx.fillRect(x, h - 14, colW + 1, 5);
    }

    // Subtle woven gold butta motifs that sway with folds
    const rows = 4;
    const motifCols = Math.max(6, Math.floor(w / 180));
    ctx.fillStyle = rgbStr(cZari, 0.32);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < motifCols; c++) {
        const u = (c + 0.5 + (r % 2) * 0.5) / motifCols;
        const sway = Math.sin(u * 13.5 + time * 1.15) * 8;
        const mx = u * w + sway;
        const my = (r + 0.65) * ((h - borderH) / rows);
        ctx.beginPath();
        ctx.ellipse(mx, my, 7, 11, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // Stylized SVG draped saree silhouette so every section has crisp, cohesive editorial artwork
  function createSareeFigureSVG(warp, weft, zari) {
    const id = 'sg_' + Math.random().toString(36).slice(2, 8);
    return `
      <svg class="hero-muse-svg" viewBox="0 0 220 350" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_silk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${warp}"/>
            <stop offset="55%" stop-color="${weft}"/>
            <stop offset="100%" stop-color="${warp}"/>
          </linearGradient>
          <linearGradient id="${id}_zari" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${zari}"/>
            <stop offset="50%" stop-color="#fff1ba"/>
            <stop offset="100%" stop-color="${zari}"/>
          </linearGradient>
        </defs>
        <!-- Soft halo -->
        <circle cx="110" cy="64" r="42" fill="${zari}" fill-opacity="0.16"/>
        <!-- Head & bun silhouette -->
        <circle cx="110" cy="56" r="22" fill="#2c1914"/>
        <circle cx="126" cy="48" r="10" fill="#21120e"/>
        <!-- Flower gajra -->
        <path d="M120 39 Q135 45 131 58" stroke="#fff7e6" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 5"/>
        <!-- Neck & jewelry -->
        <rect x="103" y="76" width="14" height="14" rx="5" fill="#d9a07c"/>
        <path d="M96 92 Q110 105 124 92" stroke="url(#${id}_zari)" stroke-width="4" fill="none"/>
        <!-- Blouse -->
        <path d="M74 102 Q110 88 146 102 L154 148 L66 148 Z" fill="${weft}"/>
        <!-- Main draped saree skirt with pleats -->
        <path d="M74 146 L146 146 L168 334 L52 334 Z" fill="url(#${id}_silk)"/>
        <!-- Pleat highlights -->
        <path d="M94 148 L82 332 M110 148 L108 332 M126 148 L134 332" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2.5"/>
        <!-- Diagonal pallu drape -->
        <path d="M76 102 L116 102 L162 248 L124 268 Z" fill="${warp}" stroke="url(#${id}_zari)" stroke-width="5"/>
        <!-- Broad gold zari bottom border -->
        <path d="M54 304 L166 304 L168 334 L52 334 Z" fill="url(#${id}_zari)"/>
        <path d="M56 312 L164 312" stroke="${weft}" stroke-width="2" stroke-dasharray="6 4"/>
        <!-- Waist oddiyanam belt -->
        <rect x="74" y="142" width="72" height="7" rx="3.5" fill="url(#${id}_zari)"/>
      </svg>
    `;
  }

  // Shared Stage Loop: runs draw callbacks ONLY when section is visible & tab is active
  class StageManager {
    constructor() {
      this.stages = new Map();
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const st = this.stages.get(entry.target);
            if (st) st.visible = entry.isIntersecting;
          });
        },
        { rootMargin: '120px 0px' }
      );
      this._raf = this._raf.bind(this);
      requestAnimationFrame(this._raf);
    }

    register(sectionEl, canvas, drawFn) {
      const ctx = canvas.getContext('2d');
      const state = {
        sectionEl,
        canvas,
        ctx,
        drawFn,
        visible: true,
        pointerX: 0.5,
        pointerY: 0.5,
        w: 0,
        h: 0
      };

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        state.w = Math.max(1, Math.floor(rect.width));
        state.h = Math.max(1, Math.floor(rect.height));
        canvas.width = Math.floor(state.w * dpr);
        canvas.height = Math.floor(state.h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize, { passive: true });
      sectionEl.addEventListener('pointermove', (e) => {
        const rect = sectionEl.getBoundingClientRect();
        state.pointerX = (e.clientX - rect.left) / Math.max(1, rect.width);
        state.pointerY = (e.clientY - rect.top) / Math.max(1, rect.height);
      }, { passive: true });

      this.stages.set(sectionEl, state);
      this.observer.observe(sectionEl);
      return state;
    }

    _raf(ts) {
      const time = this.reducedMotion ? 0 : ts * 0.001;
      if (!document.hidden) {
        this.stages.forEach((st) => {
          if (st.visible && st.w > 0 && st.h > 0) {
            st.drawFn(st.ctx, st.w, st.h, time, st.pointerX, st.pointerY);
          }
        });
      }
      requestAnimationFrame(this._raf);
    }
  }

  window.AruviEngine = {
    drawSilkCloth,
    createSareeFigureSVG,
    StageManager
  };
})();
