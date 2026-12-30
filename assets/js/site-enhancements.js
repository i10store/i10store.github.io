/* Shared UX additions for i10 Store. Kept separate from product data so it cannot delay catalog rendering. */
(function () {
  'use strict';

  function showNewYearOffer() {
    if (!document.body.classList.contains('cnt-home') || sessionStorage.getItem('i10-newyear-2027-seen')) return;

    var overlay = document.createElement('div');
    overlay.className = 'i10-newyear-overlay';
    overlay.setAttribute('role', 'presentation');
    overlay.innerHTML =
      '<section class="i10-newyear-dialog" role="dialog" aria-modal="true" aria-labelledby="i10-newyear-title" aria-describedby="i10-newyear-detail">' +
      '<button class="i10-newyear-close" type="button" aria-label="Đóng thông báo">×</button>' +
      '<p class="i10-newyear-kicker">Ưu đãi đầu năm</p>' +
      '<h2 id="i10-newyear-title">Chúc mừng năm mới 2027</h2>' +
      '<p class="i10-newyear-discount">Giảm giá lên đến 800.000đ</p>' +
      '<a class="i10-newyear-cta" href="#i10-product">Xem sản phẩm ưu đãi</a>' +
      '<p class="i10-newyear-note">Liên hệ i10 Store để được tư vấn nhanh.</p>' +
      '</section>';

    function closeOffer() {
      sessionStorage.setItem('i10-newyear-2027-seen', '1');
      document.removeEventListener('keydown', onKeydown);
      overlay.remove();
    }
    function onKeydown(event) {
      if (event.key === 'Escape') closeOffer();
    }
    overlay.querySelector('.i10-newyear-close').addEventListener('click', closeOffer);
    overlay.querySelector('.i10-newyear-cta').addEventListener('click', closeOffer);
    overlay.addEventListener('click', function (event) { if (event.target === overlay) closeOffer(); });
    document.addEventListener('keydown', onKeydown);
    document.body.appendChild(overlay);
    overlay.querySelector('.i10-newyear-close').focus();
  }

  function normalizeHomeMetadata() {
    if (!document.body.classList.contains('cnt-home')) return;
    document.title = 'Laptop ThinkPad Mỹ đã qua sử dụng | i10 Store';
    var description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', 'i10 Store chuyên laptop ThinkPad Mỹ đã qua sử dụng: máy văn phòng, X1 Carbon, X1 Yoga và máy trạm. Máy được kiểm tra kỹ, hỗ trợ tư vấn và giao hàng toàn quốc.');
  }

  function initMobileTagSphere() {
    var nav = document.querySelector('.header-nav.animate-dropdown');
    var menu = nav ? nav.querySelector('.navbar-nav.main-menu') : null;
    if (!nav || !menu) return;

    var BASE_TAGS = Array.from(menu.querySelectorAll('li > a')).map(function (a) {
      return { text: a.textContent.trim(), href: a.getAttribute('href') || '#' };
    }).filter(function (t) { return t.text; });

    var EXTRA_MOBILE_TAGS = [
      { text: 'Văn phòng', href: './index.html?filter=vanphong' },
      { text: 'ThinkPad', href: './index.html?filter=thinkpad' },
      { text: 'X1 Yoga', href: './index.html?filter=x1%20yoga' },
      { text: 'Sẵn hàng', href: './index.html?filter=available' },
      { text: 'Tầm 10tr', href: './index.html?filter=gia10' },
      { text: 'Tầm 20tr', href: './index.html?filter=gia20' }
    ];

    var seen = {};
    var tags = [];
    BASE_TAGS.concat(EXTRA_MOBILE_TAGS).forEach(function (t) {
      var key = t.text.toLowerCase();
      if (!seen[key]) {
        seen[key] = true;
        tags.push(t);
      }
    });
    if (tags.length < 4) return;

    var wrap = document.createElement('div');
    wrap.className = 'i10-tag-sphere-wrap';
    wrap.setAttribute('aria-label', 'Danh mục nổi bật dạng quả cầu 3D');

    var sphere = document.createElement('div');
    sphere.className = 'i10-tag-sphere';

    var globe = document.createElement('div');
    globe.className = 'i10-sphere-globe';
    globe.setAttribute('aria-hidden', 'true');
    sphere.appendChild(globe);

    var hint = document.createElement('div');
    hint.className = 'i10-sphere-hint';
    hint.textContent = '↻ Vuốt để xoay cầu danh mục';

    wrap.appendChild(sphere);
    wrap.appendChild(hint);
    nav.appendChild(wrap);

    // Fibonacci sphere points
    var N = tags.length;
    var goldenAngle = Math.PI * (3 - Math.sqrt(5));
    var items = tags.map(function (t, i) {
      var y = 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = goldenAngle * i;

      var el = document.createElement('a');
      el.className = 'i10-sphere-tag';
      el.href = t.href;
      el.textContent = t.text;
      sphere.appendChild(el);

      return {
        el: el,
        x: Math.cos(theta) * r,
        y: y,
        z: Math.sin(theta) * r
      };
    });

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rotX = 0.22;
    var rotY = 0;
    var velX = reduceMotion ? 0 : 0.0022;
    var velY = reduceMotion ? 0 : 0.0065;
    var defaultVelX = velX;
    var defaultVelY = velY;
    var dragging = false;
    var moved = false;
    var lastX = 0;
    var lastY = 0;
    var rafId = null;
    var active = false;

    function getRadius() {
      var w = sphere.clientWidth || 280;
      return Math.min(118, Math.max(94, w * 0.41));
    }

    function renderFrame() {
      if (!active) return;

      if (!dragging && !paused) {
        rotX += velX;
        rotY += velY;
        // Gently ease velocity back toward idle auto-rotation
        velX += (defaultVelX - velX) * 0.025;
        velY += (defaultVelY - velY) * 0.025;
      }

      var cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      var radius = getRadius();
      var perspective = 320;

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        // Rotate around Y
        var x1 = it.x * cosY + it.z * sinY;
        var z1 = -it.x * sinY + it.z * cosY;
        // Rotate around X
        var y2 = it.y * cosX - z1 * sinX;
        var z2 = it.y * sinX + z1 * cosX;

        var px = x1 * radius;
        var py = y2 * radius * 0.86;
        var pz = z2 * radius;
        var scale = perspective / (perspective - pz);
        var depthNorm = (z2 + 1) / 2; // 0 (back) -> 1 (front)
        var alpha = 0.34 + depthNorm * 0.66;
        var blur = depthNorm < 0.38 ? ((0.38 - depthNorm) * 2.8).toFixed(2) : '0';

        it.el.style.transform = 'translate(-50%, -50%) translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) scale(' + (scale * 0.92).toFixed(3) + ')';
        it.el.style.opacity = alpha.toFixed(3);
        it.el.style.zIndex = String(Math.round(depthNorm * 100));
        it.el.style.filter = blur === '0' ? 'none' : 'blur(' + blur + 'px)';
        it.el.style.pointerEvents = depthNorm > 0.16 ? 'auto' : 'none';
      }

      rafId = window.requestAnimationFrame(renderFrame);
    }

    var paused = false;
    function onPointerDown(e) {
      dragging = true;
      paused = true;
      moved = false;
      var pt = e.touches ? e.touches[0] : e;
      lastX = pt.clientX;
      lastY = pt.clientY;
    }

    function onPointerMove(e) {
      if (!dragging) return;
      var pt = e.touches ? e.touches[0] : e;
      var dx = pt.clientX - lastX;
      var dy = pt.clientY - lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      lastX = pt.clientX;
      lastY = pt.clientY;
      velY = dx * 0.008;
      velX = -dy * 0.008;
      rotY += velY;
      rotX += velX;
    }

    function onPointerUp() {
      dragging = false;
      paused = false;
    }

    sphere.addEventListener('pointerdown', onPointerDown, { passive: true });
    sphere.addEventListener('mouseenter', function () { paused = true; });
    sphere.addEventListener('mouseleave', function () { if (!dragging) paused = false; });
    sphere.addEventListener('focusin', function () { paused = true; });
    sphere.addEventListener('focusout', function () { if (!dragging) paused = false; });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    sphere.addEventListener('click', function (e) {
      if (moved) {
        e.preventDefault();
        moved = false;
      }
    }, true);

    function syncMode() {
      var isMobile = window.innerWidth <= 767;
      if (isMobile && !active) {
        active = true;
        nav.classList.add('has-tag-sphere');
        if (!rafId) renderFrame();
      } else if (!isMobile && active) {
        active = false;
        nav.classList.remove('has-tag-sphere');
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    }

    syncMode();
    window.addEventListener('resize', syncMode);
  }

  function initHotOffersTicker() {
    var sidebar2 = document.getElementById('sidebar2');
    var list = sidebar2 ? sidebar2.querySelector('.widget-list') : null;
    if (!sidebar2 || !list || list.children.length < 2) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    var timer = null;
    var interacting = false;

    function rotateNext() {
      if (interacting || document.hidden || window.innerWidth > 767) return;
      var first = list.firstElementChild;
      if (!first) return;
      // Rotate smoothly only when user hasn't scrolled far manually
      if (sidebar2.scrollLeft > 40) return;

      first.classList.add('is-offer-leaving');
      window.setTimeout(function () {
        first.classList.remove('is-offer-leaving');
        list.appendChild(first);
        var nextFirst = list.firstElementChild;
        if (nextFirst) {
          nextFirst.classList.add('is-offer-entering');
          window.setTimeout(function () {
            nextFirst.classList.remove('is-offer-entering');
          }, 320);
        }
      }, 220);
    }

    function start() {
      if (timer) return;
      timer = window.setInterval(rotateNext, 2200);
    }

    sidebar2.addEventListener('pointerdown', function () { interacting = true; }, { passive: true });
    sidebar2.addEventListener('mouseenter', function () { interacting = true; });
    sidebar2.addEventListener('mouseleave', function () { interacting = false; });
    window.addEventListener('pointerup', function () { interacting = false; }, { passive: true });
    window.addEventListener('pointercancel', function () { interacting = false; }, { passive: true });

    start();
  }

  function init() {
    normalizeHomeMetadata();
    showNewYearOffer();
    initMobileTagSphere();
    initHotOffersTicker();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
