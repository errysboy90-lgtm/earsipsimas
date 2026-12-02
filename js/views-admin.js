/**
 * ============================================================================
 * Views Admin — Laporan & Rekap + Pengaturan, Script Properties, Migrasi DB & Audit Log
 * ============================================================================
 */
window.ViewsAdmin = {
  // ==========================================================================
  // 1. LAPORAN & REKAP (LAP-01)
  // ==========================================================================
  renderLaporan(container) {
    if (!Store.can('laporan')) {
      container.innerHTML = `<div class="glass-panel rounded-2xl p-10 text-center max-w-md mx-auto mt-10"><span class="material-symbols-outlined text-4xl text-status-danger mb-2">lock</span><h2 class="font-display font-bold text-lg">Akses Ditolak</h2><p class="text-xs text-text-secondary mt-1">Menu Laporan &amp; Rekap tidak tersedia untuk peran Staf.</p></div>`;
      return;
    }

    const st = Store.state;
    const totalSm = st.suratMasuk.length;
    const totalSk = st.suratKeluar.length;
    const diterimaSk = st.suratKeluar.filter(s => s.status === 'DITERIMA').length;

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-primary-container">LAP-01 · Statistik &amp; Cetakan Resmi</span>
            <h1 class="font-display text-2xl font-bold text-text-primary">Laporan, Rekapitulasi &amp; Pusat Cetak</h1>
            <p class="text-xs text-text-secondary">Ekspor Excel (CSV) aman dari injeksi formula, cetak PDF peramban, dan formulir resmi A4/A5/Thermal.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="lap-csv-sm" type="button" class="btn-secondary-cyber px-3.5 text-xs">Unduh CSV Surat Masuk</button>
            <button id="lap-csv-sk" type="button" class="btn-secondary-cyber px-3.5 text-xs">Unduh CSV Surat Keluar</button>
            <button id="lap-pdf" type="button" class="btn-primary-cyber px-4 text-xs">Cetak PDF Laporan</button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="glass-panel rounded-2xl p-5">
            <div class="text-xs text-text-secondary">Total Agenda Surat Masuk</div>
            <div class="font-display text-3xl font-bold text-primary-container mt-1 tnum">${totalSm}</div>
            <div class="text-[11px] text-text-dim mt-1">Termasuk dokumentasi disposisi &amp; lokasi</div>
          </div>
          <div class="glass-panel rounded-2xl p-5">
            <div class="text-xs text-text-secondary">Total Surat Keluar &amp; Tanda Terima</div>
            <div class="font-display text-3xl font-bold text-text-primary mt-1 tnum">${totalSk} <span class="text-sm text-status-success">(${diterimaSk} diterima)</span></div>
            <div class="text-[11px] text-text-dim mt-1">Nomor batal tercatat permanen tanpa dipakai ulang</div>
          </div>
          <div class="glass-panel rounded-2xl p-5">
            <div class="text-xs text-text-secondary">Nilai Total Paket Aktif</div>
            <div class="font-display text-2xl font-bold text-status-success mt-1 tnum">Rp ${st.paket.reduce((a, p) => a + Number(p.nilai || 0), 0).toLocaleString('id-ID')}</div>
            <div class="text-[11px] text-text-dim mt-1">${st.paket.length} paket pengadaan terdaftar</div>
          </div>
        </div>

        <!-- Galeri Cetakan Resmi -->
        <div class="glass-panel rounded-2xl p-5">
          <h2 class="font-display font-bold text-base text-text-primary mb-3">Galeri Cetakan Resmi (Kop Perusahaan)</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button id="cetak-disp" type="button" class="glass-elevated glass-hover p-4 rounded-xl text-left flex flex-col gap-2">
              <span class="material-symbols-outlined text-primary-container">description</span>
              <span class="font-semibold text-sm text-text-primary">Lembar Disposisi (A5)</span>
              <span class="text-[11px] text-text-secondary">Cetak lembar disposisi surat masuk terbaru</span>
            </button>
            <button id="cetak-eksp" type="button" class="glass-elevated glass-hover p-4 rounded-xl text-left flex flex-col gap-2">
              <span class="material-symbols-outlined text-primary-container">local_shipping</span>
              <span class="font-semibold text-sm text-text-primary">Buku Ekspedisi (A4)</span>
              <span class="text-[11px] text-text-secondary">Daftar surat keluar dengan kolom paraf kurir</span>
            </button>
            <button id="cetak-map" type="button" class="glass-elevated glass-hover p-4 rounded-xl text-left flex flex-col gap-2">
              <span class="material-symbols-outlined text-primary-container">folder</span>
              <span class="font-semibold text-sm text-text-primary">Sampul Map Paket (A4)</span>
              <span class="text-[11px] text-text-secondary">Sampul depan + daftar checklist berkas paket</span>
            </button>
            <button id="cetak-resi" type="button" class="glass-elevated glass-hover p-4 rounded-xl text-left flex flex-col gap-2">
              <span class="material-symbols-outlined text-primary-container">receipt_long</span>
              <span class="font-semibold text-sm text-text-primary">Resi Thermal 58/80mm</span>
              <span class="text-[11px] text-text-secondary">Cetak bukti kirim via Bluetooth / RawBT / Browser</span>
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('lap-csv-sm').onclick = () => ViewsSurat.exportCsv(st.suratMasuk, 'Rekap_Surat_Masuk.csv');
    document.getElementById('lap-csv-sk').onclick = () => ViewsSurat.exportCsv(st.suratKeluar, 'Rekap_Surat_Keluar.csv');
    document.getElementById('lap-pdf').onclick = () => Printables.ekspedisiA4(st.suratKeluar);
    document.getElementById('cetak-disp').onclick = () => st.suratMasuk[0] && Printables.disposisiA5(st.suratMasuk[0]);
    document.getElementById('cetak-eksp').onclick = () => Printables.ekspedisiA4(st.suratKeluar);
    document.getElementById('cetak-map').onclick = () => st.paket[0] && Printables.sampulMapA4(st.paket[0], st.checklist.filter(c => c.paketKode === st.paket[0].kode));
    document.getElementById('cetak-resi').onclick = () => st.suratKeluar[0] && StrukUI.pratinjau({ jenis: 'RESI', data: StrukUI.dataResiSurat(st.suratKeluar[0], st.config), nomor: st.suratKeluar[0].noSurat });
  },

  // ==========================================================================
  // 2. PENGATURAN & MASTER DATA (KHUSUS SUPER ADMIN)
  // ==========================================================================
  renderPengaturan(container) {
    if (!Store.can('pengaturan')) {
      container.innerHTML = `<div class="glass-panel rounded-2xl p-10 text-center max-w-md mx-auto mt-10"><span class="material-symbols-outlined text-4xl text-status-danger mb-2">admin_panel_settings</span><h2 class="font-display font-bold text-lg">Menu Khusus Super Admin</h2><p class="text-xs text-text-secondary mt-1">Menu ini tidak tersedia untuk peran Anda (${ViewsCore.esc(Store.state.user && Store.state.user.role)}).</p></div>`;
      return;
    }

    const tab = sessionStorage.getItem('adm_tab') || 'umum';
    const tabs = [
      { id: 'umum', label: 'Identitas & Penomoran', icon: 'tune' },
      { id: 'lokasi', label: 'Struktur Lokasi Rak', icon: 'shelves' },
      { id: 'pengguna', label: 'Pengguna & RBAC', icon: 'badge' },
      { id: 'rahasia', label: 'Rahasia & Script Properties', icon: 'vpn_key' },
      { id: 'migrasi', label: 'Migrasi Database', icon: 'database' },
      { id: 'log', label: 'Log Aktivitas (Audit)', icon: 'history_edu' }
    ];

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-primary-container">ADM-01 · Khusus Super Admin</span>
            <h1 class="font-display text-2xl font-bold text-text-primary">Pengaturan Sistem &amp; Master Data</h1>
            <p class="text-xs text-text-secondary">Konfigurasi identitas kop, lokasi arsip, RBAC pengguna, rahasia Script Properties, migrasi spreadsheet, &amp; audit log.</p>
          </div>
          <button id="adm-backup" type="button" class="btn-secondary-cyber px-4 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base text-primary-container">cloud_sync</span>Buat Cadangan Sekarang</button>
        </div>

        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          ${tabs.map(t => `
            <button type="button" data-adm-tab="${t.id}" class="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border ${tab === t.id ? 'bg-primary-container text-on-primary-fixed border-primary-container' : 'bg-surface-container-low text-text-secondary border-border-glass-blue'}">
              <span class="material-symbols-outlined text-base">${t.icon}</span><span>${t.label}</span>
            </button>
          `).join('')}
        </div>

        <div id="adm-body"></div>
      </div>
    `;

    container.querySelectorAll('[data-adm-tab]').forEach(b => {
      b.onclick = () => { sessionStorage.setItem('adm_tab', b.dataset.admTab); this.renderPengaturan(container); };
    });
    document.getElementById('adm-backup').onclick = async () => {
      const res = await API.api('pengaturan.cadanganSekarang', {});
      window.AppUI.toast((res && res.message) || 'Cadangan dibuat.', res && res.success ? 'success' : 'error');
      await window.AppUI.refreshBoot();
    };

    const body = document.getElementById('adm-body');
    if (tab === 'lokasi') this.renderAdmLokasi(body);
    else if (tab === 'pengguna') this.renderAdmPengguna(body);
    else if (tab === 'rahasia') this.renderAdmRahasia(body);
    else if (tab === 'migrasi') this.renderAdmMigrasi(body);
    else if (tab === 'log') this.renderAdmLog(body);
    else this.renderAdmUmum(body);
  },

  renderAdmUmum(body) {
    const c = Store.state.config || {};
    body.innerHTML = `
      <form id="adm-umum-form" class="glass-panel rounded-2xl p-6 max-w-2xl flex flex-col gap-4">
        <h2 class="font-display font-bold text-base text-text-primary">Profil Badan Usaha &amp; Format Penomoran</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="text-xs text-text-secondary block mb-1">Nama Aplikasi</label><input id="au-app" class="glass-input w-full h-10 px-3 text-xs" value="${ViewsCore.esc(c.APP_NAME || 'e-Arsip')}" /></div>
          <div><label class="text-xs text-text-secondary block mb-1">Tagline</label><input id="au-tag" class="glass-input w-full h-10 px-3 text-xs" value="${ViewsCore.esc(c.APP_TAGLINE || '')}" /></div>
          <div><label class="text-xs text-text-secondary block mb-1">Nama Badan Usaha</label><input id="au-inst" class="glass-input w-full h-10 px-3 text-xs" value="${ViewsCore.esc(c.INSTITUSI_NAMA || '')}" /></div>
          <div><label class="text-xs text-text-secondary block mb-1">Kode Instansi (No Surat)</label><input id="au-kode" class="glass-input w-full h-10 px-3 text-xs" value="${ViewsCore.esc(c.FORMAT_SURAT_KELUAR || 'WKC')}" /></div>
          <div><label class="text-xs text-text-secondary block mb-1">Telepon Resmi</label><input id="au-telp" class="glass-input w-full h-10 px-3 text-xs" value="${ViewsCore.esc(c.INSTITUSI_TELP || '')}" /></div>
          <div><label class="text-xs text-text-secondary block mb-1">Email Resmi</label><input id="au-email" class="glass-input w-full h-10 px-3 text-xs" value="${ViewsCore.esc(c.INSTITUSI_EMAIL || '')}" /></div>
        </div>
        <div><label class="text-xs text-text-secondary block mb-1">Alamat Kop Surat</label><input id="au-alamat" class="glass-input w-full h-10 px-3 text-xs" value="${ViewsCore.esc(c.INSTITUSI_ALAMAT || '')}" /></div>
        <div class="flex justify-end"><button type="submit" class="btn-primary-cyber px-5 text-xs">Simpan Pengaturan</button></div>
      </form>
    `;
    document.getElementById('adm-umum-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('pengaturan.simpanUmum', {
        APP_NAME: document.getElementById('au-app').value,
        APP_TAGLINE: document.getElementById('au-tag').value,
        INSTITUSI_NAMA: document.getElementById('au-inst').value,
        FORMAT_SURAT_KELUAR: document.getElementById('au-kode').value,
        INSTITUSI_TELP: document.getElementById('au-telp').value,
        INSTITUSI_EMAIL: document.getElementById('au-email').value,
        INSTITUSI_ALAMAT: document.getElementById('au-alamat').value
      });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
  },

  renderAdmLokasi(body) {
    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form id="adm-lok-form" class="lg:col-span-4 glass-panel rounded-2xl p-5 flex flex-col gap-3">
          <h2 class="font-display font-bold text-base text-text-primary">Tambah Lokasi Lemari/Rak/Box</h2>
          <input id="al-kode" class="glass-input h-10 px-3 text-xs font-mono" placeholder="Kode (mis. L02-R01-B02-M01)" required />
          <input id="al-lemari" class="glass-input h-10 px-3 text-xs" placeholder="Nama Lemari" required />
          <div class="grid grid-cols-2 gap-2">
            <input id="al-rak" class="glass-input h-10 px-3 text-xs" placeholder="Rak" required />
            <input id="al-box" class="glass-input h-10 px-3 text-xs" placeholder="Box" required />
          </div>
          <input id="al-kap" type="number" class="glass-input h-10 px-3 text-xs" placeholder="Kapasitas" value="40" />
          <button type="submit" class="btn-primary-cyber py-2 text-xs">Tambah Lokasi</button>
        </form>
        <div class="lg:col-span-8 glass-panel rounded-2xl p-5 divide-y divide-border-glass-blue/20 text-xs">
          ${Store.state.lokasi.map(l => `
            <div class="py-3 flex justify-between items-center">
              <div><span class="font-mono font-bold text-primary-container">${ViewsCore.esc(l.kode)}</span> · <strong>${ViewsCore.esc(l.lemari)}</strong> (${ViewsCore.esc(l.rak)} / ${ViewsCore.esc(l.box)})</div>
              <span class="text-text-secondary">${l.terisi || 0}/${l.kapasitas} slot</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.getElementById('adm-lok-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('pengaturan.simpanLokasi', {
        kode: document.getElementById('al-kode').value,
        lemari: document.getElementById('al-lemari').value,
        rak: document.getElementById('al-rak').value,
        box: document.getElementById('al-box').value,
        kapasitas: Number(document.getElementById('al-kap').value || 40)
      });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
  },

  renderAdmPengguna(body) {
    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form id="adm-usr-form" class="lg:col-span-4 glass-panel rounded-2xl p-5 flex flex-col gap-3">
          <h2 class="font-display font-bold text-base text-text-primary">Tambah / Ubah Pengguna</h2>
          <input id="au-uemail" type="email" class="glass-input h-10 px-3 text-xs" placeholder="Email Google Perusahaan *" required />
          <input id="au-unama" class="glass-input h-10 px-3 text-xs" placeholder="Nama Lengkap *" required />
          <input id="au-ujab" class="glass-input h-10 px-3 text-xs" placeholder="Jabatan" />
          <select id="au-urole" class="glass-input h-10 px-3 text-xs">
            <option>Admin</option><option>Staf</option><option>Keuangan</option><option>Pimpinan</option><option>Super Admin</option>
          </select>
          <input id="au-uwa" class="glass-input h-10 px-3 text-xs" placeholder="No. WhatsApp (08...)" />
          <button type="submit" class="btn-primary-cyber py-2 text-xs">Simpan Pengguna</button>
        </form>
        <div class="lg:col-span-8 glass-panel rounded-2xl p-5 divide-y divide-border-glass-blue/20 text-xs">
          ${Store.state.users.map(u => `
            <div class="py-3 flex justify-between items-center gap-2">
              <div><div class="font-semibold text-text-primary">${ViewsCore.esc(u.nama)} <span class="text-text-secondary">(${ViewsCore.esc(u.email)})</span></div><div class="text-text-dim">${ViewsCore.esc(u.jabatan)} · WA: ${ViewsCore.esc(u.wa || '-')}</div></div>
              <span class="px-2.5 py-0.5 rounded-full bg-primary-container/15 text-primary-container font-bold">${ViewsCore.esc(u.role)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.getElementById('adm-usr-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('pengaturan.simpanPengguna', {
        email: document.getElementById('au-uemail').value,
        nama: document.getElementById('au-unama').value,
        jabatan: document.getElementById('au-ujab').value,
        role: document.getElementById('au-urole').value,
        wa: document.getElementById('au-uwa').value
      });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
  },

  renderAdmRahasia(body) {
    const rs = Store.state.rahasiaStatus || {};
    body.innerHTML = `
      <form id="adm-sec-form" class="glass-panel rounded-2xl p-6 max-w-2xl flex flex-col gap-4">
        <div>
          <h2 class="font-display font-bold text-base text-text-primary">Brankas Rahasia — Script Properties (R1–R13)</h2>
          <p class="text-xs text-text-secondary">Token tidak pernah disimpan di kode atau spreadsheet. Kosongkan jika tidak ingin mengubah; ketik <code>__HAPUS__</code> untuk menghapus.</p>
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="text-text-secondary block mb-1">FONNTE_TOKEN (WhatsApp API) — Status: <strong>${rs.FONNTE_TOKEN && rs.FONNTE_TOKEN.ada ? ViewsCore.esc(rs.FONNTE_TOKEN.samar) : 'Belum diatur'}</strong></label>
            <input id="sec-fonnte" type="password" class="glass-input w-full h-10 px-3 text-xs" placeholder="Masukkan token baru (tidak ditampilkan kembali)" />
          </div>
          <div>
            <label class="text-text-secondary block mb-1">GOOGLE_CLIENT_ID (OAuth 2.0)</label>
            <input id="sec-gcid" class="glass-input w-full h-10 px-3 text-xs font-mono" value="${ViewsCore.esc((rs.GOOGLE_CLIENT_ID && rs.GOOGLE_CLIENT_ID.nilai) || '')}" placeholder="xxxx.apps.googleusercontent.com" />
          </div>
          <div>
            <label class="text-text-secondary block mb-1">DE_PUSAT_SECRET (HMAC Verifikasi Pusat) — Status: <strong>${rs.DE_PUSAT_SECRET && rs.DE_PUSAT_SECRET.ada ? ViewsCore.esc(rs.DE_PUSAT_SECRET.samar) : 'Belum diatur'}</strong></label>
            <input id="sec-desec" type="password" class="glass-input w-full h-10 px-3 text-xs" placeholder="Secret HMAC baru" />
          </div>
          <div>
            <label class="text-text-secondary block mb-1">Status Akses Darurat</label>
            <select id="sec-emg" class="glass-input w-full h-10 px-3 text-xs">
              <option value="false" ${!(rs.EMERGENCY_ENABLED && rs.EMERGENCY_ENABLED.nilai === 'true') ? 'selected' : ''}>Mati (Bawaan Aman)</option>
              <option value="true" ${rs.EMERGENCY_ENABLED && rs.EMERGENCY_ENABLED.nilai === 'true' ? 'selected' : ''}>Aktif</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end"><button type="submit" class="btn-primary-cyber px-5 text-xs">Simpan ke Script Properties</button></div>
      </form>
    `;
    document.getElementById('adm-sec-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('pengaturan.simpanRahasia', {
        FONNTE_TOKEN: document.getElementById('sec-fonnte').value,
        GOOGLE_CLIENT_ID: document.getElementById('sec-gcid').value,
        DE_PUSAT_SECRET: document.getElementById('sec-desec').value,
        EMERGENCY_ENABLED: document.getElementById('sec-emg').value
      });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
  },

  renderAdmMigrasi(body) {
    body.innerHTML = `
      <div class="glass-panel rounded-2xl p-6 max-w-3xl flex flex-col gap-4">
        <div>
          <h2 class="font-display font-bold text-base text-text-primary">Migrasi &amp; Delta-Sync Database (Tanpa Sentuh App Lama)</h2>
          <p class="text-xs text-text-secondary">Pencocokan berbasis nama header, upsert idempoten, simulasi Dry-Run terlebih dahulu sebelum cutover.</p>
        </div>
        <input id="mig-src" class="glass-input h-11 px-3 text-xs font-mono" placeholder="Tempel ID atau URL Google Spreadsheet Lama..." />
        <div class="flex flex-wrap gap-2">
          <button id="mig-pindai" type="button" class="btn-secondary-cyber px-4 text-xs">1. Pindai Sumber (Baca Saja)</button>
          <button id="mig-dry" type="button" class="btn-secondary-cyber px-4 text-xs text-status-warning border-status-warning/50">2. Uji Tanpa Tulis (Dry-Run)</button>
          <button id="mig-run" type="button" class="btn-primary-cyber px-5 text-xs">3. Jalankan Migrasi / Delta-Sync</button>
        </div>
        <div id="mig-out" class="rounded-xl bg-surface-container-low/80 p-4 text-xs font-mono text-text-secondary border border-border-glass-blue/30">Hasil pemindaian &amp; simulasi akan tampil di sini.</div>
      </div>
    `;
    const out = document.getElementById('mig-out');
    const getSrc = () => document.getElementById('mig-src').value.trim();

    document.getElementById('mig-pindai').onclick = async () => {
      const r = await API.api('migrasi.pindai', { sourceIdOrUrl: getSrc() });
      out.textContent = JSON.stringify(r, null, 2);
      window.AppUI.toast((r && r.message) || 'Pindai selesai.', r && r.success ? 'success' : 'error');
    };
    document.getElementById('mig-dry').onclick = async () => {
      const r = await API.api('migrasi.jalankan', { sourceIdOrUrl: getSrc(), dryRun: true });
      out.textContent = JSON.stringify(r, null, 2);
      window.AppUI.toast((r && r.message) || 'Dry-Run selesai.', r && r.success ? 'info' : 'error');
    };
    document.getElementById('mig-run').onclick = async () => {
      if (!confirm('Jalankan upsert nyata ke spreadsheet target?')) return;
      const r = await API.api('migrasi.jalankan', { sourceIdOrUrl: getSrc(), dryRun: false });
      out.textContent = JSON.stringify(r, null, 2);
      if (r && r.success) await window.AppUI.refreshBoot();
      window.AppUI.toast((r && r.message) || 'Migrasi selesai.', r && r.success ? 'success' : 'error');
    };
  },

  renderAdmLog(body) {
    body.innerHTML = `
      <div class="glass-panel rounded-2xl p-5">
        <h2 class="font-display font-bold text-base text-text-primary mb-3">Log Aktivitas &amp; Jejak Audit (Terredaksi)</h2>
        <div class="divide-y divide-border-glass-blue/20 text-xs">
          ${Store.state.logAktivitas.map(l => `
            <div class="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span class="px-2 py-0.5 rounded bg-primary-container/15 text-primary-container font-mono font-bold text-[10px]">${ViewsCore.esc(l.aksi)}</span>
                <strong class="text-text-primary ml-1">${ViewsCore.esc(l.nama)}</strong> → <span class="font-mono text-primary-fixed">${ViewsCore.esc(l.target)}</span>
                <div class="text-[11px] text-text-dim font-mono mt-0.5">${ViewsCore.esc(l.detailJson)}</div>
              </div>
              <span class="text-text-dim font-mono shrink-0">${ViewsCore.esc((l.waktu || '').slice(0, 19).replace('T', ' '))}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};
