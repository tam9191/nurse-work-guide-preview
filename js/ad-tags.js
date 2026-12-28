/**
 * 広告クリックID（fbclid / gclid / yclid / utm_* / _fbc / _fbp）保持＆4媒体計測管理
 * 対応媒体：Meta Pixel / Google Ads (gtag) / Yahoo! Ads (ytag) / LINE Tag (_lt)
 * - LP内回遊では全パラメータを sessionStorage に完全保持
 * - 外部ASPリンクへは ASP 仕様を壊さない subIdParam 1本にクリックID・配置・エリアを安全に格納
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'nurse_guide_tracking_v2';
  var TRACK_KEYS = [
    'fbclid',
    'gclid',
    'yclid',
    'gbraid',
    'wbraid',
    'msclkid',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term'
  ];

  function generateEventId(prefix) {
    var rand = Math.random().toString(36).slice(2, 10);
    return (prefix || 'ev') + '_' + Date.now() + '_' + rand;
  }

  function readCookie(name) {
    try {
      var escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var m = document.cookie.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) {
      return '';
    }
  }

  function readSavedParams() {
    try {
      var raw = window.sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function captureUrlParams() {
    var saved = readSavedParams();
    try {
      var search = new URLSearchParams(window.location.search);
      var updated = false;
      TRACK_KEYS.forEach(function (key) {
        var val = search.get(key);
        if (val) {
          saved[key] = val;
          updated = true;
        }
      });
      var fbc = readCookie('_fbc');
      var fbp = readCookie('_fbp');
      if (fbc && saved._fbc !== fbc) {
        saved._fbc = fbc;
        updated = true;
      }
      if (fbp && saved._fbp !== fbp) {
        saved._fbp = fbp;
        updated = true;
      }
      if (!saved.click_session_id) {
        saved.click_session_id = generateEventId('cs');
        updated = true;
      }
      if (updated) {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      }
    } catch (e) {
      // sessionStorage無効環境でも画面動作を止めない
    }
    return saved;
  }

  function buildTrackedUrl(baseUrl, affId, placement, extraArea) {
    var params = readSavedParams();
    var cfg = window.NURSE_GUIDE_CONFIG || {};
    var aff = (cfg.affiliates && cfg.affiliates[affId]) || {};
    var subKey = aff.subIdParam || cfg.defaultSubIdParam || 'pbid';

    try {
      var u = new URL(baseUrl, window.location.origin);
      var clickId =
        params.fbclid ||
        params.gclid ||
        params.yclid ||
        params.gbraid ||
        params.wbraid ||
        params._fbc ||
        params.click_session_id ||
        '';
      var sourceTag = params.utm_source || 'direct';
      var packedParts = [clickId || 'na', sourceTag, affId || 'unknown', placement || 'cta'];
      if (extraArea) packedParts.push(extraArea);
      // ASP側の長さ制限・記号制限に配慮し英数字とアンダースコア・ハイフンのみで安全に格納
      var safePacked = packedParts
        .join('__')
        .replace(/[^a-zA-Z0-9._-]/g, '')
        .slice(0, 128);
      u.searchParams.set(subKey, safePacked);

      if (cfg.passRawUtm === true) {
        TRACK_KEYS.forEach(function (key) {
          if (params[key] && !u.searchParams.has(key)) {
            u.searchParams.set(key, params[key]);
          }
        });
      }
      return u.toString();
    } catch (e) {
      return baseUrl;
    }
  }

  function loadExternalTags() {
    var cfg = window.NURSE_GUIDE_CONFIG || {};
    var tags = cfg.tags || {};

    // 1. Meta Pixel
    if (tags.metaPixelId && typeof window.fbq === 'undefined') {
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        if (s && s.parentNode) s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', tags.metaPixelId);
    }

    // 2. Google Ads (gtag)
    if (tags.googleAdsId && typeof window.gtag === 'undefined') {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag('js', new Date());
      window.gtag('config', tags.googleAdsId);
      var gs = document.createElement('script');
      gs.async = true;
      gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(tags.googleAdsId);
      document.head.appendChild(gs);
    }

    // 3. Yahoo!広告 (ytag)
    if (tags.yahooAdsId && typeof window.ytag === 'undefined') {
      window.yjDataLayer = window.yjDataLayer || [];
      window.ytag = function () {
        window.yjDataLayer.push(arguments);
      };
      var ys = document.createElement('script');
      ys.async = true;
      ys.src = 'https://s.yimg.jp/images/listing/tool/cv/ytag.js';
      document.head.appendChild(ys);
    }

    // 4. LINE Tag (_lt)
    if (tags.lineTagId && typeof window._lt === 'undefined') {
      (function (g, d, o) {
        g._ltq = g._ltq || [];
        g._lt =
          g._lt ||
          function () {
            g._ltq.push(arguments);
          };
        var s = d.createElement('script');
        s.async = true;
        s.src = o;
        d.head.appendChild(s);
      })(window, document, 'https://d.line-scdn.net/n/line_tag/public/release/v1/lt.js');
      window._lt('init', { customerType: 'lap', tagId: tags.lineTagId, sharedCookieDomain: true });
    }
  }

  function firePageView() {
    var eventId = generateEventId('pv');
    var cfg = window.NURSE_GUIDE_CONFIG || {};
    var tags = cfg.tags || {};

    if (typeof window.fbq === 'function' && tags.metaPixelId) {
      window.fbq('track', 'PageView', {}, { eventID: eventId });
    }
    if (typeof window.gtag === 'function' && tags.googleAdsId) {
      window.gtag('event', 'page_view', { event_id: eventId, transport_type: 'beacon' });
    }
    if (typeof window.ytag === 'function' && tags.yahooAdsId) {
      window.ytag({ type: 'yjad_retargeting', config: { yahoo_retargeting_id: tags.yahooAdsId } });
    }
    if (typeof window._lt === 'function' && tags.lineTagId) {
      window._lt('send', 'pv', [tags.lineTagId]);
    }

    window.__NURSE_GUIDE_EVENTS__ = window.__NURSE_GUIDE_EVENTS__ || [];
    window.__NURSE_GUIDE_EVENTS__.push({ event: 'PageView', eventId: eventId, ts: Date.now() });
  }

  function fireAffiliateClick(affId, placement, extraArea) {
    var eventId = generateEventId('ac');
    var cfg = window.NURSE_GUIDE_CONFIG || {};
    var tags = cfg.tags || {};
    var aff = (cfg.affiliates && cfg.affiliates[affId]) || {};
    var saved = readSavedParams();
    var payload = {
      affiliate_id: affId,
      affiliate_name: aff.name || affId,
      placement: placement || 'cta',
      area: extraArea || '',
      event_id: eventId,
      utm_source: saved.utm_source || ''
    };

    if (typeof window.fbq === 'function' && tags.metaPixelId) {
      window.fbq('trackCustom', 'AffiliateClick', payload, { eventID: eventId });
    }
    if (typeof window.gtag === 'function' && tags.googleAdsId) {
      if (tags.googleAdsLabel) {
        window.gtag('event', 'conversion', {
          send_to: tags.googleAdsId + '/' + tags.googleAdsLabel,
          transaction_id: eventId,
          transport_type: 'beacon'
        });
      } else {
        window.gtag('event', 'affiliate_click', Object.assign({ transport_type: 'beacon' }, payload));
      }
    }
    if (typeof window.ytag === 'function' && tags.yahooAdsId) {
      window.ytag({
        type: 'yss_conversion',
        config: {
          yahoo_conversion_id: tags.yahooAdsId,
          yahoo_conversion_label: tags.yahooAdsLabel || 'AffiliateClick',
          yahoo_conversion_value: '0'
        }
      });
    }
    if (typeof window._lt === 'function' && tags.lineTagId) {
      window._lt('send', 'cv', { type: 'AffiliateClick' }, [tags.lineTagId]);
    }

    window.__NURSE_GUIDE_EVENTS__ = window.__NURSE_GUIDE_EVENTS__ || [];
    window.__NURSE_GUIDE_EVENTS__.push({ event: 'AffiliateClick', payload: payload, ts: Date.now() });
    return eventId;
  }

  function bindAffiliateLinks() {
    var cfg = window.NURSE_GUIDE_CONFIG || {};
    var affiliates = cfg.affiliates || {};
    var links = document.querySelectorAll('a[data-aff-id]');

    links.forEach(function (anchor) {
      var affId = anchor.getAttribute('data-aff-id');
      var placement = anchor.getAttribute('data-placement') || 'cta';
      var area = anchor.getAttribute('data-area') || '';
      var aff = affiliates[affId];
      if (!aff || !aff.url) return;

      anchor.setAttribute('href', buildTrackedUrl(aff.url, affId, placement, area));
      anchor.setAttribute('rel', 'noopener noreferrer sponsored');
      anchor.setAttribute('target', '_blank');

      anchor.addEventListener('click', function () {
        anchor.setAttribute('href', buildTrackedUrl(aff.url, affId, placement, area));
        fireAffiliateClick(affId, placement, area);
      });
    });
  }

  window.NurseGuideTracking = {
    captureUrlParams: captureUrlParams,
    readSavedParams: readSavedParams,
    buildTrackedUrl: buildTrackedUrl,
    fireAffiliateClick: fireAffiliateClick,
    bindAffiliateLinks: bindAffiliateLinks
  };

  document.addEventListener('DOMContentLoaded', function () {
    captureUrlParams();
    loadExternalTags();
    firePageView();
    bindAffiliateLinks();
  });
})();
