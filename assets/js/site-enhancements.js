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
        '<p class="i10-newyear-discount">Giảm trực tiếp 500.000đ</p>' +
        '<p class="i10-newyear-detail" id="i10-newyear-detail">Áp dụng cho tất cả sản phẩm tại i10 Store.</p>' +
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

  function init() {
    normalizeHomeMetadata();
    showNewYearOffer();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
