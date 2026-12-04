// Tanggal lahir tokoh + weton (dihitung weton.js). Dipakai sebagai FAKTA TERVERIFIKASI agar model bahasa
// tidak menghitung weton sendiri (model sering salah).
//
// Verifikasi (2026-12-04):
//  - tanggalLahir: dicocokkan dari beberapa hasil pencarian web (Wikipedia, ESI Kemendikbud, media nasional); lihat `sumber`.
//  - wetonLuar: true bila weton hasil hitung ini juga cocok dengan sumber luar (kalenderindo.id atau artikel web),
//    false bila baru hasil hitung jawa-kit (belum ada sumber luar yang ditemukan).

import { weton } from "./weton.js";
import { tanggalJawa } from "./kalender.js";

export const TOKOH = [
  { id: "soekarno", nama: "Soekarno", alias: ["bung karno", "sang proklamator", "putra sang fajar"], lahir: "1901-06-06",
    sumber: ["id.wikipedia.org", "kompas.com", "esi.kemenbud.go.id"], wetonLuar: true },
  { id: "hatta", nama: "Mohammad Hatta", alias: ["bung hatta"], lahir: "1902-08-12",
    sumber: ["id.wikipedia.org", "esi.kemenbud.go.id"], wetonLuar: true },
  { id: "kartini", nama: "R.A. Kartini", alias: ["raden ajeng kartini", "ra kartini"], lahir: "1879-04-21",
    sumber: ["id.wikipedia.org", "detik.com"], wetonLuar: true },
  { id: "diponegoro", nama: "Pangeran Diponegoro", alias: ["diponegoro"], lahir: "1785-11-11",
    sumber: ["id.wikipedia.org", "detik.com"], wetonLuar: true },
  { id: "ki-hajar-dewantara", nama: "Ki Hajar Dewantara", alias: ["soewardi soerjaningrat", "suwardi suryaningrat"], lahir: "1889-05-02",
    sumber: ["id.wikipedia.org", "wonosobozone.com"], wetonLuar: true },
  { id: "sudirman", nama: "Jenderal Sudirman", alias: ["panglima besar sudirman", "sudirman"], lahir: "1916-01-24",
    sumber: ["id.wikipedia.org", "esi.kemenbud.go.id"], wetonLuar: true },
  { id: "sjahrir", nama: "Sutan Sjahrir", alias: ["syahrir", "sjahrir"], lahir: "1909-03-05",
    sumber: ["en.wikipedia.org", "kompas.com", "esi.kemenbud.go.id"], wetonLuar: true },
  { id: "tjokroaminoto", nama: "H.O.S. Tjokroaminoto", alias: ["cokroaminoto", "hos cokroaminoto"], lahir: "1882-08-16",
    sumber: ["id.wikipedia.org"], wetonLuar: false },
  { id: "bung-tomo", nama: "Bung Tomo", alias: ["sutomo", "soetomo"], lahir: "1920-10-03",
    sumber: ["id.wikipedia.org", "esi.kemenbud.go.id", "cnnindonesia.com"], wetonLuar: true },
  { id: "dewi-sartika", nama: "Dewi Sartika", alias: ["raden dewi sartika"], lahir: "1884-12-04",
    sumber: ["id.wikipedia.org", "civitasbook.com"], wetonLuar: true },
];

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Cari tokoh dari id, nama, atau alias (tanpa peduli huruf besar/kecil dan tanda baca). */
export function cariTokoh(kata) {
  const q = norm(kata);
  return TOKOH.find((t) => [t.id, t.nama, ...t.alias].some((n) => norm(n) === q))
    ?? TOKOH.find((t) => [t.nama, ...t.alias].some((n) => norm(n).includes(q) || q.includes(norm(n))));
}

/** Data lengkap: tanggal lahir + weton + wuku (+ tanggal Jawa bila setelah 1936). */
export function wetonTokoh(kata) {
  const t = cariTokoh(kata);
  if (!t) return null;
  return { ...t, ...weton(t.lahir), tanggalJawa: tanggalJawa(t.lahir) };
}

/** Blok teks siap ditempel ke prompt model bahasa sebagai fakta yang tidak boleh dihitung ulang. */
export function faktaTokoh(kata) {
  const r = wetonTokoh(kata);
  if (!r) return null;
  const peringatan = r.wetonLuar ? "" : " (weton hasil hitung jawa-kit; belum ada sumber luar yang mengonfirmasi)";
  return `${r.nama} lahir ${r.tanggal}: weton ${r.weton}, neptu ${r.neptu} (${r.hari} ${r.neptuHari} + ${r.pasaran} ${r.neptuPasaran}), wuku ${r.wuku}${peringatan}. ` +
    `Pakai persis angka ini dan jangan menghitung sendiri. Tafsir watak/ramalan harus ditulis "menurut primbon", bukan fakta sejarah.`;
}
