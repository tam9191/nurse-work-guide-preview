/**
 * ナースの働き方比較ガイド｜UIインタラクション
 * - 現役勝ち記事LPに実在する自然な操作のみ実装（無限ループ演出なし）
 * - PC（mouseleave）＋スマホ（1回限りpopstate）の両方で控えめな離脱防止モーダルに対応
 */
(function () {
  'use strict';

  function initCompareTabs() {
    var tabButtons = document.querySelectorAll('.compare-tab-btn');
    var panels = document.querySelectorAll('.compare-panel');
    if (!tabButtons.length || !panels.length) return;

    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-tab');
        tabButtons.forEach(function (b) {
          var isActive = b === btn;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          var show = panel.getAttribute('data-panel') === target;
          panel.classList.toggle('is-active', show);
          panel.hidden = !show;
        });
      });
    });
  }

  function initFaqAccordions() {
    var triggers = document.querySelectorAll('.faq-question');
    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var answerId = btn.getAttribute('aria-controls');
        var answer = answerId ? document.getElementById(answerId) : null;
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (answer) {
          answer.hidden = expanded;
        }
      });
    });
  }

  function initStickyBar() {
    var bar = document.getElementById('stickyCtaBar');
    var hero = document.getElementById('heroSection');
    if (!bar || !hero) return;

    function updateVisibility() {
      var rect = hero.getBoundingClientRect();
      var shouldShow = rect.bottom < 80;
      bar.classList.toggle('is-visible', shouldShow);
    }

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();
  }

  function initExitModal() {
    var modal = document.getElementById('exitGuideModal');
    var closeBtn = document.getElementById('exitModalClose');
    var backdrop = document.getElementById('exitModalBackdrop');
    if (!modal) return;

    var shownKey = 'nurse_guide_exit_modal_shown';

    function alreadyShown() {
      try {
        return window.sessionStorage.getItem(shownKey) === '1';
      } catch (e) {
        return false;
      }
    }

    function markShown() {
      try {
        window.sessionStorage.setItem(shownKey, '1');
      } catch (e) {
        // ignore
      }
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = '';
    }

    function openModalOnce() {
      if (alreadyShown()) return;
      markShown();
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    // PC向け：上部離脱意図検知（1回限り）
    document.addEventListener('mouseleave', function (e) {
      if (e.clientY <= 4 && window.scrollY > 400) {
        openModalOnce();
      }
    });

    // スマホ向け：スクロール閲覧後のブラウザバック1回限り検知
    var backArmed = false;
    function armBackOnce() {
      if (backArmed || alreadyShown() || window.scrollY < 450) return;
      backArmed = true;
      try {
        window.history.pushState({ nurseGuideGuard: true }, '', window.location.href);
      } catch (e) {
        // ignore
      }
    }

    window.addEventListener('scroll', armBackOnce, { passive: true });
    window.addEventListener('popstate', function () {
      if (backArmed && !alreadyShown()) {
        openModalOnce();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCompareTabs();
    initFaqAccordions();
    initStickyBar();
    initExitModal();
  });
})();
