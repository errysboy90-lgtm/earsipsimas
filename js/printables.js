/**
 * ============================================================================
 * Cetakan Resmi A4 / A5 (Disposisi, Lembar Ekspedisi, Sampul Map, Label Lokasi)
 * ============================================================================
 */
window.Printables = {
  printHtml(html) {
    const root = document.getElementById('print-root');
    root.innerHTML = html;
    window.print();
  },

  disposisiA5(surat) {
    const cfg = Store.state.config || {};
    const html = `
      <div class="print-page-a5 border border-gray-800 text-xs font-sans">
        <div class="border-b-2 border-black pb-2 mb-3 flex justify-between items-start">
          <div>
            <div class="text-sm font-bold uppercase">${cfg.INSTITUSI_NAMA || 'PT Wahana Karya Cipta'}</div>
            <div class="text-[10px] text-gray-700">${cfg.INSTITUSI_ALAMAT || ''}</div>
          </div>
          <div class="text-right">
            <div class="font-bold text-sm border border-black px-2 py-0.5">LEMBAR DISPOSISI (A5)</div>
            <div class="text-[10px] mt-1 font-mono">${surat.noAgenda}</div>
          </div>
        </div>
        <table class="w-full border-collapse border border-black mb-3">
          <tr><td class="border border-black p-1.5 font-semibold w-1/3">Surat Dari</td><td class="border border-black p-1.5">${surat.asal}</td></tr>
          <tr><td class="border border-black p-1.5 font-semibold">No. Surat Asli</td><td class="border border-black p-1.5">${surat.noSuratAsli}</td></tr>
          <tr><td class="border border-black p-1.5 font-semibold">Tanggal Terima</td><td class="border border-black p-1.5">${surat.tglTerima} · Sifat: <strong>${surat.sifat}</strong></td></tr>
          <tr><td class="border border-black p-1.5 font-semibold">Perihal</td><td class="border border-black p-1.5">${surat.perihal}</td></tr>
          <tr><td class="border border-black p-1.5 font-semibold">Kode Lokasi / Paket</td><td class="border border-black p-1.5 font-mono">${surat.kodeLokasi || '-'} · ${surat.paketKode || '-'}</td></tr>
        </table>
        <div class="border border-black p-2 mb-3 min-h-[75px]">
          <div class="font-bold mb-1">Diteruskan Kepada (PIC): ${surat.pic || '____________________'} · Tenggat: ${surat.tenggat || '-'}</div>
          <div class="text-[11px]">Instruksi: ${surat.instruksi || '______________________________________________________'}</div>
        </div>
        <div class="flex justify-between pt-4 text-[11px]">
          <div>Penerima Fisik,<br/><br/><br/>( ${surat.pic || '................'} )</div>
          <div class="text-right">Pimpinan / Admin,<br/><br/><br/>( ${cfg.INSTITUSI_NAMA || 'Admin'} )</div>
        </div>
      </div>
    `;
    this.printHtml(html);
  },

  ekspedisiA4(list) {
    const cfg = Store.state.config || {};
    const rows = (list || []).map((s, i) => `
      <tr>
        <td class="border border-black p-1.5 text-center">${i + 1}</td>
        <td class="border border-black p-1.5 font-mono">${s.noSurat}</td>
        <td class="border border-black p-1.5">${s.tujuan}</td>
        <td class="border border-black p-1.5">${s.perihal}</td>
        <td class="border border-black p-1.5 font-mono">${s.kurir || '-'} / ${s.noResi || '-'}</td>
        <td class="border border-black p-1.5 w-28"></td>
      </tr>
    `).join('');
    this.printHtml(`
      <div class="print-page-a4 text-xs font-sans">
        <div class="border-b-2 border-black pb-2 mb-4 flex justify-between">
          <div>
            <div class="text-base font-bold uppercase">${cfg.INSTITUSI_NAMA || 'PT Wahana Karya Cipta'}</div>
            <div class="text-[11px]">${cfg.INSTITUSI_ALAMAT || ''}</div>
          </div>
          <div class="text-right">
            <div class="font-bold text-base">BUKU EKSPEDISI HARIAN</div>
            <div>Tanggal: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}</div>
          </div>
        </div>
        <table class="w-full border-collapse border border-black mb-6">
          <thead class="bg-gray-100">
            <tr>
              <th class="border border-black p-1.5 w-10">No</th>
              <th class="border border-black p-1.5">Nomor Surat</th>
              <th class="border border-black p-1.5">Tujuan</th>
              <th class="border border-black p-1.5">Perihal</th>
              <th class="border border-black p-1.5">Kurir / Resi</th>
              <th class="border border-black p-1.5">Paraf &amp; Stempel</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `);
  },

  sampulMapA4(paket, checklist) {
    const cfg = Store.state.config || {};
    const items = (checklist || []).map((c, i) => `
      <tr>
        <td class="border border-black p-1.5 text-center">${i + 1}</td>
        <td class="border border-black p-1.5">${c.tahap} (${c.termin})</td>
        <td class="border border-black p-1.5">${c.namaItem}</td>
        <td class="border border-black p-1.5 text-center font-bold">${c.status}</td>
        <td class="border border-black p-1.5">${c.pemegang || '-'}</td>
      </tr>
    `).join('');
    this.printHtml(`
      <div class="print-page-a4 text-xs font-sans">
        <div class="border-2 border-black p-4 mb-4">
          <div class="text-center border-b-2 border-black pb-3 mb-3">
            <div class="text-sm font-bold uppercase">${cfg.INSTITUSI_NAMA || 'PT Wahana Karya Cipta'}</div>
            <div class="text-lg font-bold tracking-wide mt-1">SAMPUL MAP BERKAS PENGADAAN</div>
            <div class="font-mono text-base font-bold mt-1">${paket.kode}</div>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div><strong>Nama Paket:</strong> ${paket.nama}</div>
            <div><strong>Klien / Instansi:</strong> ${paket.klien}</div>
            <div><strong>Nilai Paket:</strong> Rp ${Number(paket.nilai || 0).toLocaleString('id-ID')}</div>
            <div><strong>Tahap / PIC:</strong> ${paket.tahap} · ${paket.pic}</div>
          </div>
        </div>
        <table class="w-full border-collapse border border-black">
          <thead class="bg-gray-100">
            <tr>
              <th class="border border-black p-1.5 w-10">No</th>
              <th class="border border-black p-1.5">Tahap / Termin</th>
              <th class="border border-black p-1.5">Dokumen Wajib</th>
              <th class="border border-black p-1.5">Status</th>
              <th class="border border-black p-1.5">Pemegang</th>
            </tr>
          </thead>
          <tbody>${items}</tbody>
        </table>
      </div>
    `);
  },

  labelLokasiA4(lokasiList) {
    const cards = (lokasiList || []).map(l => `
      <div class="border-2 border-black p-3 flex flex-col justify-between">
        <div class="flex justify-between items-center border-b border-black pb-1 mb-2">
          <span class="font-bold text-sm font-mono">${l.kode}</span>
          <span class="text-[10px] uppercase font-bold">e-Arsip</span>
        </div>
        <div class="text-xs font-semibold">${l.lemari} · ${l.rak} · ${l.box}</div>
        <div class="text-[11px] text-gray-700 mb-2">${l.keterangan || l.map || '-'}</div>
        <div class="flex justify-center">${StrukEngine.barcodeSvg(l.kode, 170, 28)}</div>
      </div>
    `).join('');
    this.printHtml(`<div class="print-page-a4 grid grid-cols-2 gap-3 font-sans">${cards}</div>`);
  }
};
