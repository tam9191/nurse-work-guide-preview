/**
 * ナースの働き方比較ガイド｜UIインタラクション（v2完全TTP版）
 * - 冒頭3問タップ自分事化アンケート（競合4・5 TTP）
 * - スワイプモデル求人票カルーセル操作（競合6 TTP）
 * - 3社比較タブ切替・FAQ開閉・追従バー・1回限り離脱防止モーダル
 */
(function () {
  'use strict';

  function initQuickSurvey() {
    var answers = {};
    var buttons = document.querySelectorAll('.survey-opt-btn');
    var resultBox = document.getElementById('surveyResultBox');
    var resultText = document.getElementById('surveyResultText');
    if (!buttons.length || !resultBox || !resultText) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var q = btn.getAttribute('data-q');
        var val = btn.getAttribute('data-val');
        answers[q] = val;

        document.querySelectorAll('.survey-opt-btn[data-q="' + q + '"]').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        var cond = answers['2'] || '日勤・好条件';
        var work = answers['3'] || '病院以外の職場';
        resultText.textContent = '「' + cond + '」×「' + work + '」の非公開求人が探せる定番3社を下でまとめています！';
        resultBox.hidden = false;
      });
    });
  }

  function initJobCarousel() {
    var track = document.getElementById('jobCarouselTrack');
    var prevBtn = document.getElementById('jobPrevBtn');
    var nextBtn = document.getElementById('jobNextBtn');
    if (!track) return;

    function scrollByCard(dir) {
      var card = track.querySelector('.job-ticket');
      var step = card ? card.getBoundingClientRect().width + 12 : 300;
      track.scrollBy({ left: dir * step, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { scrollByCard(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollByCard(1); });
  }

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

    document.addEventListener('mouseleave', function (e) {
      if (e.clientY <= 4 && window.scrollY > 400) {
        openModalOnce();
      }
    });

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
    initQuickSurvey();
    initJobCarousel();
    initCompareTabs();
    initFaqAccordions();
    initStickyBar();
    initExitModal();
  });
})();
