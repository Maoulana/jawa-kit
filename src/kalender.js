// Tanggal kalender Jawa (Sultan Agungan, aritmetika windu & kurup) dari tanggal Masehi.
// Berlaku mulai kurup Asapon (1 Sura Alip 1867 J = Selasa Pon, 24 Maret 1936).
// Catatan: hari Jawa sebenarnya berganti saat magrib; di sini dianggap berganti pukul 00.00.

import { nomorHari } from "./weton.js";

export const BULAN_JAWA = [
  "Sura", "Sapar", "Mulud", "Bakda Mulud", "Jumadilawal", "Jumadilakir",
  "Rejeb", "Ruwah", "Pasa", "Sawal", "Sela", "Besar",
];
export const TAHUN_WINDU = ["Alip", "Ehe", "Jimawal", "Je", "Dal", "Be", "Wawu", "Jimakir"];
const KABISAT = new Set([1, 4, 7]); // Ehe, Dal, Jimakir: Besar 30 hari (tahun 355 hari)

const HARI_WINDU = 2835;
const HARI_KURUP = 15 * HARI_WINDU - 1; // 42.524
const ACUAN = Date.UTC(1936, 2, 24) / 86400000; // 1 Sura Alip 1867 J
const TAHUN_ACUAN = 1867;
const BATAS_AKHIR = ACUAN + 2 * HARI_KURUP - 1; // akhir kurup Alip Senin Pahing (2169)

const panjangBulan = (b, kabisat) => (b % 2 === 0 ? 30 : 29) + (b === 11 && kabisat ? 1 : 0);

/**
 * @returns {{tanggal: number, bulan: string, bulanKe: number, tahun: number, tahunWindu: string,
 *   teks: string} | null}  null bila di luar jangkauan (sebelum 24 Maret 1936 atau sesudah 2169).
 */
export function tanggalJawa(tanggal) {
  const n = nomorHari(tanggal);
  if (n < ACUAN || n > BATAS_AKHIR) return null;
  let sisa = n - ACUAN;
  const kurup = Math.floor(sisa / HARI_KURUP);
  sisa -= kurup * HARI_KURUP;
  const windu = Math.min(14, Math.floor(sisa / HARI_WINDU));
  sisa -= windu * HARI_WINDU;
  const akhirKurup = windu === 14;

  let th = 0;
  for (; th < 8; th++) {
    const kabisat = KABISAT.has(th) && !(akhirKurup && th === 7);
    const panjang = 354 + (kabisat ? 1 : 0);
    if (sisa < panjang) break;
    sisa -= panjang;
  }
  const kabisat = KABISAT.has(th) && !(akhirKurup && th === 7);
  let b = 0;
  for (; b < 12; b++) {
    const p = panjangBulan(b, kabisat);
    if (sisa < p) break;
    sisa -= p;
  }
  const tahun = TAHUN_ACUAN + kurup * 120 + windu * 8 + th;
  const hasil = {
    tanggal: sisa + 1,
    bulan: BULAN_JAWA[b],
    bulanKe: b + 1,
    tahun,
    tahunWindu: TAHUN_WINDU[th],
  };
  hasil.teks = `${hasil.tanggal} ${hasil.bulan} ${hasil.tahunWindu} ${tahun}`;
  return hasil;
}
