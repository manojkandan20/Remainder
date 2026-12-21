import type { Dict } from './en.ts';

export const id: Dict = {
  tab_list: 'Daftarku', tab_money: 'Uang', tab_settings: 'Setelan',

  head_empty: 'Apa yang perlu kamu ingat?', head_both: '{n} hari ini, {m} terlambat',
  head_late_1: '1 hal terlambat', head_late_n: '{n} hal terlambat',
  head_now_1: '1 hal untuk hari ini', head_now_n: '{n} hal untuk hari ini',
  clear_tomorrow: 'Kosong sampai besok', clear_until: 'Kosong sampai {day}', clear_week: 'Kosong sepanjang minggu',
  intro: 'Tulis apa saja yang punya tanggal: makanan, tagihan, uji coba gratis, dokumen, pekerjaan rumah. Kamu dapat satu pengingat sehari, hanya saat ada yang perlu diurus.',
  try_one: 'Ketuk satu untuk mencoba',
  ex_food: 'Susu 5 hari', ex_sub: 'Netflix {a} tiap bulan tanggal 12', ex_doc: 'Paspor 14 Maret 2031', ex_bill: 'Sewa {b} tiap bulan tanggal 1', ex_money: 'Spotify {a} tiap bulan tanggal 8',
  rem_off: 'Pengingat mati. Nyalakan untuk mendapat satu pesan sehari, hanya saat ada yang jatuh tempo.',
  rem_blocked: 'Pengingat Before diblokir. Izinkan notifikasi di setelan ponsel.',
  rem_on: 'Nyalakan pengingat', rem_allow: 'Izinkan di setelan ponsel', rem_fail: 'Pengingat tidak bisa dinyalakan. Coba lagi.',
  g_late: 'Terlambat', g_7: '7 hari ke depan', g_30: '30 hari ke depan', g_later: 'Nanti', none_day: 'Tidak ada apa-apa hari itu.', show_all: 'Tampilkan semua',

  today: 'hari ini', tomorrow: 'besok', yesterday: 'kemarin', span_d: '{n} hari', span_m: '{n} bulan', span_y: '{n} tahun', in: '{span} lagi', ago: '{span} lalu',
  c_today: 'Hari ini', c_tomorrow: 'Besok', c_week: 'Seminggu lagi', c_month: 'Sebulan lagi', c_year: 'Setahun lagi', c_pick: 'Pilih tanggal',

  use_now: 'habiskan {when}', use_in: 'habiskan dalam {span}', use_late: 'batas pakainya {ago}',
  pay_now: 'bayar {when}', pay_in: 'bayar dalam {span}', pay_late: 'jatuh tempo {ago}',
  renew_now: 'diperpanjang {when}', renew_in: 'diperpanjang {span} lagi', renew_late: 'diperpanjang {ago}',
  cancel_now: 'batalkan {when}', cancel_in: 'batalkan dalam {span}', cancel_late: 'batas pembatalan {ago}',
  expire_now: 'habis masa berlaku {when}', expire_in: 'berlaku {span} lagi', expire_late: 'kedaluwarsa {ago}',
  end_now: 'berakhir {when}', end_in: 'berakhir {span} lagi', end_late: 'berakhir {ago}',
  do_now: 'kerjakan {when}', do_in: 'kerjakan dalam {span}', do_late: 'seharusnya {ago}',
  due_now: 'untuk {when}', due_in: '{span} lagi', due_late: 'seharusnya {ago}',

  k_food: 'Makanan', k_bill: 'Tagihan', k_subscription: 'Langganan', k_trial: 'Uji coba gratis', k_document: 'Dokumen', k_medicine: 'Obat', k_warranty: 'Garansi', k_home: 'Pekerjaan rumah', k_other: 'Lainnya',
  a_used: 'Sudah habis', a_wasted: 'Sudah dibuang', a_paid: 'Tandai sudah dibayar', a_cancelled: 'Sudah kubatalkan', a_keep: 'Pertahankan kali ini', a_subscribe: 'Lanjut dan bayar',
  a_renewed: 'Diperpanjang, atur tanggal baru', a_remove: 'Tidak perlu lagi', a_ended: 'Sudah dicek, biarkan berakhir', a_done: 'Tandai selesai',
  o_used: 'Habis: {name}', o_wasted: 'Dibuang: {name}', o_paid: 'Dibayar: {name}', o_charged: 'Dipertahankan: {name}', o_cancelled: 'Dibatalkan: {name}', o_done: 'Selesai: {name}',

  r_none: 'Tidak berulang', r_day: 'Tiap hari', r_week: 'Tiap minggu', r_month: 'Tiap bulan', r_year: 'Tiap tahun',
  r_day_n: 'Tiap {n} hari', r_week_n: 'Tiap {n} minggu', r_month_n: 'Tiap {n} bulan', r_year_n: 'Tiap {n} tahun',

  add: 'Tambah', add_hint: 'Tulis: susu 5 hari', add_label: 'Tambah sesuatu yang punya tanggal', no_name: 'Beri nama', when_due: 'kapan jatuh tempo?', guess: 'perkiraan', check_pack: 'Hanya perkiraan, cek kemasannya',
  change: 'Ubah detail', edit: 'Ubah', undo: 'Urungkan', dismiss: 'Tutup pesan',
  n_due: '{n} jatuh tempo', n_none: 'tidak ada', h_day: 'Hanya menampilkan hari ini', h_all: 'Menampilkan semua lagi', h_open: 'Menampilkan pilihan', h_close: 'Menyembunyikan pilihan',
  added: 'Ditambahkan: {name}, {date}', saved: 'Disimpan: {name}, {date}', renewed: 'Diperpanjang: {name}, {date}', deleted: 'Dihapus: {name}', restored: 'Daftar dipulihkan',

  f_new: 'Item baru', f_edit: 'Ubah item', f_renew: 'Atur tanggal baru', f_name: 'Nama', f_name_eg: 'Asuransi mobil', f_when: 'Kapan?', f_kind: 'Ini jenis apa?',
  f_amount: 'Jumlah dalam {c} (opsional)', f_repeat: 'Berulang', f_remind: 'Ingatkan aku', f_plus: 'Pilih harimu sendiri dengan Plus',
  f_no_lead: 'Tidak ada pengingat sebelum tanggalnya. Kamu tetap diberi tahu jika terlambat.', f_delete: 'Hapus', f_save: 'Simpan', f_save_new: 'Simpan tanggal baru',
  lead_0: 'Pada harinya', lead_1: '1 hari sebelumnya', lead_n: '{n} hari sebelumnya',
  e_name: 'Beri nama.', e_date: 'Pilih tanggal.', e_new: 'Pilih tanggal yang baru.', e_amount: 'Tulis jumlah dengan angka, misalnya 649.',
  gone: 'Item ini sudah tidak ada di daftarmu.', back: 'Kembali ke daftar', prev_y: 'Tahun sebelumnya', prev_m: 'Bulan sebelumnya', next_m: 'Bulan berikutnya', next_y: 'Tahun berikutnya',

  m_out: 'Pengeluaran 30 hari ke depan', m_out_n: 'Tagihan, langganan, dan uji coba di daftarmu',
  m_saved: 'Hemat karena membatalkan', m_saved_n: 'Biaya langganan itu kalau berjalan setahun',
  m_waste: 'Makanan terbuang', m_waste_n: 'Kamu menghabiskan {n} dari {m} makanan setahun terakhir', m_waste_0: 'Terisi saat kamu menandai makanan habis atau dibuang',
  m_subs: 'Langganan', m_subs_y: 'Langgananmu {x} setahun', m_subs_0: 'Tambahkan dari Daftarku, misalnya “{e}”, untuk melihat biayanya setahun.',
  m_no_price: 'Tambahkan harga untuk melihat biaya setahun', m_year: '{x} setahun', m_done: 'Baru selesai', m_done_0: 'Yang kamu selesaikan muncul di sini.',

  s_daily: 'Pengingat harian', s_daily_n: 'Satu pesan pada jam ini, hanya di hari saat ada yang perlu diurus. Ponsel bisa menampilkannya beberapa menit terlambat.',
  s_test: 'Kirim pengingat percobaan', s_test_t: 'Pengingat berfungsi', s_test_b: 'Begini cara Before memberi tahu saat ada yang jatuh tempo.', s_test_f: 'Pengingat percobaan gagal dikirim. Coba lagi.',
  s_lang: 'Bahasa', s_lang_phone: 'Sama dengan ponsel', s_currency: 'Mata uang', s_plus_on: 'Aktif. Tanpa batas item.', s_plus_free: 'Paket gratis: {n} dari {m} item terpakai.', s_plus_view: 'Lihat Plus', s_plus_see: 'Lihat keuntungan Plus',
  s_share: 'Bagikan dan cadangkan', s_share_b: 'Bagikan daftarku', s_share_t: 'Yang akan datang', s_share_f: 'Menu berbagi tidak terbuka. Coba lagi.',
  s_copy: 'Salin cadangan', s_copied: 'Cadangan disalin. Tempel di tempat yang aman.', s_copy_f: 'Cadangan gagal disalin. Coba lagi.',
  s_restore: 'Pulihkan cadangan yang disalin', s_restore_n: 'Ini mengganti daftar di ponsel ini. Kamu bisa mengurungkannya langsung setelahnya.', s_restore_f: 'Teks yang disalin bukan cadangan Before yang lengkap, jadi tidak ada yang berubah. Salin seluruh cadangan lalu coba lagi.',
  s_privacy: 'Privasi', s_privacy_n: 'Daftarmu tetap di ponsel ini. Tanpa akun, tanpa iklan, tanpa pelacakan. Jika aplikasi dihapus atau ponsel hilang, daftar bisa ikut hilang tanpa cadangan.',

  p_thanks: 'Plus aktif. Terima kasih.', p_full: 'Daftar gratismu penuh: {n} item', p_title: 'Pantau semuanya',
  p_1: 'Item sebanyak yang kamu mau', p_2: 'Pilih hari pengingat untuk tiap item',
  p_room: 'Kamu juga bisa menyelesaikan atau menghapus sesuatu agar ada tempat. Tidak ada yang dikunci.', p_once: 'Beli sekali seharga {x}', p_yearly: 'Berlangganan {x} setahun',
  p_renews: 'Paket tahunan diperpanjang otomatis sampai kamu membatalkannya di akun toko.', p_na: 'Plus belum bisa dibeli karena toko tidak tersedia di ponsel ini. Periksa koneksi, lalu buka halaman ini lagi.',
  p_restore: 'Pulihkan pembelian', p_pending: 'Pembayaranmu masih diproses. Plus aktif setelah selesai.', p_failed: 'Pembelian tidak berhasil. Kamu tidak ditagih. Coba lagi.',
  p_noopen: 'Toko tidak terbuka. Periksa koneksi dan coba lagi.', p_found: 'Plus aktif.', p_none: 'Tidak ada pembelian Plus di akun toko ini.',

  d_title: '{n} hal perlu diurus', d_more: 'dan {n} lagi', x_save: 'Gagal menyimpan. Kosongkan ruang di ponsel ini.',
  x_open: 'Daftarmu tidak bisa dibuka. Tutup aplikasi lalu buka lagi. Perubahan sekarang tidak akan disimpan.', x_damaged: 'Daftar tersimpan tidak bisa dibaca. Salinannya disimpan di ponsel ini.',
};
