/**
 * ひるナース｜プログレッシブ・エンハンスメント対応 3問アンケートLP
 * - 初期HTML原則：JSオフ環境では結果エリアが最初から全表示される
 * - JS有効ブラウザでは初期ロード時に結果エリアを折りたたみ、3問回答で自動展開＆スクロール
 * - ASP提携後に officialLogoUrl が設定されれば自動で公式ロゴ画像へ差し替え
 */
(function () {
  'use strict';

  function hydrateOfficialLogos() {
    var cfg = window.NURSE_GUIDE_CONFIG || {};
    var affiliates = cfg.affiliates || {};
    document.querySelectorAll('[data-logo-slot]').forEach(function (slot) {
      var id = slot.getAttribute('data-logo-slot');
      var aff = affiliates[id];
      if (aff && aff.officialLogoUrl) {
        slot.innerHTML =
          '<img src="' +
          aff.officialLogoUrl +
          '" alt="' +
          aff.name +
          ' 公式ロゴ" style="max-height:54px;margin:0 auto;">';
      }
    });
  }

  function initSurveyFlow() {
    var answers = {};
    var buttons = document.querySelectorAll('.survey-opt-btn');
    var progressEl = document.getElementById('surveyProgress');
    var submitBtn = document.getElementById('surveySubmitBtn');
    var skipBtn = document.getElementById('surveySkipBtn');
    var resultArea = document.getElementById('resultArea');
    var resultHeadline = document.getElementById('resultHeadline');
    var stickyBar = document.getElementById('stickyCtaBar');
    if (!buttons.length || !resultArea) return;

    // JS有効な実ブラウザのみ初期折りたたみ（JSオフ・クローラーでは初期HTML全表示を維持）
    resultArea.classList.add('is-collapsed');

    function updateSticky() {
      if (!stickyBar || resultArea.classList.contains('is-collapsed')) return;
      var rect = resultArea.getBoundingClientRect();
      var show = rect.top < 120;
      stickyBar.hidden = !show;
      stickyBar.classList.toggle('is-visible', show);
    }

    function revealResult(shouldScroll) {
      var cond = answers['2'] || '日勤・好条件';
      var work = answers['3'] || '病院以外の職場';
      if (resultHeadline) {
        resultHeadline.innerHTML =
          '<span class="marker">「' + cond + '」×「' + work + '」</span>を<br>叶えたいあなたにおすすめの探し方';
      }
      var wasCollapsed = resultArea.classList.contains('is-collapsed');
      resultArea.classList.remove('is-collapsed');
      if (wasCollapsed && shouldScroll) {
        setTimeout(function () {
          resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
      updateSticky();
    }

    function updateProgress() {
      var answeredCount = Object.keys(answers).length;
      var remain = Math.max(0, 3 - answeredCount);
      if (progressEl) {
        progressEl.textContent =
          remain === 0 ? '3問回答完了！下に結果が開きました' : 'かんたん3問（あと ' + remain + ' 問）';
      }
      if (answeredCount === 3) {
        revealResult(true);
      }
    }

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
        updateProgress();
      });
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        revealResult(true);
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', function () {
        revealResult(true);
      });
    }

    window.addEventListener('scroll', updateSticky, { passive: true });
  }

  function initJobCarousel() {
    var track = document.getElementById('jobCarouselTrack');
    var prevBtn = document.getElementById('jobPrevBtn');
    var nextBtn = document.getElementById('jobNextBtn');
    if (!track) return;

    function scrollByCard(dir) {
      var card = track.querySelector('.job-ticket');
      var step = card ? card.getBoundingClientRect().width + 10 : 280;
      track.scrollBy({ left: dir * step, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { scrollByCard(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollByCard(1); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateOfficialLogos();
    initSurveyFlow();
    initJobCarousel();
  });
})();
