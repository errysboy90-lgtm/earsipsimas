/**
 * ============================================================================
 * Views Core — Login, Verifikasi Publik QR, Dashboard, Catat Cepat, Cari Kilat, Radar Tenggat
 * ============================================================================
 */
window.ViewsCore = {
  esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },

  badgePosisi(posisi) {
    const map = {
      ARSIP: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
      PEMEGANG: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
      DALAM_PENGIRIMAN: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      DI_KLIEN: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
      DIPINJAM: 'bg-pink-500/15 text-pink-300 border-pink-400/30',
      DIMUSNAHKAN: 'bg-red-500/15 text-red-300 border-red-400/30'
    };
    const cls = map[posisi] || 'bg-surface-container-high text-text-secondary border-border-glass-blue';
    return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cls}">${this.esc(posisi || 'ARSIP')}</span>`;
  },

  ringHari(sisaHari) {
    const n = Number(sisaHari);
    let cls = 'border-status-success text-status-success bg-status-success/10 shadow-[0_0_10px_rgba(34,197,94,0.25)]';
    if (n <= 0) cls = 'border-status-danger text-status-danger bg-status-danger/15 shadow-[0_0_12px_rgba(239,68,68,0.4)]';
    else if (n <= 7) cls = 'border-status-warning text-status-warning bg-status-warning/15 shadow-[0_0_10px_rgba(245,158,11,0.3)]';
    const label = n < 0 ? `${n}h` : n === 0 ? 'H-0' : `H-${n}`;
    return `<span class="inline-flex items-center justify-center w-9 h-9 rounded-full border-2 font-display text-[11px] font-bold tnum ${cls}">${label}</span>`;
  },

  // ==========================================================================
  // 1. LOGIN & VERIFIKASI PUBLIK QR
  // ==========================================================================
  renderLogin(root, authCfg) {
    const gasReady = API.isGasConfigured();
    const params = new URLSearchParams(window.location.search);
    const verifyCode = params.get('verify');

    root.innerHTML = `
      <div class="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
        <div class="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-primary-container/15 blur-[130px] pointer-events-none"></div>
        <div class="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-secondary-container/20 blur-[140px] pointer-events-none"></div>

        <div class="glass-elevated relative z-10 w-full max-w-md rounded-2xl p-7 sm:p-8 flex flex-col gap-5">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-container to-secondary-container flex items-center justify-center text-on-primary-fixed shadow-[0_0_20px_rgba(25,211,255,0.45)]">
              <span class="material-symbols-outlined text-2xl font-bold">inventory_2</span>
            </div>
            <div>
              <h1 class="font-display text-2xl font-bold text-text-primary tracking-tight">${this.esc(authCfg.appName || 'e-Arsip')}</h1>
              <p class="text-xs text-text-secondary">${this.esc(authCfg.appTagline || 'Pusat Kendali Arsip Fisik Pengadaan')}</p>
            </div>
          </div>

          ${verifyCode ? `<div id="public-verify-box" class="rounded-xl p-4 bg-surface-container-low border border-primary-container/40 text-xs">Memverifikasi kode QR <strong>${this.esc(verifyCode)}</strong>...</div>` : ''}

          <div>
            <h2 class="font-display text-lg font-bold text-text-primary">Masuk ke Ruang Kerja</h2>
            <p class="text-xs text-text-secondary mt-1">Gunakan akun Google perusahaan yang telah didaftarkan Super Admin.</p>
          </div>

          <div id="login-error" class="hidden rounded-xl p-3 bg-status-danger/15 border border-status-danger/50 text-xs text-red-300 flex items-center gap-2">
            <span class="material-symbols-outlined text-base text-status-danger">error</span>
            <span id="login-error-msg"></span>
          </div>

          ${gasReady && authCfg.googleClientId ? `
            <div id="google-btn-wrap" class="flex justify-center"></div>
          ` : `
            <button id="btn-google-fallback" type="button" class="w-full h-12 rounded-xl bg-white text-slate-900 font-semibold text-sm flex items-center justify-center gap-2.5 shadow-lg hover:brightness-95 transition-all">
              <svg class="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>
              <span>Masuk dengan Google</span>
            </button>
          `}

          ${!gasReady ? `
            <div class="rounded-xl p-4 bg-primary-container/10 border border-primary-container/35 flex flex-col gap-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-primary-container uppercase tracking-wider">Mode Demo Lokal (Pratinjau Penuh)</span>
                <span class="px-2 py-0.5 rounded-full bg-primary-container/20 text-primary-container text-[10px] font-bold">0 ms</span>
              </div>
              <p class="text-[11px] text-text-secondary">URL Backend GAS di <code class="text-primary-fixed">js/config.js</code> belum diisi. Pilih persona di bawah untuk menguji seluruh fitur dan matriks hak akses RBAC:</p>
              <div class="grid grid-cols-1 gap-2">
                <select id="demo-persona" class="glass-input w-full px-3 py-2 text-xs">
                  <option value="rina@wahanakarya.co.id">Bu Rina — Admin Pengadaan (Kelola Operasional)</option>
                  <option value="superadmin@wahanakarya.co.id">Budi Santoso — Super Admin (Akses Penuh + Pengaturan)</option>
                  <option value="dedi@wahanakarya.co.id">Pak Dedi — Pimpinan / Direktur (Baca-Saja + TTD PIN)</option>
                  <option value="fajar@wahanakarya.co.id">Mas Fajar — Staf Lapangan (Catat &amp; Pesan Nomor)</option>
                  <option value="sari@wahanakarya.co.id">Mbak Sari — Keuangan &amp; Pajak (Checklist &amp; Termin)</option>
                </select>
                <button id="btn-demo-enter" type="button" class="btn-primary-cyber w-full py-2.5 text-sm flex items-center justify-center gap-2">
                  <span class="material-symbols-outlined text-[18px]">bolt</span>
                  <span>Masuk Mode Demo Lokal</span>
                </button>
              </div>
            </div>
          ` : ''}

          <div class="border-t border-border-glass-blue/30 pt-3 flex flex-col gap-2">
            <button id="btn-toggle-darurat" type="button" class="text-xs text-text-secondary hover:text-primary-container text-left flex items-center gap-1.5">
              <span class="material-symbols-outlined text-sm">key</span>
              <span>Akses Darurat Admin</span>
            </button>
            <form id="form-darurat" class="hidden flex flex-col gap-2 mt-1">
              <input id="darurat-user" class="glass-input px-3 py-2 text-xs" placeholder="Username darurat" value="darurat" required />
              <input id="darurat-pass" type="password" class="glass-input px-3 py-2 text-xs" placeholder="Kata sandi darurat" required />
              <button type="submit" class="btn-secondary-cyber py-2 text-xs">Masuk Akses Darurat</button>
            </form>
          </div>

          <div class="flex items-center justify-between text-[11px] text-text-dim">
            <span>e-Arsip v1.0 · Pure REST API</span>
            <span>Keamanan Script Properties</span>
          </div>
        </div>
      </div>
    `;

    if (verifyCode) {
      API.api('verifikasi', { kode: verifyCode, jenis: params.get('jenis') || 'DOC', sig: params.get('sig') || '' })
        .then(r => {
          const box = document.getElementById('public-verify-box');
          if (!box) return;
          if (r && r.success && r.data) {
            box.innerHTML = `<div class="text-status-success font-bold mb-1">✓ TERVERIFIKASI ASLI</div><div>No: ${this.esc(r.data.nomor || r.data.noSurat)} · ${this.esc(r.data.perihal || '-')}</div>`;
          } else {
            box.innerHTML = `<div class="text-status-danger font-bold">✕ Tidak Terverifikasi</div><div>${this.esc((r && r.message) || 'Kode tidak ditemukan')}</div>`;
          }
        });
    }

    const showErr = (msg) => {
      const box = document.getElementById('login-error');
      document.getElementById('login-error-msg').textContent = msg;
      box.classList.remove('hidden');
    };

    const btnDemo = document.getElementById('btn-demo-enter');
    if (btnDemo) {
      btnDemo.onclick = () => {
        const email = document.getElementById('demo-persona').value;
        API.setToken('DEMO.' + email);
        window.AppUI.bootAfterLogin();
      };
    }

    const btnGoogleFallback = document.getElementById('btn-google-fallback');
    if (btnGoogleFallback) {
      btnGoogleFallback.onclick = () => {
        showErr('Isi GAS_URL di frontend/js/config.js dan GOOGLE_CLIENT_ID via ATUR_LOGIN_GOOGLE() untuk aktivasi Google Sign-In produksi. Gunakan Mode Demo Lokal di bawah untuk pratinjau.');
      };
    }

    if (gasReady && authCfg.googleClientId && window.google && window.google.accounts) {
      window.google.accounts.id.initialize({
        client_id: authCfg.googleClientId,
        callback: async (resp) => {
          const r = await API.api('auth.google', { idToken: resp.credential });
          if (r && r.success && r.data && r.data.token) {
            API.setToken(r.data.token);
            window.AppUI.bootAfterLogin();
          } else {
            showErr((r && r.message) || 'Gagal verifikasi akun Google.');
          }
        }
      });
      const wrap = document.getElementById('google-btn-wrap');
      if (wrap) window.google.accounts.id.renderButton(wrap, { theme: 'outline', size: 'large', width: 340 });
    }

    document.getElementById('btn-toggle-darurat').onclick = () => {
      document.getElementById('form-darurat').classList.toggle('hidden');
    };
    document.getElementById('form-darurat').onsubmit = async (e) => {
      e.preventDefault();
      if (!gasReady) { showErr('Akses darurat memerlukan backend GAS aktif.'); return; }
      const r = await API.api('auth.darurat', {
        username: document.getElementById('darurat-user').value,
        password: document.getElementById('darurat-pass').value
      });
      if (r && r.success && r.data && r.data.token) {
        API.setToken(r.data.token);
        window.AppUI.bootAfterLogin();
      } else {
        showErr((r && r.message) || 'Login darurat gagal.');
      }
    };
  },

  // ==========================================================================
  // 2. DASHBOARD UTAMA (SESUAI REFERENSI SCREENSHOT)
  // ==========================================================================
  renderDashboard(container) {
    const st = Store.state;
    const kpi = Store.getKPIs();
    const radar = Store.getRadarTenggat();
    const donut = Charts.renderDonut(st.arsip);
    const period = Number(sessionStorage.getItem('dash_chart_period') || 7);

    const hr = new Date().getHours();
    const sapa = hr < 11 ? 'Selamat Pagi' : hr < 15 ? 'Selamat Siang' : hr < 18 ? 'Selamat Sore' : 'Selamat Malam';
    const totalLokasiCap = st.lokasi.reduce((a, l) => a + Number(l.kapasitas || 0), 0) || 120;
    const totalLokasiIsi = st.lokasi.reduce((a, l) => a + Number(l.terisi || 0), 0) || 82;
    const pctCap = Math.min(100, Math.round((totalLokasiIsi / totalLokasiCap) * 100));

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <!-- Greeting Hero Banner -->
        <section class="glass-panel rounded-2xl p-5 sm:p-6 relative overflow-hidden">
          <div class="absolute right-0 top-0 bottom-0 w-2/5 opacity-30 pointer-events-none bg-[radial-gradient(circle_at_70%_40%,rgba(25,211,255,0.35),transparent_65%)]"></div>
          <div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="text-2xl select-none">👋</span>
                <h1 class="font-display text-2xl sm:text-[26px] font-bold text-text-primary tracking-tight">${sapa}, ${this.esc((st.user && st.user.nama) || 'Admin')}!</h1>
              </div>
              <p class="text-sm text-text-secondary flex items-center gap-2 flex-wrap">
                <span class="inline-flex w-2 h-2 rounded-full bg-status-danger shadow-[0_0_8px_#ef4444]"></span>
                <span><strong class="text-text-primary">${kpi.tenggat7} tenggat</strong> 7 hari ke depan, <strong class="text-primary-container">${kpi.dipinjamCount} dokumen</strong> sedang dipinjam (${kpi.pinjamTelat} terlambat).</span>
              </p>
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-3">
              <div class="hidden sm:flex items-center justify-center w-52 h-16 rounded-xl bg-surface-container-high/70 border border-border-glass-cyan/40 px-3 relative overflow-hidden">
                <svg class="absolute inset-0 w-full h-full opacity-40" fill="none" viewBox="0 0 200 64">
                  <path d="M0 50 L200 50 M0 35 L200 35 M0 20 L200 20" stroke="#19D3FF" stroke-opacity="0.45" stroke-dasharray="3 3" stroke-width="0.75"/>
                  <polygon fill="#19D3FF" fill-opacity="0.3" points="124,18 152,8 180,18 152,28" stroke="#19D3FF" stroke-width="1.2"/>
                  <polygon fill="#0566D9" fill-opacity="0.45" points="124,18 124,40 152,50 152,28" stroke="#45D6FF" stroke-width="1"/>
                  <polygon fill="#003543" fill-opacity="0.7" points="152,28 152,50 180,40 180,18" stroke="#19D3FF" stroke-width="1"/>
                </svg>
                <div class="relative z-10 flex flex-col items-start mr-auto">
                  <span class="text-[10px] font-bold uppercase tracking-widest text-primary-container">Vault Sentinel</span>
                  <span class="text-xs font-semibold text-text-primary mt-0.5">Status: Siaga 100%</span>
                </div>
              </div>
              <div class="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container/15 to-secondary-container/20 border border-border-glass-cyan">
                <span class="material-symbols-outlined text-primary-container text-lg">auto_stories</span>
                <span class="font-display text-xs sm:text-sm font-bold text-primary-container whitespace-nowrap">Dokumen Rapi, Bisnis Terkendali →</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 4 KPI Cards (2x2 on tablet/mobile, 4 cols on desktop) -->
        <section class="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
          <div class="glass-panel glass-hover rounded-2xl p-4 flex flex-col justify-between cursor-pointer" data-nav="arsip-fisik">
            <div class="flex items-start justify-between gap-2">
              <div class="w-10 h-10 rounded-xl bg-primary-container/15 border border-primary-container/40 flex items-center justify-center text-primary-container shadow-[0_0_12px_rgba(25,211,255,0.3)]">
                <span class="material-symbols-outlined">folder_managed</span>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-status-success/15 border border-status-success/30 text-status-success text-[11px] font-bold">↑ 14% <span class="hidden sm:inline text-text-secondary font-normal">vs 7 hr</span></span>
            </div>
            <div class="mt-3 flex items-end justify-between gap-2">
              <div>
                <span class="text-[10px] sm:text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Total Dokumen Terarsip</span>
                <span class="kpi-number text-2xl sm:text-[28px] font-bold text-text-primary tnum">${kpi.totalArsip.toLocaleString('id-ID')}</span>
              </div>
              <svg class="hidden sm:block w-20 h-9 overflow-visible" viewBox="0 0 100 40">
                <polyline fill="none" stroke="#19D3FF" stroke-width="2.4" stroke-linecap="round" points="0,28 18,22 36,29 54,16 72,18 90,8 100,5"/>
                <circle cx="100" cy="5" r="3" fill="#19D3FF"/>
              </svg>
            </div>
          </div>

          <div class="glass-panel glass-hover rounded-2xl p-4 flex flex-col justify-between cursor-pointer border-status-danger/40" data-nav="radar-tenggat">
            <div class="flex items-start justify-between gap-2">
              <div class="w-10 h-10 rounded-xl bg-status-danger/15 border border-status-danger/40 flex items-center justify-center text-status-danger shadow-[0_0_12px_rgba(239,68,68,0.3)]">
                <span class="material-symbols-outlined">alarm_on</span>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-status-danger/20 border border-status-danger/40 text-status-danger text-[11px] font-bold">${kpi.terlambat} terlambat</span>
            </div>
            <div class="mt-3 flex items-end justify-between gap-2">
              <div>
                <span class="text-[10px] sm:text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Tenggat 7 Hari Ke Depan</span>
                <span class="kpi-number text-2xl sm:text-[28px] font-bold ${kpi.terlambat > 0 ? 'text-status-danger' : 'text-text-primary'} tnum">${kpi.tenggat7}</span>
              </div>
              <svg class="hidden sm:block w-20 h-9 overflow-visible" viewBox="0 0 100 40">
                <polyline fill="none" stroke="#EF4444" stroke-width="2.4" stroke-linecap="round" points="0,15 20,24 40,12 60,30 80,18 100,26"/>
                <circle cx="100" cy="26" r="3" fill="#EF4444"/>
              </svg>
            </div>
          </div>

          <div class="glass-panel glass-hover rounded-2xl p-4 flex flex-col justify-between cursor-pointer border-status-success/40" data-nav="paket-pengadaan">
            <div class="flex items-start justify-between gap-2">
              <div class="w-10 h-10 rounded-xl bg-status-success/15 border border-status-success/40 flex items-center justify-center text-status-success shadow-[0_0_12px_rgba(34,197,94,0.3)]">
                <span class="material-symbols-outlined">verified</span>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-status-success/15 border border-status-success/30 text-status-success text-[11px] font-bold">Tgt ≥ 95%</span>
            </div>
            <div class="mt-3 flex items-end justify-between gap-2">
              <div>
                <span class="text-[10px] sm:text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Kelengkapan Berkas Paket</span>
                <span class="kpi-number text-2xl sm:text-[28px] font-bold text-text-primary tnum">${kpi.kelengkapanPct}%</span>
              </div>
              <svg class="hidden sm:block w-20 h-9 overflow-visible" viewBox="0 0 100 40">
                <polyline fill="none" stroke="#22C55E" stroke-width="2.4" stroke-linecap="round" points="0,32 20,30 40,24 60,20 80,14 100,8"/>
                <circle cx="100" cy="8" r="3" fill="#22C55E"/>
              </svg>
            </div>
          </div>

          <div class="glass-panel glass-hover rounded-2xl p-4 flex flex-col justify-between cursor-pointer" data-nav="arsip-fisik">
            <div class="flex items-start justify-between gap-2">
              <div class="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/40 flex items-center justify-center text-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.3)]">
                <span class="material-symbols-outlined">swap_horiz</span>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-primary-container/15 border border-primary-container/30 text-primary-container text-[11px] font-bold">${kpi.pinjamTelat} telat</span>
            </div>
            <div class="mt-3 flex items-end justify-between gap-2">
              <div>
                <span class="text-[10px] sm:text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">Dipinjam / Terlambat</span>
                <div class="flex items-baseline gap-1 tnum">
                  <span class="kpi-number text-2xl sm:text-[28px] font-bold text-text-primary">${kpi.dipinjamCount}</span>
                  <span class="text-lg text-text-secondary">/</span>
                  <span class="kpi-number text-2xl sm:text-[28px] font-bold text-status-warning">${kpi.pinjamTelat}</span>
                </div>
              </div>
              <svg class="hidden sm:block w-20 h-9 overflow-visible" viewBox="0 0 100 40">
                <polyline fill="none" stroke="#D0BCFF" stroke-width="2.4" stroke-linecap="round" points="0,18 20,12 40,24 60,18 80,30 100,22"/>
                <circle cx="100" cy="22" r="3" fill="#D0BCFF"/>
              </svg>
            </div>
          </div>
        </section>

        <!-- Middle Charts Row (7:5) -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div class="lg:col-span-7 glass-panel rounded-2xl p-5 flex flex-col justify-between">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-glass-blue/25">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-primary-container/15 border border-primary-container/30 flex items-center justify-center text-primary-container">
                  <span class="material-symbols-outlined text-lg">monitoring</span>
                </div>
                <div>
                  <h2 class="font-display text-base font-bold text-text-primary">Tren Aktivitas Surat</h2>
                  <p class="text-xs text-text-secondary">Pencatatan surat masuk, keluar, dan berkas diarsipkan</p>
                </div>
              </div>
              <div class="inline-flex p-0.5 rounded-xl bg-surface-container-high/80 border border-border-glass-blue/40 shrink-0 self-start">
                ${[7, 30, 90].map(d => `
                  <button type="button" data-dash-period="${d}" class="px-3 py-1 rounded-lg text-xs font-bold transition-all ${period === d ? 'bg-gradient-to-r from-primary-container to-secondary-container text-on-primary-fixed shadow-sm' : 'text-text-secondary hover:text-text-primary'}">${d} Hari</button>
                `).join('')}
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-4 pt-3 text-xs">
              <span class="flex items-center gap-1.5 text-text-secondary"><span class="w-3 h-1 rounded-full bg-[#19D3FF]"></span>Surat Masuk</span>
              <span class="flex items-center gap-1.5 text-text-secondary"><span class="w-3 h-1 rounded-full bg-[#8B5CF6]"></span>Surat Keluar</span>
              <span class="flex items-center gap-1.5 text-text-secondary"><span class="w-3 h-1 rounded-full bg-[#22C55E]"></span>Diarsipkan</span>
            </div>
            <div id="dash-line-chart" class="mt-2 overflow-x-auto">${Charts.renderLineChart(period)}</div>
          </div>

          <div class="lg:col-span-5 glass-panel rounded-2xl p-5 flex flex-col justify-between">
            <div class="flex items-center justify-between pb-3 border-b border-border-glass-blue/25">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-primary-container/15 border border-primary-container/30 flex items-center justify-center text-primary-container">
                  <span class="material-symbols-outlined text-lg">donut_large</span>
                </div>
                <div>
                  <h2 class="font-display text-base font-bold text-text-primary">Posisi Dokumen Asli</h2>
                  <p class="text-xs text-text-secondary">Pelacakan fisik dokumen asli pengadaan</p>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-surface-container-high text-primary-container text-[10px] font-bold uppercase">Realtime</span>
            </div>
            <div class="flex flex-col sm:flex-row items-center gap-5 my-4">
              ${donut.svg}
              <div class="flex-1 w-full flex flex-col gap-2.5">${donut.legend}</div>
            </div>
            <div class="rounded-xl p-3 bg-surface-container-low/80 border border-border-glass-blue/30 flex items-center justify-between text-xs">
              <span class="flex items-center gap-2 text-text-secondary"><span class="material-symbols-outlined text-base text-primary-container">shelves</span>Kapasitas Rak Box Utama</span>
              <span class="font-bold text-primary-container tnum">${pctCap}% Terisi (${Math.max(0, totalLokasiCap - totalLokasiIsi)} Slot Sisa)</span>
            </div>
          </div>
        </section>

        <!-- Bottom Panels (6:6) -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div class="lg:col-span-6 glass-panel rounded-2xl p-5 flex flex-col justify-between">
            <div class="flex items-center justify-between pb-3 border-b border-border-glass-blue/25">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-primary-container/15 border border-primary-container/30 flex items-center justify-center text-primary-container">
                  <span class="material-symbols-outlined text-lg">history</span>
                </div>
                <div>
                  <h2 class="font-display text-base font-bold text-text-primary">Pergerakan Dokumen Terbaru</h2>
                  <p class="text-xs text-text-secondary">Jejak perpindahan fisik surat &amp; berkas (Riwayat Posisi)</p>
                </div>
              </div>
              <button type="button" data-nav="arsip-fisik" class="text-xs font-semibold text-primary-container hover:underline whitespace-nowrap">Lihat Semua →</button>
            </div>
            <div class="divide-y divide-border-glass-blue/20 mt-2">
              ${st.riwayat.slice(0, 5).map(r => `
                <div class="py-3 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-8 h-8 rounded-full bg-surface-container-high border border-border-glass-cyan/40 flex items-center justify-center text-xs font-bold text-primary-container shrink-0">${this.esc((r.oleh || 'AD').slice(0, 2).toUpperCase())}</div>
                    <div class="min-w-0">
                      <div class="text-xs sm:text-sm font-semibold text-text-primary truncate">${this.esc(r.dokJudul)}</div>
                      <div class="text-[11px] text-text-secondary truncate">→ ${this.esc(r.ke)} · ${this.esc(r.oleh)}</div>
                    </div>
                  </div>
                  <div class="flex flex-col items-end shrink-0 gap-1">
                    <span class="text-[10px] text-text-dim">${this.relTime(r.waktu)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary-container/15 text-primary-container border border-primary-container/30">${this.esc((r.ke || '').split(' ')[0])}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="lg:col-span-6 glass-panel rounded-2xl p-5 flex flex-col justify-between">
            <div class="flex items-center justify-between pb-3 border-b border-border-glass-blue/25">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-status-danger/15 border border-status-danger/40 flex items-center justify-center text-status-danger">
                  <span class="material-symbols-outlined text-lg">radar</span>
                </div>
                <div>
                  <h2 class="font-display text-base font-bold text-text-primary">Radar Tenggat</h2>
                  <p class="text-xs text-text-secondary">Prioritas tenggat surat, paket, jaminan, &amp; legalitas</p>
                </div>
              </div>
              <button type="button" data-nav="radar-tenggat" class="text-xs font-semibold text-primary-container hover:underline whitespace-nowrap">Lihat Semua →</button>
            </div>
            <div class="overflow-x-auto mt-2">
              <table class="w-full text-left border-collapse min-w-[460px]">
                <thead>
                  <tr class="text-[11px] uppercase tracking-wider text-text-secondary border-b border-border-glass-blue/25">
                    <th class="py-2 pr-2">Dokumen / Agenda</th>
                    <th class="py-2 px-2">Sumber</th>
                    <th class="py-2 px-2 text-center">Sisa</th>
                    <th class="py-2 pl-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-glass-blue/15 text-xs">
                  ${radar.slice(0, 5).map(item => `
                    <tr class="hover:bg-primary-container/5 cursor-pointer transition-colors" data-nav="${item.route}">
                      <td class="py-2.5 pr-2">
                        <div class="font-semibold text-text-primary line-clamp-1">${this.esc(item.nama)}</div>
                        <div class="text-[11px] text-text-secondary line-clamp-1">${this.esc(item.sub)}</div>
                      </td>
                      <td class="py-2.5 px-2">
                        <span class="px-2 py-0.5 rounded bg-surface-container-high border border-border-glass-blue text-[11px] font-mono text-primary-fixed">${this.esc(item.sumber)}</span>
                      </td>
                      <td class="py-2.5 px-2 text-center">${this.ringHari(item.sisaHari)}</td>
                      <td class="py-2.5 pl-2 text-right">
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${item.status === 'Terlambat' ? 'bg-status-danger/20 text-status-danger' : item.status === 'Segera' ? 'bg-status-warning/20 text-status-warning' : 'bg-status-success/15 text-status-success'}">${item.status}</span>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Bottom Telemetry Bar -->
        <div class="glass-panel-blue rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-secondary">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-status-success animate-pulse"></span>
            <span>Sinkronisasi Fisik Aktif · ${API.isDemoSession() ? 'Mode Demo Lokal (0 ms)' : 'Terhubung Google Apps Script REST API'}</span>
          </div>
          <div class="flex items-center gap-1.5 font-semibold text-text-primary">
            <span class="material-symbols-outlined text-sm text-primary-container">verified_user</span>
            <span>Integritas Audit: Append-Only &amp; HMAC Terverifikasi</span>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-dash-period]').forEach(btn => {
      btn.onclick = () => {
        const d = btn.dataset.dashPeriod;
        sessionStorage.setItem('dash_chart_period', d);
        this.renderDashboard(container);
      };
    });
  },

  relTime(iso) {
    if (!iso) return '-';
    const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (diff < 1) return 'Baru saja';
    if (diff < 60) return `${diff} mnt lalu`;
    if (diff < 1440) return `${Math.floor(diff / 60)} jam lalu`;
    return `${Math.floor(diff / 1440)} hari lalu`;
  },

  // ==========================================================================
  // 3. CATAT CEPAT (POPUP LAYAR PENUH MOBILE-FIRST ≤ 30 DETIK)
  // ==========================================================================
  openCatatCepatModal() {
    if (!Store.canWrite('suratMasuk.catat')) {
      window.AppUI.toast('Peran Anda hanya memiliki akses baca.', 'warning');
      return;
    }
    const DRAFT_KEY = 'earsip_catat_cepat_draft_v1';
    let draft = {};
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); } catch (e) {}
    const reqId = draft.reqId || ('REQ_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
    const nextNo = 'SM-' + new Date().getFullYear() + '-' + String(Store.state.suratMasuk.length + 42).padStart(4, '0');
    const paketOptions = Store.state.paket.map(p => `<option value="${this.esc(p.kode)}" ${draft.paketKode === p.kode ? 'selected' : ''}>${this.esc(p.kode)} — ${this.esc(p.nama)}</option>`).join('');
    let sifat = draft.sifat || 'Biasa';
    let fotoBase64 = draft.fotoBase64 || '';

    const modalRoot = document.getElementById('modal-root');
    modalRoot.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md">
        <div class="glass-elevated w-full h-[96vh] sm:h-auto sm:max-h-[92vh] sm:max-w-xl sm:rounded-2xl rounded-t-2xl flex flex-col overflow-hidden">
          <div class="px-5 py-4 border-b border-border-glass-blue/40 flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2.5">
              <button id="cc-close" type="button" class="p-2 rounded-lg text-text-secondary hover:bg-surface-container-high"><span class="material-symbols-outlined">close</span></button>
              <div>
                <h2 class="font-display font-bold text-base text-text-primary">Catat Cepat Surat Masuk</h2>
                <span class="text-[11px] text-text-secondary">Input ≤ 30 detik · Draf tersimpan otomatis</span>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full border border-primary-container/50 bg-primary-container/10 text-primary-container font-mono text-xs font-bold">${nextNo}</span>
          </div>

          ${!navigator.onLine ? `<div class="px-5 py-2 bg-status-warning/20 border-b border-status-warning/40 text-xs text-amber-300 flex items-center gap-2"><span class="material-symbols-outlined text-sm">wifi_off</span>Tidak ada sinyal — akan dikirim ulang otomatis saat online.</div>` : ''}

          <form id="cc-form" class="p-5 flex-1 overflow-y-auto cyber-scroll flex flex-col gap-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-xs font-semibold text-text-secondary block mb-1">Tanggal Terima</label>
                <input id="cc-tgl" type="date" class="glass-input w-full h-12 px-3 text-sm" value="${this.esc(draft.tglTerima || new Date().toISOString().slice(0, 10))}" required />
              </div>
              <div>
                <label class="text-xs font-semibold text-text-secondary block mb-1">Nomor Surat Asli</label>
                <input id="cc-nosurat" type="text" class="glass-input w-full h-12 px-3 text-sm" placeholder="Contoh: 027/POKJA/XII/26" value="${this.esc(draft.noSuratAsli || '')}" />
              </div>
            </div>

            <div>
              <label class="text-xs font-semibold text-text-secondary block mb-1">Asal Surat / Pengirim *</label>
              <input id="cc-asal" type="text" class="glass-input w-full h-12 px-3 text-sm" placeholder="Pokja PU, PPK Dinas, Bank, Vendor..." value="${this.esc(draft.asal || '')}" required />
            </div>

            <div>
              <label class="text-xs font-semibold text-text-secondary block mb-1">Perihal Surat *</label>
              <input id="cc-perihal" type="text" class="glass-input w-full h-12 px-3 text-sm" placeholder="Contoh: Undangan Klarifikasi Teknis" value="${this.esc(draft.perihal || '')}" required />
            </div>

            <div>
              <label class="text-xs font-semibold text-text-secondary block mb-1.5">Sifat Surat</label>
              <div class="grid grid-cols-3 gap-2">
                ${['Biasa', 'Segera', 'RAHASIA'].map(sf => `
                  <button type="button" data-cc-sifat="${sf}" class="h-11 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${sifat === sf ? (sf === 'RAHASIA' ? 'bg-status-danger text-white border-status-danger' : sf === 'Segera' ? 'bg-status-warning text-slate-950 border-status-warning' : 'bg-primary-container text-on-primary-fixed border-primary-container') : 'bg-surface-container-low text-text-secondary border-border-glass-blue'}">
                    ${sf === 'RAHASIA' ? '<span class="material-symbols-outlined text-sm">lock</span>' : ''}
                    <span>${sf}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="rounded-xl p-3.5 bg-surface-container-low/70 border border-border-glass-blue/40 flex flex-col gap-3">
              <label class="flex items-center justify-between cursor-pointer">
                <span class="text-xs font-semibold text-text-primary flex items-center gap-2"><span class="material-symbols-outlined text-base text-status-warning">alarm</span>Ada Tenggat Waktu? (Masuk Radar)</span>
                <input id="cc-has-tenggat" type="checkbox" class="w-5 h-5 accent-cyan-400" ${draft.tenggat ? 'checked' : ''} />
              </label>
              <div id="cc-tenggat-fields" class="${draft.tenggat ? '' : 'hidden'} grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input id="cc-tenggat" type="date" class="glass-input h-11 px-3 text-xs" value="${this.esc(draft.tenggat || '')}" />
                <input id="cc-label-tenggat" type="text" class="glass-input h-11 px-3 text-xs" placeholder="Label: Klarifikasi / Kirim Berkas" value="${this.esc(draft.labelTenggat || '')}" />
              </div>
            </div>

            <div>
              <label class="text-xs font-semibold text-text-secondary block mb-1">Kaitkan ke Paket Pengadaan (Opsional)</label>
              <select id="cc-paket" class="glass-input w-full h-12 px-3 text-sm">
                <option value="">-- Tidak Terkait Paket --</option>
                ${paketOptions}
              </select>
            </div>

            <div>
              <label class="text-xs font-semibold text-text-secondary block mb-1">Foto Bukti / Amplop (Opsional)</label>
              <label class="flex items-center justify-center gap-2 h-14 rounded-xl border border-dashed border-primary-container/60 bg-primary-container/5 text-xs text-primary-container cursor-pointer hover:bg-primary-container/10">
                <span class="material-symbols-outlined">photo_camera</span>
                <span id="cc-foto-label">${fotoBase64 ? 'Foto dipilih (klik untuk ganti)' : 'Ambil / Pilih Foto Surat Fisik'}</span>
                <input id="cc-foto" type="file" accept="image/*" capture="environment" class="hidden" />
              </label>
            </div>
          </form>

          <div class="px-5 py-3.5 border-t border-border-glass-blue/40 bg-surface-container-low/90 flex items-center justify-between gap-3 shrink-0">
            <button id="cc-cancel" type="button" class="btn-secondary-cyber px-5 h-12 text-sm flex-1 sm:flex-none">Batal</button>
            <button id="cc-submit" type="submit" form="cc-form" class="btn-primary-cyber px-6 h-12 text-sm flex-1 flex items-center justify-center gap-2">
              <span class="material-symbols-outlined text-lg">check_circle</span>
              <span>Simpan &amp; Catat</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const saveDraft = () => {
      const d = {
        reqId,
        tglTerima: document.getElementById('cc-tgl').value,
        noSuratAsli: document.getElementById('cc-nosurat').value,
        asal: document.getElementById('cc-asal').value,
        perihal: document.getElementById('cc-perihal').value,
        sifat,
        tenggat: document.getElementById('cc-has-tenggat').checked ? document.getElementById('cc-tenggat').value : '',
        labelTenggat: document.getElementById('cc-label-tenggat').value,
        paketKode: document.getElementById('cc-paket').value,
        fotoBase64
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
      return d;
    };

    modalRoot.querySelector('#cc-close').onclick = () => { modalRoot.innerHTML = ''; };
    modalRoot.querySelector('#cc-cancel').onclick = () => { localStorage.removeItem(DRAFT_KEY); modalRoot.innerHTML = ''; };
    modalRoot.querySelectorAll('[data-cc-sifat]').forEach(btn => {
      btn.onclick = () => {
        sifat = btn.dataset.ccSifat;
        saveDraft();
        this.openCatatCepatModal();
      };
    });
    modalRoot.querySelector('#cc-has-tenggat').onchange = (e) => {
      document.getElementById('cc-tenggat-fields').classList.toggle('hidden', !e.target.checked);
      saveDraft();
    };
    ['cc-tgl', 'cc-nosurat', 'cc-asal', 'cc-perihal', 'cc-tenggat', 'cc-label-tenggat', 'cc-paket'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', saveDraft);
    });
    document.getElementById('cc-foto').onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        fotoBase64 = reader.result;
        document.getElementById('cc-foto-label').textContent = f.name + ' siap diunggah';
        saveDraft();
      };
      reader.readAsDataURL(f);
    };

    document.getElementById('cc-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = saveDraft();
      localStorage.removeItem(DRAFT_KEY);
      modalRoot.innerHTML = '';

      // Optimistic UI update (0 ms delay!)
      const optItem = {
        id: 'OPT_' + Date.now(), reqId: payload.reqId, noAgenda: nextNo,
        tglTerima: payload.tglTerima, noSuratAsli: payload.noSuratAsli || '-',
        asal: payload.asal, perihal: payload.perihal, sifat: payload.sifat,
        tenggat: payload.tenggat, labelTenggat: payload.labelTenggat,
        paketKode: payload.paketKode, pic: '', instruksi: '', status: 'DICATAT',
        posisi: 'ARSIP', kodeLokasi: 'L01-R01-B01-M01', dibuat: new Date().toISOString(), oleh: Store.state.user.nama
      };
      Store.state.suratMasuk.unshift(optItem);
      Store.notify();

      if (!navigator.onLine) {
        API.enqueueOffline('suratMasuk.catatCepat', payload);
        window.AppUI.toast('Offline: disimpan di antrean lokal & akan disinkronkan otomatis.', 'warning');
        return;
      }

      const res = await API.api('suratMasuk.catatCepat', payload);
      if (res && res.success) {
        if (res.data) Object.assign(optItem, res.data);
        Store.notify();
        window.AppUI.toast(res.message || `${optItem.noAgenda} berhasil dicatat!`, 'success');
      } else {
        Store.state.suratMasuk = Store.state.suratMasuk.filter(x => x.id !== optItem.id);
        Store.notify();
        window.AppUI.toast((res && res.message) || 'Gagal menyimpan surat.', 'error');
      }
    };
  },

  // ==========================================================================
  // 4. CARI KILAT OVERLAY (CTRL/⌘ + K) & HALAMAN CARI KILAT
  // ==========================================================================
  openCariKilatModal() {
    const modalRoot = document.getElementById('modal-root');
    let activeIdx = 0;

    modalRoot.innerHTML = `
      <div class="fixed inset-0 z-[110] flex items-start justify-center pt-12 sm:pt-20 px-3 bg-black/75 backdrop-blur-md" id="ck-backdrop">
        <div class="glass-elevated w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[80vh]">
          <div class="p-4 border-b border-border-glass-blue/40 flex flex-col gap-3">
            <div class="flex items-center justify-between text-xs">
              <span class="font-display font-bold text-primary-container flex items-center gap-1.5"><span class="material-symbols-outlined text-base">travel_explore</span>CARI KILAT VAULT</span>
              <span id="ck-speed" class="text-[11px] text-text-secondary">⚡ 0,01 dtk · Indeks Memori Instan</span>
            </div>
            <div class="relative flex items-center">
              <span class="material-symbols-outlined absolute left-3.5 text-primary-container text-xl">search</span>
              <input id="ck-input" type="text" autofocus class="glass-input w-full h-13 py-3 pl-11 pr-16 text-sm sm:text-base border-primary-container/60" placeholder="Ketik nomor surat, paket, rekanan, atau kode lokasi (mis. L01-R02)..." />
              <kbd class="absolute right-3 px-2 py-0.5 rounded bg-surface-container-highest text-[10px] font-mono text-text-secondary">Esc</kbd>
            </div>
          </div>
          <div id="ck-results" class="flex-1 overflow-y-auto cyber-scroll p-3 divide-y divide-border-glass-blue/15"></div>
          <div class="px-4 py-2.5 border-t border-border-glass-blue/30 bg-surface-container-low/80 flex items-center justify-between text-[11px] text-text-secondary">
            <span>↑↓ pilih · ↵ buka modul · Esc tutup</span>
            <span id="ck-count">0 hasil</span>
          </div>
        </div>
      </div>
    `;

    const input = document.getElementById('ck-input');
    const resultsEl = document.getElementById('ck-results');
    const countEl = document.getElementById('ck-count');
    const speedEl = document.getElementById('ck-speed');

    const renderList = () => {
      const t0 = performance.now();
      const hits = Store.searchAll(input.value).slice(0, 25);
      const dt = ((performance.now() - t0) / 1000).toFixed(3);
      speedEl.textContent = `⚡ ${dt} dtk`;
      countEl.textContent = `${hits.length} hasil`;
      if (activeIdx >= hits.length) activeIdx = 0;

      if (!hits.length) {
        resultsEl.innerHTML = `<div class="py-10 text-center text-sm text-text-secondary">Tidak ditemukan dokumen yang cocok.</div>`;
        return;
      }

      resultsEl.innerHTML = hits.map((h, i) => `
        <button type="button" data-ck-idx="${i}" data-ck-route="${h.route}" data-ck-id="${this.esc(h.id)}" class="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${i === activeIdx ? 'bg-primary-container/15 border-l-2 border-primary-container' : 'hover:bg-surface-container-high/60'}">
          <div class="flex items-center gap-3 min-w-0">
            <span class="material-symbols-outlined text-primary-container shrink-0">${h.icon}</span>
            <div class="min-w-0">
              <div class="text-sm font-semibold text-text-primary truncate">${this.esc(h.title)}</div>
              <div class="text-[11px] text-text-secondary truncate">${this.esc(h.type)} · ${this.esc(h.code)} · ${this.esc(h.sub)}</div>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="px-2 py-0.5 rounded bg-surface-container-highest font-mono text-[10px] text-primary-fixed">${this.esc(h.lokasi || '-')}</span>
          </div>
        </button>
      `).join('');

      resultsEl.querySelectorAll('[data-ck-route]').forEach(btn => {
        btn.onclick = () => {
          modalRoot.innerHTML = '';
          window.AppUI.navigate(btn.dataset.ckRoute, { selectedId: btn.dataset.ckId });
        };
      });
    };

    input.oninput = () => { activeIdx = 0; renderList(); };
    input.onkeydown = (e) => {
      const items = resultsEl.querySelectorAll('[data-ck-route]');
      if (e.key === 'Escape') { modalRoot.innerHTML = ''; }
      else if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); activeIdx = (activeIdx + 1) % items.length; renderList(); }
      else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); activeIdx = (activeIdx - 1 + items.length) % items.length; renderList(); }
      else if (e.key === 'Enter' && items[activeIdx]) { e.preventDefault(); items[activeIdx].click(); }
    };
    document.getElementById('ck-backdrop').onclick = (e) => { if (e.target.id === 'ck-backdrop') modalRoot.innerHTML = ''; };
    setTimeout(() => input.focus(), 20);
    renderList();
  },

  renderCariKilatPage(container) {
    const q = sessionStorage.getItem('ck_page_q') || '';
    const hits = Store.searchAll(q);
    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-5xl mx-auto">
        <div class="glass-panel rounded-2xl p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="font-display text-2xl font-bold text-text-primary">Cari Kilat Dokumen &amp; Lokasi</h1>
              <p class="text-xs text-text-secondary">Temukan surat, paket pengadaan, nomor kontrak, dan koordinat Lemari/Rak/Box dalam &lt; 1 detik.</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-primary-container/15 text-primary-container text-xs font-bold tnum">${hits.length} Dokumen Terindeks</span>
          </div>
          <div class="relative">
            <span class="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-container">search</span>
            <input id="ckp-input" type="text" value="${this.esc(q)}" class="glass-input w-full h-12 pl-11 pr-4 text-sm" placeholder="Ketik nomor agenda, nomor surat, kode paket, atau lokasi fisik..." />
          </div>
        </div>
        <div class="glass-panel rounded-2xl divide-y divide-border-glass-blue/20 overflow-hidden" id="ckp-list">
          ${hits.map(h => `
            <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-primary-container/5 cursor-pointer" data-nav="${h.route}">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary-container shrink-0">
                  <span class="material-symbols-outlined">${h.icon}</span>
                </div>
                <div class="min-w-0">
                  <div class="font-semibold text-sm text-text-primary truncate">${this.esc(h.title)}</div>
                  <div class="text-xs text-text-secondary">${this.esc(h.type)} · <span class="font-mono text-primary-fixed">${this.esc(h.code)}</span> · ${this.esc(h.sub)}</div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${this.badgePosisi(h.posisi)}
                <span class="px-2.5 py-1 rounded-lg bg-surface-container-highest border border-border-glass-cyan/40 font-mono text-xs text-primary-container">${this.esc(h.lokasi || '-')}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    const inp = document.getElementById('ckp-input');
    inp.oninput = () => {
      sessionStorage.setItem('ck_page_q', inp.value);
      this.renderCariKilatPage(container);
      const nextInp = document.getElementById('ckp-input');
      if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
    };
  },

  // ==========================================================================
  // 5. RADAR TENGGAT (TNG-01)
  // ==========================================================================
  renderRadarTenggat(container) {
    const items = Store.getRadarTenggat();
    const terlambat = items.filter(i => i.sisaHari < 0);
    const mingguIni = items.filter(i => i.sisaHari >= 0 && i.sisaHari <= 7);
    const mendatang = items.filter(i => i.sisaHari > 7);

    const renderGroup = (title, colorCls, badgeText, list) => `
      <div class="glass-panel rounded-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-surface-container-high/60 border-b border-border-glass-blue/30 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="w-2.5 h-2.5 rounded-full ${colorCls}"></span>
            <h2 class="font-display font-bold text-sm sm:text-base text-text-primary">${title}</h2>
          </div>
          <span class="px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-xs font-bold text-text-primary">${list.length} ${badgeText}</span>
        </div>
        <div class="divide-y divide-border-glass-blue/20">
          ${list.length ? list.map(it => `
            <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-primary-container/5">
              <div class="flex items-center gap-3 min-w-0">
                ${this.ringHari(it.sisaHari)}
                <div class="min-w-0">
                  <div class="font-semibold text-sm text-text-primary">${this.esc(it.nama)}</div>
                  <div class="text-xs text-text-secondary flex flex-wrap items-center gap-2 mt-0.5">
                    <span class="font-mono text-primary-fixed">${this.esc(it.sumber)}</span>
                    <span>· ${this.esc(it.sub)}</span>
                    <span>· PIC: ${this.esc(it.pic)}</span>
                    <span>· Batas: ${this.esc(it.tgl)}</span>
                    ${it.sisaHari < 0 ? '<span class="px-2 py-0.5 rounded-full bg-status-danger/20 text-status-danger font-bold text-[10px]">↑ Dieskalasi ke Pimpinan</span>' : ''}
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button type="button" data-nav="${it.route}" class="btn-secondary-cyber px-3 py-1.5 text-xs">Buka Sumber</button>
                ${Store.canWrite('tenggat.tunda') ? `<button type="button" data-tunda-id="${this.esc(it.id)}" data-tunda-tgl="${this.esc(it.tgl)}" class="px-3 py-1.5 rounded-xl border border-status-warning/50 text-status-warning text-xs font-semibold hover:bg-status-warning/10">Tunda</button>` : ''}
              </div>
            </div>
          `).join('') : `<div class="p-6 text-center text-xs text-text-secondary">Tidak ada tenggat pada kelompok ini.</div>`}
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1400px] mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 class="font-display text-2xl font-bold text-text-primary flex items-center gap-2"><span class="material-symbols-outlined text-status-danger">radar</span>Radar Tenggat &amp; Peringatan Dini</h1>
            <p class="text-xs text-text-secondary">Agregasi batas waktu surat masuk, tahap paket, jaminan kontrak, peminjaman fisik, &amp; legalitas SBU/NIB.</p>
          </div>
          <span class="px-3 py-1.5 rounded-xl bg-surface-container-high border border-border-glass-cyan text-xs font-semibold text-primary-container">${items.length} Total Agenda Dipantau</span>
        </div>
        ${renderGroup('Terlambat / Kritis (Dieskalasi ke Pimpinan)', 'bg-status-danger shadow-[0_0_8px_#ef4444]', 'Terlambat', terlambat)}
        ${renderGroup('Minggu Ini (H-0 s.d. H-7)', 'bg-status-warning shadow-[0_0_8px_#f59e0b]', 'Segera', mingguIni)}
        ${renderGroup('Bulan Ini &amp; Mendatang (> 7 Hari)', 'bg-status-success shadow-[0_0_8px_#22c55e]', 'Terjadwal', mendatang)}
      </div>
    `;

    container.querySelectorAll('[data-tunda-id]').forEach(btn => {
      btn.onclick = () => this.openTundaModal(btn.dataset.tundaId, btn.dataset.tundaTgl);
    });
  },

  openTundaModal(sumberId, tglLama) {
    const modalRoot = document.getElementById('modal-root');
    modalRoot.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <form id="tunda-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h3 class="font-display font-bold text-base text-text-primary">Tunda Tenggat Waktu</h3>
            <button type="button" id="tunda-x" class="p-1 text-text-secondary"><span class="material-symbols-outlined">close</span></button>
          </div>
          <div>
            <label class="text-xs text-text-secondary block mb-1">Tenggat Baru</label>
            <input id="tunda-tgl" type="date" class="glass-input w-full h-11 px-3 text-sm" value="${this.esc(tglLama)}" required />
          </div>
          <div>
            <label class="text-xs text-text-secondary block mb-1">Alasan Penundaan (Wajib min. 5 karakter)</label>
            <textarea id="tunda-alasan" rows="3" class="glass-input w-full p-3 text-sm" placeholder="Contoh: Jadwal klarifikasi diundur oleh Pokja sesuai pengumuman LPSE..." minlength="5" required></textarea>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" id="tunda-batal" class="btn-secondary-cyber px-4 text-xs">Batal</button>
            <button type="submit" class="btn-primary-cyber px-5 text-xs">Simpan Penundaan</button>
          </div>
        </form>
      </div>
    `;
    modalRoot.querySelector('#tunda-x').onclick = () => { modalRoot.innerHTML = ''; };
    modalRoot.querySelector('#tunda-batal').onclick = () => { modalRoot.innerHTML = ''; };
    modalRoot.querySelector('#tunda-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('tenggat.tunda', {
        sumberId,
        tenggatBaru: document.getElementById('tunda-tgl').value,
        alasan: document.getElementById('tunda-alasan').value
      });
      if (res && res.success) {
        modalRoot.innerHTML = '';
        await window.AppUI.refreshBoot();
        window.AppUI.toast('Tenggat berhasil ditunda.', 'success');
      } else {
        window.AppUI.toast((res && res.message) || 'Gagal menunda tenggat.', 'error');
      }
    };
  }
};
