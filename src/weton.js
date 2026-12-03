// Weton, neptu, dan wuku dari tanggal Masehi (kalender Gregorian). Tanpa dependensi.

export const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export const NEPTU_HARI = { Minggu: 5, Senin: 4, Selasa: 3, Rabu: 7, Kamis: 8, Jumat: 6, Sabtu: 9 };

export const PASARAN = ["Legi", "Pahing", "Pon", "Wage", "Kliwon"];
export const NEPTU_PASARAN = { Legi: 5, Pahing: 9, Pon: 7, Wage: 4, Kliwon: 8 };

export const WUKU = [
  "Sinta", "Landep", "Wukir", "Kurantil", "Tolu", "Gumbreg", "Warigalit", "Warigagung",
  "Julungwangi", "Sungsang", "Galungan", "Kuningan", "Langkir", "Mandasiya", "Julungpujut",
  "Pahang", "Kuruwelut", "Marakeh", "Tambir", "Medangkungan", "Maktal", "Wuye", "Manahil",
  "Prangbakat", "Bala", "Wugu", "Wayang", "Kulawu", "Dukut", "Watugunung",
];

const MS_HARI = 86400000;

// Acuan: 17 Agustus 1945 = Jumat Legi; 26 Desember 1999 (Minggu) = hari pertama wuku Sungsang.
const ACUAN_PASARAN = Date.UTC(1945, 7, 17) / MS_HARI;
const ACUAN_WUKU = Date.UTC(1999, 11, 26) / MS_HARI;
const INDEKS_WUKU_ACUAN = WUKU.indexOf("Sungsang");

const mod = (a, n) => ((a % n) + n) % n;

/** Ubah input (Date, "YYYY-MM-DD", atau [y, m, d]) jadi nomor hari sejak epoch (UTC). */
function keNomorHari(tanggal) {
  let y, m, d;
  if (tanggal instanceof Date) {
    if (Number.isNaN(tanggal.getTime())) throw new Error("Tanggal tidak valid");
    // pakai tanggal kalender lokal pengguna, bukan jam UTC
    [y, m, d] = [tanggal.getFullYear(), tanggal.getMonth() + 1, tanggal.getDate()];
  } else if (Array.isArray(tanggal)) {
    [y, m, d] = tanggal;
  } else if (typeof tanggal === "string" && /^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    [y, m, d] = tanggal.split("-").map(Number);
  } else {
    throw new Error('Format tanggal: Date, "YYYY-MM-DD", atau [tahun, bulan, tanggal]');
  }
  const ms = Date.UTC(y, m - 1, d);
  const cek = new Date(ms);
  if (cek.getUTCFullYear() !== y || cek.getUTCMonth() !== m - 1 || cek.getUTCDate() !== d) {
    throw new Error(`Tanggal tidak ada di kalender: ${y}-${m}-${d}`);
  }
  return ms / MS_HARI;
}

function dariNomorHari(n) {
  return new Date(n * MS_HARI).toISOString().slice(0, 10);
}

/**
 * Hitung weton untuk satu tanggal.
 * @returns {{tanggal: string, hari: string, pasaran: string, weton: string,
 *   neptuHari: number, neptuPasaran: number, neptu: number, wuku: string, wukuKe: number}}
 */
export function weton(tanggal) {
  const n = keNomorHari(tanggal);
  const hari = HARI[mod(n + 4, 7)]; // 1970-01-01 = Kamis
  const pasaran = PASARAN[mod(n - ACUAN_PASARAN, 5)];
  const wukuIdx = mod(INDEKS_WUKU_ACUAN + Math.floor((n - ACUAN_WUKU) / 7), 30);
  return {
    tanggal: dariNomorHari(n),
    hari,
    pasaran,
    weton: `${hari} ${pasaran}`,
    neptuHari: NEPTU_HARI[hari],
    neptuPasaran: NEPTU_PASARAN[pasaran],
    neptu: NEPTU_HARI[hari] + NEPTU_PASARAN[pasaran],
    wuku: WUKU[wukuIdx],
    wukuKe: wukuIdx + 1,
  };
}

/**
 * Tanggal-tanggal wetonan berikutnya (siklus selapan 35 hari) setelah `dari` (eksklusif).
 * @param {*} tanggalLahir
 * @param {*} [dari] default: hari ini
 * @param {number} [jumlah=3]
 */
export function wetonanBerikutnya(tanggalLahir, dari = new Date(), jumlah = 3) {
  const lahir = keNomorHari(tanggalLahir);
  const mulai = keNomorHari(dari);
  let berikut = lahir + Math.max(1, Math.ceil((mulai + 1 - lahir) / 35)) * 35;
  const hasil = [];
  for (let i = 0; i < jumlah; i++, berikut += 35) hasil.push(dariNomorHari(berikut));
  return hasil;
}
