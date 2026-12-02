/**
 * ============================================================================
 * Views Paket — Paket Pengadaan (Kanban/Tabel/Detail Stepper/Soft-Gate) & Kontrak/SPK/PO
 * ============================================================================
 */
window.ViewsPaket = {
  TAHAP_ORDER: ['PROSPEK', 'PENAWARAN', 'EVALUASI', 'KONTRAK', 'PELAKSANAAN', 'SERAH_TERIMA', 'PENAGIHAN', 'SELESAI'],

  calcChecklistPct(paketKode) {
    const items = Store.state.checklist.filter(c => c.paketKode === paketKode && c.status !== 'TIDAK_BERLAKU');
    if (!items.length) return 100;
    const done = items.filter(c => c.status === 'ADA_ASLI' || c.status === 'ADA_COPY').length;
    return Math.round((done / items.length) * 100);
  },

  renderPaketPengadaan(container) {
    const mode = sessionStorage.getItem('pkt_mode') || 'kanban'; // kanban | tabel | kontrak
    const detailId = sessionStorage.getItem('pkt_detail_id') || '';

    if (detailId) {
      const pkt = Store.state.paket.find(p => p.id === detailId);
      if (pkt) { this.renderPaketDetail(container, pkt); return; }
    }

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-[1600px] mx-auto">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-primary-container">PKT-01—08 &amp; KTR-01 · Siklus Pengadaan</span>
            <h1 class="font-display text-2xl font-bold text-text-primary">Paket Pengadaan &amp; Kontrak / SPK / PO</h1>
            <p class="text-xs text-text-secondary">Pantau tahap tender, kelengkapan berkas tagihan (target ≥ 95%), gerbang lunak, &amp; termin pembayaran.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex p-0.5 rounded-xl bg-surface-container-high border border-border-glass-blue/40">
              <button type="button" data-pkt-mode="kanban" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${mode === 'kanban' ? 'bg-primary-container text-on-primary-fixed font-bold' : 'text-text-secondary'}">Kanban</button>
              <button type="button" data-pkt-mode="tabel" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${mode === 'tabel' ? 'bg-primary-container text-on-primary-fixed font-bold' : 'text-text-secondary'}">Tabel</button>
              <button type="button" data-pkt-mode="kontrak" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${mode === 'kontrak' ? 'bg-primary-container text-on-primary-fixed font-bold' : 'text-text-secondary'}">Kontrak / SPK / PO</button>
            </div>
            ${Store.canWrite('paket.kelola') ? `<button id="pkt-btn-new" type="button" class="btn-primary-cyber px-4 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base">add_circle</span><span>+ Paket Baru</span></button>` : ''}
          </div>
        </div>
        <div id="pkt-body"></div>
      </div>
    `;

    container.querySelectorAll('[data-pkt-mode]').forEach(b => {
      b.onclick = () => { sessionStorage.setItem('pkt_mode', b.dataset.pktMode); this.renderPaketPengadaan(container); };
    });
    const btnNew = document.getElementById('pkt-btn-new');
    if (btnNew) btnNew.onclick = () => this.openNewPaketModal(container);

    const body = document.getElementById('pkt-body');
    if (mode === 'kontrak') this.renderKontrakTab(body);
    else if (mode === 'tabel') this.renderPaketTabel(body, container);
    else this.renderPaketKanban(body, container);
  },

  renderPaketKanban(body, container) {
    const cols = [
      { title: 'PROSPEK & PENAWARAN', stages: ['PROSPEK', 'PENAWARAN'], dot: 'bg-cyan-400' },
      { title: 'EVALUASI & KONTRAK', stages: ['EVALUASI', 'KONTRAK'], dot: 'bg-amber-400' },
      { title: 'PELAKSANAAN & BAST', stages: ['PELAKSANAAN', 'SERAH_TERIMA'], dot: 'bg-blue-400' },
      { title: 'PENAGIHAN & SELESAI', stages: ['PENAGIHAN', 'SELESAI'], dot: 'bg-emerald-400' }
    ];

    body.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        ${cols.map(col => {
          const cards = Store.state.paket.filter(p => col.stages.includes(p.tahap));
          return `
            <div class="glass-panel rounded-2xl p-3.5 flex flex-col gap-3">
              <div class="flex items-center justify-between pb-2 border-b border-border-glass-blue/25">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full ${col.dot}"></span>
                  <span class="font-display font-bold text-xs tracking-wide text-text-primary">${col.title}</span>
                </div>
                <span class="px-2 py-0.5 rounded-full bg-surface-container-highest text-xs font-bold text-primary-container">${cards.length}</span>
              </div>
              <div class="flex flex-col gap-2.5">
                ${cards.map(p => {
                  const pct = this.calcChecklistPct(p.kode);
                  return `
                    <div data-pkt-open="${ViewsCore.esc(p.id)}" class="glass-elevated glass-hover rounded-xl p-3.5 cursor-pointer flex flex-col gap-2">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-mono text-[11px] font-bold text-primary-container">${ViewsCore.esc(p.kode)}</span>
                        <span class="px-2 py-0.5 rounded-full bg-surface-container-high text-[10px] font-semibold text-text-secondary">${ViewsCore.esc(p.tahap)}</span>
                      </div>
                      <div class="font-semibold text-sm text-text-primary leading-snug">${ViewsCore.esc(p.nama)}</div>
                      <div class="text-xs text-text-secondary">${ViewsCore.esc(p.klien)} · Rp ${Number(p.nilai || 0).toLocaleString('id-ID')}</div>
                      <div>
                        <div class="flex justify-between text-[11px] mb-1">
                          <span class="text-text-secondary">Checklist Berkas</span>
                          <span class="font-bold ${pct >= 95 ? 'text-status-success' : 'text-status-warning'}">${pct}%</span>
                        </div>
                        <div class="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                          <div class="h-full rounded-full bg-gradient-to-r from-primary-container to-status-success" style="width:${pct}%"></div>
                        </div>
                      </div>
                      <div class="flex items-center justify-between text-[11px] text-text-dim pt-1">
                        <span>PIC: ${ViewsCore.esc(p.pic)}</span>
                        <span>Tenggat: ${ViewsCore.esc(p.tenggat || '-')}</span>
                      </div>
                    </div>
                  `;
                }).join('') || '<div class="text-center text-xs text-text-dim py-6">Kosong</div>'}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    body.querySelectorAll('[data-pkt-open]').forEach(card => {
      card.onclick = () => { sessionStorage.setItem('pkt_detail_id', card.dataset.pktOpen); this.renderPaketPengadaan(container); };
    });
  },

  renderPaketTabel(body, container) {
    body.innerHTML = `
      <div class="glass-panel rounded-2xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr class="bg-surface-container-high/60 border-b border-border-glass-blue/30 text-[11px] uppercase text-text-secondary">
                <th class="py-3 px-4">Kode Paket</th>
                <th class="py-3 px-3">Nama Paket &amp; Klien</th>
                <th class="py-3 px-3">Nilai (Rp)</th>
                <th class="py-3 px-3">Tahap</th>
                <th class="py-3 px-3">Kelengkapan</th>
                <th class="py-3 px-4 text-right">PIC</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-glass-blue/20 text-xs">
              ${Store.state.paket.map(p => {
                const pct = this.calcChecklistPct(p.kode);
                return `
                  <tr data-pkt-open="${ViewsCore.esc(p.id)}" class="hover:bg-primary-container/5 cursor-pointer">
                    <td class="py-3 px-4 font-mono font-bold text-primary-container">${ViewsCore.esc(p.kode)}</td>
                    <td class="py-3 px-3"><div class="font-semibold text-text-primary">${ViewsCore.esc(p.nama)}</div><div class="text-[11px] text-text-secondary">${ViewsCore.esc(p.klien)}</div></td>
                    <td class="py-3 px-3 tnum">Rp ${Number(p.nilai || 0).toLocaleString('id-ID')}</td>
                    <td class="py-3 px-3"><span class="px-2 py-0.5 rounded-full bg-surface-container-high text-primary-fixed font-semibold">${ViewsCore.esc(p.tahap)}</span></td>
                    <td class="py-3 px-3 font-bold ${pct >= 95 ? 'text-status-success' : 'text-status-warning'}">${pct}%</td>
                    <td class="py-3 px-4 text-right text-text-secondary">${ViewsCore.esc(p.pic)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    body.querySelectorAll('[data-pkt-open]').forEach(tr => {
      tr.onclick = () => { sessionStorage.setItem('pkt_detail_id', tr.dataset.pktOpen); this.renderPaketPengadaan(container); };
    });
  },

  renderPaketDetail(container, pkt) {
    const chks = Store.state.checklist.filter(c => c.paketKode === pkt.kode);
    const pct = this.calcChecklistPct(pkt.kode);
    const curIdx = this.TAHAP_ORDER.indexOf(pkt.tahap);
    const nextTahap = curIdx > -1 && curIdx < this.TAHAP_ORDER.length - 1 ? this.TAHAP_ORDER[curIdx + 1] : null;

    container.innerHTML = `
      <div class="flex flex-col gap-5 max-w-6xl mx-auto">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <button id="pkt-back" type="button" class="btn-secondary-cyber px-3.5 text-xs flex items-center gap-1"><span class="material-symbols-outlined text-base">arrow_back</span>Kembali</button>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs font-bold text-primary-container">${ViewsCore.esc(pkt.kode)}</span>
                <span class="px-2 py-0.5 rounded-full bg-primary-container/15 text-primary-container text-[11px] font-bold">${ViewsCore.esc(pkt.tahap)}</span>
              </div>
              <h1 class="font-display text-xl font-bold text-text-primary">${ViewsCore.esc(pkt.nama)}</h1>
              <p class="text-xs text-text-secondary">${ViewsCore.esc(pkt.klien)} · Nilai: Rp ${Number(pkt.nilai || 0).toLocaleString('id-ID')} · PIC: ${ViewsCore.esc(pkt.pic)}</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="pkt-print-map" type="button" class="btn-secondary-cyber px-3.5 text-xs flex items-center gap-1.5"><span class="material-symbols-outlined text-base">print</span>Cetak Sampul Map (A4)</button>
            ${nextTahap && Store.canWrite('paket.kelola') ? `<button id="pkt-next-stage" type="button" class="btn-primary-cyber px-4 text-xs">Pindah ke ${nextTahap} →</button>` : ''}
          </div>
        </div>

        <!-- Horizontal Stepper -->
        <div class="glass-panel rounded-2xl p-4 overflow-x-auto">
          <div class="flex items-center gap-1.5 min-w-[680px]">
            ${this.TAHAP_ORDER.map((t, idx) => {
              const done = idx < curIdx;
              const active = idx === curIdx;
              return `<div class="flex-1 text-center py-2 px-1 rounded-xl text-[10px] font-bold border ${active ? 'bg-primary-container text-on-primary-fixed border-primary-container shadow-[0_0_12px_rgba(25,211,255,0.4)]' : done ? 'bg-status-success/20 text-status-success border-status-success/40' : 'bg-surface-container-low text-text-dim border-border-glass-blue/30'}">${done ? '✓ ' : ''}${t}</div>`;
            }).join('')}
          </div>
        </div>

        <!-- Checklist Berkas -->
        <div class="glass-panel rounded-2xl p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="font-display font-bold text-base text-text-primary">Checklist Kelengkapan Berkas Fisik</h2>
              <p class="text-xs text-text-secondary">Gerbang lunak aktif bila kelengkapan &lt; 100% saat pindah tahap.</p>
            </div>
            <div class="text-right">
              <span class="font-display text-2xl font-bold ${pct >= 95 ? 'text-status-success' : 'text-status-warning'} tnum">${pct}%</span>
              <span class="block text-[10px] text-text-secondary">Target ≥ 95%</span>
            </div>
          </div>

          <div class="divide-y divide-border-glass-blue/20">
            ${chks.map(c => `
              <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div class="text-sm font-semibold text-text-primary ${c.status === 'TIDAK_BERLAKU' ? 'line-through opacity-50' : ''}">${ViewsCore.esc(c.namaItem)}</div>
                  <div class="text-[11px] text-text-secondary">Tahap: ${ViewsCore.esc(c.tahap)} · Termin: ${ViewsCore.esc(c.termin)} · Pemegang: ${ViewsCore.esc(c.pemegang || '-')}</div>
                </div>
                <select data-chk-id="${ViewsCore.esc(c.id)}" class="glass-input h-9 px-3 text-xs font-semibold" ${!Store.canWrite('paket.checklist') ? 'disabled' : ''}>
                  ${['BELUM', 'ADA_COPY', 'ADA_ASLI', 'TIDAK_BERLAKU'].map(stOpt => `<option value="${stOpt}" ${c.status === stOpt ? 'selected' : ''}>${stOpt}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('pkt-back').onclick = () => { sessionStorage.removeItem('pkt_detail_id'); this.renderPaketPengadaan(container); };
    document.getElementById('pkt-print-map').onclick = () => Printables.sampulMapA4(pkt, chks);

    container.querySelectorAll('[data-chk-id]').forEach(sel => {
      sel.onchange = async () => {
        const id = sel.dataset.chkId;
        const c = Store.state.checklist.find(x => x.id === id);
        if (c) c.status = sel.value;
        this.renderPaketDetail(container, pkt);
        await API.api('paket.ubahChecklist', { id, status: sel.value });
        window.AppUI.toast('Status checklist diperbarui.', 'success');
      };
    });

    const btnNext = document.getElementById('pkt-next-stage');
    if (btnNext) {
      btnNext.onclick = async () => {
        let alasan = '';
        if (pct < 100) {
          alasan = prompt(`Peringatan Gerbang Lunak: Checklist baru ${pct}% (< 100%). Masukkan alasan melanjutkan ke tahap ${nextTahap}:`);
          if (!alasan || alasan.trim().length < 5) { window.AppUI.toast('Perpindahan tahap dibatalkan (alasan wajib).', 'warning'); return; }
        }
        const res = await API.api('paket.pindahTahap', { id: pkt.id, tahap: nextTahap, alasan });
        if (res && res.success) { await window.AppUI.refreshBoot(); window.AppUI.toast(`Tahap paket pindah ke ${nextTahap}`, 'success'); }
        else window.AppUI.toast((res && res.message) || 'Gagal pindah tahap.', 'error');
      };
    }
  },

  openNewPaketModal(container) {
    const mr = document.getElementById('modal-root');
    mr.innerHTML = `
      <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <form id="pkt-new-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 flex flex-col gap-3.5">
          <h3 class="font-display font-bold text-base text-text-primary">Tambah Paket Pengadaan Baru</h3>
          <input id="pn-nama" class="glass-input h-11 px-3 text-sm" placeholder="Nama Paket Pengadaan *" required />
          <input id="pn-klien" class="glass-input h-11 px-3 text-sm" placeholder="Instansi / Klien *" required />
          <div class="grid grid-cols-2 gap-3">
            <input id="pn-nilai" type="number" class="glass-input h-11 px-3 text-sm" placeholder="Nilai (Rp)" required />
            <input id="pn-tenggat" type="date" class="glass-input h-11 px-3 text-sm" />
          </div>
          <input id="pn-pic" class="glass-input h-11 px-3 text-sm" placeholder="PIC Penanggung Jawab" value="${ViewsCore.esc(Store.state.user.nama)}" />
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="btn-secondary-cyber px-4 text-xs">Batal</button>
            <button type="submit" class="btn-primary-cyber px-5 text-xs">Buat Paket</button>
          </div>
        </form>
      </div>
    `;
    document.getElementById('pkt-new-form').onsubmit = async (e) => {
      e.preventDefault();
      const res = await API.api('paket.simpan', {
        nama: document.getElementById('pn-nama').value,
        klien: document.getElementById('pn-klien').value,
        nilai: document.getElementById('pn-nilai').value,
        tenggat: document.getElementById('pn-tenggat').value,
        pic: document.getElementById('pn-pic').value
      });
      if (res && res.success) { mr.innerHTML = ''; await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
    };
  },

  renderKontrakTab(body) {
    body.innerHTML = `
      <div class="flex flex-col gap-4">
        <div class="flex justify-between items-center">
          <h2 class="font-display font-bold text-base text-text-primary">Daftar Kontrak, SPK, PO &amp; Addendum</h2>
          ${Store.canWrite('kontrak.kelola') ? `<button id="ktr-btn-add" type="button" class="btn-secondary-cyber px-3.5 text-xs">+ Tambah Kontrak / Termin</button>` : ''}
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${Store.state.kontrak.map(k => {
            let termins = [];
            try { termins = JSON.parse(k.terminJson || '[]'); } catch (e) {}
            const totalTermin = termins.reduce((s, t) => s + Number(t.nilai || 0), 0);
            return `
              <div class="glass-panel rounded-2xl p-5 flex flex-col gap-3 ${k.indukId ? 'border-l-4 border-l-violet-400' : ''}">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-xs font-bold text-primary-container">${ViewsCore.esc(k.noKontrak)}</span>
                      <span class="px-2 py-0.5 rounded bg-surface-container-high text-[10px] font-bold">${ViewsCore.esc(k.jenis)}</span>
                    </div>
                    <div class="font-semibold text-sm text-text-primary mt-0.5">${ViewsCore.esc(k.mitra)}</div>
                    <div class="text-[11px] text-text-secondary">Paket: ${ViewsCore.esc(k.paketKode || '-')} · Nilai: Rp ${Number(k.nilai || 0).toLocaleString('id-ID')}</div>
                  </div>
                  <span class="text-xs font-semibold text-status-warning">${k.jaminanBerakhir ? 'Jaminan s.d. ' + ViewsCore.esc(k.jaminanBerakhir) : ''}</span>
                </div>
                ${termins.length ? `
                  <div class="rounded-xl bg-surface-container-low/70 p-3 text-xs space-y-1.5 border border-border-glass-blue/25">
                    <div class="flex justify-between text-[11px] font-bold text-text-secondary">
                      <span>Rincian Termin</span>
                      <span>Total: Rp ${totalTermin.toLocaleString('id-ID')}</span>
                    </div>
                    ${termins.map(t => `
                      <div class="flex justify-between items-center">
                        <span>${ViewsCore.esc(t.nama)} (${t.persen}%)</span>
                        <span class="font-mono">Rp ${Number(t.nilai).toLocaleString('id-ID')} · <strong>${ViewsCore.esc(t.status)}</strong></span>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    const addBtn = document.getElementById('ktr-btn-add');
    if (addBtn) {
      addBtn.onclick = () => {
        const mr = document.getElementById('modal-root');
        mr.innerHTML = `
          <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <form id="ktr-form" class="glass-elevated w-full max-w-md rounded-2xl p-5 flex flex-col gap-3">
              <h3 class="font-display font-bold text-base text-text-primary">Tambah Kontrak / SPK &amp; Validasi Termin</h3>
              <input id="kf-no" class="glass-input h-10 px-3 text-xs" placeholder="Nomor Kontrak / SPK *" required />
              <input id="kf-mitra" class="glass-input h-10 px-3 text-xs" placeholder="Nama Mitra / Instansi *" required />
              <div class="grid grid-cols-2 gap-2">
                <input id="kf-nilai" type="number" class="glass-input h-10 px-3 text-xs" placeholder="Nilai Kontrak (Rp)" value="100000000" required />
                <input id="kf-termin1" type="number" class="glass-input h-10 px-3 text-xs" placeholder="Nilai Termin 1 (Rp)" value="100000000" required />
              </div>
              <div id="kf-err" class="hidden text-xs text-status-danger font-semibold">⚠ Total termin melebihi nilai kontrak!</div>
              <input id="kf-jam" type="date" class="glass-input h-10 px-3 text-xs" />
              <div class="flex justify-end gap-2">
                <button type="button" onclick="document.getElementById('modal-root').innerHTML=''" class="btn-secondary-cyber px-4 text-xs">Batal</button>
                <button id="kf-sub" type="submit" class="btn-primary-cyber px-5 text-xs">Simpan Kontrak</button>
              </div>
            </form>
          </div>
        `;
        const valEl = document.getElementById('kf-nilai');
        const t1El = document.getElementById('kf-termin1');
        const errEl = document.getElementById('kf-err');
        const check = () => {
          const over = Number(t1El.value) > Number(valEl.value);
          errEl.classList.toggle('hidden', !over);
          document.getElementById('kf-sub').disabled = over;
        };
        valEl.oninput = check;
        t1El.oninput = check;
        document.getElementById('ktr-form').onsubmit = async (e) => {
          e.preventDefault();
          const res = await API.api('kontrak.simpan', {
            noKontrak: document.getElementById('kf-no').value,
            mitra: document.getElementById('kf-mitra').value,
            nilai: Number(valEl.value),
            jaminanBerakhir: document.getElementById('kf-jam').value,
            termins: [{ ke: 1, nama: 'Termin 1', persen: 100, nilai: Number(t1El.value), status: 'BELUM' }]
          });
          if (res && res.success) { mr.innerHTML = ''; await window.AppUI.refreshBoot(); window.AppUI.toast(res.message, 'success'); }
          else window.AppUI.toast((res && res.message) || 'Gagal.', 'error');
        };
      };
    }
  }
};
