/**
 * ============================================================================
 * Struk & Resi Printer Driver — Web Bluetooth ESC/POS, RawBT, Browser Print, PNG, WA
 * ============================================================================
 */
(function () {
  let _cfg = {
    templates: [],
    server: { lebarMm: 58, metodeDefault: 'browser', salinan: 1, hematKertas: false, autoCut: true, beep: true },
    logoUrl: '',
    appUrl: ''
  };

  function getLocalPrefs() {
    try { return JSON.parse(localStorage.getItem('earsip_printer_prefs') || '{}'); }
    catch (e) { return {}; }
  }

  function saveLocalPrefs(p) {
    localStorage.setItem('earsip_printer_prefs', JSON.stringify(p));
  }

  function pasang(opts) {
    _cfg = Object.assign(_cfg, opts || {});
  }

  function getTemplates() {
    return _cfg.templates || [];
  }

  function getConfig() {
    return Object.assign({ lebarMm: 58, metodeDefault: 'browser', salinan: 1, hematKertas: false, autoCut: true, beep: true }, _cfg.server || {}, getLocalPrefs(), { logoUrl: _cfg.logoUrl, appUrl: _cfg.appUrl });
  }

  function buildEscPosBytes(lines, opts) {
    const out = [];
    const push = (...bytes) => bytes.forEach(b => out.push(b));
    const pushText = (txt) => {
      const s = String(txt || '');
      for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        out.push(c < 128 ? c : 63);
      }
    };

    // ESC @ (Init printer)
    push(0x1B, 0x40);

    lines.forEach(ln => {
      if (ln.type === 'LOGO') return;
      if (ln.type === 'FEED') { push(0x0A); return; }
      if (ln.type === 'CUT') {
        push(0x0A, 0x0A, 0x0A);
        if (opts.autoCut !== false) push(0x1D, 0x56, 0x42, 0x00);
        return;
      }

      // Alignment: 0=L, 1=C, 2=R
      const al = ln.align === 'C' ? 1 : ln.align === 'R' ? 2 : 0;
      push(0x1B, 0x61, al);
      push(0x1B, 0x45, ln.bold ? 1 : 0);
      push(0x1D, 0x21, ln.dbl ? 0x11 : ln.tall ? 0x01 : 0x00);

      if (ln.type === 'QR') {
        pushText('QR Verifikasi: ' + ln.text + '\n');
      } else if (ln.type === 'BAR') {
        pushText('[' + ln.text + ']\n');
      } else {
        pushText(ln.plain + '\n');
      }
      // Reset styling
      push(0x1D, 0x21, 0x00, 0x1B, 0x45, 0x00);
    });

    if (opts.beep) push(0x1B, 0x42, 0x02, 0x02);
    return new Uint8Array(out);
  }

  async function printWebBluetooth(lines, opts) {
    if (!navigator.bluetooth) {
      throw new Error('Browser tidak mendukung Web Bluetooth. Beralih ke Dialog Cetak Browser.');
    }
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb']
    });
    const server = await device.gatt.connect();
    const services = await server.getPrimaryServices();
    let charWrite = null;
    for (const svc of services) {
      const chars = await svc.getCharacteristics();
      charWrite = chars.find(c => c.properties.write || c.properties.writeWithoutResponse);
      if (charWrite) break;
    }
    if (!charWrite) throw new Error('Karakteristik tulis printer thermal tidak ditemukan.');

    const bytes = buildEscPosBytes(lines, opts);
    const copies = Number(opts.salinan || 1);
    for (let c = 0; c < copies; c++) {
      for (let i = 0; i < bytes.length; i += 100) {
        await charWrite.writeValue(bytes.slice(i, i + 100));
      }
    }
    return true;
  }

  function printRawBT(lines, opts) {
    const bytes = buildEscPosBytes(lines, opts);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    const b64 = btoa(bin);
    window.location.href = 'rawbt:base64,' + b64;
    return true;
  }

  function printBrowserDialog(html, opts) {
    const root = document.getElementById('print-root');
    const copies = Number(opts.salinan || 1);
    let all = '';
    for (let i = 0; i < copies; i++) {
      all += `<div class="print-thermal mb-6" style="page-break-after:always;">${html}</div>`;
    }
    root.innerHTML = all;
    window.print();
  }

  function downloadPng(lines, nomor, opts) {
    const canvas = document.createElement('canvas');
    const width = opts.lebarMm === 80 ? 520 : 380;
    const rowH = 22;
    const printable = lines.filter(l => l.type !== 'CUT' && l.type !== 'LOGO');
    canvas.width = width;
    canvas.height = Math.max(240, printable.length * rowH + 40);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111827';
    let y = 28;
    printable.forEach(ln => {
      ctx.font = (ln.bold ? 'bold ' : '') + (ln.dbl ? '16px ' : '13px ') + 'monospace';
      if (ln.align === 'C') {
        ctx.textAlign = 'center';
        ctx.fillText(ln.plain, width / 2, y);
      } else if (ln.align === 'R') {
        ctx.textAlign = 'right';
        ctx.fillText(ln.plain, width - 16, y);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(ln.plain, 16, y);
      }
      y += rowH;
    });
    const a = document.createElement('a');
    a.download = `Resi_${String(nomor || 'eArsip').replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  window.StrukPrinter = {
    pasang,
    getTemplates,
    getConfig,
    saveLocalPrefs,
    buildEscPosBytes,
    printWebBluetooth,
    printRawBT,
    printBrowserDialog,
    downloadPng
  };
})();
