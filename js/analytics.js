(function () {
  try {
    var COUNTER = 113959639;
    var goal = function (name, params) {
      try {
        if (typeof window.ym === 'function') window.ym(COUNTER, 'reachGoal', name, params);
      } catch (e) {}
    };

    var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'];
    try {
      var search = new URLSearchParams(location.search);
      var fromUrl = {};
      var i, key, val;
      for (i = 0; i < UTM_KEYS.length; i++) {
        key = UTM_KEYS[i];
        val = search.get(key);
        if (val) fromUrl[key] = val;
      }
      if (Object.keys(fromUrl).length) {
        sessionStorage.setItem('vrl_utm', JSON.stringify(fromUrl));
      }
      var raw = sessionStorage.getItem('vrl_utm');
      var savedUtm = raw ? JSON.parse(raw) : null;
      if (savedUtm && typeof window.ym === 'function') {
        window.ym(COUNTER, 'params', { utm: savedUtm });
      }
    } catch (e) {}

    function messengerChannel(href) {
      var h = String(href || '').toLowerCase();
      if (h.indexOf('t.me/') !== -1 || h.indexOf('telegram.me/') !== -1) return 'telegram';
      if (h.indexOf('wa.me/') !== -1 || h.indexOf('whatsapp.com') !== -1) return 'whatsapp';
      if (h.indexOf('vk.me/') !== -1) return 'vk';
      if (h.indexOf('max.ru/') !== -1) return 'max';
      // vk.com content (videos/reviews) is not a messenger click
      if (h.indexOf('vk.com/') !== -1 && /vk\.com\/(?:write|im)(?:\/|\?|$)/.test(h)) return 'vk';
      return '';
    }

    function isRouteHref(href) {
      var h = String(href || '').toLowerCase();
      return h.indexOf('2gis.ru') !== -1 || h.indexOf('yandex.ru/maps') !== -1 || h.indexOf('yandex.com/maps') !== -1;
    }

    document.addEventListener('click', function (event) {
      try {
        var t = event.target;
        if (!t || !t.closest) return;

        var book = t.closest('[data-book]');
        if (book) {
          goal('book_open', { source: book.getAttribute('data-book') || '' });
          return;
        }

        var tel = t.closest('a[href^="tel:"]');
        if (tel) {
          goal('phone_click');
          return;
        }

        var gift = t.closest('#btn-gift-open');
        if (gift) {
          goal('gift_open');
          return;
        }

        var video = t.closest('[data-vplay]');
        if (video) {
          goal('video_play', { title: video.getAttribute('data-title') || '' });
          return;
        }

        var song = t.closest('.pl__btn--play, .tl button');
        if (song) {
          goal('song_play');
          return;
        }

        var link = t.closest('a[href]');
        if (!link) return;
        var href = link.getAttribute('href') || '';
        var channel = messengerChannel(href);
        if (channel) {
          goal('messenger_click', { channel: channel });
          return;
        }
        if (isRouteHref(href)) {
          goal('route_click');
        }
      } catch (e) {}
    });
  } catch (e) {}
})();
