/**
 * ============================================================================
 * App Shell, Router 0ms, Adaptive Polling, Theme Toggle & Global Shortcuts
 * ============================================================================
 */
(function () {
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'surat-masuk', label: 'Surat Masuk', icon: 'move_to_inbox', badgeKey: 'belumDisposisi' },
    { id: 'surat-keluar', label: 'Surat Keluar', icon: 'outbox' },
    { id: 'paket-pengadaan', label: 'Paket Pengadaan', icon: 'inventory_2' },
    { id: 'arsip-fisik', label: 'Arsip Fisik', icon: 'shelves' },
    { id: 'legalitas', label: 'Legalitas & Kualifikasi', icon: 'verified' },
    { id: 'cari-kilat', label: 'Cari Kilat', icon: 'travel_explore', kbd: '^K' },
    { id: 'laporan', label: 'Laporan & Rekap', icon: 'bar_chart' },
    { id: 'pengaturan', label: 'Pengaturan & Master Data', icon: 'settings' }
  ];

  let _pollTimer = null;
  let _lastActivity = Date.now();

  function toast(msg, type) {
    type = type || 'info';
    const colors = {
      success: 'border-status-success/60 text-status-success',
      error: 'border-status-danger/60 text-status-danger',
      warning: 'border-status-warning/60 text-status-warning',
      info: 'border-primary-container/60 text-primary-container'
    };
    const icons = { success: 'check_circle', error: 'error', warning: 'warning', info: 'info' };
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = `glass-elevated pointer-events-auto rounded-xl px-4 py-3 text-xs flex items-center gap-2.5 border ${colors[type] || colors.info}`;
    el.innerHTML = `<span class="material-symbols-outlined text-lg">${icons[type] || 'info'}</span><span class="text-text-primary font-medium flex-1">${ViewsCore.esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.remove(); }, 3800);
  }

  function applyTheme(theme) {
    const html = document.documentElement;
    html.classList.remove('dark', 'light');
    html.classList.add(theme);
    localStorage.setItem('earsip_theme', theme);
  }

  function toggleTheme() {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
    renderShell();
  }

  function navigate(route, opts) {
    opts = opts || {};
    Store.state.route = route || 'dashboard';
    if (opts.subTab !== undefined) Store.state.subTab = opts.subTab;
    if (opts.selectedId !== undefined) Store.state.selectedId = opts.selectedId;
    if (window.location.hash !== '#' + Store.state.route) {
      history.replaceState(null, '', '#' + Store.state.route);
    }
    renderShell();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderShell() {
    const app = document.getElementById('app');
    const st = Store.state;
    if (!st.user) return;

    const kpi = Store.getKPIs();
    const isDark = document.documentElement.classList.contains('dark');
    const todayStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    const visibleNav = NAV_ITEMS.filter(item => Store.can(item.id));

    app.innerHTML = `
      <!-- Desktop Sidebar (240px) -->
      <aside class="hidden md:flex fixed left-0 top-0 bottom-0 w-60 z-50 flex-col justify-between glass-panel border-r border-border-glass-blue/40">
        <div class="flex flex-col flex-1 overflow-y-auto cyber-scroll">
          <div class="h-16 px-4 flex items-center gap-3 border-b border-border-glass-blue/30 shrink-0">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-container to-secondary-container flex items-center justify-center text-on-primary-fixed shadow-[0_0_12px_rgba(25,211,255,0.4)]">
              <span class="material-symbols-outlined text-xl font-bold">inventory_2</span>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-display font-bold text-base text-text-primary truncate">${ViewsCore.esc(st.config.APP_NAME || 'e-Arsip')}</span>
                <span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
              </div>
              <span class="text-[11px] text-text-secondary block truncate">${ViewsCore.esc(st.config.APP_TAGLINE || 'Pusat Kendali Arsip Fisik')}</span>
            </div>
          </div>

          <nav class="flex flex-col gap-1 p-3">
            ${visibleNav.map(n => {
              const active = st.route === n.id;
              const badge = n.badgeKey ? kpi[n.badgeKey] : 0;
              return `
                <button type="button" data-nav="${n.id}" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-all ${active ? 'bg-surface-container-high text-primary-container font-bold border-l-2 border-primary-container shadow-[inset_0_0_12px_rgba(25,211,255,0.14)]' : 'text-text-secondary hover:bg-surface-container-high/60 hover:text-text-primary font-medium'}">
                  <span class="flex items-center gap-2.5 min-w-0">
                    <span class="material-symbols-outlined text-[19px]">${n.icon}</span>
                    <span class="truncate">${n.label}</span>
                  </span>
                  ${badge > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-status-danger text-white text-[10px] font-bold">${badge}</span>` : n.kbd ? `<kbd class="px-1.5 py-0.5 rounded bg-surface-container-highest border border-border-glass-blue text-[10px] font-mono">${n.kbd}</kbd>` : ''}
                </button>
              `;
            }).join('')}
          </nav>
        </div>

        <!-- Bottom Catat Cepat Card -->
        <div class="p-3 shrink-0">
          <div class="glass-elevated rounded-xl p-3.5 flex flex-col gap-2">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-primary-container text-lg">archive</span>
              <span class="font-display font-bold text-sm text-text-primary">Catat Cepat</span>
            </div>
            <p class="text-[11px] text-text-secondary leading-tight">Catat dokumen fisik baru ke sistem</p>
            <button id="sb-catat-btn" type="button" class="btn-primary-cyber w-full py-2 text-xs flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-base">add</span><span>Catat Surat</span>
            </button>
            <div class="text-[10px] text-text-dim text-center">Cadangan: ${ViewsCore.esc(st.config.LAST_BACKUP_AT || '30 Nov 2026')}</div>
          </div>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="md:pl-60 min-h-screen flex flex-col pb-20 md:pb-6">
        <!-- Sticky Topbar -->
        <header class="sticky top-0 h-16 z-40 glass-panel border-b border-border-glass-blue/30 px-4 sm:px-6 flex items-center justify-between gap-3">
          <button id="top-search-btn" type="button" class="flex-1 max-w-md h-10 px-3 rounded-xl bg-surface-container-low/80 border border-border-glass-blue/60 flex items-center justify-between text-xs text-text-secondary hover:border-primary-container transition-colors">
            <span class="flex items-center gap-2 truncate"><span class="material-symbols-outlined text-lg text-primary-container">search</span><span class="truncate">Cari Kilat dokumen, no agenda, rekanan...</span></span>
            <kbd class="hidden sm:inline px-1.5 py-0.5 rounded bg-surface-container-highest border border-border-glass-blue text-[10px] font-mono font-bold">Ctrl K</kbd>
          </button>

          <div class="flex items-center gap-2 sm:gap-3 shrink-0">
            <div class="hidden lg:flex items-center gap-1.5 text-xs text-text-secondary">
              <span class="material-symbols-outlined text-base text-primary-container">calendar_today</span>
              <span>${todayStr}</span>
            </div>
            <button type="button" data-nav="radar-tenggat" aria-label="Notifikasi Radar Tenggat" class="relative p-2 rounded-xl text-text-secondary hover:bg-surface-container-high">
              <span class="material-symbols-outlined text-xl">notifications</span>
              ${kpi.tenggat7 > 0 ? `<span class="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-status-danger text-white text-[10px] font-bold flex items-center justify-center">${kpi.tenggat7}</span>` : ''}
            </button>
            <button id="top-theme-btn" type="button" aria-label="Ganti Tema Terang / Gelap" class="p-2 rounded-xl text-text-secondary hover:bg-surface-container-high">
              <span class="material-symbols-outlined text-xl">${isDark ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <div class="flex items-center gap-2 pl-2 border-l border-border-glass-blue/40">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary-container to-secondary-container flex items-center justify-center text-on-primary-fixed font-bold text-xs">${ViewsCore.esc((st.user.nama || 'AD').slice(0, 2).toUpperCase())}</div>
              <div class="hidden sm:flex flex-col text-left leading-tight">
                <span class="text-xs font-bold text-text-primary">${ViewsCore.esc(st.user.nama)}</span>
                <span class="text-[10px] text-primary-container font-semibold">${ViewsCore.esc(st.user.role)}</span>
              </div>
              <button id="top-logout-btn" type="button" title="Keluar" class="p-1.5 rounded-lg text-text-secondary hover:text-status-danger hover:bg-surface-container-high">
                <span class="material-symbols-outlined text-lg">logout</span>
              </button>
            </div>
          </div>
        </header>

        <!-- Active View Container -->
        <main id="main-view" class="flex-1 p-4 sm:p-6"></main>
      </div>

      <!-- Mobile Bottom Navigation Bar (< 768px down to 360px) -->
      <nav class="md:hidden fixed bottom-0 left-0 right-0 h-16 z-50 glass-elevated border-t border-border-glass-cyan/40 px-2 flex items-center justify-around">
        <button type="button" data-nav="dashboard" class="flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[44px] text-[10px] ${st.route === 'dashboard' ? 'text-primary-container font-bold' : 'text-text-secondary'}">
          <span class="material-symbols-outlined text-xl">dashboard</span><span>Beranda</span>
        </button>
        <button type="button" id="mob-cari-btn" class="flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[44px] text-[10px] text-text-secondary">
          <span class="material-symbols-outlined text-xl">search</span><span>Cari</span>
        </button>
        <button type="button" id="mob-catat-btn" aria-label="Catat Cepat" class="-mt-6 w-14 h-14 rounded-full bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed shadow-[0_0_20px_rgba(25,211,255,0.5)] flex items-center justify-center">
          <span class="material-symbols-outlined text-2xl font-bold">add</span>
        </button>
        <button type="button" data-nav="radar-tenggat" class="flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[44px] text-[10px] ${st.route === 'radar-tenggat' ? 'text-primary-container font-bold' : 'text-text-secondary'}">
          <span class="material-symbols-outlined text-xl">radar</span><span>Tenggat</span>
        </button>
        <button type="button" id="mob-menu-btn" class="flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[44px] text-[10px] text-text-secondary">
          <span class="material-symbols-outlined text-xl">menu</span><span>Menu</span>
        </button>
      </nav>
    `;

    // Event bindings (0ms responsive clicks!)
    app.querySelectorAll('[data-nav]').forEach(el => {
      el.onclick = () => {
        Store.state.subTab = '';
        sessionStorage.removeItem('pkt_detail_id');
        navigate(el.dataset.nav);
      };
    });
    const sbCatat = document.getElementById('sb-catat-btn');
    if (sbCatat) sbCatat.onclick = () => ViewsCore.openCatatCepatModal();
    const mobCatat = document.getElementById('mob-catat-btn');
    if (mobCatat) mobCatat.onclick = () => ViewsCore.openCatatCepatModal();
    document.getElementById('top-search-btn').onclick = () => ViewsCore.openCariKilatModal();
    const mobCari = document.getElementById('mob-cari-btn');
    if (mobCari) mobCari.onclick = () => ViewsCore.openCariKilatModal();
    document.getElementById('top-theme-btn').onclick = toggleTheme;
    document.getElementById('top-logout-btn').onclick = async () => {
      await API.api('auth.logout', {});
      API.setToken('');
      Store.state.user = null;
      localStorage.removeItem('earsip_swr_v1');
      startApp();
    };
    const mobMenu = document.getElementById('mob-menu-btn');
    if (mobMenu) mobMenu.onclick = () => openMobileDrawer(visibleNav);

    renderActiveRoute(document.getElementById('main-view'));
  }

  function openMobileDrawer(visibleNav) {
    const mr = document.getElementById('modal-root');
    mr.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-end bg-black/70 backdrop-blur-sm" id="md-bg">
        <div class="glass-elevated w-full rounded-t-2xl p-5 flex flex-col gap-3 max-h-[80vh] overflow-y-auto">
          <div class="flex items-center justify-between">
            <span class="font-display font-bold text-base text-text-primary">Semua Modul e-Arsip</span>
            <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="p-1 text-text-secondary"><span class="material-symbols-outlined">close</span></button>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            ${visibleNav.map(n => `
              <button type="button" data-md-nav="${n.id}" class="p-3 rounded-xl bg-surface-container-low border border-border-glass-blue/40 flex items-center gap-2.5 text-left text-xs font-semibold text-text-primary min-h-[48px]">
                <span class="material-symbols-outlined text-primary-container">${n.icon}</span>
                <span>${n.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    mr.querySelectorAll('[data-md-nav]').forEach(b => {
      b.onclick = () => { mr.innerHTML = ''; navigate(b.dataset.mdNav); };
    });
    document.getElementById('md-bg').onclick = (e) => { if (e.target.id === 'md-bg') mr.innerHTML = ''; };
  }

  function renderActiveRoute(main) {
    const r = Store.state.route;
    if (r === 'dashboard') ViewsCore.renderDashboard(main);
    else if (r === 'surat-masuk') ViewsSurat.renderSuratMasuk(main);
    else if (r === 'surat-keluar') ViewsSurat.renderSuratKeluar(main);
    else if (r === 'paket-pengadaan') ViewsPaket.renderPaketPengadaan(main);
    else if (r === 'arsip-fisik') ViewsArsip.renderArsipFisik(main);
    else if (r === 'legalitas') ViewsArsip.renderLegalitas(main);
    else if (r === 'cari-kilat') ViewsCore.renderCariKilatPage(main);
    else if (r === 'radar-tenggat') ViewsCore.renderRadarTenggat(main);
    else if (r === 'laporan') ViewsAdmin.renderLaporan(main);
    else if (r === 'pengaturan') ViewsAdmin.renderPengaturan(main);
    else ViewsCore.renderDashboard(main);

    // Delegate any internal [data-nav] inside main-view
    main.querySelectorAll('[data-nav]').forEach(el => {
      el.onclick = () => navigate(el.dataset.nav);
    });
  }

  async function refreshBoot() {
    const res = await API.api('boot', {});
    if (res && res.success && res.data) {
      API.setSwrCache(res.data);
      Store.applyBootData(res.data);
      renderShell();
    } else if (res && res.code === 'UNAUTHORIZED') {
      API.setToken('');
      Store.state.user = null;
      startApp();
    }
  }

  async function bootAfterLogin() {
    const hash = window.location.hash.replace('#', '');
    if (hash) Store.state.route = hash;

    // 1. SWR: Tampilkan cache instan jika ada (0 ms)
    const cached = API.getSwrCache();
    if (cached && cached.data && cached.data.user) {
      Store.applyBootData(cached.data);
      renderShell();
    }

    // 2. Sinkronkan data segar dari server/demo
    await refreshBoot();
    startAdaptivePolling();
  }

  function startAdaptivePolling() {
    if (_pollTimer) clearTimeout(_pollTimer);
    const tick = async () => {
      if (document.visibilityState === 'visible' && Store.state.user) {
        await API.flushOfflineQueue();
        if (!API.isDemoSession()) await refreshBoot();
      }
      const idleMs = Date.now() - _lastActivity;
      const nextMs = idleMs > 120000 ? 180000 : 60000;
      _pollTimer = setTimeout(tick, nextMs);
    };
    _pollTimer = setTimeout(tick, 60000);
  }

  async function startApp() {
    applyTheme(localStorage.getItem('earsip_theme') || 'dark');
    const token = API.getToken();
    if (token) {
      await bootAfterLogin();
      return;
    }

    let authCfg = { appName: 'e-Arsip', appTagline: 'Pusat Kendali Arsip Fisik', googleClientId: '' };
    if (API.isGasConfigured()) {
      try {
        const res = await API.api('auth.config', {});
        if (res && res.success && res.data) authCfg = res.data;
      } catch (e) {}
    }
    ViewsCore.renderLogin(document.getElementById('app'), authCfg);
  }

  // Global Keyboard Shortcuts (Ctrl+K / ⌘K -> Cari Kilat) & Activity Tracking
  window.addEventListener('keydown', (e) => {
    _lastActivity = Date.now();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (Store.state.user) ViewsCore.openCariKilatModal();
    }
  });
  window.addEventListener('pointerdown', () => { _lastActivity = Date.now(); });
  window.addEventListener('online', async () => {
    const synced = await API.flushOfflineQueue();
    if (synced > 0) {
      toast(`${synced} antrean offline berhasil disinkronkan!`, 'success');
      refreshBoot();
    }
  });

  window.AppUI = { toast, navigate, refreshBoot, bootAfterLogin };
  document.addEventListener('DOMContentLoaded', startApp);
})();
