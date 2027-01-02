/*
 * Jonis Catering: Cookie-Einwilligung und Google-Ads-Conversion-Tracking
 *
 * - Solange ADS_ID ein Platzhalter ist, passiert nichts (kein Banner, kein Google-Skript).
 * - Google-Skripte werden erst NACH Klick auf "Akzeptieren" geladen (Consent Mode v2, Basismodus).
 * - "Nur notwendige" lädt nichts von Google. Die Wahl liegt im localStorage des Browsers.
 * - Conversions: jonisConversion('anfrage' | 'whatsapp' | 'anruf').
 *   Anruf- und WhatsApp-Links werden automatisch erkannt.
 * - Footer-Links mit der Klasse js-consent-open öffnen das Banner erneut (Widerruf).
 */
(function () {
    'use strict';

    // Nach dem Anlegen des Google-Ads-Kontos hier eintragen:
    var ADS_ID = 'AW-XXXXXXXXXX';
    var LABELS = {
        anfrage: 'XXXXXXXXXXXXXXXXXXX',
        whatsapp: 'XXXXXXXXXXXXXXXXXXX',
        anruf: 'XXXXXXXXXXXXXXXXXXX'
    };

    var KEY = 'jonis-consent-v1';
    var active = /^AW-\d+$/.test(ADS_ID);
    var loaded = false;

    function read() {
        try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function write(value) {
        try { window.localStorage.setItem(KEY, value); } catch (e) { /* Speicher blockiert: Wahl gilt nur für diesen Besuch */ }
    }

    window.jonisConversion = function () {};

    if (!active) {
        document.addEventListener('DOMContentLoaded', function () {
            var links = document.querySelectorAll('.js-consent-open');
            for (var i = 0; i < links.length; i++) links[i].style.display = 'none';
        });
        return;
    }

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }

    gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied'
    });

    function loadGoogle() {
        if (loaded) return;
        loaded = true;
        gtag('consent', 'update', {
            ad_storage: 'granted',
            ad_user_data: 'granted',
            ad_personalization: 'denied',
            analytics_storage: 'denied'
        });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ADS_ID);
        document.head.appendChild(s);
        gtag('js', new Date());
        gtag('config', ADS_ID);
    }

    window.jonisConversion = function (type) {
        if (!loaded || !LABELS[type]) return;
        gtag('event', 'conversion', { send_to: ADS_ID + '/' + LABELS[type] });
    };

    // Klicks auf Anruf- und WhatsApp-Links als Conversion zählen
    document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (href.indexOf('tel:') === 0) window.jonisConversion('anruf');
        else if (href.indexOf('wa.me/') !== -1) window.jonisConversion('whatsapp');
    }, true);

    var css = '' +
        '.jc-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;' +
        'background:#1f1d1b;color:#f5efe6;border-radius:14px;padding:18px 20px;box-shadow:0 10px 30px rgba(0,0,0,.3);' +
        'font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}' +
        '.jc-consent p{margin:0 0 14px}' +
        '.jc-consent a{color:#f2b35b;text-decoration:underline}' +
        '.jc-consent-actions{display:flex;gap:10px;flex-wrap:wrap}' +
        '.jc-consent button{flex:1 1 180px;min-height:44px;border-radius:10px;border:2px solid #f2b35b;' +
        'background:transparent;color:#f5efe6;font:inherit;font-weight:600;cursor:pointer}' +
        '.jc-consent button:focus-visible{outline:3px solid #fff;outline-offset:2px}';

    function showBanner() {
        if (document.getElementById('jcConsent')) return;
        if (!document.getElementById('jcConsentStyle')) {
            var st = document.createElement('style');
            st.id = 'jcConsentStyle';
            st.textContent = css;
            document.head.appendChild(st);
        }
        var box = document.createElement('div');
        box.className = 'jc-consent';
        box.id = 'jcConsent';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-label', 'Cookie-Einstellungen');
        box.innerHTML =
            '<p>Wir möchten messen, ob unsere Google-Anzeigen zu Anfragen führen. Dafür setzt Google Cookies, ' +
            'aber nur, wenn du zustimmst. Die Seite funktioniert auch ohne. ' +
            '<a href="/datenschutz/">Mehr in der Datenschutzerklärung</a>.</p>' +
            '<div class="jc-consent-actions">' +
            '<button type="button" data-choice="denied">Nur notwendige</button>' +
            '<button type="button" data-choice="granted">Akzeptieren</button>' +
            '</div>';
        box.addEventListener('click', function (e) {
            var choice = e.target.getAttribute && e.target.getAttribute('data-choice');
            if (!choice) return;
            var before = read();
            write(choice);
            box.parentNode.removeChild(box);
            if (choice === 'granted') loadGoogle();
            else if (before === 'granted') window.location.reload();
        });
        document.body.appendChild(box);
    }

    if (read() === 'granted') loadGoogle();

    document.addEventListener('DOMContentLoaded', function () {
        if (!read()) showBanner();
        var links = document.querySelectorAll('.js-consent-open');
        for (var i = 0; i < links.length; i++) {
            links[i].addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
        }
    });
})();
