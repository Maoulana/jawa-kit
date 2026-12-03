import { test } from "node:test";
import assert from "node:assert/strict";
import { tanggalJawa } from "../src/kalender.js";

// Acuan: kalenderindo.id dan batas kurup dari Wikipedia "Javanese calendar".
// kalenderindo.id berbeda 1 hari untuk sebagian tanggal (mis. 17-08-1945 ditulis 8 Pasa);
// di sini dipakai aritmetika Asapon yang dicek penuh dengan tabel awal bulan di bawah.
// 17-08-1945 = 9 Pasa juga sama dengan 9 Ramadan 1364 H (kalenderkita.com).
const KASUS = [
  ["1936-03-24", 1, "Sura", 1867, "Alip"],
  ["1945-08-17", 9, "Pasa", 1876, "Ehe"],
  ["2000-01-01", 24, "Pasa", 1932, null],
  ["2025-06-27", 1, "Sura", 1959, "Dal"],
  ["2026-06-16", 30, "Besar", 1959, "Dal"],
  ["2026-12-03", 22, "Jumadilakir", 1960, null],
  ["2052-08-25", 29, "Besar", 1986, "Jimakir"],
  ["2052-08-26", 1, "Sura", 1987, "Alip"],
];

for (const [tgl, d, bulan, tahun, windu] of KASUS) {
  test(`${tgl} = ${d} ${bulan} ${tahun}`, () => {
    const r = tanggalJawa(tgl);
    assert.equal(r.tanggal, d);
    assert.equal(r.bulan, bulan);
    assert.equal(r.tahun, tahun);
    if (windu) assert.equal(r.tahunWindu, windu);
  });
}

test("di luar jangkauan -> null", () => {
  assert.equal(tanggalJawa("1936-03-23"), null);
  assert.equal(tanggalJawa("2200-01-01"), null);
});

// Tabel "tibane dina ing tanggal siji" kurup Asapon (elzeno.id, Kalender Abadi Kurup Asapon):
// weton tanggal 1 tiap bulan untuk tiap tahun windu. Dicek untuk seluruh 14 windu pertama kurup.
import { readFileSync } from "node:fs";
import { weton } from "../src/weton.js";
const AWAL = JSON.parse(readFileSync(new URL("./asapon-awal-bulan.json", import.meta.url)));

test("weton tanggal 1 tiap bulan cocok dengan tabel Asapon (1936-2045)", () => {
  let cek = 0;
  const mulai = Date.UTC(1936, 2, 24);
  for (let i = 0; i < 14 * 2835; i++) {
    const iso = new Date(mulai + i * 86400000).toISOString().slice(0, 10);
    const j = tanggalJawa(iso);
    if (j.tanggal !== 1) continue;
    assert.equal(weton(iso).weton, AWAL[j.tahunWindu][j.bulanKe - 1], `${iso} = 1 ${j.bulan} ${j.tahunWindu} ${j.tahun}`);
    cek++;
  }
  assert.equal(cek, 14 * 8 * 12);
});
