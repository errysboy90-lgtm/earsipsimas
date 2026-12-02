/**
 * ============================================================================
 * Views Arsip & Legalitas — Arsip Fisik, Serahkan, Peminjaman, Opname, Pemusnahan & Legalitas
 * ============================================================================
 */
window.ViewsArsip = {
  renderArsipFisik(container) {
    const st = Store.state;
    const tab = sessionStorage.getItem('ars_tab') || 'daftar';
    const tabs = [
      { id: 'daftar', label: 'Direktori & Lokasi Fisik', icon: 'shelves' },
      { id: 'pinjam', label: 'Peminjaman Aktif', icon: 'assignment_return' },
      { id: 'riwayat', label: 'Riwayat Posisi (Append-Only)', icon: 'history_edu' },
      { id: 'opname', label: 'Opname & Pemusnahan', icon: 'fact_check' }
    ];

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-primary-container">ARS-01 · ARS-02 · ARS-03</span>
            <h1 class="font-display text-2xl font-bold text-text-primary">Arsip Fisik, Peminjaman &amp; Opname</h1>
            <p class="text-xs text-text-secondary">Pelacakan koordinat Lemari/Rak/Box/Map, serah terima 1 ketukan, cetak label, &amp; audit trail tak terhapus.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="ars-print-a4" type="button" class="btn-secondary-cyber px-3.5 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base">qr_code_2</span>Cetak Label A4</button>
            ${Store.canWrite('arsip.kelola') ? `<button id="ars-btn-add" type="button" class="btn-primary-cyber px-4 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base">add_box</span>+ Arsipkan Dokumen</button>` : ''}
          </div>
        </div>

        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          ${tabs.map(t => `
            <button type="button" data-ars-tab="${t.id}" class="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border ${tab === t.id ? 'bg-primary-container text-on-primary-fixed border-primary-container' : 'bg-surface-container-low text-text-secondary border-border-glass-blue'}">
              <span class="material-symbols-outlined text-base">${t.icon}</span><span>${t.label}</span>
            </button>
          `).join('')}
        </div>

        <div id="ars-body"></div>
      </div>
    `;

    container.querySelectorAll('[data-ars-tab]').forEach(b => {
      b.onclick = () => { sessionStorage.setItem('ars_tab', b.dataset.arsTab); this.renderArsipFisik(container); };
    });
    document.getElementById('ars-print-a4').onclick = () => Printables.labelLokasiA4(st.lokasi);
    const btnAdd = document.getElementById('ars-btn-add');
    if (btnAdd) btnAdd.onclick = () => this.openTambahArsipModal(container);

    const body = document.getElementById('ars-body');
    if (tab === 'pinjam') this.renderPinjamTab(body, container);
    else if (tab === 'riwayat') this.renderRiwayatTab(body);
    else if (tab === 'opname') this.renderOpnameTab(body, container);
    else this.renderDaftarTab(body, container);
  },

  renderDaftarTab(body, container) {
    body.innerHTML = `
      <div class="glass-panel rounded-2xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr class="bg-surface-container-high/60 border-b border-border-glass-blue/30 text-[11px] uppercase text-text-secondary">
                <th class="py-3 px-4">Kode</th>
                <th class="py-3 px-3">Judul Dokumen Fisik</th>
                <th class="py-3 px-3">Lokasi (Lemari/Rak/Box)</th>
                <th class="py-3 px-3">Posisi &amp; Pemegang</th>
                <th class="py-3 px-4 text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-glass-blue/20 text-xs">
              ${Store.state.arsip.map(a => `
                <tr class="hover:bg-primary-container/5">
                  <td class="py-3 px-4 font-mono font-bold text-primary-container">${ViewsCore.esc(a.kode)}</td>
                  <td class="py-3 px-3 max-w-sm">
                    <div class="font-semibold text-text-primary">${ViewsCore.esc(a.judul)}</div>
                    <div class="text-[11px] text-text-secondary">No: ${ViewsCore.esc(a.nomor)} · Retensi ${a.retensiTahun} thn</div>
                  </td>
                  <td class="py-3 px-3">
                    <span class="px-2.5 py-1 rounded-lg bg-surface-container-highest border border-border-glass-cyan/40 font-mono text-[11px] text-primary-container">${ViewsCore.esc(a.kodeLokasi)}</span>
                  </td>
                  <td class="py-3 px-3">
                    <div class="flex flex-col gap-1 items-start">
                      ${ViewsCore.badgePosisi(a.posisi)}
                      <span class="text-[11px] text-text-secondary">${ViewsCore.esc(a.pemegang)}</span>
                    </div>
                  </td>
                  <td class="py-3 px-4 text-right">
                    <div class="inline-flex items-center gap-1.5">
                      <button type="button" data-ars-label="${ViewsCore.esc(a.id)}" class="px-2.5 py-1.5 rounded-lg bg-surface-container-high text-text-primary text-[11px] font-semibold border border-border-glass-blue">Label</button>
                      ${Store.canWrite('arsip.serahkan') ? `<button type="button" data-ars-serah="${ViewsCore.esc(a.id)}" class="px-2.5 py-1.5 rounded-lg bg-primary-container/15 text-primary-container border border-primary-container/40 text-[11px] font-bold">Serahkan ke…</button>` : ''}
                      ${Store.canWrite('arsip.pinjam') && a.posisi !== 'DIPINJAM' ? `<button type="button" data-ars-pinjam="${ViewsCore.esc(a.id)}" class="px-2.5 py-1.5 rounded-lg bg-pink-500/15 text-pink-300 border border-pink-400/40 text-[11px] font-bold">Pinjam</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-ars-label]').forEach(b => {
      b.onclick = () => {
        const d = Store.state.arsip.find(x => x.id === b.dataset.arsLabel);
        if (d) StrukUI.pratinjau({ jenis: 'LABEL', data: StrukUI.dataLabelArsip(d, Store.state.config), nomor: d.kodeLokasi });
      };
    });
    body.querySelectorAll('[data-ars-serah]').forEach(b => {
      b.onclick = () => this.openSerahkanModal(b.dataset.arsSerah, container);
    });
    body.querySelectorAll('[data-ars-pinjam]').forEach(b => {
      b.onclick = async () => {
        const peminjam = prompt('Nama Peminjam:', Store.state.user.nama);
        if (!peminjam) return;
        const tenggat = prompt('Tenggat Kembali (YYYY-MM-DD):', new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
        if (!tenggat) return;
        const res = await API.api('arsip.pinjam', { dokId: b.dataset.arsPinjam, peminjam, tenggatKembali: tenggat });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
      };
    });
  },

  openSerahkanModal(dokId, container) {
    const d = Store.state.arsip.find(x => x.id === dokId);
    if (!d) return;
    const mr = document.getElementById('modal-root');
    const targets = [
      { pos: 'ARSIP', nama: 'Vault Utama (Lemari Arsip)' },
      { pos: 'DI_KLIEN', nama: 'Di Klien / Pokja (Eksternal)' },
      ...Store.state.users.map(u => ({ pos: 'PEMEGANG', nama: `${u.nama} (${u.role})` }))
    ];
    mr.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md">
        <div class="glass-elevated w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h3 class="font-display font-bold text-base text-text-primary">Serahkan Dokumen (1 Ketukan)</h3>
            <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="p-1 text-text-secondary"><span class="material-symbols-outlined">close</span></button>
          </div>
          <div class="text-xs text-text-secondary">${ViewsCore.esc(d.judul)}</div>
          <div class="flex flex-col gap-2 max-h-72 overflow-y-auto cyber-scroll">
            ${targets.map((t, i) => `
              <button type="button" data-srh-idx="${i}" class="p-3 rounded-xl bg-surface-container-low hover:bg-primary-container/15 border border-border-glass-blue/40 text-left flex items-center justify-between">
                <span class="text-sm font-semibold text-text-primary">${ViewsCore.esc(t.nama)}</span>
                <span class="text-[10px] font-mono text-primary-container">${t.pos}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    mr.querySelectorAll('[data-srh-idx]').forEach(btn => {
      btn.onclick = async () => {
        const t = targets[Number(btn.dataset.srhIdx)];
        mr.innerHTML = '';
        const res = await API.api('arsip.serahkan', { id: dokId, posisi: t.pos, pemegang: t.nama });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
      };
    });
  },

  openTambahArsipModal() {
    const mr = document.getElementById('modal-root');
    mr.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <form id="ars-new-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 flex flex-col gap-3">
          <h3 class="font-display font-bold text-base text-text-primary">Arsipkan Dokumen Fisik Baru</h3>
          <input id="an-judul" class="glass-input h-11 px-3 text-sm" placeholder="Judul Dokumen Asli *" required />
          <input id="an-no" class="glass-input h-11 px-3 text-sm" placeholder="Nomor Dokumen" />
          <select id="an-lok" class="glass-input h-11 px-3 text-sm">
            ${Store.state.lokasi.map(l => `<option value="${ViewsCore.esc(l.kode)}">${ViewsCore.esc(l.kode)} — ${ViewsCore.esc(l.lemari)}</option>`).join('')}
          </select>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="btn-secondary-cyber px-4 text-xs">Batal</button>
            <button type="submit" class="btn-primary-cyber px-5 text-xs">Simpan ke Arsip</button>
          </div>
        </form>
      </div>
    `;
    document.getElementById('ars-new-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('arsip.simpan', {
        judul: document.getElementById('an-judul').value,
        nomor: document.getElementById('an-no').value,
        kodeLokasi: document.getElementById('an-lok').value
      });
      if (res && res.success) { mr.innerHTML = ''; await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
  },

  renderPinjamTab(body) {
    const today = new Date().toISOString().slice(0, 10);
    body.innerHTML = `
      <div class="glass-panel rounded-2xl divide-y divide-border-glass-blue/20 overflow-hidden">
        ${Store.state.peminjaman.map(p => {
          const telat = p.status === 'DIPINJAM' && p.tenggatKembali < today;
          return `
            <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-semibold text-sm text-text-primary">${ViewsCore.esc(p.dokJudul)}</span>
                  ${telat ? '<span class="px-2 py-0.5 rounded-full bg-status-danger/20 text-status-danger text-[10px] font-bold">Terlambat Kembali</span>' : `<span class="px-2 py-0.5 rounded-full bg-surface-container-high text-[10px] font-semibold">${ViewsCore.esc(p.status)}</span>`}
                </div>
                <div class="text-xs text-text-secondary mt-0.5">Peminjam: <strong>${ViewsCore.esc(p.peminjam)}</strong> · Pinjam: ${ViewsCore.esc(p.tglPinjam)} · Tenggat: ${ViewsCore.esc(p.tenggatKembali)}</div>
              </div>
              ${p.status === 'DIPINJAM' && Store.canWrite('arsip.pinjam') ? `<button type="button" data-pjm-ret="${ViewsCore.esc(p.id)}" class="btn-primary-cyber px-4 text-xs shrink-0">Kembalikan</button>` : `<span class="text-xs text-status-success">Kembali: ${ViewsCore.esc(p.tglKembali || '-')}</span>`}
            </div>
          `;
        }).join('')}
      </div>
    `;
    body.querySelectorAll('[data-pjm-ret]').forEach(b => {
      b.onclick = async () => {
        const res = await API.api('arsip.kembalikan', { pinjamId: b.dataset.pjmRet });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
      };
    });
  },

  renderRiwayatTab(body) {
    body.innerHTML = `
      <div class="glass-panel rounded-2xl p-5">
        <div class="flex items-center justify-between pb-3 border-b border-border-glass-blue/25 mb-3">
          <h2 class="font-display font-bold text-base text-text-primary">Log Perpindahan Fisik (Append-Only)</h2>
          <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-xs text-text-secondary"><span class="material-symbols-outlined text-sm">lock</span>Tidak dapat diubah/dihapus</span>
        </div>
        <div class="divide-y divide-border-glass-blue/15 text-xs">
          ${Store.state.riwayat.map(r => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div class="font-semibold text-text-primary">${ViewsCore.esc(r.dokJudul)}</div>
                <div class="text-text-secondary">${ViewsCore.esc(r.dari)} <strong class="text-primary-container">→</strong> ${ViewsCore.esc(r.ke)} · Oleh: ${ViewsCore.esc(r.oleh)}</div>
              </div>
              <span class="text-text-dim font-mono">${ViewsCore.esc((r.waktu || '').slice(0, 16).replace('T', ' '))}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderOpnameTab(body) {
    const isPimpinan = Store.state.user && (Store.state.user.role === 'Pimpinan' || Store.state.user.role === 'Super Admin');
    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="glass-panel rounded-2xl p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h2 class="font-display font-bold text-base text-text-primary">Stok Opname Berkala (2x / Tahun)</h2>
            ${Store.canWrite('arsip.kelola') ? `<button id="opn-add" type="button" class="btn-secondary-cyber px-3 text-xs">+ Catat Opname</button>` : ''}
          </div>
          <div class="divide-y divide-border-glass-blue/20 text-xs">
            ${Store.state.opname.map(o => `
              <div class="py-3 flex justify-between items-center">
                <div>
                  <div class="font-semibold text-text-primary">${ViewsCore.esc(o.periode)} (${ViewsCore.esc(o.tglOpname)})</div>
                  <div class="text-text-secondary">Sistem: ${o.totalSistem} · Fisik: ${o.totalFisik} · Temuan: ${ViewsCore.esc(o.temuan)}</div>
                </div>
                <span class="px-2 py-0.5 rounded-full font-bold ${Number(o.selisih) === 0 ? 'bg-status-success/20 text-status-success' : 'bg-status-warning/20 text-status-warning'}">Selisih: ${o.selisih}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-panel rounded-2xl p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h2 class="font-display font-bold text-base text-text-primary">Usulan Pemusnahan Arsip (Persetujuan Pimpinan)</h2>
            ${Store.canWrite('arsip.kelola') ? `<button id="pms-add" type="button" class="btn-secondary-cyber px-3 text-xs">+ Usulkan</button>` : ''}
          </div>
          <div class="divide-y divide-border-glass-blue/20 text-xs">
            ${Store.state.pemusnahan.map(pm => `
              <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div class="font-semibold text-text-primary">${ViewsCore.esc(pm.dokJudul)}</div>
                  <div class="text-text-secondary">Alasan: ${ViewsCore.esc(pm.alasan)} · Pengusul: ${ViewsCore.esc(pm.usulOleh)}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${pm.status === 'MENUNGGU_PIMPINAN' && isPimpinan ? `
                    <button type="button" data-pms-ok="${ViewsCore.esc(pm.id)}" class="px-2.5 py-1 rounded-lg bg-status-success text-slate-950 font-bold">Setujui</button>
                    <button type="button" data-pms-no="${ViewsCore.esc(pm.id)}" class="px-2.5 py-1 rounded-lg border border-status-danger text-status-danger font-bold">Tolak</button>
                  ` : `<span class="px-2 py-0.5 rounded-full bg-surface-container-high font-semibold">${ViewsCore.esc(pm.status)}</span>`}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    const opnAdd = document.getElementById('opn-add');
    if (opnAdd) opnAdd.onclick = async () => {
      const periode = prompt('Periode Opname:', 'Semester II 2026');
      if (!periode) return;
      const totalSistem = Store.state.arsip.length;
      const totalFisik = Number(prompt('Jumlah fisik ditemukan di rak:', String(totalSistem)));
      const res = await API.api('arsip.opname', { periode, totalSistem, totalFisik, temuan: totalSistem === totalFisik ? 'Lengkap sesuai rak' : 'Ada selisih berkas' });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
    const pmsAdd = document.getElementById('pms-add');
    if (pmsAdd) pmsAdd.onclick = async () => {
      const dokJudul = prompt('Judul arsip yang diusulkan dimusnahkan:');
      if (!dokJudul) return;
      const alasan = prompt('Alasan retensi / pemusnahan:', 'Masa retensi berakhir');
      const res = await API.api('arsip.usulkanPemusnahan', { dokJudul, alasan });
      if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
    body.querySelectorAll('[data-pms-ok]').forEach(b => {
      b.onclick = async () => { await API.api('arsip.setujuiPemusnahan', { id: b.dataset.pmsOk, setujui: true }); await window.AppUI.refreshBoot(); window.AppUI.toast('Pemusnahan disetujui.', 'success'); };
    });
    body.querySelectorAll('[data-pms-no]').forEach(b => {
      b.onclick = async () => { await API.api('arsip.setujuiPemusnahan', { id: b.dataset.pmsNo, setujui: false }); await window.AppUI.refreshBoot(); window.AppUI.toast('Usulan ditolak.', 'info'); };
    });
  },

  // ==========================================================================
  // 2. LEGALITAS & KUALIFIKASI (LGL-01)
  // ==========================================================================
  renderLegalitas(container) {
    const filter = sessionStorage.getItem('lgl_filter') || 'SEMUA';
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const enriched = Store.state.legalitas.map(l => {
      const diff = l.tglBerakhir ? Math.round((new Date(l.tglBerakhir) - today) / 86400000) : 999;
      let stage = 'BERLAKU';
      if (diff <= 0) stage = 'KEDALUWARSA';
      else if (diff <= 7) stage = 'H-7';
      else if (diff <= 30) stage = 'H-30';
      else if (diff <= 60) stage = 'H-60';
      else if (diff <= 90) stage = 'H-90';
      return { ...l, sisaHari: diff, stage };
    });

    const filtered = filter === 'SEMUA' ? enriched : enriched.filter(x => x.stage === filter);

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-primary-container">LGL-01 · Pengingat Bertahap H-90/60/30/7</span>
            <h1 class="font-display text-2xl font-bold text-text-primary">Dokumen Legalitas &amp; Kualifikasi</h1>
            <p class="text-xs text-text-secondary">Pantau masa berlaku SBU, NIB, ISO, Jaminan Penawaran &amp; Pelaksanaan agar tidak gugur administrasi tender.</p>
          </div>
          ${Store.canWrite('legalitas.kelola') ? `<button id="lgl-add" type="button" class="btn-primary-cyber px-4 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base">add_circle</span>+ Tambah Legalitas</button>` : ''}
        </div>

        <div class="flex flex-wrap gap-2">
          ${['SEMUA', 'BERLAKU', 'H-90', 'H-60', 'H-30', 'H-7', 'KEDALUWARSA'].map(st => {
            const cnt = st === 'SEMUA' ? enriched.length : enriched.filter(x => x.stage === st).length;
            return `<button type="button" data-lgl-f="${st}" class="px-3.5 py-1.5 rounded-full text-xs font-bold border ${filter === st ? 'bg-primary-container text-on-primary-fixed border-primary-container' : 'bg-surface-container-low text-text-secondary border-border-glass-blue'}">${st} (${cnt})</button>`;
          }).join('')}
        </div>

        <div class="glass-panel rounded-2xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr class="bg-surface-container-high/60 border-b border-border-glass-blue/30 text-[11px] uppercase text-text-secondary">
                  <th class="py-3 px-4">Jenis &amp; Nomor</th>
                  <th class="py-3 px-3">Nama Dokumen Legalitas</th>
                  <th class="py-3 px-3">Penerbit</th>
                  <th class="py-3 px-3">Berakhir</th>
                  <th class="py-3 px-3 text-center">Sisa Hari</th>
                  <th class="py-3 px-4 text-right">Tahap</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border-glass-blue/20 text-xs">
                ${filtered.map(l => `
                  <tr class="${l.stage === 'KEDALUWARSA' ? 'bg-status-danger/10' : 'hover:bg-primary-container/5'}">
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded bg-surface-container-high font-bold text-primary-container">${ViewsCore.esc(l.jenis)}</span>
                      <div class="font-mono text-[11px] text-text-secondary mt-0.5">${ViewsCore.esc(l.nomor)}</div>
                    </td>
                    <td class="py-3 px-3 font-semibold text-text-primary">${ViewsCore.esc(l.nama)}</td>
                    <td class="py-3 px-3 text-text-secondary">${ViewsCore.esc(l.penerbit)}</td>
                    <td class="py-3 px-3 font-mono">${ViewsCore.esc(l.tglBerakhir)}</td>
                    <td class="py-3 px-3 text-center">${ViewsCore.ringHari(l.sisaHari)}</td>
                    <td class="py-3 px-4 text-right"><span class="px-2.5 py-0.5 rounded-full font-bold text-[11px] ${l.stage === 'KEDALUWARSA' ? 'bg-status-danger/20 text-status-danger' : l.stage === 'BERLAKU' ? 'bg-status-success/20 text-status-success' : 'bg-status-warning/20 text-status-warning'}">${l.stage}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-lgl-f]').forEach(b => {
      b.onclick = () => { sessionStorage.setItem('lgl_filter', b.dataset.lglF); this.renderLegalitas(container); };
    });
    const addBtn = document.getElementById('lgl-add');
    if (addBtn) {
      addBtn.onclick = () => {
        const mr = document.getElementById('modal-root');
        mr.innerHTML = `
          <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <form id="lgl-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 flex flex-col gap-3">
              <h3 class="font-display font-bold text-base text-text-primary">Tambah Dokumen Legalitas</h3>
              <input id="lf-jenis" class="glass-input h-10 px-3 text-xs" placeholder="Jenis (SBU / NIB / Jaminan / ISO)" required />
              <input id="lf-no" class="glass-input h-10 px-3 text-xs" placeholder="Nomor Dokumen *" required />
              <input id="lf-nama" class="glass-input h-10 px-3 text-xs" placeholder="Nama Dokumen *" required />
              <input id="lf-penerbit" class="glass-input h-10 px-3 text-xs" placeholder="Penerbit" required />
              <input id="lf-akhir" type="date" class="glass-input h-10 px-3 text-xs" required />
              <div class="flex justify-end gap-2">
                <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="btn-secondary-cyber px-4 text-xs">Batal</button>
                <button type="submit" class="btn-primary-cyber px-5 text-xs">Simpan</button>
              </div>
            </form>
          </div>
        `;
        document.getElementById('lgl-form').onsubmit = async (e) => {
          e.preventDefault();
          const res = await API.api('legalitas.simpan', {
            jenis: document.getElementById('lf-jenis').value,
            nomor: document.getElementById('lf-no').value,
            nama: document.getElementById('lf-nama').value,
            penerbit: document.getElementById('lf-penerbit').value,
            tglBerakhir: document.getElementById('lf-akhir').value
          });
          if (res && res.success) { mr.innerHTML = ''; await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
        };
      };
    }
  }
};
