/**
 * ============================================================================
 * Views Surat — Surat Masuk, Disposisi, Surat Keluar, Ekspedisi, Doc Engine & Resi Thermal
 * ============================================================================
 */
window.ViewsSurat = {
  // ==========================================================================
  // 1. SURAT MASUK + SLIDE-OVER DISPOSISI (SMK-01 & SMK-02)
  // ==========================================================================
  renderSuratMasuk(container) {
    const st = Store.state;
    const filterSifat = sessionStorage.getItem('sm_sifat') || 'SEMUA';
    const filterStatus = sessionStorage.getItem('sm_status') || 'SEMUA';
    const q = (sessionStorage.getItem('sm_q') || '').toLowerCase();

    const filtered = st.suratMasuk.filter(s => {
      if (filterSifat !== 'SEMUA' && s.sifat !== filterSifat) return false;
      if (filterStatus !== 'SEMUA' && s.status !== filterStatus) return false;
      if (q && ![s.noAgenda, s.noSuratAsli, s.asal, s.perihal, s.paketKode].some(f => String(f || '').toLowerCase().includes(q))) return false;
      return true;
    });

    const selected = st.suratMasuk.find(s => s.id === (st.selectedId || '')) || filtered[0] || null;
    const belumDisp = st.suratMasuk.filter(s => s.status === 'DICATAT').length;
    const tindak = st.suratMasuk.filter(s => s.status === 'DIDISPOSISI' || s.status === 'DITINDAKLANJUTI').length;
    const selesai = st.suratMasuk.filter(s => s.status === 'SELESAI' || s.status === 'DIARSIPKAN').length;

    const statusPill = (status) => {
      const m = {
        DICATAT: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
        DIDISPOSISI: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
        DITINDAKLANJUTI: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
        SELESAI: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        DIARSIPKAN: 'bg-violet-500/20 text-violet-300 border-violet-400/30'
      };
      return `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border ${m[status] || m.DICATAT}">${ViewsCore.esc(status)}</span>`;
    };

    const sifatPill = (sf) => {
      if (sf === 'RAHASIA') return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-danger/20 text-status-danger border border-status-danger/40 text-[11px] font-bold"><span class="material-symbols-outlined text-[12px]">lock</span>RAHASIA</span>`;
      if (sf === 'Segera') return `<span class="px-2 py-0.5 rounded-full bg-status-warning/20 text-status-warning border border-status-warning/40 text-[11px] font-bold">Segera</span>`;
      return `<span class="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/30 text-[11px] font-semibold">Biasa</span>`;
    };

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-primary-container">SMK-01 / SMK-02 · Agenda Fisik Terpusat</span>
            <h1 class="font-display text-2xl font-bold text-text-primary">Buku Agenda Surat Masuk</h1>
            <p class="text-xs text-text-secondary">Pencatatan cepat, penyamaran otomatis dokumen RAHASIA di server, &amp; lembar disposisi cetak (A5).</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <div class="glass-panel px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs">
              <span class="w-2 h-2 rounded-full bg-status-danger"></span><strong class="tnum">${belumDisp}</strong> Belum Disposisi
            </div>
            <div class="glass-panel px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs">
              <span class="w-2 h-2 rounded-full bg-status-warning"></span><strong class="tnum">${tindak}</strong> Proses
            </div>
            <div class="glass-panel px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs">
              <span class="w-2 h-2 rounded-full bg-status-success"></span><strong class="tnum">${selesai}</strong> Selesai
            </div>
            ${Store.canWrite('suratMasuk.catat') ? `<button id="sm-btn-catat" type="button" class="btn-primary-cyber px-4 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base">add_circle</span><span>+ Catat Cepat</span></button>` : ''}
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 flex-1">
            <div class="relative flex-1 min-w-[220px] max-w-sm">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary-container text-lg">search</span>
              <input id="sm-q" type="text" value="${ViewsCore.esc(sessionStorage.getItem('sm_q') || '')}" class="glass-input w-full h-10 pl-9 pr-3 text-xs" placeholder="Cari agenda, pengirim, perihal..." />
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${['SEMUA', 'Biasa', 'Segera', 'RAHASIA'].map(sf => `
                <button type="button" data-sm-sifat="${sf}" class="px-3 py-1.5 rounded-full text-xs font-semibold border ${filterSifat === sf ? 'bg-primary-container text-on-primary-fixed border-primary-container' : 'bg-surface-container-high text-text-secondary border-border-glass-blue'}">${sf === 'SEMUA' ? 'Semua Sifat' : sf}</button>
              `).join('')}
            </div>
          </div>
          <div class="flex items-center gap-2">
            <select id="sm-status" class="glass-input h-10 px-3 text-xs">
              <option value="SEMUA">Semua Status</option>
              ${['DICATAT', 'DIDISPOSISI', 'DITINDAKLANJUTI', 'SELESAI', 'DIARSIPKAN'].map(s => `<option value="${s}" ${filterStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <button id="sm-csv" type="button" class="btn-secondary-cyber px-3.5 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base text-primary-container">download</span>CSV</button>
          </div>
        </div>

        <!-- Split Grid: Table + Disposisi Panel -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div class="xl:col-span-8 glass-panel rounded-2xl overflow-hidden">
            <div class="overflow-x-auto cyber-scroll">
              <table class="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr class="bg-surface-container-high/60 border-b border-border-glass-blue/30 text-[11px] uppercase tracking-wider text-text-secondary">
                    <th class="py-3 px-4">No. Agenda</th>
                    <th class="py-3 px-3">Asal &amp; Terima</th>
                    <th class="py-3 px-3">Perihal</th>
                    <th class="py-3 px-3">Sifat</th>
                    <th class="py-3 px-3">PIC</th>
                    <th class="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-glass-blue/20 text-xs">
                  ${filtered.length ? filtered.map(s => `
                    <tr data-sm-select="${ViewsCore.esc(s.id)}" class="cursor-pointer transition-colors ${selected && selected.id === s.id ? 'bg-primary-container/10 border-l-4 border-l-primary-container' : 'hover:bg-surface-container-high/50'}">
                      <td class="py-3 px-4">
                        <span class="font-mono font-bold text-primary-container">${ViewsCore.esc(s.noAgenda)}</span>
                        <div class="text-[10px] text-text-dim">${ViewsCore.esc(s.noSuratAsli)}</div>
                      </td>
                      <td class="py-3 px-3">
                        <div class="font-semibold text-text-primary">${ViewsCore.esc(s.asal)}</div>
                        <div class="text-[11px] text-text-secondary">${ViewsCore.esc(s.tglTerima)}</div>
                      </td>
                      <td class="py-3 px-3 max-w-xs">
                        <div class="text-text-primary line-clamp-2">${ViewsCore.esc(s.perihal)}</div>
                        ${s.paketKode ? `<span class="text-[10px] font-mono text-primary-fixed">${ViewsCore.esc(s.paketKode)}</span>` : ''}
                      </td>
                      <td class="py-3 px-3">${sifatPill(s.sifat)}</td>
                      <td class="py-3 px-3 text-text-secondary">${ViewsCore.esc(s.pic || '-')}</td>
                      <td class="py-3 px-4 text-right">${statusPill(s.status)}</td>
                    </tr>
                  `).join('') : `<tr><td colspan="6" class="py-10 text-center text-text-secondary">Belum ada surat masuk yang cocok.</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Disposisi Detail Panel -->
          <div class="xl:col-span-4 glass-panel rounded-2xl p-5 flex flex-col gap-4">
            ${selected ? `
              <div class="flex items-start justify-between gap-2 pb-3 border-b border-border-glass-blue/30">
                <div>
                  <span class="font-mono text-xs font-bold text-primary-container">${ViewsCore.esc(selected.noAgenda)}</span>
                  <h2 class="font-display font-bold text-base text-text-primary mt-0.5">${ViewsCore.esc(selected.asal)}</h2>
                </div>
                ${sifatPill(selected.sifat)}
              </div>

              <!-- Stepper Siklus -->
              <div class="flex items-center justify-between gap-1 text-[10px] font-semibold">
                ${['DICATAT', 'DIDISPOSISI', 'DITINDAKLANJUTI', 'SELESAI', 'DIARSIPKAN'].map((stp, i) => {
                  const active = selected.status === stp;
                  return `<div class="flex-1 text-center py-1 rounded ${active ? 'bg-primary-container text-on-primary-fixed font-bold' : 'bg-surface-container-high text-text-dim'}">${i + 1}. ${stp.slice(0, 6)}</div>`;
                }).join('')}
              </div>

              <div class="text-xs text-text-secondary space-y-1.5 bg-surface-container-low/60 p-3 rounded-xl border border-border-glass-blue/30">
                <div><strong class="text-text-primary">Perihal:</strong> ${ViewsCore.esc(selected.perihal)}</div>
                <div><strong class="text-text-primary">Lokasi Fisik:</strong> <span class="font-mono text-primary-fixed">${ViewsCore.esc(selected.kodeLokasi)}</span></div>
                <div><strong class="text-text-primary">Tenggat:</strong> ${ViewsCore.esc(selected.tenggat || 'Tidak ada')}</div>
              </div>

              <form id="sm-disp-form" class="flex flex-col gap-3">
                <div>
                  <label class="text-xs text-text-secondary block mb-1">Disposisi ke PIC</label>
                  <select id="sm-disp-pic" class="glass-input w-full h-10 px-3 text-xs" ${!Store.canWrite('suratMasuk.disposisi') ? 'disabled' : ''}>
                    <option value="">-- Pilih PIC --</option>
                    ${st.users.map(u => `<option value="${ViewsCore.esc(u.nama)}" ${selected.pic === u.nama ? 'selected' : ''}>${ViewsCore.esc(u.nama)} (${ViewsCore.esc(u.role)})</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="text-xs text-text-secondary block mb-1">Status Alur</label>
                  <select id="sm-disp-status" class="glass-input w-full h-10 px-3 text-xs" ${!Store.canWrite('suratMasuk.catat') ? 'disabled' : ''}>
                    ${['DICATAT', 'DIDISPOSISI', 'DITINDAKLANJUTI', 'SELESAI', 'DIARSIPKAN'].map(s => `<option value="${s}" ${selected.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="text-xs text-text-secondary block mb-1">Instruksi Disposisi</label>
                  <textarea id="sm-disp-inst" rows="3" class="glass-input w-full p-2.5 text-xs" ${!Store.canWrite('suratMasuk.disposisi') ? 'disabled' : ''}>${ViewsCore.esc(selected.instruksi || '')}</textarea>
                </div>
                <div class="flex flex-wrap gap-2 pt-1">
                  <button type="button" id="sm-print-a5" class="btn-secondary-cyber px-3.5 text-xs flex-1 flex items-center justify-center gap-1.5">
                    <span class="material-symbols-outlined text-base">print</span><span>Disposisi A5</span>
                  </button>
                  ${Store.canWrite('suratMasuk.disposisi') ? `
                    <button type="submit" class="btn-primary-cyber px-4 text-xs flex-1 flex items-center justify-center gap-1.5">
                      <span class="material-symbols-outlined text-base">save</span><span>Simpan</span>
                    </button>
                  ` : ''}
                </div>
              </form>
            ` : `<div class="text-center text-xs text-text-secondary py-12">Pilih surat masuk untuk melihat detail &amp; disposisi.</div>`}
          </div>
        </div>
      </div>
    `;

    const btnCatat = document.getElementById('sm-btn-catat');
    if (btnCatat) btnCatat.onclick = () => ViewsCore.openCatatCepatModal();

    document.getElementById('sm-q').oninput = (e) => {
      sessionStorage.setItem('sm_q', e.target.value);
      this.renderSuratMasuk(container);
      const el = document.getElementById('sm-q');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    };
    document.getElementById('sm-status').onchange = (e) => {
      sessionStorage.setItem('sm_status', e.target.value);
      this.renderSuratMasuk(container);
    };
    container.querySelectorAll('[data-sm-sifat]').forEach(btn => {
      btn.onclick = () => { sessionStorage.setItem('sm_sifat', btn.dataset.smSifat); this.renderSuratMasuk(container); };
    });
    container.querySelectorAll('[data-sm-select]').forEach(tr => {
      tr.onclick = () => { Store.state.selectedId = tr.dataset.smSelect; this.renderSuratMasuk(container); };
    });
    document.getElementById('sm-csv').onclick = () => this.exportCsv(filtered, 'Surat_Masuk_eArsip.csv');

    if (selected) {
      document.getElementById('sm-print-a5').onclick = () => Printables.disposisiA5(selected);
      const form = document.getElementById('sm-disp-form');
      if (form) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          const payload = {
            id: selected.id,
            pic: document.getElementById('sm-disp-pic').value,
            status: document.getElementById('sm-disp-status').value,
            instruksi: document.getElementById('sm-disp-inst').value
          };
          Object.assign(selected, payload);
          Store.notify();
          const res = await API.api('suratMasuk.disposisi', payload);
          window.AppUI.toast(res && res.success ? 'Disposisi disimpan.' : (res && res.message) || 'Gagal.', res && res.success ? 'success' : 'error');
        };
      }
    }
  },

  exportCsv(rows, filename) {
    if (!rows.length) { window.AppUI.toast('Tidak ada data untuk diekspor.', 'warning'); return; }
    const cols = Object.keys(rows[0]).filter(k => k !== 'fotoUrl' && k !== 'fotoBase64');
    const safeCell = (v) => {
      let s = String(v == null ? '' : v).replace(/"/g, '""');
      if (/^[=+\-@]/.test(s)) s = "'" + s; // Anti-formula injection
      return `"${s}"`;
    };
    const csv = [cols.join(',')].concat(rows.map(r => cols.map(c => safeCell(r[c])).join(','))).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  },

  // ==========================================================================
  // 2. SURAT KELUAR + EKSPEDISI + DOC ENGINE + EDITOR RESI THERMAL
  // ==========================================================================
  renderSuratKeluar(container) {
    const subTab = Store.state.subTab || 'agenda';
    const tabs = [
      { id: 'agenda', label: 'Agenda & Pesan Nomor', icon: 'outbox' },
      { id: 'ekspedisi', label: 'Ekspedisi & Tanda Terima', icon: 'local_shipping' },
      { id: 'doc-engine', label: 'Mesin Dokumen Resmi (QR)', icon: 'description' },
      { id: 'resi-editor', label: 'Editor Resi Thermal', icon: 'receipt_long' }
    ];

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-primary-container">SKL-01 · EKS-01 · Doc Engine · Thermal Printer</span>
            <h1 class="font-display text-2xl font-bold text-text-primary">Surat Keluar, Mesin Dokumen &amp; Resi Pengiriman</h1>
            <p class="text-xs text-text-secondary">Penomoran anti-ganda LockService, penerbitan surat resmi ber-QR, ekspedisi harian, &amp; cetak resi thermal 58/80mm.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            ${Store.canWrite('suratKeluar.pesan') ? `<button id="sk-btn-pesan" type="button" class="btn-primary-cyber px-4 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base">add_circle</span><span>+ Pesan Nomor</span></button>` : ''}
            ${Store.canWrite('suratKeluar.batal') ? `<button id="sk-btn-susulan" type="button" class="btn-secondary-cyber px-3.5 text-xs">Catat Susulan</button>` : ''}
          </div>
        </div>

        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          ${tabs.map(t => `
            <button type="button" data-sk-tab="${t.id}" class="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${subTab === t.id ? 'bg-primary-container text-on-primary-fixed border-primary-container shadow-[0_0_12px_rgba(25,211,255,0.3)]' : 'bg-surface-container-low text-text-secondary border-border-glass-blue hover:text-text-primary'}">
              <span class="material-symbols-outlined text-base">${t.icon}</span>
              <span>${t.label}</span>
            </button>
          `).join('')}
        </div>

        <div id="sk-tab-body"></div>
      </div>
    `;

    container.querySelectorAll('[data-sk-tab]').forEach(btn => {
      btn.onclick = () => { Store.state.subTab = btn.dataset.skTab; this.renderSuratKeluar(container); };
    });
    const btnPesan = document.getElementById('sk-btn-pesan');
    if (btnPesan) btnPesan.onclick = () => this.openPesanNomorModal();
    const btnSusulan = document.getElementById('sk-btn-susulan');
    if (btnSusulan) btnSusulan.onclick = () => this.openCatatSusulanModal();

    const body = document.getElementById('sk-tab-body');
    if (subTab === 'agenda') this.renderSkAgenda(body);
    else if (subTab === 'ekspedisi') this.renderSkEkspedisi(body);
    else if (subTab === 'doc-engine') this.renderDocEngine(body);
    else if (subTab === 'resi-editor') this.renderResiEditor(body);
  },

  renderSkAgenda(body) {
    const list = Store.state.suratKeluar;
    body.innerHTML = `
      <div class="glass-panel rounded-2xl overflow-hidden">
        <div class="overflow-x-auto cyber-scroll">
          <table class="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr class="bg-surface-container-high/60 border-b border-border-glass-blue/30 text-[11px] uppercase tracking-wider text-text-secondary">
                <th class="py-3 px-4">Nomor Surat</th>
                <th class="py-3 px-3">Jenis</th>
                <th class="py-3 px-3">Tujuan &amp; Perihal</th>
                <th class="py-3 px-3">Status Siklus</th>
                <th class="py-3 px-3">Kurir / Resi</th>
                <th class="py-3 px-4 text-right">Aksi &amp; Resi Thermal</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-glass-blue/20 text-xs">
              ${list.map(s => `
                <tr class="hover:bg-primary-container/5">
                  <td class="py-3 px-4 font-mono font-bold ${s.status === 'BATAL' ? 'line-through text-status-danger' : 'text-primary-container'}">${ViewsCore.esc(s.noSurat)}</td>
                  <td class="py-3 px-3"><span class="px-2 py-0.5 rounded bg-surface-container-high font-mono">${ViewsCore.esc(s.jenis)}</span></td>
                  <td class="py-3 px-3 max-w-sm">
                    <div class="font-semibold text-text-primary">${ViewsCore.esc(s.tujuan)}</div>
                    <div class="text-[11px] text-text-secondary line-clamp-1">${ViewsCore.esc(s.perihal)}</div>
                    ${s.alasanBatal ? `<div class="text-[10px] text-status-danger mt-0.5">Alasan batal: ${ViewsCore.esc(s.alasanBatal)}</div>` : ''}
                  </td>
                  <td class="py-3 px-3">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${s.status === 'BATAL' ? 'bg-status-danger/20 text-status-danger' : s.status === 'DITERIMA' ? 'bg-status-success/20 text-status-success' : 'bg-primary-container/15 text-primary-container'}">${ViewsCore.esc(s.status)}</span>
                  </td>
                  <td class="py-3 px-3 text-[11px] text-text-secondary">
                    <div>${ViewsCore.esc(s.kurir || '-')}</div>
                    <div class="font-mono text-primary-fixed">${ViewsCore.esc(s.noResi || '')}</div>
                  </td>
                  <td class="py-3 px-4 text-right">
                    <div class="inline-flex items-center gap-1.5">
                      <button type="button" data-cetak-resi="${ViewsCore.esc(s.id)}" class="px-2.5 py-1.5 rounded-lg bg-primary-container/15 border border-primary-container/40 text-primary-container text-[11px] font-bold hover:bg-primary-container hover:text-on-primary-fixed flex items-center gap-1">
                        <span class="material-symbols-outlined text-sm">receipt_long</span>Resi
                      </button>
                      ${s.status !== 'BATAL' && Store.canWrite('suratKeluar.batal') ? `
                        <button type="button" data-batal-sk="${ViewsCore.esc(s.id)}" class="px-2.5 py-1.5 rounded-lg bg-status-danger/15 border border-status-danger/40 text-status-danger text-[11px] font-semibold hover:bg-status-danger hover:text-white">Batal</button>
                      ` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-cetak-resi]').forEach(btn => {
      btn.onclick = () => {
        const s = Store.state.suratKeluar.find(x => x.id === btn.dataset.cetakResi);
        if (!s) return;
        StrukUI.pratinjau({
          jenis: 'RESI',
          data: StrukUI.dataResiSurat(s, Store.state.config),
          nomor: s.noResi || s.noSurat,
          setelahSimpan: false
        });
      };
    });

    body.querySelectorAll('[data-batal-sk]').forEach(btn => {
      btn.onclick = () => this.openBatalkanModal(btn.dataset.batalSk);
    });
  },

  openPesanNomorModal() {
    const modalRoot = document.getElementById('modal-root');
    modalRoot.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <form id="sk-pesan-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h3 class="font-display font-bold text-base text-text-primary">Pesan Nomor Surat Keluar</h3>
            <button type="button" id="skp-x" class="p-1 text-text-secondary"><span class="material-symbols-outlined">close</span></button>
          </div>
          <p class="text-[11px] text-text-secondary">Dijamin bebas nomor ganda &amp; bebas bolong menggunakan <code class="text-primary-container">LockService</code>.</p>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-xs text-text-secondary block mb-1">Jenis Surat</label>
              <select id="skp-jenis" class="glass-input w-full h-11 px-3 text-xs">
                <option value="SPH">SPH (Penawaran)</option>
                <option value="UND">UND (Undangan)</option>
                <option value="SPK">SPK (Perintah Kerja)</option>
                <option value="BAST">BAST (Serah Terima)</option>
                <option value="TAG">TAG (Pengantar Tagihan)</option>
              </select>
            </div>
            <div>
              <label class="text-xs text-text-secondary block mb-1">Paket (Opsional)</label>
              <select id="skp-paket" class="glass-input w-full h-11 px-3 text-xs">
                <option value="">-- Umum --</option>
                ${Store.state.paket.map(p => `<option value="${ViewsCore.esc(p.kode)}">${ViewsCore.esc(p.kode)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div>
            <label class="text-xs text-text-secondary block mb-1">Tujuan / Instansi *</label>
            <input id="skp-tujuan" class="glass-input w-full h-11 px-3 text-sm" required />
          </div>
          <div>
            <label class="text-xs text-text-secondary block mb-1">Perihal *</label>
            <input id="skp-perihal" class="glass-input w-full h-11 px-3 text-sm" required />
          </div>
          <div id="skp-result" class="hidden rounded-xl p-3.5 bg-primary-container/15 border border-primary-container flex items-center justify-between">
            <div>
              <div class="text-[10px] text-text-secondary uppercase">Nomor Resmi Dipesan:</div>
              <div id="skp-no-txt" class="font-display font-bold text-lg text-primary-container"></div>
            </div>
            <button type="button" id="skp-copy" class="btn-secondary-cyber px-3 py-1.5 text-xs">Salin</button>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" id="skp-batal" class="btn-secondary-cyber px-4 text-xs">Tutup</button>
            <button type="submit" id="skp-submit" class="btn-primary-cyber px-5 text-xs">Pesan Nomor Sekarang</button>
          </div>
        </form>
      </div>
    `;
    modalRoot.querySelector('#skp-x').onclick = () => { modalRoot.innerHTML = ''; };
    modalRoot.querySelector('#skp-batal').onclick = () => { modalRoot.innerHTML = ''; };
    modalRoot.querySelector('#sk-pesan-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('suratKeluar.pesanNomor', {
        reqId: 'SK_' + Date.now(),
        jenis: document.getElementById('skp-jenis').value,
        paketKode: document.getElementById('skp-paket').value,
        tujuan: document.getElementById('skp-tujuan').value,
        perihal: document.getElementById('skp-perihal').value
      });
      if (res && res.success && res.data) {
        document.getElementById('skp-result').classList.remove('hidden');
        document.getElementById('skp-no-txt').textContent = res.data.noSurat;
        document.getElementById('skp-submit').classList.add('hidden');
        document.getElementById('skp-copy').onclick = () => {
          navigator.clipboard && navigator.clipboard.writeText(res.data.noSurat);
          window.AppUI.toast('Nomor surat disalin.', 'success');
        };
        await window.AppUI.refreshBoot();
      } else {
        window.AppUI.toast((res && res.message) || 'Gagal memesan nomor.', 'error');
      }
    };
  },

  openCatatSusulanModal() {
    const modalRoot = document.getElementById('modal-root');
    modalRoot.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <form id="sk-susulan-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 flex flex-col gap-4">
          <h3 class="font-display font-bold text-base text-text-primary">Catat Surat Keluar Susulan</h3>
          <input id="sks-no" class="glass-input h-11 px-3 text-sm" placeholder="Nomor Surat (contoh: 048/WKC-SPH/XII/2026)" required />
          <input id="sks-tujuan" class="glass-input h-11 px-3 text-sm" placeholder="Tujuan Surat" required />
          <input id="sks-perihal" class="glass-input h-11 px-3 text-sm" placeholder="Perihal" required />
          <div class="flex justify-end gap-2">
            <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="btn-secondary-cyber px-4 text-xs">Batal</button>
            <button type="submit" class="btn-primary-cyber px-5 text-xs">Simpan Susulan</button>
          </div>
        </form>
      </div>
    `;
    document.getElementById('sk-susulan-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('suratKeluar.catatSusulan', {
        noSurat: document.getElementById('sks-no').value,
        tujuan: document.getElementById('sks-tujuan').value,
        perihal: document.getElementById('sks-perihal').value
      });
      if (res && res.success) {
        modalRoot.innerHTML = '';
        await window.AppUI.refreshBoot();
        window.AppUI.toast('Surat susulan dicatat.', 'success');
      } else {
        window.AppUI.toast((res && res.message) || 'Nomor bentrok.', 'error');
      }
    };
  },

  openBatalkanModal(id) {
    const modalRoot = document.getElementById('modal-root');
    modalRoot.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <form id="sk-batal-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 border-t-4 border-t-status-danger flex flex-col gap-4">
          <h3 class="font-display font-bold text-base text-status-danger">Batalkan Nomor Surat</h3>
          <p class="text-xs text-text-secondary">Nomor yang dibatalkan <strong>tidak akan dipakai ulang</strong> demi keutuhan jejak audit.</p>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="text-text-secondary">Alasan Pembatalan</span>
              <span id="skb-cnt" class="text-status-danger font-bold">0/10 min</span>
            </div>
            <textarea id="skb-alasan" rows="3" class="glass-input w-full p-3 text-sm" required></textarea>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="btn-secondary-cyber px-4 text-xs">Tutup</button>
            <button id="skb-submit" type="submit" disabled class="px-5 h-10 rounded-xl bg-status-danger text-white text-xs font-bold disabled:opacity-40">Batalkan Permanen</button>
          </div>
        </form>
      </div>
    `;
    const ta = document.getElementById('skb-alasan');
    const cnt = document.getElementById('skb-cnt');
    const sub = document.getElementById('skb-submit');
    ta.oninput = () => {
      const len = ta.value.trim().length;
      cnt.textContent = `${len}/10 min`;
      cnt.className = len >= 10 ? 'text-status-success font-bold' : 'text-status-danger font-bold';
      sub.disabled = len < 10;
    };
    document.getElementById('sk-batal-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('suratKeluar.batalkan', { id, alasan: ta.value.trim() });
      if (res && res.success) {
        modalRoot.innerHTML = '';
        await window.AppUI.refreshBoot();
        window.AppUI.toast('Nomor dibatalkan.', 'success');
      } else {
        window.AppUI.toast((res && res.message) || 'Gagal.', 'error');
      }
    };
  },

  renderSkEkspedisi(body) {
    const siapKirim = Store.state.suratKeluar.filter(s => ['NOMOR_DIPESAN', 'DISUSUN', 'DITANDATANGANI'].includes(s.status));
    const dalamKirim = Store.state.suratKeluar.filter(s => s.status === 'DIKIRIM');
    const todayMs = Date.now();

    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-6 glass-panel rounded-2xl p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="font-display font-bold text-base text-text-primary">Lembar Ekspedisi Harian</h2>
              <p class="text-xs text-text-secondary">Pilih surat siap kirim untuk pengiriman massal &amp; cetak resi.</p>
            </div>
            <button id="eks-print-a4" type="button" class="btn-secondary-cyber px-3 text-xs flex items-center gap-1"><span class="material-symbols-outlined text-base">print</span>Ekspedisi A4</button>
          </div>
          <div class="divide-y divide-border-glass-blue/20">
            ${siapKirim.length ? siapKirim.map(s => `
              <label class="py-2.5 flex items-center justify-between gap-3 cursor-pointer">
                <div class="flex items-center gap-3 min-w-0">
                  <input type="checkbox" class="eks-chk w-4 h-4 accent-cyan-400" value="${ViewsCore.esc(s.id)}" checked />
                  <div class="min-w-0">
                    <div class="font-mono text-xs font-bold text-primary-container">${ViewsCore.esc(s.noSurat)}</div>
                    <div class="text-xs text-text-primary truncate">${ViewsCore.esc(s.tujuan)}</div>
                  </div>
                </div>
                <span class="text-[11px] text-text-secondary">${ViewsCore.esc(s.status)}</span>
              </label>
            `).join('') : '<div class="py-6 text-center text-xs text-text-secondary">Semua surat sudah dikirim.</div>'}
          </div>
          ${siapKirim.length && Store.canWrite('suratKeluar.pesan') ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border-glass-blue/30">
              <input id="eks-kurir" class="glass-input h-10 px-3 text-xs" placeholder="Kurir / Ekspedisi (JNE / Kurir Internal)" value="Kurir Internal" />
              <div class="flex gap-2">
                <button id="eks-kirim-massal" type="button" class="btn-primary-cyber px-4 text-xs flex-1">Kirim Massal</button>
                <button id="eks-cetak-thermal" type="button" class="btn-secondary-cyber px-3 text-xs">Thermal</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="lg:col-span-6 glass-panel rounded-2xl p-5 flex flex-col gap-4">
          <div>
            <h2 class="font-display font-bold text-base text-text-primary">Pantauan Tanda Terima (&gt; 7 Hari)</h2>
            <p class="text-xs text-text-secondary">Surat dalam pengiriman yang belum kembali tanda terimanya.</p>
          </div>
          <div class="divide-y divide-border-glass-blue/20">
            ${dalamKirim.length ? dalamKirim.map(s => {
              const days = s.tglKirim ? Math.floor((todayMs - new Date(s.tglKirim).getTime()) / 86400000) : 0;
              const warn = days > 7;
              return `
                <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-xs font-bold text-primary-container">${ViewsCore.esc(s.noSurat)}</span>
                      ${warn ? `<span class="px-2 py-0.5 rounded-full bg-status-warning/20 text-status-warning text-[10px] font-bold">⚠ ${days} hari belum diterima</span>` : `<span class="text-[11px] text-text-secondary">${days} hari</span>`}
                    </div>
                    <div class="text-xs text-text-primary">${ViewsCore.esc(s.tujuan)} · ${ViewsCore.esc(s.kurir)} (${ViewsCore.esc(s.noResi)})</div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    ${warn ? `<button type="button" data-eks-ingat="${ViewsCore.esc(s.id)}" class="px-2.5 py-1 rounded-lg border border-status-warning/40 text-status-warning text-[11px] font-semibold">Ingatkan</button>` : ''}
                    ${Store.canWrite('suratKeluar.pesan') ? `<button type="button" data-eks-terima="${ViewsCore.esc(s.id)}" class="px-3 py-1 rounded-lg bg-status-success/20 text-status-success border border-status-success/40 text-[11px] font-bold">Catat Terima</button>` : ''}
                  </div>
                </div>
              `;
            }).join('') : '<div class="py-6 text-center text-xs text-text-secondary">Tidak ada surat yang menunggu tanda terima.</div>'}
          </div>
        </div>
      </div>
    `;

    document.getElementById('eks-print-a4').onclick = () => Printables.ekspedisiA4(Store.state.suratKeluar.filter(s => s.status !== 'BATAL'));
    const btnMassal = document.getElementById('eks-kirim-massal');
    if (btnMassal) {
      btnMassal.onclick = async () => {
        const ids = Array.from(body.querySelectorAll('.eks-chk:checked')).map(c => c.value);
        if (!ids.length) { window.AppUI.toast('Pilih minimal satu surat.', 'warning'); return; }
        const kurir = document.getElementById('eks-kurir').value;
        const res = await API.api('suratKeluar.kirimMassal', { ids, kurir });
        if (res && res.success) {
          await window.AppUI.refreshBoot();
          window.AppUI.toast(res.message, 'success');
        }
      };
    }
    const btnThermal = document.getElementById('eks-cetak-thermal');
    if (btnThermal) {
      btnThermal.onclick = () => {
        const ids = Array.from(body.querySelectorAll('.eks-chk:checked')).map(c => c.value);
        const list = Store.state.suratKeluar.filter(s => ids.includes(s.id));
        StrukUI.pratinjau({
          jenis: 'EKSPEDISI',
          data: StrukUI.dataEkspedisi(list, document.getElementById('eks-kurir').value, Store.state.config),
          nomor: 'EKSPEDISI_' + new Date().toISOString().slice(0, 10)
        });
      };
    }
    body.querySelectorAll('[data-eks-ingat]').forEach(b => {
      b.onclick = async () => {
        await API.api('suratKeluar.ingatkan', { id: b.dataset.eksIngat });
        window.AppUI.toast('Pengingat masuk antrean notifikasi.', 'info');
      };
    });
    body.querySelectorAll('[data-eks-terima]').forEach(b => {
      b.onclick = async () => {
        const penerima = prompt('Nama penerima di instansi tujuan:', 'Sekretariat PPK');
        if (!penerima) return;
        const res = await API.api('suratKeluar.catatTandaTerima', { id: b.dataset.eksTerima, penerima });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast('Tanda terima dicatat.', 'success'); }
      };
    });
  },

  // ==========================================================================
  // 3. MESIN DOKUMEN RESMI BER-QR (GAS-DOC-ENGINE)
  // ==========================================================================
  renderDocEngine(body) {
    const de = Store.state.de || { templates: [], pejabat: [], dokumen: [], persetujuan: [] };
    const selTplId = sessionStorage.getItem('de_tpl_id') || (de.templates[0] && de.templates[0].id) || '';
    const tpl = de.templates.find(t => t.id === selTplId) || de.templates[0];
    let fields = [];
    try { fields = JSON.parse((tpl && tpl.bidang) || '[]'); } catch (e) {}

    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left: Template Scanner & Dynamic Form Builder -->
        <div class="lg:col-span-5 glass-panel rounded-2xl p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="font-display font-bold text-base text-text-primary">Buat Surat Resmi (Doc Engine)</h2>
              <p class="text-xs text-text-secondary">Form otomatis dari placeholder <code class="text-primary-container">{{...}}</code> template.</p>
            </div>
            <button id="de-btn-scan" type="button" class="btn-secondary-cyber px-3 text-xs flex items-center gap-1"><span class="material-symbols-outlined text-sm">document_scanner</span>Pindai Template</button>
          </div>

          <div>
            <label class="text-xs text-text-secondary block mb-1">Pilih Template Dokumen</label>
            <select id="de-tpl-select" class="glass-input w-full h-11 px-3 text-xs">
              ${de.templates.map(t => `<option value="${ViewsCore.esc(t.id)}" ${tpl && tpl.id === t.id ? 'selected' : ''}>[${ViewsCore.esc(t.kode)}] ${ViewsCore.esc(t.nama)} (v${t.versi})</option>`).join('')}
            </select>
          </div>

          <form id="de-form" class="flex flex-col gap-3">
            ${fields.map(f => `
              <div>
                <label class="text-xs text-text-secondary block mb-1">${ViewsCore.esc(f.label)} ${f.wajib ? '*' : ''}</label>
                ${f.tipe === 'textarea'
                  ? `<textarea data-de-field="${ViewsCore.esc(f.kunci)}" rows="3" class="glass-input w-full p-2.5 text-xs" ${f.wajib ? 'required' : ''}>${ViewsCore.esc(f.bawaan || '')}</textarea>`
                  : `<input data-de-field="${ViewsCore.esc(f.kunci)}" type="${f.tipe === 'currency' || f.tipe === 'number' ? 'number' : f.tipe === 'date' ? 'date' : 'text'}" value="${ViewsCore.esc(f.bawaan || '')}" class="glass-input w-full h-10 px-3 text-xs" ${f.wajib ? 'required' : ''} />`
                }
              </div>
            `).join('')}
            <button type="submit" class="btn-primary-cyber py-2.5 text-xs mt-1 flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-base">note_add</span>
              <span>Simpan Draf Dokumen Resmi</span>
            </button>
          </form>
        </div>

        <!-- Right: Daftar Dokumen, Persetujuan PIN, Terbit Beku & Verifikasi QR -->
        <div class="lg:col-span-7 flex flex-col gap-4">
          <div class="glass-panel rounded-2xl p-5 flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-display font-bold text-base text-text-primary">Alur Persetujuan Pejabat &amp; Penerbitan Ber-QR</h2>
              <div class="flex items-center gap-2">
                <input id="de-verify-inp" class="glass-input h-9 px-3 text-xs w-44 font-mono" placeholder="Cek Kode Verifikasi QR..." />
                <button id="de-verify-btn" type="button" class="btn-secondary-cyber px-3 h-9 text-xs">Verifikasi</button>
              </div>
            </div>
            <div class="divide-y divide-border-glass-blue/20">
              ${de.dokumen.map(d => {
                let isian = {};
                try { isian = JSON.parse(d.dataIsian || '{}'); } catch (e) {}
                const approved = de.persetujuan.some(p => p.dokumenId === d.id && p.status === 'DISETUJUI');
                const isTerbit = d.status === 'TERBIT';
                return `
                  <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-mono text-xs font-bold text-primary-container">${ViewsCore.esc(d.nomor)}</span>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isTerbit ? 'bg-status-success/20 text-status-success' : approved ? 'bg-cyan-500/20 text-cyan-300' : 'bg-status-warning/20 text-status-warning'}">${ViewsCore.esc(d.status)}</span>
                        ${isTerbit ? `<span class="text-[10px] font-mono text-text-secondary">QR: ${ViewsCore.esc(d.kodeVerifikasi)}</span>` : ''}
                      </div>
                      <div class="text-sm font-semibold text-text-primary mt-0.5">${ViewsCore.esc(isian.PERIHAL || '-')}</div>
                      <div class="text-xs text-text-secondary">Tujuan: ${ViewsCore.esc(isian.TUJUAN || '-')} · ${approved ? '✓ Disetujui Pejabat' : 'Menunggu PIN Pejabat'}</div>
                      ${d.hashPdf ? `<div class="text-[10px] font-mono text-text-dim truncate max-w-md">SHA-256: ${ViewsCore.esc(d.hashPdf)}</div>` : ''}
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                      ${!isTerbit && d.status === 'DRAF' ? `<button type="button" data-de-ajukan="${ViewsCore.esc(d.id)}" class="btn-secondary-cyber px-3 py-1.5 text-[11px]">Ajukan TTD</button>` : ''}
                      ${!isTerbit && !approved ? `<button type="button" data-de-pin="${ViewsCore.esc(d.id)}" class="px-3 py-1.5 rounded-xl bg-status-warning/20 text-status-warning border border-status-warning/40 text-[11px] font-bold">Setujui (PIN)</button>` : ''}
                      ${!isTerbit && approved ? `<button type="button" data-de-terbit="${ViewsCore.esc(d.id)}" class="btn-primary-cyber px-3.5 py-1.5 text-[11px]">Terbitkan Ber-QR</button>` : ''}
                      ${isTerbit ? `<button type="button" data-de-qr="${ViewsCore.esc(d.id)}" class="btn-secondary-cyber px-3 py-1.5 text-[11px] flex items-center gap-1"><span class="material-symbols-outlined text-sm">qr_code_2</span>QR &amp; Hash</button>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('de-tpl-select').onchange = (e) => {
      sessionStorage.setItem('de_tpl_id', e.target.value);
      this.renderDocEngine(body);
    };
    document.getElementById('de-btn-scan').onclick = async () => {
      const fileId = prompt('Masukkan Google Docs File ID template (atau kosongkan untuk simulasi):', '');
      if (fileId === null) return;
      const res = await API.api('de.pindaiTemplate', { templateId: tpl && tpl.id, engine: 'docs', fileId: fileId || 'DEMO_DOC' });
      window.AppUI.toast((res && res.message) || 'Pemindaian selesai.', res && res.success ? 'success' : 'error');
    };
    document.getElementById('de-form').onsubmit = async (e) => {
      e.preventDefault();
      const dataIsian = {};
      body.querySelectorAll('[data-de-field]').forEach(el => { dataIsian[el.dataset.deField] = el.value; });
      const res = await API.api('de.buatDokumen', { templateId: tpl.id, dataIsian, penandatangan: [{ slot: 1, pejabatId: 'PJB_01' }] });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
    body.querySelectorAll('[data-de-ajukan]').forEach(b => {
      b.onclick = async () => {
        const res = await API.api('de.ajukanTtd', { dokumenId: b.dataset.deAjukan });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'info'); }
      };
    });
    body.querySelectorAll('[data-de-pin]').forEach(b => {
      b.onclick = async () => {
        const pin = prompt('Masukkan PIN 6-digit Pejabat (Mode Demo: 123456):');
        if (!pin) return;
        const res = await API.api('de.setujuiPin', { dokumenId: b.dataset.dePin, pejabatId: 'PJB_01', pin });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
        else window.AppUI.toast((res && res.message) || 'PIN salah.', 'error');
      };
    });
    body.querySelectorAll('[data-de-terbit]').forEach(b => {
      b.onclick = async () => {
        const res = await API.api('de.terbitkan', { dokumenId: b.dataset.deTerbit, appOrigin: window.location.origin + window.location.pathname });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
        else window.AppUI.toast((res && res.message) || 'Gagal menerbitkan.', 'error');
      };
    });
    body.querySelectorAll('[data-de-qr]').forEach(b => {
      b.onclick = () => {
        const d = de.dokumen.find(x => x.id === b.dataset.deQr);
        if (!d) return;
        const url = `${window.location.origin}${window.location.pathname}?verify=${encodeURIComponent(d.kodeVerifikasi)}`;
        const mr = document.getElementById('modal-root');
        mr.innerHTML = `
          <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <div class="glass-elevated w-full max-w-sm rounded-2xl p-6 text-center flex flex-col items-center gap-3">
              <h3 class="font-display font-bold text-base text-text-primary">Sertifikat Verifikasi Dokumen</h3>
              <div class="font-mono text-xs text-primary-container font-bold">${ViewsCore.esc(d.nomor)}</div>
              <div class="bg-white p-3 rounded-xl">${StrukEngine.qrSvg(url, 150)}</div>
              <div class="text-xs font-mono text-text-primary">Kode: ${ViewsCore.esc(d.kodeVerifikasi)}</div>
              <div class="text-[10px] font-mono text-text-secondary break-all">SHA-256: ${ViewsCore.esc(d.hashPdf)}</div>
              <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="btn-primary-cyber px-6 text-xs mt-2">Tutup</button>
            </div>
          </div>
        `;
      };
    });
    document.getElementById('de-verify-btn').onclick = async () => {
      const k = document.getElementById('de-verify-inp').value.trim();
      if (!k) return;
      const d = de.dokumen.find(x => x.kodeVerifikasi === k.toUpperCase());
      if (d) window.AppUI.toast(`TERVERIFIKASI ASLI: ${d.nomor} (${d.status})`, 'success');
      else {
        const r = await API.api('verifikasi', { kode: k });
        window.AppUI.toast(r && r.success ? `VALID: ${r.data.nomor}` : 'Kode verifikasi tidak ditemukan.', r && r.success ? 'success' : 'error');
      }
    };
  },

  // ==========================================================================
  // 4. EDITOR TEMPLATE RESI THERMAL LANGSUNG (OWNER / SUPER ADMIN)
  // ==========================================================================
  renderResiEditor(body) {
    const tpls = StrukPrinter.getTemplates();
    const selId = sessionStorage.getItem('st_edit_id') || (tpls[0] && tpls[0].id) || '';
    const tpl = tpls.find(t => t.id === selId) || tpls[0];
    if (!tpl) { body.innerHTML = '<div class="glass-panel p-6 rounded-2xl text-xs">Template belum dimuat.</div>'; return; }

    const sampleData = tpl.kode === 'BUKTI_EKSPEDISI'
      ? StrukUI.dataEkspedisi(Store.state.suratKeluar.slice(0, 2), 'Kurir Internal', Store.state.config)
      : tpl.kode === 'LABEL_ARSIP_THERMAL'
      ? StrukUI.dataLabelArsip(Store.state.arsip[0] || {}, Store.state.config)
      : StrukUI.dataResiSurat(Store.state.suratKeluar[0] || {}, Store.state.config);

    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-7 glass-panel rounded-2xl p-5 flex flex-col gap-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <select id="ste-select" class="glass-input h-10 px-3 text-xs">
              ${tpls.map(t => `<option value="${ViewsCore.esc(t.id)}" ${t.id === tpl.id ? 'selected' : ''}>${ViewsCore.esc(t.nama)} (${t.lebarMm}mm)</option>`).join('')}
            </select>
            <div class="text-[11px] text-text-secondary">Direktif: <code>[C] [B] [2] [LR]kiri||kanan [BAR] [QR] [-] [=]</code></div>
          </div>
          <textarea id="ste-code" rows="16" class="glass-input w-full p-3 font-mono text-xs leading-relaxed">${ViewsCore.esc(tpl.isi)}</textarea>
          <div class="flex justify-end gap-2">
            <button id="ste-save" type="button" class="btn-primary-cyber px-5 text-xs">Simpan Template Resi</button>
          </div>
        </div>
        <div class="lg:col-span-5 glass-panel rounded-2xl p-5 flex flex-col items-center gap-3">
          <div class="text-xs font-bold uppercase tracking-wider text-text-secondary">Pratinjau Langsung 1:1</div>
          <div id="ste-preview" class="w-full overflow-x-auto"></div>
        </div>
      </div>
    `;

    const codeEl = document.getElementById('ste-code');
    const prevEl = document.getElementById('ste-preview');
    const updatePrev = () => {
      const mm = Number(tpl.lebarMm || 58);
      const lines = StrukEngine.parseLines(codeEl.value, sampleData, mm === 80 ? 48 : 32);
      prevEl.innerHTML = StrukEngine.renderHtml(lines, { lebarMm: mm });
    };
    updatePrev();
    codeEl.oninput = updatePrev;
    document.getElementById('ste-select').onchange = (e) => {
      sessionStorage.setItem('st_edit_id', e.target.value);
      this.renderResiEditor(body);
    };
    document.getElementById('ste-save').onclick = async () => {
      const res = await API.api('struk.simpan', { id: tpl.id, isi: codeEl.value, lebarMm: tpl.lebarMm });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
      else window.AppUI.toast((res && res.message) || 'Gagal menyimpan.', 'error');
    };
  }
};
