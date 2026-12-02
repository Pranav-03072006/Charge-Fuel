(function () {
  if (typeof window === 'undefined') return;

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function (err) {
        console.warn('[ChargeFuel PWA] Service worker registration failed:', err);
      });
    });
  }

  // Install prompt & connectivity UI
  var deferredPrompt = null;
  var DISMISS_KEY = 'chargefuel_pwa_dismissed';

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function removeInstallBanner() {
    var el = document.getElementById('cf-pwa-install-bar');
    if (el) el.remove();
  }

  function showInstallBanner() {
    if (isStandalone() || sessionStorage.getItem(DISMISS_KEY) === '1') return;
    if (document.getElementById('cf-pwa-install-bar')) return;

    var bar = document.createElement('div');
    bar.id = 'cf-pwa-install-bar';
    bar.setAttribute(
      'style',
      'position:fixed;right:16px;bottom:16px;z-index:99999;display:flex;align-items:center;gap:10px;' +
        'background:#0f172a;color:#f8fafc;border:1px solid rgba(255,140,0,0.65);border-radius:14px;' +
        'padding:10px 14px;box-shadow:0 14px 30px rgba(0,0,0,0.35);font-family:Arial,sans-serif;font-size:13px;'
    );

    var label = document.createElement('span');
    label.textContent = 'Install ChargeFuel App';
    label.setAttribute('style', 'font-weight:700;letter-spacing:0.2px;');

    var installBtn = document.createElement('button');
    installBtn.type = 'button';
    installBtn.textContent = 'Install';
    installBtn.setAttribute(
      'style',
      'background:#ff8c00;color:#0f172a;border:none;border-radius:8px;padding:6px 12px;' +
        'font-weight:700;font-size:12px;cursor:pointer;'
    );
    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () {
        deferredPrompt = null;
        removeInstallBanner();
      });
    });

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Dismiss install prompt');
    closeBtn.textContent = '×';
    closeBtn.setAttribute(
      'style',
      'background:transparent;color:#94a3b8;border:none;font-size:18px;line-height:1;cursor:pointer;padding:0 4px;'
    );
    closeBtn.addEventListener('click', function () {
      sessionStorage.setItem(DISMISS_KEY, '1');
      removeInstallBanner();
    });

    bar.appendChild(label);
    bar.appendChild(installBtn);
    bar.appendChild(closeBtn);
    document.body.appendChild(bar);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showInstallBanner, { once: true });
    } else {
      showInstallBanner();
    }
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    removeInstallBanner();
  });

  // Lightweight offline indicator
  function updateNetworkBanner() {
    var existing = document.getElementById('cf-pwa-offline-pill');
    if (navigator.onLine) {
      if (existing) existing.remove();
      return;
    }
    if (existing || !document.body) return;
    var pill = document.createElement('div');
    pill.id = 'cf-pwa-offline-pill';
    pill.textContent = 'Offline Mode — Showing cached ChargeFuel view';
    pill.setAttribute(
      'style',
      'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;' +
        'background:#7c2d12;color:#ffedd5;border:1px solid #fb923c;border-radius:999px;' +
        'padding:8px 16px;font-family:Arial,sans-serif;font-size:12px;font-weight:700;'
    );
    document.body.appendChild(pill);
  }

  window.addEventListener('online', updateNetworkBanner);
  window.addEventListener('offline', updateNetworkBanner);
  window.addEventListener('DOMContentLoaded', updateNetworkBanner);
})();
