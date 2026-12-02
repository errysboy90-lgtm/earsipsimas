/**
 * ============================================================================
 * Data Seed Lokal untuk Mode Pratinjau / Sandbox (Saat GAS_URL belum diisi)
 * ============================================================================
 * Memungkinkan pengujian seluruh modul, RBAC, Doc Engine, Resi Thermal, dan
 * Radar Tenggat dengan respons 0 ms sebelum koneksi GAS produksi dipasang.
 * ============================================================================
 */
window.EARSI_DEMO_SEED = function () {
  const now = new Date();
  const fmtDate = (offsetDays) => new Date(now.getTime() + offsetDays * 86400000).toISOString().slice(0, 10);
  const fmtIso = (offsetMins) => new Date(now.getTime() + offsetMins * 60000).toISOString();

  return {
    config: {
      APP_NAME: 'e-Arsip',
      APP_TAGLINE: 'Pusat Kendali Arsip Fisik',
      INSTITUSI_NAMA: 'PT Wahana Karya Cipta',
      INSTITUSI_ALAMAT: 'Jl. Soekarno Hatta No. 45, Malang, Jawa Timur',
      INSTITUSI_TELP: '(0341) 402-881',
      INSTITUSI_EMAIL: 'admin@wahanakarya.co.id',
      FORMAT_SURAT_KELUAR: 'WKC',
      SIMPAN_FOTO_DRIVE: 'true',
      NOTIF_WA_AKTIF: 'true',
      NOTIF_EMAIL_AKTIF: 'true',
      LAST_BACKUP_AT: '30 Nov 2026'
    },
    users: [
      { id: 'USR_001', email: 'superadmin@wahanakarya.co.id', nama: 'Budi Santoso', jabatan: 'Super Admin Sistem', role: 'Super Admin', wa: '081234560001', aktif: 'true' },
      { id: 'USR_002', email: 'rina@wahanakarya.co.id', nama: 'Bu Rina', jabatan: 'Admin Pengadaan', role: 'Admin', wa: '081234560002', aktif: 'true' },
      { id: 'USR_003', email: 'dedi@wahanakarya.co.id', nama: 'Pak Dedi', jabatan: 'Direktur Utama', role: 'Pimpinan', wa: '081234560003', aktif: 'true' },
      { id: 'USR_004', email: 'fajar@wahanakarya.co.id', nama: 'Mas Fajar', jabatan: 'Staf Lapangan & Proyek', role: 'Staf', wa: '081234560004', aktif: 'true' },
      { id: 'USR_005', email: 'sari@wahanakarya.co.id', nama: 'Mbak Sari', jabatan: 'Keuangan & Pajak', role: 'Keuangan', wa: '081234560005', aktif: 'true' }
    ],
    suratMasuk: [
      {
        id: 'SM_001', reqId: 'REQ_SM_001', noAgenda: 'SM-2026-0042', tglTerima: fmtDate(-1),
        noSuratAsli: '027/POKJA-PU/XI/26', asal: 'Pokja Pemilihan PU Kab. Malang',
        perihal: 'Undangan Pembuktian Kualifikasi Teknis Paket Revitalisasi Balai Desa Krajan',
        sifat: 'Segera', tenggat: fmtDate(2), labelTenggat: 'Klarifikasi Teknis',
        paketKode: 'PKT/2026/12-001', pic: 'Mas Fajar',
        instruksi: 'Siapkan dokumen SBU, NIB, & bukti pengalaman kerja asli untuk dibawa ke ruang Pokja pukul 09.00 WIB.',
        status: 'DIDISPOSISI', posisi: 'PEMEGANG', kodeLokasi: 'L01-R02-B03-M01',
        fotoUrl: '', catatan: 'Membawa stempel basah perusahaan', dibuat: fmtIso(-45), oleh: 'Bu Rina'
      },
      {
        id: 'SM_002', reqId: 'REQ_SM_002', noAgenda: 'SM-2026-0043', tglTerima: fmtDate(0),
        noSuratAsli: 'B-118/PPK-DIKNAS/XII/2026', asal: 'Dinas Pendidikan Kota Batu',
        perihal: 'Permintaan Kelengkapan Faktur Pajak & BAST Termin I Pengadaan Meubelair Sekolah',
        sifat: 'Segera', tenggat: fmtDate(4), labelTenggat: 'Kirim Berkas Tagihan',
        paketKode: 'PKT/2026/11-004', pic: 'Mbak Sari',
        instruksi: 'Lengkapi kuitansi bermeterai dan faktur pajak kode 020.',
        status: 'DICATAT', posisi: 'ARSIP', kodeLokasi: 'L01-R01-B02-M04',
        fotoUrl: '', catatan: '', dibuat: fmtIso(-18), oleh: 'Bu Rina'
      },
      {
        id: 'SM_003', reqId: 'REQ_SM_003', noAgenda: 'SM-2026-0044', tglTerima: fmtDate(-3),
        noSuratAsli: 'RHS/09/INSPEKTORAT/2026', asal: 'Inspektorat Daerah',
        perihal: 'Surat Pemberitahuan Pemeriksaan Fisik & Audit Kepatuhan Paket Drainase 2025',
        sifat: 'RAHASIA', tenggat: fmtDate(-1), labelTenggat: 'Audit Lapangan',
        paketKode: 'PKT/2026/10-009', pic: 'Bu Rina',
        instruksi: 'Koordinasi langsung dengan Direktur sebelum penyerahan map audit.',
        status: 'DITINDAKLANJUTI', posisi: 'ARSIP', kodeLokasi: 'L02-R01-B01-M01',
        fotoUrl: '', catatan: 'Dokumen dikunci di brankas rahasia', dibuat: fmtIso(-320), oleh: 'Bu Rina'
      },
      {
        id: 'SM_004', reqId: 'REQ_SM_004', noAgenda: 'SM-2026-0045', tglTerima: fmtDate(0),
        noSuratAsli: '44/BANK-MDR/BG/26', asal: 'Bank Mandiri Cabang Malang',
        perihal: 'Konfirmasi Perpanjangan Jaminan Pelaksanaan Proyek Infrastruktur Jalan',
        sifat: 'Biasa', tenggat: fmtDate(6), labelTenggat: 'Konfirmasi Bank',
        paketKode: 'PKT/2026/12-001', pic: '',
        instruksi: '', status: 'DICATAT', posisi: 'ARSIP', kodeLokasi: 'L01-R03-B02-M02',
        fotoUrl: '', catatan: '', dibuat: fmtIso(-120), oleh: 'Mas Fajar'
      },
      {
        id: 'SM_005', reqId: 'REQ_SM_005', noAgenda: 'SM-2026-0046', tglTerima: fmtDate(-5),
        noSuratAsli: '109/BAPENDA/XI/26', asal: 'Bapenda Kabupaten Malang',
        perihal: 'Bukti Lunas Pajak Daerah & Retribusi Material Konstruksi',
        sifat: 'Biasa', tenggat: '', labelTenggat: '',
        paketKode: 'PKT/2026/11-004', pic: 'Mbak Sari',
        instruksi: 'Arsipkan bersama map tagihan termin II.', status: 'DIARSIPKAN', posisi: 'ARSIP', kodeLokasi: 'L01-R01-B04-M03',
        fotoUrl: '', catatan: 'Sudah difotokopi 2 rangkap', dibuat: fmtIso(-7200), oleh: 'Bu Rina'
      }
    ],
    suratKeluar: [
      {
        id: 'SK_001', reqId: 'REQ_SK_001', noSurat: '049/WKC-SPH/XII/2026', jenis: 'SPH',
        tujuan: 'Pokja Pemilihan PU Kab. Malang', perihal: 'Surat Penawaran Harga Revitalisasi Balai Desa Krajan',
        paketKode: 'PKT/2026/12-001', status: 'DIKIRIM', posisi: 'DALAM_PENGIRIMAN',
        kurir: 'JNE Express REG', noResi: 'JNE8821904412', tglKirim: fmtDate(-9),
        tglTerima: '', penerima: '', fotoResiUrl: '', alasanBatal: '', susulan: 'false',
        dibuat: fmtIso(-13000), oleh: 'Bu Rina'
      },
      {
        id: 'SK_002', reqId: 'REQ_SK_002', noSurat: '050/WKC-BAST/XII/2026', jenis: 'BAST',
        tujuan: 'PPK Dinas Pendidikan Kota Batu', perihal: 'Pengiriman BAST Asli & Faktur Termin I Meubelair',
        paketKode: 'PKT/2026/11-004', status: 'DITERIMA', posisi: 'DI_KLIEN',
        kurir: 'Kurir Internal (Mas Fajar)', noResi: 'INT-20261129-02', tglKirim: fmtDate(-3),
        tglTerima: fmtDate(-2), penerima: 'Ibu Ratna (Sekretariat PPK)', fotoResiUrl: '', alasanBatal: '', susulan: 'false',
        dibuat: fmtIso(-4320), oleh: 'Mas Fajar'
      },
      {
        id: 'SK_003', reqId: 'REQ_SK_003', noSurat: '051/WKC-UND/XII/2026', jenis: 'UND',
        tujuan: 'PT Reksa Mandiri (Subkon Baja)', perihal: 'Rapat Koordinasi Lapangan & Jadwal Material',
        paketKode: 'PKT/2026/12-001', status: 'MENUNGGU_TTD', posisi: 'PEMEGANG',
        kurir: '', noResi: '', tglKirim: '', tglTerima: '', penerima: '', fotoResiUrl: '',
        alasanBatal: '', susulan: 'false', dibuat: fmtIso(-240), oleh: 'Bu Rina'
      },
      {
        id: 'SK_004', reqId: 'REQ_SK_004', noSurat: '052/WKC-SPK/XII/2026', jenis: 'SPK',
        tujuan: 'CV Maju Jaya Elektrikal', perihal: 'Surat Perintah Kerja Pemasangan Panel Server Gedung',
        paketKode: 'PKT/2026/12-002', status: 'BATAL', posisi: 'ARSIP',
        kurir: '', noResi: '', tglKirim: '', tglTerima: '', penerima: '', fotoResiUrl: '',
        alasanBatal: 'Revisi spesifikasi teknis kapasitas daya oleh PPK sehingga nomor dibatalkan permanen.', susulan: 'false',
        dibuat: fmtIso(-1440), oleh: 'Bu Rina'
      },
      {
        id: 'SK_005', reqId: 'REQ_SK_005', noSurat: '053/WKC-TAG/XII/2026', jenis: 'TAG',
        tujuan: 'Bagian Keuangan RSUD Kanjuruhan', perihal: 'Pengantar Berkas Tagihan Termin II Pengadaan Genset',
        paketKode: 'PKT/2026/10-009', status: 'DITANDATANGANI', posisi: 'PEMEGANG',
        kurir: '', noResi: '', tglKirim: '', tglTerima: '', penerima: '', fotoResiUrl: '',
        alasanBatal: '', susulan: 'false', dibuat: fmtIso(-60), oleh: 'Mbak Sari'
      }
    ],
    paket: [
      {
        id: 'PKT_001', kode: 'PKT/2026/12-001', nama: 'Revitalisasi Balai Desa & Drainase Krajan',
        klien: 'Dinas PU Kab. Malang', tahun: '2026', nilai: 845000000, tahap: 'EVALUASI',
        status: 'AKTIF', tenggat: fmtDate(2), pic: 'Mas Fajar', alasanGagal: '',
        catatan: 'Menunggu pembuktian kualifikasi teknis di LPSE', dibuat: fmtDate(-14), diperbarui: fmtIso(-60)
      },
      {
        id: 'PKT_002', kode: 'PKT/2026/11-004', nama: 'Pengadaan Meubelair & Papan Tulis SDN Batu',
        klien: 'Dinas Pendidikan Kota Batu', tahun: '2026', nilai: 420000000, tahap: 'PENAGIHAN',
        status: 'AKTIF', tenggat: fmtDate(4), pic: 'Mbak Sari', alasanGagal: '',
        catatan: 'Termin I 50% sedang verifikasi berkas', dibuat: fmtDate(-40), diperbarui: fmtIso(-180)
      },
      {
        id: 'PKT_003', kode: 'PKT/2026/12-002', nama: 'Instalasi Server & Jaringan Data Kantor Terpadu',
        klien: 'Diskominfo Kota Malang', tahun: '2026', nilai: 315000000, tahap: 'PELAKSANAAN',
        status: 'AKTIF', tenggat: fmtDate(12), pic: 'Mas Fajar', alasanGagal: '',
        catatan: 'Progres instalasi rack 75%', dibuat: fmtDate(-25), diperbarui: fmtIso(-300)
      },
      {
        id: 'PKT_004', kode: 'PKT/2026/10-009', nama: 'Pengadaan Genset 150 KVA & Rumah Panel',
        klien: 'RSUD Kanjuruhan', tahun: '2026', nilai: 650000000, tahap: 'SERAH_TERIMA',
        status: 'AKTIF', tenggat: fmtDate(5), pic: 'Bu Rina', alasanGagal: '',
        catatan: 'Uji beban selesai, siapkan BAST final', dibuat: fmtDate(-65), diperbarui: fmtIso(-400)
      }
    ],
    checklist: [
      { id: 'CHK_01', paketKode: 'PKT/2026/12-001', tahap: 'PENAWARAN', termin: '-', namaItem: 'Surat Penawaran Harga (SPH) Bermeterai', status: 'ADA_ASLI', pemegang: 'Bu Rina', catatan: 'Lengkap' },
      { id: 'CHK_02', paketKode: 'PKT/2026/12-001', tahap: 'PENAWARAN', termin: '-', namaItem: 'Jaminan Penawaran Bank Mandiri', status: 'ADA_ASLI', pemegang: 'Vault Utama', catatan: 'Asli di Box 02' },
      { id: 'CHK_03', paketKode: 'PKT/2026/12-001', tahap: 'EVALUASI', termin: '-', namaItem: 'Berita Acara Pembuktian Kualifikasi', status: 'BELUM', pemegang: 'Mas Fajar', catatan: 'Menunggu jadwal Pokja' },
      { id: 'CHK_04', paketKode: 'PKT/2026/11-004', tahap: 'KONTRAK', termin: '-', namaItem: 'SPK Asli Bermeterai & Cap PPK', status: 'ADA_ASLI', pemegang: 'Vault Utama', catatan: 'L01-R01-B02' },
      { id: 'CHK_05', paketKode: 'PKT/2026/11-004', tahap: 'SERAH_TERIMA', termin: 'Termin 1', namaItem: 'BAST Tahap I Asli', status: 'ADA_ASLI', pemegang: 'Di Klien', catatan: 'Diserahkan 2 hari lalu' },
      { id: 'CHK_06', paketKode: 'PKT/2026/11-004', tahap: 'PENAGIHAN', termin: 'Termin 1', namaItem: 'Kuitansi, Invoice & Faktur Pajak', status: 'ADA_COPY', pemegang: 'Mbak Sari', catatan: 'Asli sedang proses pengajuan' },
      { id: 'CHK_07', paketKode: 'PKT/2026/10-009', tahap: 'SERAH_TERIMA', termin: 'Termin 2', namaItem: 'Berita Acara Uji Beban & BAST', status: 'ADA_ASLI', pemegang: 'Bu Rina', catatan: 'Siap cetak sampul' }
    ],
    kontrak: [
      {
        id: 'KTR_001', noKontrak: 'SPK/027/DIKNAS-BT/XI/2026', jenis: 'SPK', indukId: '',
        paketKode: 'PKT/2026/11-004', mitra: 'Dinas Pendidikan Kota Batu', nilai: 420000000,
        tglMulai: fmtDate(-35), tglSelesai: fmtDate(25), jaminanJenis: 'Jaminan Pelaksanaan Bank Jatim',
        jaminanBerakhir: fmtDate(18), status: 'AKTIF',
        terminJson: JSON.stringify([
          { ke: 1, nama: 'Termin I (50% Pengiriman)', persen: 50, nilai: 210000000, status: 'DIAJUKAN', tanggal: fmtDate(-2) },
          { ke: 2, nama: 'Termin II (50% BAST Final)', persen: 50, nilai: 210000000, status: 'BELUM', tanggal: fmtDate(25) }
        ])
      },
      {
        id: 'KTR_002', noKontrak: 'KTR/09/RSUD-KJ/X/2026', jenis: 'Kontrak', indukId: '',
        paketKode: 'PKT/2026/10-009', mitra: 'RSUD Kanjuruhan Malang', nilai: 650000000,
        tglMulai: fmtDate(-60), tglSelesai: fmtDate(15), jaminanJenis: 'Jaminan Pemeliharaan 5%',
        jaminanBerakhir: fmtDate(5), status: 'AKTIF',
        terminJson: JSON.stringify([
          { ke: 1, nama: 'Uang Muka 30%', persen: 30, nilai: 195000000, status: 'LUNAS', tanggal: fmtDate(-50) },
          { ke: 2, nama: 'Termin Akhir 70%', persen: 70, nilai: 455000000, status: 'PROSES', tanggal: fmtDate(10) }
        ])
      },
      {
        id: 'KTR_003', noKontrak: 'ADD-01/KTR/09/RSUD-KJ/XI/2026', jenis: 'Addendum', indukId: 'KTR_002',
        paketKode: 'PKT/2026/10-009', mitra: 'RSUD Kanjuruhan Malang', nilai: 0,
        tglMulai: fmtDate(-15), tglSelesai: fmtDate(20), jaminanJenis: 'Perpanjangan Waktu +5 Hari',
        jaminanBerakhir: fmtDate(20), status: 'AKTIF', terminJson: '[]'
      }
    ],
    arsip: [
      {
        id: 'ARS_001', kode: 'DOC-2026-101', jenis: 'BAST', judul: 'BAST Asli PKT/2026/11-004 Meubelair SDN Batu',
        nomor: '050/WKC-BAST/XII/2026', tanggal: fmtDate(-2), paketKode: 'PKT/2026/11-004',
        posisi: 'DI_KLIEN', pemegang: 'PPK Disdik Batu (Bu Ratna)', kodeLokasi: 'L01-R01-B02-M04',
        retensiTahun: 10, status: 'AKTIF', catatan: 'Diserahkan 2 rangkap asli', dibuat: fmtDate(-2), diperbarui: fmtIso(-2)
      },
      {
        id: 'ARS_002', kode: 'DOC-2026-102', jenis: 'SPK', judul: 'SPK Pengadaan Server & Jaringan Diskominfo Asli',
        nomor: '018/KOMINFO/SPK/XI/2026', tanggal: fmtDate(-20), paketKode: 'PKT/2026/12-002',
        posisi: 'DIPINJAM', pemegang: 'Mas Fajar (Staf Lapangan)', kodeLokasi: 'L01-R02-B01-M02',
        retensiTahun: 10, status: 'AKTIF', catatan: 'Dipinjam untuk verifikasi inspektorat', dibuat: fmtDate(-20), diperbarui: fmtIso(-14)
      },
      {
        id: 'ARS_003', kode: 'DOC-2026-103', jenis: 'Jaminan', judul: 'Jaminan Bank Garansi Asli Bank Mandiri #BG-8821',
        nomor: 'BG-8821/MDR/XI/2026', tanggal: fmtDate(-10), paketKode: 'PKT/2026/12-001',
        posisi: 'ARSIP', pemegang: 'Vault Utama', kodeLokasi: 'L02-R01-B02-M01',
        retensiTahun: 5, status: 'AKTIF', catatan: 'Disimpan dalam map tahan api', dibuat: fmtDate(-10), diperbarui: fmtIso(-120)
      },
      {
        id: 'ARS_004', kode: 'DOC-2026-104', jenis: 'Faktur', judul: 'Faktur Tagihan Termin II Pengadaan Genset RSUD',
        nomor: 'FAK/2026/0092', tanggal: fmtDate(-1), paketKode: 'PKT/2026/10-009',
        posisi: 'PEMEGANG', pemegang: 'Mbak Sari (Keuangan)', kodeLokasi: 'L01-R01-B04-M01',
        retensiTahun: 10, status: 'AKTIF', catatan: 'Sedang dicocokkan dengan e-Faktur', dibuat: fmtDate(-1), diperbarui: fmtIso(-300)
      },
      {
        id: 'ARS_005', kode: 'DOC-2026-105', jenis: 'Penawaran', judul: 'Surat Penawaran SM-2026-0042 (Dokumen Pendukung)',
        nomor: '049/WKC-SPH/XII/2026', tanggal: fmtDate(-9), paketKode: 'PKT/2026/12-001',
        posisi: 'DALAM_PENGIRIMAN', pemegang: 'JNE Express REG', kodeLokasi: 'L01-R02-B03-M01',
        retensiTahun: 5, status: 'AKTIF', catatan: 'Menunggu tanda terima Pokja', dibuat: fmtDate(-9), diperbarui: fmtIso(-45)
      }
    ],
    lokasi: [
      { id: 'LOK_01', kode: 'L01-R01-B01-M01', lemari: 'Lemari 01 (Baja Utama)', rak: 'Rak 01', box: 'Box 01', map: 'Map Kontrak Umum', kapasitas: 50, terisi: 34, keterangan: 'Kontrak & SPK 2026' },
      { id: 'LOK_02', kode: 'L01-R01-B02-M04', lemari: 'Lemari 01 (Baja Utama)', rak: 'Rak 01', box: 'Box 02', map: 'Map Disdik Batu', kapasitas: 40, terisi: 28, keterangan: 'Berkas BAST & Tagihan' },
      { id: 'LOK_03', kode: 'L01-R02-B03-M01', lemari: 'Lemari 01 (Baja Utama)', rak: 'Rak 02', box: 'Box 03', map: 'Map Tender PU', kapasitas: 40, terisi: 22, keterangan: 'Dokumen Penawaran & Pokja' },
      { id: 'LOK_04', kode: 'L02-R01-B01-M01', lemari: 'Lemari 02 (Brankas Legal)', rak: 'Rak 01', box: 'Box 01', map: 'Map Rahasia & SBU', kapasitas: 30, terisi: 19, keterangan: 'Legalitas, SBU, NIB, & Rahasia' }
    ],
    riwayat: [
      { id: 'RWY_05', dokId: 'ARS_004', dokJudul: 'Faktur Tagihan Termin II Pengadaan Genset', dari: 'ARSIP', ke: 'PEMEGANG (Mbak Sari)', catatan: 'Verifikasi pajak', oleh: 'Bu Rina', waktu: fmtIso(-300) },
      { id: 'RWY_04', dokId: 'ARS_003', dokJudul: 'Jaminan Bank Garansi Asli Bank Mandiri', dari: 'PEMEGANG', ke: 'ARSIP (L02-R01-B02-M01)', catatan: 'Masuk brankas legalitas', oleh: 'Bu Rina', waktu: fmtIso(-120) },
      { id: 'RWY_03', dokId: 'ARS_005', dokJudul: 'Surat Penawaran SM-2026-0042', dari: 'PEMEGANG', ke: 'DALAM_PENGIRIMAN (JNE)', catatan: 'Dikirim ke Pokja PU', oleh: 'Mas Fajar', waktu: fmtIso(-45) },
      { id: 'RWY_02', dokId: 'ARS_002', dokJudul: 'SPK Pengadaan Server Diskominfo Asli', dari: 'ARSIP', ke: 'DIPINJAM (Mas Fajar)', catatan: 'Audit Inspektorat', oleh: 'Mas Fajar', waktu: fmtIso(-14) },
      { id: 'RWY_01', dokId: 'ARS_001', dokJudul: 'BAST Asli PKT/2026/11-004', dari: 'PEMEGANG', ke: 'DI_KLIEN (PT/PPK Disdik Batu)', catatan: 'Tanda terima ditandatangani', oleh: 'Bu Rina', waktu: fmtIso(-2) }
    ],
    peminjaman: [
      { id: 'PJM_001', dokId: 'ARS_002', dokJudul: 'SPK Pengadaan Server & Jaringan Diskominfo Asli', peminjam: 'Mas Fajar', tglPinjam: fmtDate(-10), tenggatKembali: fmtDate(-3), tglKembali: '', status: 'DIPINJAM', keperluan: 'Verifikasi Inspektorat Ruang Rapat', oleh: 'Mas Fajar' },
      { id: 'PJM_002', dokId: 'ARS_003', dokJudul: 'Jaminan Bank Garansi Asli Bank Mandiri', peminjam: 'Bu Rina', tglPinjam: fmtDate(-4), tenggatKembali: fmtDate(3), tglKembali: fmtDate(-1), status: 'DIKEMBALIKAN', keperluan: 'Scan ulang halaman depan', oleh: 'Bu Rina' }
    ],
    opname: [
      { id: 'OPN_001', periode: 'Semester I 2026', tglOpname: '2026-06-28', totalSistem: 1210, totalFisik: 1209, selisih: 1, temuan: '1 map proyek lama sedang dipinjam proyek Batu', status: 'SELESAI', oleh: 'Bu Rina' }
    ],
    pemusnahan: [
      { id: 'PMS_001', dokId: 'ARS_OLD_01', dokJudul: 'Arsip Undangan Rapat Tahun 2018 (Retensi 5 Thn)', alasan: 'Masa retensi 5 tahun berakhir dan tidak bernilai guna hukum', usulOleh: 'Bu Rina', tglUsul: fmtDate(-5), status: 'MENUNGGU_PIMPINAN', disetujuiOleh: '', tglSetuju: '' }
    ],
    legalitas: [
      { id: 'LGL_001', jenis: 'SBU', nomor: 'SBU-JK-0341992', nama: 'Sertifikat Badan Usaha Jasa Konstruksi (BG009)', penerbit: 'LPJK / OSS RBA', tglTerbit: '2024-01-10', tglBerakhir: fmtDate(22), status: 'MENDEKATI_HABIS', reminderStage: 'H-30', catatan: 'Proses perpanjangan subklasifikasi gedung' },
      { id: 'LGL_002', jenis: 'Jaminan', nomor: 'BG-MDR-2026-881', nama: 'Jaminan Penawaran Bank Mandiri Paket Krajan', penerbit: 'PT Bank Mandiri Tbk', tglTerbit: fmtDate(-25), tglBerakhir: fmtDate(5), status: 'MENDEKATI_HABIS', reminderStage: 'H-7', catatan: 'Perlu konfirmasi perpanjangan ke bank' },
      { id: 'LGL_003', jenis: 'NIB', nomor: '9120304455123', nama: 'Nomor Induk Berusaha (NIB) Perdagangan & Konstruksi', penerbit: 'BKPM OSS', tglTerbit: '2022-05-12', tglBerakhir: fmtDate(420), status: 'BERLAKU', reminderStage: '', catatan: 'Berlaku selama menjalankan usaha' },
      { id: 'LGL_004', jenis: 'IUJK', nomor: 'IUJK-3507-2021', nama: 'Izin Usaha Jasa Konstruksi Lama (Arsip Referensi)', penerbit: 'DPMPTSP Kab. Malang', tglTerbit: '2021-03-01', tglBerakhir: fmtDate(-14), status: 'KEDALUWARSA', reminderStage: 'KEDALUWARSA', catatan: 'Sudah digantikan OSS RBA, perlu pembaruan lampiran' },
      { id: 'LGL_005', jenis: 'ISO', nomor: 'ISO-9001-88412', nama: 'Sertifikat Manajemen Mutu ISO 9001:2015', penerbit: 'TUV Rheinland', tglTerbit: '2024-04-01', tglBerakhir: fmtDate(78), status: 'MENDEKATI_HABIS', reminderStage: 'H-90', catatan: 'Jadwalkan audit surveillance' }
    ],
    tenggatTunda: [],
    de: {
      templates: [
        {
          id: 'TPL_SPH', kode: 'SPH', nama: 'Surat Penawaran Harga Resmi', modul: 'Surat Keluar', engine: 'docs',
          fileId: '', keluaran: 'PDF', versi: 2, aktif: 'true', diperbarui: fmtDate(-5),
          bidang: JSON.stringify([
            { kunci: 'TUJUAN', label: 'Kepada / Tujuan Surat', tipe: 'text', wajib: true },
            { kunci: 'PERIHAL', label: 'Perihal Surat', tipe: 'text', wajib: true },
            { kunci: 'PAKET_KODE', label: 'Kode Paket Pengadaan', tipe: 'text', wajib: false, bawaan: 'PKT/2026/12-001' },
            { kunci: 'LAMPIRAN', label: 'Lampiran', tipe: 'text', wajib: false, bawaan: '1 (Satu) Berkas' },
            { kunci: 'NILAI_PENAWARAN', label: 'Nilai Penawaran (Rp)', tipe: 'currency', wajib: true },
            { kunci: 'ISI', label: 'Isi Pokok Penawaran', tipe: 'textarea', wajib: true },
            { kunci: 'TEMBUSAN', label: 'Tembusan', tipe: 'text', wajib: false, bawaan: 'Arsip' }
          ]),
          slotTtd: JSON.stringify([{ slot: 1, label: 'Direktur Utama (Pak Dedi)' }])
        },
        {
          id: 'TPL_BAST', kode: 'BAST', nama: 'Berita Acara Serah Terima Pekerjaan', modul: 'Paket Pengadaan', engine: 'docs',
          fileId: '', keluaran: 'PDF', versi: 1, aktif: 'true', diperbarui: fmtDate(-10),
          bidang: JSON.stringify([
            { kunci: 'TUJUAN', label: 'Pihak Pertama (PPK / Klien)', tipe: 'text', wajib: true },
            { kunci: 'PERIHAL', label: 'Nama Pekerjaan / Paket', tipe: 'text', wajib: true },
            { kunci: 'PAKET_KODE', label: 'Kode Paket', tipe: 'text', wajib: true },
            { kunci: 'NO_KONTRAK', label: 'Nomor Kontrak / SPK Induk', tipe: 'text', wajib: true },
            { kunci: 'NILAI_BAST', label: 'Nilai Serah Terima (Rp)', tipe: 'currency', wajib: true },
            { kunci: 'ISI', label: 'Uraian Hasil Pemeriksaan Fisik', tipe: 'textarea', wajib: true }
          ]),
          slotTtd: JSON.stringify([{ slot: 1, label: 'Direktur Utama (Pak Dedi)' }])
        }
      ],
      pejabat: [
        { id: 'PJB_01', nama: 'Pak Dedi', gelar: 'S.T., M.T.', nip: '198004122005011001', jabatan: 'Direktur Utama', email: 'dedi@wahanakarya.co.id', aktif: 'true', pinTersedia: true }
      ],
      dokumen: [
        {
          id: 'DOC_RES_01', templateId: 'TPL_SPH', versi: 2, nomor: '049/WKC-SPH/XII/2026',
          status: 'TERBIT',
          dataIsian: JSON.stringify({ TUJUAN: 'Pokja Pemilihan PU Kab. Malang', PERIHAL: 'Penawaran Harga Revitalisasi Balai Desa Krajan', NILAI_PENAWARAN: 845000000, ISI: 'Dengan ini kami mengajukan penawaran harga terbaik sesuai spesifikasi teknis RKS.' }),
          penandatangan: JSON.stringify([{ slot: 1, pejabatId: 'PJB_01', nama: 'Pak Dedi' }]),
          kodeVerifikasi: 'WK89X4M2P7Q9R3T5V6N2',
          hashPdf: 'a7f8c3d29e40b18c2291a8b745d01c92e4410f92b3319901847712e9012f8a11',
          berkas: '{}', dibuat: fmtIso(-4000), terbit: fmtIso(-3900), oleh: 'Bu Rina'
        },
        {
          id: 'DOC_RES_02', templateId: 'TPL_BAST', versi: 1, nomor: '(Draf — Belum Terbit)',
          status: 'MENUNGGU_TTD',
          dataIsian: JSON.stringify({ TUJUAN: 'RSUD Kanjuruhan', PERIHAL: 'BAST Pengadaan Genset 150 KVA', PAKET_KODE: 'PKT/2026/10-009', NO_KONTRAK: 'KTR/09/RSUD-KJ/X/2026', NILAI_BAST: 650000000, ISI: 'Unit genset telah terpasang dan lulus uji beban 100% selama 4 jam.' }),
          penandatangan: JSON.stringify([{ slot: 1, pejabatId: 'PJB_01', nama: 'Pak Dedi' }]),
          kodeVerifikasi: '', hashPdf: '', berkas: '{}', dibuat: fmtIso(-90), terbit: '', oleh: 'Bu Rina'
        }
      ],
      persetujuan: [
        { dokumenId: 'DOC_RES_01', slot: 1, pejabatId: 'PJB_01', status: 'DISETUJUI', catatan: 'Disetujui via Google Auth + PIN', metode: 'GOOGLE+PIN', waktu: fmtIso(-3950) },
        { dokumenId: 'DOC_RES_02', slot: 1, pejabatId: 'PJB_01', status: 'MENUNGGU', catatan: '', metode: 'GOOGLE+PIN', waktu: fmtIso(-85) }
      ]
    },
    struk: {
      templates: [
        {
          id: 'ST_RESI_SURAT', kode: 'RESI_SURAT', jenis: 'RESI', nama: 'Resi Pengiriman Surat Keluar (58/80mm)', lebarMm: 58,
          isi: [
            '[C][B][2]{{INST_NAMA}}',
            '[C]{{INST_ALAMAT}}',
            '[C]Telp: {{INST_TELP}}',
            '[=]',
            '[C][B][BOX]RESI PENGIRIMAN SURAT',
            '[-]',
            '[LR]No. Surat||{{NO_SURAT}}',
            '[LR]Jenis||{{JENIS}}',
            '[LR]Tanggal||{{TANGGAL|tgl}}',
            '[LR]Paket||{{PAKET}}',
            '[-]',
            '[L][B]Kepada / Tujuan:',
            '[L]{{TUJUAN}}',
            '[L][B]Perihal:',
            '[L]{{PERIHAL}}',
            '[-]',
            '[LR]Kurir||{{KURIR}}',
            '[LR]No. Resi||{{NO_RESI}}',
            '[LR]Petugas||{{PETUGAS}}',
            '[LR]Status||{{STATUS}}',
            '{{?PENERIMA}}[LR]Diterima||{{PENERIMA}}{{/PENERIMA}}',
            '[=]',
            '[C][BAR]{{NO_RESI}}',
            '[C][QR]{{URL_VERIFIKASI}}',
            '[C]Scan QR untuk verifikasi keaslian',
            '[FEED]',
            '[CUT]'
          ].join('\n'),
          bawaan: '', riwayatJson: '[]', aktif: 'true', diperbarui: fmtDate(-2), oleh: 'Sistem'
        },
        {
          id: 'ST_EKSPEDISI', kode: 'BUKTI_EKSPEDISI', jenis: 'EKSPEDISI', nama: 'Bukti Serah Terima Ekspedisi Massal', lebarMm: 58,
          isi: [
            '[C][B][2]LEMBAR EKSPEDISI',
            '[C]{{INST_NAMA}}',
            '[=]',
            '[LR]Tanggal||{{TANGGAL|tgl}}',
            '[LR]Kurir||{{KURIR}}',
            '[LR]Jumlah||{{JUMLAH_ITEM}} berkas',
            '[-]',
            '{{#ITEM}}',
            '[L][B]{{NO_SURAT}}',
            '[L]Kpd: {{TUJUAN}}',
            '[L]Resi: {{NO_RESI}}',
            '[-]',
            '{{/ITEM}}',
            '[L]Tanda Tangan Penerima:',
            '[FEED]',
            '[L]( ______________________ )',
            '[FEED]',
            '[CUT]'
          ].join('\n'),
          bawaan: '', riwayatJson: '[]', aktif: 'true', diperbarui: fmtDate(-2), oleh: 'Sistem'
        },
        {
          id: 'ST_LABEL_ARSIP', kode: 'LABEL_ARSIP_THERMAL', jenis: 'LABEL', nama: 'Label Thermal Rak/Box Arsip Fisik', lebarMm: 58,
          isi: [
            '[C][B][BOX]LABEL ARSIP FISIK',
            '[C][2][B]{{KODE_LOKASI}}',
            '[=]',
            '[LR]Kode||{{KODE_DOK}}',
            '[LR]Paket||{{PAKET}}',
            '[L][B]{{JUDUL}}',
            '[LR]Nomor||{{NOMOR}}',
            '[LR]Retensi||{{RETENSI}} Thn',
            '[-]',
            '[C][BAR]{{KODE_LOKASI}}',
            '[C][QR]{{URL_VERIFIKASI}}',
            '[FEED]',
            '[CUT]'
          ].join('\n'),
          bawaan: '', riwayatJson: '[]', aktif: 'true', diperbarui: fmtDate(-2), oleh: 'Sistem'
        }
      ],
      printer: { lebarMm: 58, metodeDefault: 'browser', salinan: 1, hematKertas: false, autoCut: true, beep: true }
    },
    rahasiaStatus: {
      FONNTE_TOKEN: { ada: false, samar: '' },
      GOOGLE_CLIENT_ID: { ada: false, nilai: '' },
      DE_PUSAT_URL: { ada: false, nilai: '' },
      DE_PUSAT_SECRET: { ada: false, samar: '' },
      EMERGENCY_ENABLED: { ada: true, nilai: 'false' }
    },
    logAktivitas: [
      { id: 'LOG_04', waktu: fmtIso(-2), email: 'rina@wahanakarya.co.id', nama: 'Bu Rina', aksi: 'SERAHKAN_ARSIP', target: 'DOC-2026-101', detailJson: '{"ke":"DI_KLIEN"}' },
      { id: 'LOG_03', waktu: fmtIso(-14), email: 'fajar@wahanakarya.co.id', nama: 'Mas Fajar', aksi: 'PINJAM_ARSIP', target: 'DOC-2026-102', detailJson: '{"tenggat":"3 hari"}' },
      { id: 'LOG_02', waktu: fmtIso(-45), email: 'rina@wahanakarya.co.id', nama: 'Bu Rina', aksi: 'DISPOSISI', target: 'SM-2026-0042', detailJson: '{"pic":"Mas Fajar"}' },
      { id: 'LOG_01', waktu: fmtIso(-240), email: 'rina@wahanakarya.co.id', nama: 'Bu Rina', aksi: 'PESAN_NOMOR', target: '051/WKC-UND/XII/2026', detailJson: '{"jenis":"UND"}' }
    ]
  };
};
