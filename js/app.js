// ARUVI — Main Interactive Application
(function () {
  const DATA = window.ARUVI_DATA;
  const Engine = window.AruviEngine;
  const stage = new Engine.StageManager();

  const formatINR = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

  // =========================================================
  // SHARED STORE: ONE BAG & ONE WISHLIST FOR THE WHOLE PAGE
  // =========================================================
  const state = {
    bag: [],
    wishlist: []
  };

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2400);
  }

  function bumpBadge(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
    setTimeout(() => el.classList.remove('bump'), 300);
  }

  function addToBag(item) {
    const existing = state.bag.find((i) => i.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ ...item, qty: 1 });
    }
    renderBag();
    bumpBadge('bagBadge');
    showToast(`Added "${item.name}" to your silk bag`);
  }

  function toggleWishlist(item) {
    const idx = state.wishlist.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      state.wishlist.splice(idx, 1);
      showToast(`Removed "${item.name}" from saved silks`);
    } else {
      state.wishlist.push(item);
      showToast(`Saved "${item.name}" to wishlist`);
    }
    renderWishlist();
    bumpBadge('wishlistBadge');
    syncHeroWishBtn();
  }

  function isWishlisted(id) {
    return state.wishlist.some((i) => i.id === id);
  }

  function renderBag() {
    const list = document.getElementById('bagItemsList');
    const totalCount = state.bag.reduce((s, i) => s + i.qty, 0);
    const totalAmt = state.bag.reduce((s, i) => s + i.price * i.qty, 0);
    document.getElementById('bagBadge').textContent = totalCount;
    document.getElementById('bagTotalText').textContent = formatINR(totalAmt);

    if (!state.bag.length) {
      list.innerHTML = `<p style="color:var(--muted);font-size:14px;padding:12px 0;">Your silk bag is empty. Add a saree from any section to begin.</p>`;
      return;
    }

    list.innerHTML = state.bag
      .map(
        (item, idx) => `
      <div class="drawer-item">
        <div class="drawer-swatch" style="background:linear-gradient(135deg,${item.warp || '#8e1b2c'},${item.weft || '#4a0b15'});"></div>
        <div class="drawer-item-info">
          <h4>${item.name}</h4>
          <p>${item.meta || 'Handwoven Silk'} · ${formatINR(item.price)}</p>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="filter-chip" style="padding:3px 9px;" data-bag-dec="${idx}">−</button>
          <span style="font-weight:700;font-size:13px;">${item.qty}</span>
          <button type="button" class="filter-chip" style="padding:3px 9px;" data-bag-inc="${idx}">+</button>
        </div>
      </div>`
      )
      .join('');

    list.querySelectorAll('[data-bag-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.bagDec);
        state.bag[i].qty -= 1;
        if (state.bag[i].qty <= 0) state.bag.splice(i, 1);
        renderBag();
      });
    });
    list.querySelectorAll('[data-bag-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.bagInc);
        state.bag[i].qty += 1;
        renderBag();
      });
    });
  }

  function renderWishlist() {
    const list = document.getElementById('wishlistItemsList');
    document.getElementById('wishlistBadge').textContent = state.wishlist.length;
    if (!state.wishlist.length) {
      list.innerHTML = `<p style="color:var(--muted);font-size:14px;padding:12px 0;">No saved silks yet. Tap ♡ on any saree to save it here.</p>`;
      return;
    }
    list.innerHTML = state.wishlist
      .map(
        (item, idx) => `
      <div class="drawer-item">
        <div class="drawer-swatch" style="background:linear-gradient(135deg,${item.warp || '#8e1b2c'},${item.weft || '#4a0b15'});"></div>
        <div class="drawer-item-info">
          <h4>${item.name}</h4>
          <p>${formatINR(item.price)}</p>
        </div>
        <button type="button" class="mini-add-btn" style="border:1px solid var(--border-soft);" data-wish-move="${idx}">+ Bag</button>
      </div>`
      )
      .join('');

    list.querySelectorAll('[data-wish-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.wishlist[Number(btn.dataset.wishMove)];
        addToBag(item);
      });
    });
  }

  // Drawer open/close
  const backdrop = document.getElementById('drawerBackdrop');
  const bagDrawer = document.getElementById('bagDrawer');
  const wishDrawer = document.getElementById('wishlistDrawer');
  function closeDrawers() {
    backdrop.classList.remove('is-open');
    bagDrawer.classList.remove('is-open');
    wishDrawer.classList.remove('is-open');
  }
  document.getElementById('openBagBtn').addEventListener('click', () => {
    closeDrawers();
    backdrop.classList.add('is-open');
    bagDrawer.classList.add('is-open');
  });
  document.getElementById('openWishlistBtn').addEventListener('click', () => {
    closeDrawers();
    backdrop.classList.add('is-open');
    wishDrawer.classList.add('is-open');
  });
  document.getElementById('closeBagBtn').addEventListener('click', closeDrawers);
  document.getElementById('closeWishlistBtn').addEventListener('click', closeDrawers);
  backdrop.addEventListener('click', closeDrawers);
  document.getElementById('checkoutDemoBtn').addEventListener('click', () => {
    if (!state.bag.length) return showToast('Add a silk saree first');
    showToast('Reservation noted! (ARUVI demo store — no payment taken)');
    closeDrawers();
  });

  renderBag();
  renderWishlist();

  // =========================================================
  // OPENING: STITCHED LOGO & FALLING SILK
  // =========================================================
  const openingEl = document.getElementById('opening');
  const estdYearEl = document.getElementById('estdYear');
  let openingClosed = false;

  function finishOpening() {
    if (openingClosed) return;
    openingClosed = true;
    openingEl.classList.add('is-done');
  }

  document.getElementById('skipOpening').addEventListener('click', finishOpening);

  if (stage.reducedMotion) {
    setTimeout(finishOpening, 600);
  } else {
    let yr = 1920;
    const yearInt = setInterval(() => {
      yr += 2;
      if (yr >= DATA.brand.estd) {
        yr = DATA.brand.estd;
        clearInterval(yearInt);
      }
      estdYearEl.textContent = yr;
    }, 35);

    setTimeout(() => {
      if (!openingClosed) openingEl.classList.add('phase-silk');
    }, 1750);
    setTimeout(() => {
      if (!openingClosed) openingEl.classList.add('phase-drop');
    }, 2650);
    setTimeout(finishOpening, 3450);
  }

  // =========================================================
  // FLOATING MENU: HIDE/RETURN, GOLD PILL & SCROLL THREAD
  // =========================================================
  const navEl = document.getElementById('floatingNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const navPill = document.getElementById('navPillBg');
  const navProgress = document.getElementById('navProgressBar');

  function moveNavPill(targetLink) {
    if (!targetLink || !navPill) return;
    navPill.style.width = targetLink.offsetWidth + 'px';
    navPill.style.transform = `translateX(${targetLink.offsetLeft}px)`;
  }

  let activeNavLink = navLinks[0];
  setTimeout(() => moveNavPill(activeNavLink), 120);
  window.addEventListener('resize', () => moveNavPill(activeNavLink), { passive: true });

  navLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => moveNavPill(link));
    link.addEventListener('mouseleave', () => moveNavPill(activeNavLink));
  });

  let lastScrollY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      navProgress.style.width = Math.min(100, (y / maxScroll) * 100) + '%';

      if (y < 90) {
        navEl.classList.remove('is-hidden');
      } else if (y - lastScrollY > 14) {
        navEl.classList.add('is-hidden');
      } else if (lastScrollY - y > 10) {
        navEl.classList.remove('is-hidden');
      }
      lastScrollY = y;

      // Highlight section under screen midpoint
      const mid = y + window.innerHeight * 0.45;
      for (let i = navLinks.length - 1; i >= 0; i--) {
        const sec = document.getElementById(navLinks[i].dataset.section);
        if (sec && sec.offsetTop <= mid) {
          if (activeNavLink !== navLinks[i]) {
            navLinks.forEach((l) => l.classList.remove('is-active'));
            navLinks[i].classList.add('is-active');
            activeNavLink = navLinks[i];
            moveNavPill(activeNavLink);
          }
          break;
        }
      }
    },
    { passive: true }
  );

  // Mobile menu
  const mobileMenu = document.getElementById('mobileMenu');
  document.getElementById('mobileMenuOpen').addEventListener('click', () => mobileMenu.classList.add('is-open'));
  document.getElementById('mobileMenuClose').addEventListener('click', () => mobileMenu.classList.remove('is-open'));
  mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => mobileMenu.classList.remove('is-open')));

  // =========================================================
  // 1. HERO: HANGING SILK WITH FOLD-WIPE TRANSITION
  // =========================================================
  let heroIdx = 0;
  let prevHeroIdx = 0;
  let wipeProgress = 1; // 0 -> 1 fold wipe
  let heroUserInteracted = false;

  const heroSwatchList = document.getElementById('heroSwatchList');
  const heroMuseFigure = document.getElementById('heroMuseFigure');
  const heroWishBtn = document.getElementById('heroWishBtn');

  function syncHeroWishBtn() {
    const silk = DATA.heroSilks[heroIdx];
    const active = isWishlisted(silk.id);
    heroWishBtn.classList.toggle('is-active', active);
    heroWishBtn.textContent = active ? '♥' : '♡';
  }

  function selectHeroSilk(nextIdx, fromUser = true) {
    if (fromUser) heroUserInteracted = true;
    const len = DATA.heroSilks.length;
    const target = ((nextIdx % len) + len) % len;
    if (target === heroIdx && wipeProgress >= 1) return;
    prevHeroIdx = heroIdx;
    heroIdx = target;
    wipeProgress = 0;

    const silk = DATA.heroSilks[heroIdx];
    document.getElementById('heroSilkName').textContent = silk.name;
    document.getElementById('heroSilkDesc').textContent = silk.desc;
    document.getElementById('heroSilkPrice').textContent = formatINR(silk.price);
    heroMuseFigure.innerHTML = Engine.createSareeFigureSVG(silk.warp, silk.weft, silk.zari);
    syncHeroWishBtn();

    heroSwatchList.querySelectorAll('.swatch-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === heroIdx);
    });
  }

  DATA.heroSilks.forEach((silk, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'swatch-dot' + (i === 0 ? ' is-active' : '');
    dot.title = silk.name;
    dot.ariaLabel = `Select ${silk.name}`;
    dot.style.background = `linear-gradient(135deg, ${silk.swatch[0]} 0%, ${silk.swatch[1]} 100%)`;
    dot.addEventListener('click', () => selectHeroSilk(i, true));
    heroSwatchList.appendChild(dot);
  });

  heroMuseFigure.innerHTML = Engine.createSareeFigureSVG(
    DATA.heroSilks[0].warp,
    DATA.heroSilks[0].weft,
    DATA.heroSilks[0].zari
  );
  syncHeroWishBtn();

  document.getElementById('heroPrev').addEventListener('click', () => selectHeroSilk(heroIdx - 1, true));
  document.getElementById('heroNext').addEventListener('click', () => selectHeroSilk(heroIdx + 1, true));
  document.getElementById('heroAddBtn').addEventListener('click', () => {
    const s = DATA.heroSilks[heroIdx];
    addToBag({ id: s.id, name: s.name, price: s.price, warp: s.warp, weft: s.weft, meta: s.kind });
  });
  heroWishBtn.addEventListener('click', () => {
    const s = DATA.heroSilks[heroIdx];
    toggleWishlist({ id: s.id, name: s.name, price: s.price, warp: s.warp, weft: s.weft, meta: s.kind });
  });

  // Auto-cycle hero silks gently until user interacts
  setInterval(() => {
    if (!heroUserInteracted && !document.hidden && openingClosed) {
      selectHeroSilk(heroIdx + 1, false);
    }
  }, 5500);

  stage.register(document.getElementById('hero'), document.getElementById('heroCanvas'), (ctx, w, h, time, px, py) => {
    if (wipeProgress < 1) {
      wipeProgress = Math.min(1, wipeProgress + 0.035);
    }
    const curr = DATA.heroSilks[heroIdx];
    const prev = DATA.heroSilks[prevHeroIdx];

    if (wipeProgress < 1) {
      const splitX = w * (1 - Math.pow(1 - wipeProgress, 3));
      Engine.drawSilkCloth(ctx, w, h, { ...prev, time, pointerX: px, pointerY: py, clipXStart: splitX, clipXEnd: w });
      Engine.drawSilkCloth(ctx, w, h, { ...curr, time, pointerX: px, pointerY: py, clipXStart: 0, clipXEnd: splitX });
      // Rolling fold crest highlight along splitX
      const grad = ctx.createLinearGradient(splitX - 45, 0, splitX + 45, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.45, 'rgba(255,238,195,0.42)');
      grad.addColorStop(0.6, 'rgba(10,4,8,0.52)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(splitX - 45, 0, 90, h);
    } else {
      Engine.drawSilkCloth(ctx, w, h, { ...curr, time, pointerX: px, pointerY: py });
    }
  });

  // =========================================================
  // 2. SIX MOODS: TEMPLE ARCHES WITH PARTING SILK CURTAINS
  // =========================================================
  const moodsGrid = document.getElementById('moodsGrid');
  let openMoodIdx = 3; // Festive Radiance open initially

  function renderMoods() {
    moodsGrid.innerHTML = DATA.moods
      .map((m, i) => {
        const curtainBg = `repeating-linear-gradient(90deg, ${m.warp} 0px, ${m.weft} 14px, ${m.zari} 17px, ${m.warp} 28px)`;
        return `
        <article class="mood-arch-card ${i === openMoodIdx ? 'is-open' : ''}" data-mood="${i}" tabindex="0">
          <div class="mood-arch-frame">
            <div class="mood-inner" style="background:${m.bg};">
              <div class="mood-inner-figure">${Engine.createSareeFigureSVG(m.warp, m.weft, m.zari)}</div>
              <p class="mood-caption">${m.caption}</p>
              <a href="${m.target}" class="pill-btn pill-btn--white mood-step-btn">Step inside <span class="pill-circle">→</span></a>
            </div>
            <div class="mood-curtain mood-curtain--left" style="background:${curtainBg};background-size:100% 100%;"></div>
            <div class="mood-curtain mood-curtain--right" style="background:${curtainBg};background-size:100% 100%;"></div>
          </div>
          <div class="mood-label">${m.title}</div>
        </article>`;
      })
      .join('');

    moodsGrid.querySelectorAll('.mood-arch-card').forEach((card) => {
      const idx = Number(card.dataset.mood);
      const openThis = () => {
        if (openMoodIdx === idx) return;
        openMoodIdx = idx;
        moodsGrid.querySelectorAll('.mood-arch-card').forEach((c, j) => c.classList.toggle('is-open', j === openMoodIdx));
      };
      card.addEventListener('mouseenter', openThis);
      card.addEventListener('click', openThis);
      card.addEventListener('focus', openThis);
    });
  }
  renderMoods();

  // =========================================================
  // 3. TRY THE LOOK: LINE-UP + PIECE FOCUS + 10% BUNDLE
  // =========================================================
  let lookIdx = 0;
  const lookLineup = document.getElementById('lookLineup');
  const lookPiecesGrid = document.getElementById('lookPiecesGrid');
  const lookZoomDot = document.getElementById('lookZoomDot');

  const lookPersonEls = DATA.looks.map((look, i) => {
    const el = document.createElement('div');
    el.className = 'look-person';
    el.innerHTML = Engine.createSareeFigureSVG(look.warp, look.weft, look.zari);
    el.addEventListener('click', () => {
      lookIdx = i;
      updateLookStage();
    });
    lookLineup.appendChild(el);
    return el;
  });

  function updateLookStage() {
    const len = DATA.looks.length;
    lookPersonEls.forEach((el, i) => {
      let d = i - lookIdx;
      if (d > len / 2) d -= len;
      if (d < -len / 2) d += len;
      const absD = Math.abs(d);
      const tx = d * 155;
      const scale = Math.max(0.55, 1.06 - absD * 0.22);
      const opacity = absD > 2 ? 0 : Math.max(0.25, 1 - absD * 0.34);
      el.style.transform = `translateX(${tx}px) translateY(${absD * 14}px) scale(${scale})`;
      el.style.opacity = opacity;
      el.style.zIndex = 5 - Math.round(absD);
      el.style.filter = absD === 0 ? 'none' : `blur(${absD * 1.4}px)`;
    });

    const look = DATA.looks[lookIdx];
    document.getElementById('lookName').textContent = look.name;
    document.getElementById('lookOccasion').textContent = look.occasion;

    const rawTotal = look.pieces.reduce((s, p) => s + p.price, 0);
    const discounted = Math.round(rawTotal * 0.9);
    document.getElementById('lookBundlePrice').innerHTML = `${formatINR(discounted)} <s>${formatINR(rawTotal)}</s>`;

    lookPiecesGrid.innerHTML = look.pieces
      .map(
        (p, pi) => `
      <button type="button" class="look-piece-btn" data-piece="${pi}">
        <div class="look-piece-cat">${p.category}</div>
        <div class="look-piece-name">${p.name}</div>
        <div class="look-piece-price">${formatINR(p.price)}</div>
      </button>`
      )
      .join('');

    lookPiecesGrid.querySelectorAll('.look-piece-btn').forEach((btn) => {
      const pi = Number(btn.dataset.piece);
      const piece = look.pieces[pi];
      const focusPiece = () => {
        lookPiecesGrid.classList.add('has-focus');
        lookPiecesGrid.querySelectorAll('.look-piece-btn').forEach((b) => b.classList.remove('is-focused'));
        btn.classList.add('is-focused');
        lookZoomDot.style.left = piece.zone.x + '%';
        lookZoomDot.style.top = piece.zone.y + '%';
        lookZoomDot.classList.add('is-visible');
      };
      const clearFocus = () => {
        lookPiecesGrid.classList.remove('has-focus');
        btn.classList.remove('is-focused');
        lookZoomDot.classList.remove('is-visible');
      };
      btn.addEventListener('mouseenter', focusPiece);
      btn.addEventListener('mouseleave', clearFocus);
      btn.addEventListener('click', () => {
        addToBag({
          id: `${look.id}-${pi}`,
          name: piece.name,
          price: piece.price,
          warp: look.warp,
          weft: look.weft,
          meta: `${look.name} · ${piece.category}`
        });
      });
    });
  }

  document.getElementById('lookPrev').addEventListener('click', () => {
    lookIdx = (lookIdx - 1 + DATA.looks.length) % DATA.looks.length;
    updateLookStage();
  });
  document.getElementById('lookNext').addEventListener('click', () => {
    lookIdx = (lookIdx + 1) % DATA.looks.length;
    updateLookStage();
  });
  document.getElementById('addFullLookBtn').addEventListener('click', () => {
    const look = DATA.looks[lookIdx];
    const discounted = Math.round(look.pieces.reduce((s, p) => s + p.price, 0) * 0.9);
    addToBag({
      id: `${look.id}-full`,
      name: `${look.name} — Full 6-Piece Look`,
      price: discounted,
      warp: look.warp,
      weft: look.weft,
      meta: '10% Bundle Savings'
    });
  });
  updateLookStage();

  // =========================================================
  // 4. ONE ENDLESS SAREE (THE MUSE THEATRE)
  // =========================================================
  let museOffset = 0;
  let museVel = 0;
  let museDragging = false;
  let museLastX = 0;
  let activeMuseIdx = 0;

  const museWrap = document.getElementById('museCanvasWrap');
  museWrap.addEventListener('pointerdown', (e) => {
    museDragging = true;
    museLastX = e.clientX;
  });
  window.addEventListener('pointermove', (e) => {
    if (!museDragging) return;
    const dx = e.clientX - museLastX;
    museLastX = e.clientX;
    museOffset -= dx * 0.004;
    museVel = -dx * 0.0015;
  });
  window.addEventListener('pointerup', () => (museDragging = false));

  document.getElementById('musePrev').addEventListener('click', () => (museVel -= 0.05));
  document.getElementById('museNext').addEventListener('click', () => (museVel += 0.05));
  document.getElementById('museAddBtn').addEventListener('click', () => {
    const p = DATA.musePanels[activeMuseIdx];
    addToBag({ id: p.id, name: p.name, price: p.price, warp: p.hue, weft: '#26080f', meta: 'The Muse Archive' });
  });

  stage.register(document.getElementById('muse'), document.getElementById('museCanvas'), (ctx, w, h, time) => {
    if (!museDragging) {
      museOffset += 0.0035 + museVel;
      museVel *= 0.94;
    }

    ctx.clearRect(0, 0, w, h);

    // Draw curving continuous wine-red silk ribbon across the dark theatre
    const panels = DATA.musePanels;
    const total = panels.length;
    const centerY = h * 0.52;

    // Ribbon backdrop wave
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const u = x / w;
      const y = centerY + Math.sin(u * Math.PI * 2.2 + time * 0.7) * (h * 0.14) - 82;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = w; x >= 0; x -= 12) {
      const u = x / w;
      const y = centerY + Math.sin(u * Math.PI * 2.2 + time * 0.7) * (h * 0.14) + 82;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const ribGrad = ctx.createLinearGradient(0, 0, w, 0);
    ribGrad.addColorStop(0, '#360710');
    ribGrad.addColorStop(0.5, '#8e1b2c');
    ribGrad.addColorStop(1, '#360710');
    ctx.fillStyle = ribGrad;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#e2b65c';
    ctx.stroke();
    ctx.restore();

    // Draw woven panels gliding along the curve
    let closestIdx = 0;
    let closestDist = 999;

    for (let i = 0; i < total; i++) {
      let rel = ((i - museOffset) % total + total) % total;
      if (rel > total / 2) rel -= total;
      const norm = rel / 3.2; // -1..1 visible span
      if (Math.abs(norm) > 1.25) continue;

      const x = w * 0.5 + norm * (w * 0.42);
      const y = centerY + Math.sin((x / w) * Math.PI * 2.2 + time * 0.7) * (h * 0.14);
      const scale = Math.max(0.58, 1.15 - Math.abs(norm) * 0.52);
      const pw = 170 * scale;
      const ph = 220 * scale;

      if (Math.abs(norm) < closestDist) {
        closestDist = Math.abs(norm);
        closestIdx = i;
      }

      const p = panels[i];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(norm * 0.14);

      const cardGrad = ctx.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
      cardGrad.addColorStop(0, p.hue);
      cardGrad.addColorStop(1, '#1c070b');
      ctx.fillStyle = cardGrad;
      ctx.strokeStyle = Math.abs(norm) < 0.2 ? '#fae19c' : 'rgba(226,182,92,0.5)';
      ctx.lineWidth = Math.abs(norm) < 0.2 ? 3 : 1.5;

      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 14);
      ctx.fill();
      ctx.stroke();

      // Gold woven motif inside panel
      ctx.fillStyle = 'rgba(250, 225, 156, 0.28)';
      ctx.beginPath();
      ctx.arc(0, -18 * scale, 34 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff5e4';
      ctx.font = `700 ${Math.round(13 * scale)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.name, 0, ph * 0.3);
      ctx.fillStyle = '#e2b65c';
      ctx.font = `600 ${Math.round(11 * scale)}px Inter, sans-serif`;
      ctx.fillText(formatINR(p.price), 0, ph * 0.41);
      ctx.restore();
    }

    if (closestIdx !== activeMuseIdx) {
      activeMuseIdx = closestIdx;
      const ap = panels[activeMuseIdx];
      document.getElementById('musePanelName').textContent = ap.name;
      document.getElementById('musePanelNote').textContent = ap.note;
      document.getElementById('musePanelPrice').textContent = formatINR(ap.price);
    }
  });

  // =========================================================
  // 5. FIND YOUR FOREVER SAREE (ARC + FILTERS)
  // =========================================================
  const filterState = { kind: 'All', color: 'All' };
  let filteredSarees = [...DATA.allSarees];
  let arcIdx = 0;

  const filterBar = document.getElementById('filterBar');
  const arcStage = document.getElementById('arcStage');
  const kinds = ['All', 'Kanjivaram', 'Banarasi', 'Tissue', 'Bridal'];
  const colors = ['All', 'Red', 'Pink', 'Gold', 'Green', 'Blue', 'Purple'];

  function renderFilters() {
    filterBar.innerHTML = `
      <div class="filter-group">
        ${kinds
          .map(
            (k) =>
              `<button type="button" class="filter-chip ${filterState.kind === k ? 'is-active' : ''}" data-f-kind="${k}">${k}</button>`
          )
          .join('')}
      </div>
      <div class="filter-group">
        ${colors
          .map((c) => {
            const count = DATA.allSarees.filter(
              (s) => (filterState.kind === 'All' || s.kind === filterState.kind) && (c === 'All' || s.color === c)
            ).length;
            return `<button type="button" class="filter-chip ${filterState.color === c ? 'is-active' : ''}" data-f-color="${c}" ${
              count === 0 ? 'disabled' : ''
            }>${c}</button>`;
          })
          .join('')}
      </div>
    `;

    filterBar.querySelectorAll('[data-f-kind]').forEach((b) => {
      b.addEventListener('click', () => {
        filterState.kind = b.dataset.fKind;
        applyFilters();
      });
    });
    filterBar.querySelectorAll('[data-f-color]').forEach((b) => {
      b.addEventListener('click', () => {
        filterState.color = b.dataset.fColor;
        applyFilters();
      });
    });
  }

  function applyFilters() {
    filteredSarees = DATA.allSarees.filter(
      (s) =>
        (filterState.kind === 'All' || s.kind === filterState.kind) &&
        (filterState.color === 'All' || s.color === filterState.color)
    );
    arcIdx = 0;
    document.getElementById('arcCountNote').textContent = `Showing ${filteredSarees.length} handwoven silks.`;
    renderFilters();
    renderArcCards();
  }

  function renderArcCards() {
    arcStage.innerHTML = filteredSarees
      .map(
        (s, i) => `
      <article class="arc-card" data-arc-i="${i}" style="background:linear-gradient(150deg, ${s.warp} 0%, ${s.weft} 100%);">
        <div class="arc-card-halo"></div>
        <div class="arc-card-figure">${Engine.createSareeFigureSVG(s.warp, s.weft, s.zari)}</div>
        <div class="arc-card-meta">
          <h4>${s.name}</h4>
          <p>${s.kind} · ${formatINR(s.price)}</p>
          <div class="arc-card-actions">
            <button type="button" class="mini-add-btn" data-arc-add="${i}">+ Bag</button>
            <button type="button" class="mini-add-btn" data-arc-wish="${i}">♡</button>
          </div>
        </div>
      </article>`
      )
      .join('');

    arcStage.querySelectorAll('.arc-card').forEach((card) => {
      const i = Number(card.dataset.arcI);
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        arcIdx = i;
        layoutArc();
      });
    });

    arcStage.querySelectorAll('[data-arc-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = filteredSarees[Number(btn.dataset.arcAdd)];
        addToBag({ id: s.id, name: s.name, price: s.price, warp: s.warp, weft: s.weft, meta: s.kind });
      });
    });

    arcStage.querySelectorAll('[data-arc-wish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = filteredSarees[Number(btn.dataset.arcWish)];
        toggleWishlist({ id: s.id, name: s.name, price: s.price, warp: s.warp, weft: s.weft, meta: s.kind });
      });
    });

    layoutArc();
  }

  function layoutArc() {
    const cards = arcStage.querySelectorAll('.arc-card');
    const len = filteredSarees.length;
    if (!len) return;
    cards.forEach((card, i) => {
      let d = i - arcIdx;
      if (len > 4) {
        if (d > len / 2) d -= len;
        if (d < -len / 2) d += len;
      }
      const absD = Math.abs(d);
      const x = d * 215;
      const y = absD * absD * 18;
      const rot = d * 6.5;
      const scale = Math.max(0.76, 1.04 - absD * 0.08);
      card.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`;
      card.style.opacity = absD > 3 ? 0 : 1;
      card.style.pointerEvents = absD > 3 ? 'none' : 'auto';
      card.style.zIndex = 20 - Math.round(absD);
      card.classList.toggle('is-center', d === 0);
    });
  }

  document.getElementById('arcPrev').addEventListener('click', () => {
    if (!filteredSarees.length) return;
    arcIdx = (arcIdx - 1 + filteredSarees.length) % filteredSarees.length;
    layoutArc();
  });
  document.getElementById('arcNext').addEventListener('click', () => {
    if (!filteredSarees.length) return;
    arcIdx = (arcIdx + 1) % filteredSarees.length;
    layoutArc();
  });
  applyFilters();

  // =========================================================
  // 6. THE RACK: SWINGING HANGERS ON A BRASS RAIL
  // =========================================================
  let rackCat = 'All';
  let rackList = [...DATA.rackItems];
  let rackAngles = [];
  let rackVels = [];
  let selectedRackItem = null;
  let selectedRackSize = '';

  const rackDrawer = document.getElementById('rackDrawer');
  const rackTabs = document.getElementById('rackTabs');
  const rackCats = ['All', 'Sarees', 'Blouses', 'Dupattas'];

  function setRackCategory(cat) {
    rackCat = cat;
    rackList = cat === 'All' ? [...DATA.rackItems] : DATA.rackItems.filter((r) => r.category === cat);
    rackAngles = rackList.map(() => (Math.random() - 0.5) * 0.35);
    rackVels = rackList.map(() => 0);
    rackTabs.innerHTML = rackCats
      .map((c) => `<button type="button" class="filter-chip ${rackCat === c ? 'is-active' : ''}" data-rc="${c}">${c}</button>`)
      .join('');
    rackTabs.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => setRackCategory(b.dataset.rc)));
  }
  setRackCategory('All');

  function openRackDetail(item) {
    selectedRackItem = item;
    selectedRackSize = item.sizes[0];
    document.getElementById('rackItemCat').textContent = item.category;
    document.getElementById('rackItemName').textContent = item.name;
    document.getElementById('rackItemPrice').textContent = formatINR(item.price);
    document.getElementById('rackPreviewSwatch').style.background = `linear-gradient(135deg, ${item.warp}, ${item.weft})`;
    const sizeRow = document.getElementById('rackSizeRow');
    sizeRow.innerHTML = item.sizes
      .map((sz, i) => `<button type="button" class="size-pill ${i === 0 ? 'is-active' : ''}" data-sz="${sz}">${sz}</button>`)
      .join('');
    sizeRow.querySelectorAll('.size-pill').forEach((b) => {
      b.addEventListener('click', () => {
        selectedRackSize = b.dataset.sz;
        sizeRow.querySelectorAll('.size-pill').forEach((x) => x.classList.remove('is-active'));
        b.classList.add('is-active');
      });
    });
    rackDrawer.classList.add('is-open');
  }

  document.getElementById('rackCloseBtn').addEventListener('click', () => rackDrawer.classList.remove('is-open'));
  document.getElementById('rackAddBtn').addEventListener('click', () => {
    if (!selectedRackItem) return;
    addToBag({
      id: `${selectedRackItem.id}-${selectedRackSize}`,
      name: selectedRackItem.name,
      price: selectedRackItem.price,
      warp: selectedRackItem.warp,
      weft: selectedRackItem.weft,
      meta: `${selectedRackItem.category} · ${selectedRackSize}`
    });
  });

  const rackCanvas = document.getElementById('rackCanvas');
  let rackPointerPrevX = 0.5;
  rackCanvas.addEventListener('click', (e) => {
    const rect = rackCanvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const spacing = rect.width / (rackList.length + 1);
    const idx = Math.max(0, Math.min(rackList.length - 1, Math.round(cx / spacing) - 1));
    if (rackList[idx]) openRackDetail(rackList[idx]);
  });

  stage.register(document.getElementById('the-rack'), rackCanvas, (ctx, w, h, time, px) => {
    ctx.clearRect(0, 0, w, h);

    // Brass rail across top
    const railY = 58;
    const railGrad = ctx.createLinearGradient(0, railY - 6, 0, railY + 6);
    railGrad.addColorStop(0, '#f5d782');
    railGrad.addColorStop(0.5, '#b8862f');
    railGrad.addColorStop(1, '#6e4c11');
    ctx.fillStyle = railGrad;
    ctx.fillRect(0, railY - 5, w, 10);

    const n = rackList.length;
    const spacing = w / (n + 1);
    const ptrDelta = px - rackPointerPrevX;
    rackPointerPrevX = px;

    for (let i = 0; i < n; i++) {
      const hx = spacing * (i + 1);
      const u = hx / w;
      if (Math.abs(u - px) < 0.07) {
        rackVels[i] += ptrDelta * 1.4;
      }
      // Spring + air damping + subtle neighbour coupling
      rackVels[i] += -rackAngles[i] * 0.045;
      if (i > 0) rackVels[i] += (rackAngles[i - 1] - rackAngles[i]) * 0.008;
      if (i < n - 1) rackVels[i] += (rackAngles[i + 1] - rackAngles[i]) * 0.008;
      rackVels[i] *= 0.93;
      rackAngles[i] += rackVels[i];

      const item = rackList[i];
      const clothW = Math.min(72, spacing * 0.78);
      const clothH = Math.min(230, h - 120);

      ctx.save();
      ctx.translate(hx, railY);
      ctx.rotate(rackAngles[i] + Math.sin(time * 1.3 + i) * 0.015);

      // Hook & wooden hanger
      ctx.strokeStyle = '#8f651d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 22);
      ctx.stroke();

      ctx.fillStyle = '#734222';
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(-clothW * 0.56, 38);
      ctx.lineTo(clothW * 0.56, 38);
      ctx.closePath();
      ctx.fill();

      // Hanging folded silk cloth
      const cGrad = ctx.createLinearGradient(-clothW / 2, 38, clothW / 2, 38 + clothH);
      cGrad.addColorStop(0, item.warp);
      cGrad.addColorStop(1, item.weft);
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.roundRect(-clothW / 2, 38, clothW, clothH, [4, 4, 10, 10]);
      ctx.fill();

      // Gold zari border stripe
      ctx.fillStyle = item.zari;
      ctx.fillRect(-clothW / 2, 38 + clothH - 22, clothW, 12);
      ctx.restore();
    }
  });

  // =========================================================
  // 7. SILK, IN MOTION (REELS STRIP + STORY MODAL)
  // =========================================================
  let reelIdx = 2;
  const reelsStrip = document.getElementById('reelsStrip');
  const reelModal = document.getElementById('reelModal');

  function renderReels() {
    reelsStrip.innerHTML = DATA.reels
      .map(
        (r, i) => `
      <article class="reel-card ${i === reelIdx ? 'is-center' : ''}" data-reel="${i}"
        style="background:linear-gradient(155deg, ${r.warp} 0%, ${r.weft} 100%);">
        <div style="position:absolute;inset:14% 12%;">${Engine.createSareeFigureSVG(r.warp, r.weft, r.zari)}</div>
        <div class="reel-card-overlay">
          <span class="reel-play-badge">▶ ${r.duration}</span>
          <div>
            <div style="font-size:16px;font-weight:800;">${r.title}</div>
            <div style="font-size:12px;color:var(--gold-light);">${r.saree}</div>
          </div>
        </div>
      </article>`
      )
      .join('');

    reelsStrip.querySelectorAll('.reel-card').forEach((card) => {
      const i = Number(card.dataset.reel);
      card.addEventListener('click', () => {
        if (i === reelIdx) openReelModal(i);
        else {
          reelIdx = i;
          renderReels();
        }
      });
    });
  }

  function openReelModal(idx) {
    reelIdx = ((idx % DATA.reels.length) + DATA.reels.length) % DATA.reels.length;
    const r = DATA.reels[reelIdx];
    const player = document.getElementById('reelPlayer');
    player.style.background = `linear-gradient(160deg, ${r.warp} 0%, ${r.weft} 100%)`;
    document.getElementById('reelModalTitle').textContent = r.title;
    document.getElementById('reelModalSaree').textContent = `${r.saree} · ${formatINR(r.price)}`;
    document.getElementById('reelModalStory').textContent = r.story;
    document.getElementById('reelModalVisual').innerHTML = Engine.createSareeFigureSVG(r.warp, r.weft, r.zari);
    document.getElementById('reelProgressRow').innerHTML = DATA.reels
      .map((_, i) => `<div class="reel-progress-seg ${i <= reelIdx ? 'done' : ''}"><span></span></div>`)
      .join('');
    reelModal.classList.add('is-open');
    renderReels();
  }

  document.getElementById('reelPrev').addEventListener('click', () => {
    reelIdx = (reelIdx - 1 + DATA.reels.length) % DATA.reels.length;
    renderReels();
  });
  document.getElementById('reelNext').addEventListener('click', () => {
    reelIdx = (reelIdx + 1) % DATA.reels.length;
    renderReels();
  });
  document.getElementById('reelCloseBtn').addEventListener('click', () => reelModal.classList.remove('is-open'));
  document.getElementById('reelModalPrev').addEventListener('click', () => openReelModal(reelIdx - 1));
  document.getElementById('reelModalNext').addEventListener('click', () => openReelModal(reelIdx + 1));
  document.getElementById('reelModalAdd').addEventListener('click', () => {
    const r = DATA.reels[reelIdx];
    addToBag({ id: r.id, name: r.saree, price: r.price, warp: r.warp, weft: r.weft, meta: 'Featured in Reel' });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      reelModal.classList.remove('is-open');
      closeDrawers();
    }
  });
  renderReels();

  // =========================================================
  // 8. THE BRIDAL COLLECTION (ONE FLAME, SEVEN BRASS LAMPS)
  // =========================================================
  const litLamps = new Set();
  let currentBrideIdx = -1;
  const bridalLampsRow = document.getElementById('bridalLampsRow');
  const bridalArchGlow = document.getElementById('bridalArchGlow');
  const bridalFigure = document.getElementById('bridalFigure');
  const bridalAddBtn = document.getElementById('bridalAddBtn');

  function lightLamp(idx) {
    litLamps.add(idx);
    currentBrideIdx = idx;
    const b = DATA.bridalLamps[idx];
    bridalArchGlow.classList.add('is-lit');
    bridalArchGlow.style.background = `radial-gradient(circle at 50% 35%, ${b.warp}, #140709 80%)`;
    bridalFigure.innerHTML = Engine.createSareeFigureSVG(b.warp, b.weft, b.zari);
    document.getElementById('bridalLampTag').textContent = `${b.lamp} · Lit`;
    document.getElementById('bridalName').textContent = b.name;
    document.getElementById('bridalDesc').textContent = b.desc;
    document.getElementById('bridalPrice').textContent = formatINR(b.price);
    bridalAddBtn.style.display = 'inline-flex';
    document.getElementById('bridalCounter').textContent = `${litLamps.size} of ${DATA.bridalLamps.length} lamps lit`;

    bridalLampsRow.querySelectorAll('.lamp-btn').forEach((btn, i) => {
      btn.classList.toggle('is-lit', litLamps.has(i));
    });
  }

  bridalLampsRow.innerHTML = DATA.bridalLamps
    .map(
      (b, i) => `
    <button type="button" class="lamp-btn" data-lamp="${i}">
      <span class="lamp-flame"></span>
      <span>${b.lamp}</span>
    </button>`
    )
    .join('');

  bridalLampsRow.querySelectorAll('.lamp-btn').forEach((btn) => {
    const idx = Number(btn.dataset.lamp);
    btn.addEventListener('mouseenter', () => lightLamp(idx));
    btn.addEventListener('click', () => lightLamp(idx));
  });

  bridalAddBtn.addEventListener('click', () => {
    if (currentBrideIdx < 0) return;
    const b = DATA.bridalLamps[currentBrideIdx];
    addToBag({ id: b.id, name: b.name, price: b.price, warp: b.warp, weft: b.weft, meta: 'Bridal Collection' });
  });

  // Floating marigold petals + carried pointer flame
  const petals = Array.from({ length: 24 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 3 + Math.random() * 4,
    vy: 0.0008 + Math.random() * 0.0014,
    phase: Math.random() * Math.PI * 2
  }));

  stage.register(document.getElementById('bridal'), document.getElementById('bridalCanvas'), (ctx, w, h, time, px, py) => {
    ctx.clearRect(0, 0, w, h);

    // Warm radial glow from carried flame
    const fx = px * w;
    const fy = py * h;
    const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, 220);
    glow.addColorStop(0, 'rgba(255, 222, 130, 0.36)');
    glow.addColorStop(0.4, 'rgba(230, 128, 32, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Falling marigold petals
    petals.forEach((p) => {
      p.y = (p.y + p.vy) % 1;
      const x = (p.x + Math.sin(time + p.phase) * 0.015) * w;
      const y = p.y * h;
      ctx.fillStyle = 'rgba(240, 152, 24, 0.55)';
      ctx.beginPath();
      ctx.ellipse(x, y, p.r, p.r * 0.55, time + p.phase, 0, Math.PI * 2);
      ctx.fill();
    });

    // Small flame tip at pointer
    ctx.fillStyle = '#fff3c2';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 5, 9 + Math.sin(time * 14) * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // =========================================================
  // 9. THE LOOM: ROW-MEMORY WEAVING STUDIO
  // =========================================================
  const loomSlots = ['Border', 'Body', 'Pallu'];
  let activeLoomSlot = 0;
  const chosenSilks = [DATA.loomSilks[0], DATA.loomSilks[1], DATA.loomSilks[6]];
  const wovenRows = Array.from({ length: 42 }, () => ({
    border: chosenSilks[0],
    body: chosenSilks[1],
    pallu: chosenSilks[2]
  }));
  let shuttleX = 0.2;
  let shuttleDir = 1;

  const loomStepPills = document.getElementById('loomStepPills');
  const loomSwatches = document.getElementById('loomSwatches');

  function updateLoomUI() {
    loomStepPills.innerHTML = loomSlots
      .map(
        (label, i) => `
      <button type="button" class="loom-step-pill ${activeLoomSlot === i ? 'is-active' : ''}" data-slot="${i}">
        <span>${i + 1}. ${label}</span>
        <strong>${chosenSilks[i].name}</strong>
      </button>`
      )
      .join('');

    loomStepPills.querySelectorAll('.loom-step-pill').forEach((b) => {
      b.addEventListener('click', () => {
        activeLoomSlot = Number(b.dataset.slot);
        updateLoomUI();
      });
    });

    const raw = chosenSilks.reduce((s, x) => s + x.price, 0);
    document.getElementById('loomTotalPrice').textContent = formatINR(Math.round(raw * 0.9));
  }

  loomSwatches.innerHTML = DATA.loomSilks
    .map(
      (s, i) => `
    <button type="button" class="loom-swatch-btn" data-ls="${i}">
      <span class="loom-swatch-chip" style="background:linear-gradient(135deg,${s.warp},${s.weft});"></span>
      <span>${s.name}</span>
    </button>`
    )
    .join('');

  loomSwatches.querySelectorAll('.loom-swatch-btn').forEach((b) => {
    b.addEventListener('click', () => {
      chosenSilks[activeLoomSlot] = DATA.loomSilks[Number(b.dataset.ls)];
      // Weave 5 fresh rows immediately so the visitor sees the new colour start at the reed
      for (let k = 0; k < 5; k++) {
        wovenRows.unshift({ border: chosenSilks[0], body: chosenSilks[1], pallu: chosenSilks[2] });
        wovenRows.pop();
      }
      activeLoomSlot = (activeLoomSlot + 1) % 3;
      updateLoomUI();
    });
  });

  document.getElementById('loomResetBtn').addEventListener('click', () => {
    chosenSilks[0] = DATA.loomSilks[2];
    chosenSilks[1] = DATA.loomSilks[3];
    chosenSilks[2] = DATA.loomSilks[0];
    activeLoomSlot = 0;
    updateLoomUI();
    showToast('Loom threads reset — pick your three silks');
  });

  document.getElementById('loomAddBtn').addEventListener('click', () => {
    const raw = chosenSilks.reduce((s, x) => s + x.price, 0);
    const price = Math.round(raw * 0.9);
    addToBag({
      id: `loom-${chosenSilks.map((x) => x.id).join('-')}`,
      name: `Bespoke Loom: ${chosenSilks[1].name} & ${chosenSilks[0].name}`,
      price,
      warp: chosenSilks[1].warp,
      weft: chosenSilks[0].warp,
      meta: `Border: ${chosenSilks[0].name} · Pallu: ${chosenSilks[2].name}`
    });
  });
  updateLoomUI();

  stage.register(document.getElementById('the-loom'), document.getElementById('loomCanvas'), (ctx, w, h, time) => {
    ctx.clearRect(0, 0, w, h);

    // Move shuttle & add new woven rows at the weaving edge
    shuttleX += shuttleDir * 0.028;
    if (shuttleX > 0.85 || shuttleX < 0.15) {
      shuttleDir *= -1;
      wovenRows.unshift({ border: chosenSilks[0], body: chosenSilks[1], pallu: chosenSilks[2] });
      wovenRows.pop();
    }

    const loomLeft = w * 0.14;
    const loomRight = w * 0.86;
    const loomW = loomRight - loomLeft;
    const edgeY = h * 0.36;

    // Warp threads running back into the loom room
    ctx.strokeStyle = 'rgba(184, 134, 47, 0.36)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 28; i++) {
      const x1 = loomLeft + (loomW * i) / 28;
      const x0 = w * 0.5 + (x1 - w * 0.5) * 0.62;
      ctx.beginPath();
      ctx.moveTo(x0, 18);
      ctx.lineTo(x1, edgeY);
      ctx.stroke();
    }

    // Wooden reed bar
    ctx.fillStyle = '#5c3419';
    ctx.fillRect(loomLeft - 24, edgeY - 12, loomW + 48, 14);

    // Wooden shuttle flying across
    const sx = w * shuttleX;
    ctx.fillStyle = '#8f4d21';
    ctx.beginPath();
    ctx.ellipse(sx, edgeY - 18, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Woven cloth hanging down row by row (each row remembers its own silks)
    const rowH = (h - edgeY - 26) / wovenRows.length;
    const borderW = loomW * 0.16;
    wovenRows.forEach((row, idx) => {
      const y = edgeY + 2 + idx * rowH;
      const isPalluBand = idx % 14 < 3;

      // Left & right borders
      ctx.fillStyle = row.border.warp;
      ctx.fillRect(loomLeft, y, borderW, rowH + 0.8);
      ctx.fillRect(loomRight - borderW, y, borderW, rowH + 0.8);

      // Gold zari pinstripe inside border
      ctx.fillStyle = row.border.zari;
      ctx.fillRect(loomLeft + borderW - 4, y, 3, rowH + 0.8);
      ctx.fillRect(loomRight - borderW + 1, y, 3, rowH + 0.8);

      // Body or Pallu motif band
      ctx.fillStyle = isPalluBand ? row.pallu.warp : row.body.warp;
      ctx.fillRect(loomLeft + borderW, y, loomW - borderW * 2, rowH + 0.8);
    });

    // Front wooden beam
    ctx.fillStyle = '#472510';
    ctx.fillRect(loomLeft - 32, h - 24, loomW + 64, 16);
  });

  // =========================================================
  // 10. FOOTER: THE LAST SILK
  // =========================================================
  stage.register(document.getElementById('footer'), document.getElementById('footerCanvas'), (ctx, w, h, time, px, py) => {
    Engine.drawSilkCloth(ctx, w, h, {
      warp: '#8e1b2c',
      weft: '#450812',
      zari: '#e6be63',
      border: '#33050c',
      time: time * 0.85,
      pointerX: px,
      pointerY: py
    });
  });

  document.getElementById('newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('newsletterEmail').value = '';
    showToast('Welcome to the ARUVI loom ledger (demo)');
  });

  // =========================================================
  // BOTTOM JELLY TEXT RIBBON
  // =========================================================
  const jellyTrack = document.getElementById('jellyTrack');
  const repeated = [...DATA.brand.ribbonItems, ...DATA.brand.ribbonItems];
  jellyTrack.innerHTML = repeated.map((t) => `<span>${t}</span>`).join('');
})();
