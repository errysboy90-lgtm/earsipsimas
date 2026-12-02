/**
 * ============================================================================
 * Struk & Resi Thermal UI — Pratinjau 1:1, Multi-Metode Cetak & Editor Template
 * ============================================================================
 */
(function () {
  function dataResiSurat(s, cfg) {
    cfg = cfg || {};
    const appOrigin = window.location.origin + window.location.pathname;
    return {
      INST_NAMA: cfg.INSTITUSI_NAMA || 'PT Wahana Karya Cipta',
      INST_ALAMAT: cfg.INSTITUSI_ALAMAT || '',
      INST_TELP: cfg.INSTITUSI_TELP || '',
      NO_SURAT: s.noSurat || '-',
      JENIS: s.jenis || 'SURAT',
      TANGGAL: s.tglKirim || s.dibuat || new Date().toISOString().slice(0, 10),
      PAKET: s.paketKode || '-',
      TUJUAN: s.tujuan || '-',
      PERIHAL: s.perihal || '-',
      KURIR: s.kurir || 'Kurir Internal',
      NO_RESI: s.noResi || s.noSurat || s.id,
      PETUGAS: s.oleh || 'Admin',
      STATUS: s.status || 'DIKIRIM',
      PENERIMA: s.penerima || '',
      URL_VERIFIKASI: `${appOrigin}?verify=${encodeURIComponent(s.noResi || s.noSurat || s.id)}&jenis=RESI`
    };
  }

  function dataEkspedisi(list, kurir, cfg) {
    cfg = cfg || {};
    return {
      INST_NAMA: cfg.INSTITUSI_NAMA || 'PT Wahana Karya Cipta',
      TANGGAL: new Date().toISOString().slice(0, 10),
      KURIR: kurir || 'Kurir Internal',
      JUMLAH_ITEM: list.length,
      ITEM: list.map(s => ({
        NO_SURAT: s.noSurat,
        TUJUAN: s.tujuan,
        NO_RESI: s.noResi || '-'
      }))
    };
  }

  function dataLabelArsip(dok, cfg) {
    const appOrigin = window.location.origin + window.location.pathname;
    return {
      KODE_LOKASI: dok.kodeLokasi || 'L01-R01-B01-M01',
      KODE_DOK: dok.kode || dok.id,
      PAKET: dok.paketKode || '-',
      JUDUL: dok.judul || '-',
      NOMOR: dok.nomor || '-',
      RETENSI: dok.retensiTahun || 10,
      URL_VERIFIKASI: `${appOrigin}?arsip=${encodeURIComponent(dok.kode || dok.id)}`
    };
  }

  function pratinjau(opts) {
    opts = opts || {};
    const tpls = StrukPrinter.getTemplates();
    const kodeMap = { RESI: 'RESI_SURAT', EKSPEDISI: 'BUKTI_EKSPEDISI', LABEL: 'LABEL_ARSIP_THERMAL' };
    const targetKode = kodeMap[opts.jenis] || opts.kode || 'RESI_SURAT';
    const tpl = tpls.find(t => t.kode === targetKode) || tpls[0];
    if (!tpl) {
      window.AppUI.toast('Template struk/resi belum tersedia.', 'warning');
      return;
    }

    const baseCfg = StrukPrinter.getConfig();
    let state = {
      lebarMm: Number(baseCfg.lebarMm || tpl.lebarMm || 58),
      salinan: Number(baseCfg.salinan || 1),
      hematKertas: !!baseCfg.hematKertas,
      metode: baseCfg.metodeDefault || 'browser'
    };

    const modalRoot = document.getElementById('modal-root');
    const renderModal = () => {
      const cols = state.lebarMm === 80 ? 48 : 32;
      const lines = StrukEngine.parseLines(tpl.isi, opts.data || {}, cols);
      const previewHtml = StrukEngine.renderHtml(lines, { ...state, logoUrl: baseCfg.logoUrl });

      modalRoot.innerHTML = `
        <div class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md">
          <div class="glass-elevated w-full max-w-3xl rounded-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div class="flex items-center justify-between px-5 py-4 border-b border-border-glass-blue/40">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-primary-container/15 border border-primary-container/40 flex items-center justify-center text-primary-container">
                  <span class="material-symbols-outlined">receipt_long</span>
                </div>
                <div>
                  <h3 class="font-display font-bold text-text-primary text-base">Pratinjau &amp; Cetak Thermal (${tpl.nama})</h3>
                  <p class="text-xs text-text-secondary">Skala 1:1 · ESC/POS Web Bluetooth, RawBT Android, atau Dialog Browser</p>
                </div>
              </div>
              <button id="st-close" class="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-container-high"><span class="material-symbols-outlined">close</span></button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-y-auto cyber-scroll">
              <div class="md:col-span-7 p-5 bg-surface-container-lowest/70 flex items-start justify-center overflow-y-auto">
                ${previewHtml}
              </div>
              <div class="md:col-span-5 p-5 flex flex-col gap-4 border-t md:border-t-0 md:border-l border-border-glass-blue/30">
                <div>
                  <label class="text-xs font-semibold text-text-secondary uppercase tracking-wider block mb-1.5">Ukuran Kertas Thermal</label>
                  <div class="grid grid-cols-2 gap-2">
                    <button type="button" data-st-mm="58" class="py-2 rounded-lg text-xs font-bold border ${state.lebarMm === 58 ? 'bg-primary-container text-on-primary-fixed border-primary-container' : 'bg-surface-container-high text-text-secondary border-border-glass-blue'}">58 mm (32 kol)</button>
                    <button type="button" data-st-mm="80" class="py-2 rounded-lg text-xs font-bold border ${state.lebarMm === 80 ? 'bg-primary-container text-on-primary-fixed border-primary-container' : 'bg-surface-container-high text-text-secondary border-border-glass-blue'}">80 mm (48 kol)</button>
                  </div>
                </div>

                <div>
                  <label class="text-xs font-semibold text-text-secondary uppercase tracking-wider block mb-1.5">Metode Cetak</label>
                  <select id="st-metode" class="glass-input w-full px-3 py-2 text-sm">
                    <option value="browser" ${state.metode === 'browser' ? 'selected' : ''}>Dialog Cetak Browser (USB/LAN/PDF)</option>
                    <option value="bluetooth" ${state.metode === 'bluetooth' ? 'selected' : ''}>Web Bluetooth Langsung (ESC/POS)</option>
                    <option value="rawbt" ${state.metode === 'rawbt' ? 'selected' : ''}>RawBT Android (Bluetooth SPP)</option>
                  </select>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-text-secondary block mb-1">Rangkap</label>
                    <select id="st-salinan" class="glass-input w-full px-3 py-2 text-sm">
                      <option value="1" ${state.salinan === 1 ? 'selected' : ''}>1 Rangkap</option>
                      <option value="2" ${state.salinan === 2 ? 'selected' : ''}>2 Rangkap</option>
                      <option value="3" ${state.salinan === 3 ? 'selected' : ''}>3 Rangkap</option>
                    </select>
                  </div>
                  <div class="flex items-end pb-1">
                    <label class="flex items-center gap-2 text-xs text-text-primary cursor-pointer select-none">
                      <input type="checkbox" id="st-hemat" ${state.hematKertas ? 'checked' : ''} class="rounded accent-cyan-400 w-4 h-4"/>
                      <span>Mode Hemat Kertas</span>
                    </label>
                  </div>
                </div>

                <div class="flex flex-col gap-2 pt-2">
                  <button id="st-btn-print" type="button" class="btn-primary-cyber w-full py-2.5 flex items-center justify-center gap-2 text-sm">
                    <span class="material-symbols-outlined text-[18px]">print</span>
                    <span>Cetak Sekarang</span>
                  </button>
                  <div class="grid grid-cols-2 gap-2">
                    <button id="st-btn-png" type="button" class="btn-secondary-cyber py-2 flex items-center justify-center gap-1.5 text-xs">
                      <span class="material-symbols-outlined text-[16px]">image</span>
                      <span>Unduh PNG</span>
                    </button>
                    <button id="st-btn-wa" type="button" class="btn-secondary-cyber py-2 flex items-center justify-center gap-1.5 text-xs text-status-success">
                      <span class="material-symbols-outlined text-[16px]">chat</span>
                      <span>Kirim WA</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      modalRoot.querySelector('#st-close').onclick = () => { modalRoot.innerHTML = ''; };
      modalRoot.querySelectorAll('[data-st-mm]').forEach(btn => {
        btn.onclick = () => { state.lebarMm = Number(btn.dataset.stMm); StrukPrinter.saveLocalPrefs(state); renderModal(); };
      });
      modalRoot.querySelector('#st-metode').onchange = (e) => { state.metode = e.target.value; StrukPrinter.saveLocalPrefs(state); };
      modalRoot.querySelector('#st-salinan').onchange = (e) => { state.salinan = Number(e.target.value); StrukPrinter.saveLocalPrefs(state); };
      modalRoot.querySelector('#st-hemat').onchange = (e) => { state.hematKertas = e.target.checked; StrukPrinter.saveLocalPrefs(state); renderModal(); };

      modalRoot.querySelector('#st-btn-png').onclick = () => {
        StrukPrinter.downloadPng(lines, opts.nomor, state);
        window.AppUI.toast('Gambar resi PNG diunduh.', 'success');
      };

      modalRoot.querySelector('#st-btn-wa').onclick = () => {
        const txt = StrukEngine.renderWhatsAppText(lines);
        const wa = String(opts.waNomor || '').replace(/\D/g, '').replace(/^0/, '62');
        const url = `https://wa.me/${wa}?text=${encodeURIComponent(txt)}`;
        window.open(url, '_blank', 'noopener');
      };

      modalRoot.querySelector('#st-btn-print').onclick = async () => {
        try {
          if (state.metode === 'bluetooth') {
            await StrukPrinter.printWebBluetooth(lines, state);
            window.AppUI.toast('Resi terkirim ke printer Bluetooth!', 'success');
          } else if (state.metode === 'rawbt') {
            StrukPrinter.printRawBT(lines, state);
          } else {
            StrukPrinter.printBrowserDialog(previewHtml, state);
          }
        } catch (err) {
          window.AppUI.toast(err.message + ' — Fallback ke dialog cetak browser.', 'warning');
          StrukPrinter.printBrowserDialog(previewHtml, state);
        }
      };
    };
    renderModal();
  }

  window.StrukUI = {
    pratinjau,
    dataResiSurat,
    dataEkspedisi,
    dataLabelArsip
  };
})();
