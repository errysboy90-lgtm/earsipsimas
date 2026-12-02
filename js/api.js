/**
 * ============================================================================
 * API Client — GAS-PRO-API + GAS-SCALE-TURBO
 * ============================================================================
 * - fetch() POST wajib Content-Type: text/plain;charset=utf-8 (anti-CORS GAS)
 * - In-flight request deduplication + _writeEpoch
 * - Auto-batcher (menggabungkan beberapa panggilan read dalam 1 tick)
 * - SWR Cache (LocalStorage) untuk muat instan 0ms
 * - Offline Queue untuk Catat Cepat dengan reqId idempoten
 * - Fallback Mode Demo Lokal otomatis jika GAS_URL belum dikonfigurasi
 * ============================================================================
 */
(function () {
  const SWR_KEY = 'earsip_swr_v1';
  const TOKEN_KEY = 'earsip_token_v1';
  const OFFLINE_KEY = 'earsip_offline_q_v1';
  const DEMO_DB_KEY = 'earsip_demo_db_v1';

  const _inflight = {};
  let _writeEpoch = 0;
  let _batchQueue = [];
  let _batchTimer = null;

  function getGasUrl() {
    return (window.GAS_CONFIG && window.GAS_CONFIG.GAS_URL) || '';
  }

  function isGasConfigured() {
    const u = getGasUrl();
    return Boolean(u && u.indexOf('GANTI_DENGAN_ID') === -1 && /^https:\/\/script\.google\.com\//.test(u));
  }

  function isDemoSession() {
    const t = localStorage.getItem(TOKEN_KEY) || '';
    return t.indexOf('DEMO.') === 0 || !isGasConfigured();
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(t) {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  }

  function getSwrCache() {
    try {
      return JSON.parse(localStorage.getItem(SWR_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  function setSwrCache(data) {
    try {
      localStorage.setItem(SWR_KEY, JSON.stringify({ ts: Date.now(), data: data }));
    } catch (e) { /* quota ignore */ }
  }

  async function rawPost(action, data) {
    const url = getGasUrl();
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Wajib text/plain anti-CORS OPTIONS
      body: JSON.stringify({ action: action, data: data || {}, token: getToken() })
    });
    const json = await res.json();
    if (json && json.nq > 0) {
      setTimeout(() => { rawPost('notif.drain', {}).catch(() => {}); }, 200);
    }
    return json;
  }

  // Deduplikasi in-flight + epoch tulis (GAS-SCALE-TURBO)
  async function api(action, data, opts) {
    opts = opts || {};
    if (isDemoSession() && action !== 'auth.config') {
      return handleDemoApi(action, data || {});
    }

    const isRead = /^(get|list|fetch|read|boot|verifikasi)/i.test(action);
    if (!isRead) {
      _writeEpoch++;
      return rawPost(action, data);
    }

    const k = _writeEpoch + '|' + action + '|' + JSON.stringify(data || {});
    if (_inflight[k]) return _inflight[k];

    const p = rawPost(action, data);
    _inflight[k] = p;
    p.then(() => { delete _inflight[k]; }, () => { delete _inflight[k]; });
    return p;
  }

  // Auto-Batcher untuk beberapa read dalam 1 tick event-loop
  function apiBatched(action, data) {
    if (isDemoSession()) return handleDemoApi(action, data || {});
    return new Promise((resolve, reject) => {
      _batchQueue.push({ action, data: data || {}, resolve, reject });
      if (!_batchTimer) {
        _batchTimer = setTimeout(async () => {
          const batch = _batchQueue.splice(0, 10);
          _batchTimer = null;
          if (!batch.length) return;
          if (batch.length === 1) {
            try { batch[0].resolve(await api(batch[0].action, batch[0].data)); }
            catch (e) { batch[0].reject(e); }
            return;
          }
          try {
            const res = await rawPost('batch', { calls: batch.map(b => ({ action: b.action, data: b.data })) });
            const arr = (res && res.data) || [];
            batch.forEach((b, idx) => b.resolve(arr[idx] || { success: false, message: 'Batch empty' }));
          } catch (err) {
            batch.forEach(b => b.reject(err));
          }
        }, 0);
      }
    });
  }

  // Offline Queue (Catat Cepat / Pesan Nomor saat sinyal terputus)
  function getOfflineQueue() {
    try { return JSON.parse(localStorage.getItem(OFFLINE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  function enqueueOffline(action, data) {
    const q = getOfflineQueue();
    q.push({ action, data, ts: Date.now() });
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(q));
  }

  async function flushOfflineQueue() {
    if (!navigator.onLine) return 0;
    const q = getOfflineQueue();
    if (!q.length) return 0;
    const sisa = [];
    let synced = 0;
    for (const item of q) {
      try {
        const res = await api(item.action, item.data);
        if (res && res.success) synced++;
        else sisa.push(item);
      } catch (e) {
        sisa.push(item);
      }
    }
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(sisa));
    return synced;
  }

  // ==========================================================================
  // Demo / Sandbox Handler (berjalan di memori & localStorage jika GAS belum di-set)
  // ==========================================================================
  function loadDemoDb() {
    try {
      const saved = JSON.parse(localStorage.getItem(DEMO_DB_KEY) || 'null');
      if (saved && saved.suratMasuk) return saved;
    } catch (e) { /* fallback */ }
    const seed = window.EARSI_DEMO_SEED();
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveDemoDb(db) {
    try { localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }

  function handleDemoApi(action, data) {
    const db = loadDemoDb();
    const t = getToken();
    const email = t.replace(/^DEMO\./, '') || 'rina@wahanakarya.co.id';
    const currentUser = db.users.find(u => u.email === email) || db.users[1];

    if (action === 'boot') {
      const bolehRahasia = ['Super Admin', 'Admin', 'Pimpinan'].includes(currentUser.role);
      const suratMasuk = db.suratMasuk.map(s => {
        if (!bolehRahasia && String(s.sifat).toUpperCase() === 'RAHASIA') {
          return { ...s, perihal: '•••••• (Dokumen Rahasia)', asal: '••••••', instruksi: '••••••', catatan: '••••••', masked: true };
        }
        return s;
      });
      return Promise.resolve({
        success: true,
        ms: 4,
        data: { ...db, suratMasuk, user: currentUser }
      });
    }

    if (action === 'auth.logout') {
      setToken('');
      return Promise.resolve({ success: true, data: null });
    }

    // RBAC Pimpinan read-only check in demo too
    if (currentUser.role === 'Pimpinan') {
      const allowed = ['arsip.setujuiPemusnahan', 'de.setujuiPin', 'de.ajukanTtd'];
      if (!allowed.includes(action)) {
        return Promise.resolve({ success: false, message: 'Peran Pimpinan bersifat baca-saja untuk aksi ini.' });
      }
    }

    const nowIso = new Date().toISOString();
    const today = nowIso.slice(0, 10);

    switch (action) {
      case 'suratMasuk.catatCepat': {
        if (data.reqId && db.suratMasuk.some(s => s.reqId === data.reqId)) {
          return Promise.resolve({ success: true, data: db.suratMasuk.find(s => s.reqId === data.reqId), message: 'Idempoten OK' });
        }
        const noAgenda = 'SM-' + new Date().getFullYear() + '-' + String(db.suratMasuk.length + 42).padStart(4, '0');
        const item = {
          id: 'SM_' + Date.now(), reqId: data.reqId || ('REQ_' + Date.now()), noAgenda,
          tglTerima: data.tglTerima || today, noSuratAsli: data.noSuratAsli || '-',
          asal: data.asal || '', perihal: data.perihal || '', sifat: data.sifat || 'Biasa',
          tenggat: data.tenggat || '', labelTenggat: data.labelTenggat || '',
          paketKode: data.paketKode || '', pic: data.pic || '', instruksi: '',
          status: 'DICATAT', posisi: 'ARSIP', kodeLokasi: data.kodeLokasi || 'L01-R01-B01-M01',
          fotoUrl: data.fotoBase64 || '', catatan: data.catatan || '', dibuat: nowIso, oleh: currentUser.nama
        };
        db.suratMasuk.unshift(item);
        db.logAktivitas.unshift({ id: 'LOG_' + Date.now(), waktu: nowIso, email: currentUser.email, nama: currentUser.nama, aksi: 'CATAT_SURAT_MASUK', target: noAgenda, detailJson: JSON.stringify({ sifat: item.sifat }) });
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: item, message: `Surat masuk ${noAgenda} dicatat.` });
      }
      case 'suratMasuk.disposisi': {
        const idx = db.suratMasuk.findIndex(s => s.id === data.id);
        if (idx === -1) return Promise.resolve({ success: false, message: 'Tidak ditemukan' });
        Object.assign(db.suratMasuk[idx], { pic: data.pic, instruksi: data.instruksi, tenggat: data.tenggat || db.suratMasuk[idx].tenggat, status: data.status || 'DIDISPOSISI' });
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: db.suratMasuk[idx], message: 'Disposisi tersimpan.' });
      }
      case 'suratMasuk.ubahStatus': {
        const idx = db.suratMasuk.findIndex(s => s.id === data.id);
        if (idx > -1) {
          db.suratMasuk[idx].status = data.status;
          if (data.posisi) db.suratMasuk[idx].posisi = data.posisi;
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, data: db.suratMasuk[idx], message: 'Status diperbarui.' });
      }
      case 'suratKeluar.pesanNomor': {
        const max = db.suratKeluar.reduce((m, r) => {
          const x = String(r.noSurat || '').match(/^(\d+)\//);
          return x ? Math.max(m, Number(x[1])) : m;
        }, 48);
        const rom = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][new Date().getMonth()];
        const inst = db.config.FORMAT_SURAT_KELUAR || 'WKC';
        const noSurat = String(max + 1).padStart(3, '0') + '/' + inst + '-' + (data.jenis || 'SPH') + '/' + rom + '/' + new Date().getFullYear();
        const item = {
          id: 'SK_' + Date.now(), reqId: data.reqId || ('REQ_' + Date.now()), noSurat,
          jenis: data.jenis || 'SPH', tujuan: data.tujuan || '', perihal: data.perihal || '',
          paketKode: data.paketKode || '', status: 'NOMOR_DIPESAN', posisi: 'PEMEGANG',
          kurir: '', noResi: '', tglKirim: '', tglTerima: '', penerima: '', fotoResiUrl: '',
          alasanBatal: '', susulan: 'false', dibuat: nowIso, oleh: currentUser.nama
        };
        db.suratKeluar.unshift(item);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: item, message: `Nomor ${noSurat} dipesan aman.` });
      }
      case 'suratKeluar.catatSusulan': {
        if (db.suratKeluar.some(s => String(s.noSurat).toLowerCase() === String(data.noSurat || '').toLowerCase())) {
          return Promise.resolve({ success: false, message: 'Nomor bentrok dengan surat keluar yang sudah ada atau dibatalkan!' });
        }
        const item = {
          id: 'SK_' + Date.now(), noSurat: data.noSurat, jenis: data.jenis || 'UMUM',
          tujuan: data.tujuan || '', perihal: data.perihal || '', paketKode: data.paketKode || '',
          status: 'DIKIRIM', posisi: 'DALAM_PENGIRIMAN', kurir: data.kurir || '', noResi: data.noResi || '',
          tglKirim: data.tglKirim || today, tglTerima: '', penerima: '', alasanBatal: '', susulan: 'true',
          dibuat: nowIso, oleh: currentUser.nama
        };
        db.suratKeluar.unshift(item);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: item, message: 'Surat susulan dicatat.' });
      }
      case 'suratKeluar.batalkan': {
        if (!data.alasan || data.alasan.trim().length < 10) {
          return Promise.resolve({ success: false, message: 'Alasan batal minimal 10 karakter.' });
        }
        const idx = db.suratKeluar.findIndex(s => s.id === data.id);
        if (idx > -1) {
          db.suratKeluar[idx].status = 'BATAL';
          db.suratKeluar[idx].alasanBatal = data.alasan;
          db.suratKeluar[idx].posisi = 'ARSIP';
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, data: db.suratKeluar[idx], message: 'Nomor dibatalkan permanen.' });
      }
      case 'suratKeluar.kirimMassal': {
        const ids = data.ids || [];
        ids.forEach((id, i) => {
          const s = db.suratKeluar.find(x => x.id === id);
          if (s) {
            s.status = 'DIKIRIM';
            s.posisi = 'DALAM_PENGIRIMAN';
            s.kurir = data.kurir || 'Kurir Internal';
            s.tglKirim = data.tglKirim || today;
            s.noResi = (data.noResiPrefix || 'RESI') + '-' + String(Date.now()).slice(-4) + '-' + (i + 1);
          }
        });
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: { updated: ids.length }, message: `${ids.length} surat dikirim.` });
      }
      case 'suratKeluar.catatTandaTerima': {
        const s = db.suratKeluar.find(x => x.id === data.id);
        if (s) {
          s.status = 'DITERIMA';
          s.posisi = 'DI_KLIEN';
          s.tglTerima = data.tglTerima || today;
          s.penerima = data.penerima || 'Penerima Resmi';
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, data: s, message: 'Tanda terima dicatat.' });
      }
      case 'suratKeluar.ingatkan': {
        return Promise.resolve({ success: true, message: 'Pengingat tanda terima dikirim ke antrean notifikasi.' });
      }
      case 'paket.simpan': {
        const kode = 'PKT/2026/' + String(new Date().getMonth() + 1).padStart(2, '0') + '-' + String(db.paket.length + 10).padStart(3, '0');
        const pkt = { id: 'PKT_' + Date.now(), kode, nama: data.nama, klien: data.klien, tahun: '2026', nilai: Number(data.nilai || 0), tahap: 'PROSPEK', status: 'AKTIF', tenggat: data.tenggat || '', pic: data.pic || currentUser.nama, alasanGagal: '', catatan: data.catatan || '', dibuat: today, diperbarui: nowIso };
        db.paket.unshift(pkt);
        ['Surat Penawaran Harga (SPH)', 'Jaminan Penawaran', 'BA Pembuktian Kualifikasi', 'SPK / Kontrak Asli', 'BAST Asli', 'Faktur Pajak & Kuitansi'].forEach((nm, i) => {
          db.checklist.push({ id: 'CHK_' + Date.now() + '_' + i, paketKode: kode, tahap: i < 2 ? 'PENAWARAN' : i < 3 ? 'EVALUASI' : i < 4 ? 'KONTRAK' : i < 5 ? 'SERAH_TERIMA' : 'PENAGIHAN', termin: i >= 4 ? 'Termin 1' : '-', namaItem: nm, status: 'BELUM', pemegang: pkt.pic, catatan: '' });
        });
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: pkt, message: `Paket ${kode} dibuat.` });
      }
      case 'paket.pindahTahap': {
        const pkt = db.paket.find(p => p.id === data.id);
        if (!pkt) return Promise.resolve({ success: false, message: 'Paket tidak ditemukan.' });
        pkt.tahap = data.tahap;
        pkt.status = data.tahap === 'GAGAL' ? 'GAGAL' : (data.tahap === 'SELESAI' ? 'SELESAI' : 'AKTIF');
        if (data.alasan) pkt.alasanGagal = data.alasan;
        pkt.diperbarui = nowIso;
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: pkt, message: `Paket dipindah ke tahap ${data.tahap}` });
      }
      case 'paket.ubahChecklist': {
        const c = db.checklist.find(x => x.id === data.id);
        if (c) { c.status = data.status; c.pemegang = currentUser.nama; saveDemoDb(db); }
        return Promise.resolve({ success: true, data: c, message: 'Checklist diperbarui.' });
      }
      case 'kontrak.simpan': {
        const totalTermin = (data.termins || []).reduce((s, t) => s + Number(t.nilai || 0), 0);
        if (Number(data.nilai || 0) > 0 && totalTermin > Number(data.nilai)) {
          return Promise.resolve({ success: false, message: 'Total termin melebihi nilai kontrak!' });
        }
        const ktr = { id: 'KTR_' + Date.now(), noKontrak: data.noKontrak, jenis: data.jenis || 'SPK', indukId: data.indukId || '', paketKode: data.paketKode || '', mitra: data.mitra || '', nilai: Number(data.nilai || 0), tglMulai: data.tglMulai || today, tglSelesai: data.tglSelesai || '', jaminanJenis: data.jaminanJenis || '', jaminanBerakhir: data.jaminanBerakhir || '', status: 'AKTIF', terminJson: JSON.stringify(data.termins || []) };
        db.kontrak.unshift(ktr);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: ktr, message: 'Kontrak tersimpan.' });
      }
      case 'arsip.simpan': {
        const item = { id: 'ARS_' + Date.now(), kode: 'DOC-2026-' + (100 + db.arsip.length + 1), jenis: data.jenis || 'Dokumen', judul: data.judul, nomor: data.nomor || '-', tanggal: today, paketKode: data.paketKode || '', posisi: 'ARSIP', pemegang: 'Vault Utama', kodeLokasi: data.kodeLokasi || 'L01-R01-B01-M01', retensiTahun: Number(data.retensiTahun || 10), status: 'AKTIF', catatan: data.catatan || '', dibuat: today, diperbarui: nowIso };
        db.arsip.unshift(item);
        db.riwayat.unshift({ id: 'RWY_' + Date.now(), dokId: item.id, dokJudul: item.judul, dari: 'BARU', ke: 'ARSIP (' + item.kodeLokasi + ')', catatan: 'Arsip baru', oleh: currentUser.nama, waktu: nowIso });
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: item, message: 'Arsip fisik disimpan.' });
      }
      case 'arsip.serahkan': {
        const d = db.arsip.find(x => x.id === data.id);
        if (d) {
          const dari = `${d.posisi} (${d.pemegang})`;
          d.posisi = data.posisi || 'PEMEGANG';
          d.pemegang = data.pemegang || currentUser.nama;
          if (data.kodeLokasi) d.kodeLokasi = data.kodeLokasi;
          d.diperbarui = nowIso;
          db.riwayat.unshift({ id: 'RWY_' + Date.now(), dokId: d.id, dokJudul: d.judul, dari, ke: `${d.posisi} (${d.pemegang})`, catatan: data.catatan || 'Serah terima', oleh: currentUser.nama, waktu: nowIso });
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, data: d, message: 'Posisi dokumen diperbarui.' });
      }
      case 'arsip.pinjam': {
        const d = db.arsip.find(x => x.id === data.dokId);
        if (d) {
          const dari = d.posisi;
          d.posisi = 'DIPINJAM';
          d.pemegang = data.peminjam || currentUser.nama;
          const p = { id: 'PJM_' + Date.now(), dokId: d.id, dokJudul: d.judul, peminjam: d.pemegang, tglPinjam: today, tenggatKembali: data.tenggatKembali || today, tglKembali: '', status: 'DIPINJAM', keperluan: data.keperluan || '', oleh: currentUser.nama };
          db.peminjaman.unshift(p);
          db.riwayat.unshift({ id: 'RWY_' + Date.now(), dokId: d.id, dokJudul: d.judul, dari, ke: `DIPINJAM (${d.pemegang})`, catatan: 'Pinjam s.d. ' + p.tenggatKembali, oleh: currentUser.nama, waktu: nowIso });
          saveDemoDb(db);
          return Promise.resolve({ success: true, data: p, message: 'Peminjaman dicatat.' });
        }
        return Promise.resolve({ success: false, message: 'Dokumen tidak ditemukan.' });
      }
      case 'arsip.kembalikan': {
        const p = db.peminjaman.find(x => x.id === data.pinjamId);
        if (p) {
          p.status = 'DIKEMBALIKAN';
          p.tglKembali = today;
          const d = db.arsip.find(x => x.id === p.dokId);
          if (d) { d.posisi = 'ARSIP'; d.pemegang = 'Vault Utama'; }
          db.riwayat.unshift({ id: 'RWY_' + Date.now(), dokId: p.dokId, dokJudul: p.dokJudul, dari: `DIPINJAM (${p.peminjam})`, ke: 'ARSIP (Vault Utama)', catatan: 'Dikembalikan', oleh: currentUser.nama, waktu: nowIso });
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, message: 'Dokumen dikembalikan ke Arsip.' });
      }
      case 'arsip.opname': {
        const op = { id: 'OPN_' + Date.now(), periode: data.periode, tglOpname: today, totalSistem: Number(data.totalSistem), totalFisik: Number(data.totalFisik), selisih: Number(data.totalSistem) - Number(data.totalFisik), temuan: data.temuan || 'Sesuai', status: 'SELESAI', oleh: currentUser.nama };
        db.opname.unshift(op);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: op, message: 'Opname tersimpan.' });
      }
      case 'arsip.usulkanPemusnahan': {
        const pm = { id: 'PMS_' + Date.now(), dokId: data.dokId || '', dokJudul: data.dokJudul, alasan: data.alasan, usulOleh: currentUser.nama, tglUsul: today, status: 'MENUNGGU_PIMPINAN', disetujuiOleh: '', tglSetuju: '' };
        db.pemusnahan.unshift(pm);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: pm, message: 'Usulan pemusnahan dikirim ke Pimpinan.' });
      }
      case 'arsip.setujuiPemusnahan': {
        const pm = db.pemusnahan.find(x => x.id === data.id);
        if (pm) {
          pm.status = data.setujui ? 'DISETUJUI' : 'DITOLAK';
          pm.disetujuiOleh = currentUser.nama;
          pm.tglSetuju = today;
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, message: 'Status pemusnahan diperbarui.' });
      }
      case 'legalitas.simpan': {
        const l = { id: 'LGL_' + Date.now(), jenis: data.jenis, nomor: data.nomor, nama: data.nama, penerbit: data.penerbit, tglTerbit: data.tglTerbit || today, tglBerakhir: data.tglBerakhir, status: 'BERLAKU', reminderStage: '', catatan: data.catatan || '' };
        db.legalitas.unshift(l);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: l, message: 'Legalitas ditambahkan.' });
      }
      case 'tenggat.tunda': {
        db.tenggatTunda.push({ sumberId: data.sumberId, tenggatBaru: data.tenggatBaru, alasan: data.alasan, oleh: currentUser.nama, waktu: nowIso });
        const sm = db.suratMasuk.find(x => x.id === data.sumberId);
        if (sm) sm.tenggat = data.tenggatBaru;
        const pk = db.paket.find(x => x.id === data.sumberId);
        if (pk) pk.tenggat = data.tenggatBaru;
        saveDemoDb(db);
        return Promise.resolve({ success: true, message: 'Tenggat ditunda dengan alasan tercatat.' });
      }
      case 'de.buatDokumen': {
        const doc = { id: 'DOC_' + Date.now(), templateId: data.templateId, versi: 1, nomor: '(Draf — Belum Terbit)', status: 'DRAF', dataIsian: JSON.stringify(data.dataIsian || {}), penandatangan: JSON.stringify(data.penandatangan || [{ slot: 1, pejabatId: 'PJB_01' }]), kodeVerifikasi: '', hashPdf: '', berkas: '{}', dibuat: nowIso, terbit: '', oleh: currentUser.nama };
        db.de.dokumen.unshift(doc);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: doc, message: 'Draf dokumen resmi dibuat.' });
      }
      case 'de.ajukanTtd': {
        const d = db.de.dokumen.find(x => x.id === data.dokumenId);
        if (d) {
          d.status = 'MENUNGGU_TTD';
          db.de.persetujuan.push({ dokumenId: d.id, slot: 1, pejabatId: 'PJB_01', status: 'MENUNGGU', catatan: '', metode: 'GOOGLE+PIN', waktu: nowIso });
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, data: d, message: 'Diajukan ke Pejabat.' });
      }
      case 'de.setujuiPin': {
        if (!/^\d{6}$/.test(String(data.pin || ''))) {
          return Promise.resolve({ success: false, message: 'PIN 6-digit wajib angka (di Mode Demo gunakan 123456).' });
        }
        db.de.persetujuan.push({ dokumenId: data.dokumenId, slot: 1, pejabatId: data.pejabatId || 'PJB_01', status: 'DISETUJUI', catatan: 'Disetujui via Google Auth + PIN', metode: 'GOOGLE+PIN', waktu: nowIso });
        saveDemoDb(db);
        return Promise.resolve({ success: true, message: 'Persetujuan PIN berhasil.' });
      }
      case 'de.bypassSuperadmin': {
        if (!data.alasan || data.alasan.length < 10) return Promise.resolve({ success: false, message: 'Alasan bypass min 10 karakter.' });
        db.de.persetujuan.push({ dokumenId: data.dokumenId, slot: 1, pejabatId: 'BYPASS_SA', status: 'DISETUJUI', catatan: '[BYPASS] ' + data.alasan, metode: 'BYPASS', waktu: nowIso });
        saveDemoDb(db);
        return Promise.resolve({ success: true, message: 'Bypass Superadmin tercatat.' });
      }
      case 'de.terbitkan': {
        const d = db.de.dokumen.find(x => x.id === data.dokumenId);
        if (!d) return Promise.resolve({ success: false, message: 'Dokumen tidak ditemukan.' });
        const approved = db.de.persetujuan.some(p => p.dokumenId === d.id && p.status === 'DISETUJUI');
        if (!approved) return Promise.resolve({ success: false, message: 'Butuh persetujuan PIN Pejabat / Bypass terlebih dahulu.' });
        const tpl = db.de.templates.find(t => t.id === d.templateId) || { kode: 'DOC' };
        const urut = String(db.suratKeluar.length + 50).padStart(3, '0');
        const nomor = `${urut}/${db.config.FORMAT_SURAT_KELUAR || 'WKC'}-${tpl.kode}/XII/2026`;
        d.nomor = nomor;
        d.status = 'TERBIT';
        d.kodeVerifikasi = 'WK' + Math.random().toString(36).substring(2, 10).toUpperCase() + '9X2M';
        d.hashPdf = 'sha256_' + Math.random().toString(16).slice(2) + '88a90f12';
        d.terbit = nowIso;
        const isian = JSON.parse(d.dataIsian || '{}');
        db.suratKeluar.unshift({ id: 'SK_' + Date.now(), noSurat: nomor, jenis: tpl.kode, tujuan: isian.TUJUAN || '-', perihal: isian.PERIHAL || tpl.nama, paketKode: isian.PAKET_KODE || '', status: 'DITANDATANGANI', posisi: 'PEMEGANG', kurir: '', noResi: '', tglKirim: '', tglTerima: '', penerima: '', alasanBatal: '', susulan: 'false', dibuat: nowIso, oleh: currentUser.nama });
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: d, message: `Dokumen ${nomor} TERBIT & dibekukan.` });
      }
      case 'de.pindaiTemplate': {
        return Promise.resolve({
          success: true,
          data: {
            bidang: [
              { kunci: 'TUJUAN', label: 'Tujuan Surat', tipe: 'text', wajib: true },
              { kunci: 'PERIHAL', label: 'Perihal', tipe: 'text', wajib: true },
              { kunci: 'NILAI_KONTRAK', label: 'Nilai Kontrak', tipe: 'currency', wajib: true },
              { kunci: 'ISI', label: 'Isi Naskah', tipe: 'textarea', wajib: true }
            ],
            slotTtd: [{ slot: 1, label: 'Pejabat Penanda Tangan 1' }]
          },
          message: 'Simulasi pemindaian placeholder {{...}} selesai (4 field ditemukan).'
        });
      }
      case 'struk.simpan': {
        const tpl = db.struk.templates.find(t => t.id === data.id);
        if (tpl) {
          const r = JSON.parse(tpl.riwayatJson || '[]');
          r.unshift({ waktu: nowIso, oleh: currentUser.nama, isi: tpl.isi });
          tpl.riwayatJson = JSON.stringify(r.slice(0, 10));
          tpl.isi = data.isi;
          tpl.lebarMm = Number(data.lebarMm || tpl.lebarMm);
          saveDemoDb(db);
        }
        return Promise.resolve({ success: true, data: tpl, message: 'Template resi thermal disimpan.' });
      }
      case 'printer.simpan': {
        db.struk.printer = data;
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: db.struk.printer, message: 'Pengaturan printer disimpan.' });
      }
      case 'pengaturan.simpanUmum': {
        Object.assign(db.config, data);
        saveDemoDb(db);
        return Promise.resolve({ success: true, data: db.config, message: 'Pengaturan umum disimpan.' });
      }
      case 'pengaturan.simpanLokasi': {
        db.lokasi.push({ id: 'LOK_' + Date.now(), ...data, terisi: 0 });
        saveDemoDb(db);
        return Promise.resolve({ success: true, message: 'Lokasi arsip ditambahkan.' });
      }
      case 'pengaturan.simpanPengguna': {
        const ex = db.users.find(u => u.email === String(data.email).toLowerCase());
        if (ex) Object.assign(ex, data);
        else db.users.push({ id: 'USR_' + Date.now(), ...data, aktif: 'true' });
        saveDemoDb(db);
        return Promise.resolve({ success: true, message: 'Pengguna disimpan.' });
      }
      case 'pengaturan.simpanRahasia': {
        Object.keys(data).forEach(k => {
          if (!data[k]) return;
          if (data[k] === '__HAPUS__') db.rahasiaStatus[k] = { ada: false, samar: '', nilai: '' };
          else db.rahasiaStatus[k] = { ada: true, samar: data[k].slice(0, 4) + '••••••' + data[k].slice(-3), nilai: data[k] };
        });
        saveDemoDb(db);
        return Promise.resolve({ success: true, message: 'Rahasia disimpan aman (Simulasi Script Properties).' });
      }
      case 'pengaturan.cadanganSekarang': {
        db.config.LAST_BACKUP_AT = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        saveDemoDb(db);
        return Promise.resolve({ success: true, message: 'Cadangan snapshot baru berhasil dibuat.' });
      }
      case 'migrasi.pindai': {
        return Promise.resolve({
          success: true,
          data: {
            sourceName: 'Database_eArsip_Lama_2025',
            sheets: [
              { sheet: 'Surat_Masuk', ditemukan: true, jumlahBaris: 142 },
              { sheet: 'Surat_Keluar', ditemukan: true, jumlahBaris: 98 },
              { sheet: 'Paket_Pengadaan', ditemukan: true, jumlahBaris: 18 },
              { sheet: 'Arsip_Dokumen', ditemukan: true, jumlahBaris: 310 }
            ]
          },
          message: 'Pemindaian spreadsheet sumber selesai.'
        });
      }
      case 'migrasi.jalankan': {
        return Promise.resolve({
          success: true,
          data: {
            dryRun: !!data.dryRun,
            hasil: [
              { sheet: 'Surat_Masuk', inserted: 12, updated: 4, skipped: 126 },
              { sheet: 'Surat_Keluar', inserted: 8, updated: 2, skipped: 88 },
              { sheet: 'Paket_Pengadaan', inserted: 2, updated: 1, skipped: 15 },
              { sheet: 'Arsip_Dokumen', inserted: 25, updated: 5, skipped: 280 }
            ]
          },
          message: data.dryRun ? 'Dry-Run selesai (0 baris ditulis).' : 'Migrasi & Delta-Sync selesai.'
        });
      }
      default:
        return Promise.resolve({ success: true, message: 'Aksi selesai (Mode Demo).' });
    }
  }

  window.API = {
    isGasConfigured,
    isDemoSession,
    getToken,
    setToken,
    getSwrCache,
    setSwrCache,
    api,
    apiBatched,
    enqueueOffline,
    getOfflineQueue,
    flushOfflineQueue
  };
})();
