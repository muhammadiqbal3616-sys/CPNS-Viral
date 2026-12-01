// mobile-bridge.js - Jembatan Integrasi Native Mobile (Capacitor) untuk CPNS Squad
(function() {
  window.MobileBridge = {
    isNative: false,
    async init() {
      if (typeof window.Capacitor !== 'undefined' && window.Capacitor.isNativePlatform()) {
        this.isNative = true;
        console.log('[MobileBridge] Running on Native Mobile Platform:', window.Capacitor.getPlatform());
        
        await this.setupStatusBar();
        await this.setupBackButton();
        await this.setupSplashScreen();
      } else {
        console.log('[MobileBridge] Running in Mobile Browser/Web Mode');
      }
    },

    async setupStatusBar() {
      try {
        const { StatusBar, Style } = window.Capacitor.Plugins;
        if (StatusBar) {
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: '#0f172a' });
        }
      } catch (err) {
        console.warn('[MobileBridge] StatusBar setup error:', err);
      }
    },

    async setupSplashScreen() {
      try {
        const { SplashScreen } = window.Capacitor.Plugins;
        if (SplashScreen) {
          setTimeout(async () => {
            await SplashScreen.hide();
          }, 600);
        }
      } catch (err) {
        console.warn('[MobileBridge] SplashScreen hide error:', err);
      }
    },

    async setupBackButton() {
      try {
        const { App } = window.Capacitor.Plugins;
        if (App) {
          App.addListener('backButton', ({ canGoBack }) => {
            // 1. Cek apakah ada modal terbuka
            const activeModal = document.querySelector('.modal.show, .modal-active, .dialog-open');
            if (activeModal) {
              const closeBtn = activeModal.querySelector('.btn-close, .close-modal, [data-dismiss="modal"]');
              if (closeBtn) {
                closeBtn.click();
                return;
              }
            }

            // 2. Jika sedang di halaman simulasi CAT yang sedang berjalan
            const currentPath = window.location.pathname;
            if (currentPath.includes('simulasi.html') && typeof window.isQuizRunning !== 'undefined' && window.isQuizRunning) {
              const confirmExit = confirm('Simulasi CAT sedang berjalan. Anda yakin ingin keluar? Jawaban sementara akan tersimpan.');
              if (!confirmExit) return;
            }

            // 3. Jika di halaman Beranda atau Login, konfirmasi keluar
            if (currentPath.endsWith('index.html') || currentPath.endsWith('/') || currentPath.endsWith('login.html')) {
              if (confirm('Keluar dari aplikasi CPNS Squad?')) {
                App.exitApp();
              }
            } else if (canGoBack) {
              window.history.back();
            } else {
              window.location.href = 'index.html';
            }
          });
        }
      } catch (err) {
        console.warn('[MobileBridge] BackButton setup error:', err);
      }
    },

    async vibrate(type = 'light') {
      try {
        const { Haptics, ImpactStyle } = window.Capacitor.Plugins;
        if (Haptics) {
          const style = type === 'medium' ? ImpactStyle.Medium : type === 'heavy' ? ImpactStyle.Heavy : ImpactStyle.Light;
          await Haptics.impact({ style });
        }
      } catch (err) {
        // Fallback Web Vibration API
        if (navigator.vibrate) {
          navigator.vibrate(type === 'heavy' ? 40 : 15);
        }
      }
    }
  };

  // Auto-init saat DOM siap
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.MobileBridge.init());
  } else {
    window.MobileBridge.init();
  }
})();
