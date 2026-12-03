import { test } from "node:test";
import assert from "node:assert/strict";
import { weton, wetonanBerikutnya } from "../src/weton.js";

// Data acuan diperiksa terhadap kalender Jawa daring (kalenderindo.id, kalenderkita.com).
const KASUS = [
  ["1945-08-17", "Jumat Legi", 11, "Manahil", 23],
  ["2000-01-01", "Sabtu Legi", 14, "Sungsang", 10],
  ["1990-05-20", "Minggu Pon", 12, "Tambir", 19],
  ["2026-12-03", "Kamis Wage", 12, "Tolu", 5],
  ["1945-08-01", "Rabu Kliwon", 15, null, null],
  ["1945-08-18", "Sabtu Pahing", 18, null, null],
  ["2000-01-04", "Selasa Wage", 7, null, null],
];

for (const [tgl, w, neptu, wuku, ke] of KASUS) {
  test(`weton ${tgl} = ${w}`, () => {
    const r = weton(tgl);
    assert.equal(r.weton, w);
    assert.equal(r.neptu, neptu);
    if (wuku) {
      assert.equal(r.wuku, wuku);
      assert.equal(r.wukuKe, ke);
    }
  });
}

test("format input lain", () => {
  assert.equal(weton([1945, 8, 17]).weton, "Jumat Legi");
  assert.equal(weton(new Date(1945, 7, 17)).weton, "Jumat Legi");
});

test("tanggal sebelum acuan (1900) tetap benar arah mundur", () => {
  // 1 Jan 1900 = Senin Pahing, wuku Langkir (kalenderindo.id)
  const r = weton("1900-01-01");
  assert.equal(r.hari, "Senin");
  assert.equal(r.pasaran, "Pahing");
  assert.equal(r.wuku, "Langkir");
});

test("tanggal tidak valid ditolak", () => {
  assert.throws(() => weton("2023-02-29"));
  assert.throws(() => weton("17-08-1945"));
});

test("siklus selapan 35 hari", () => {
  const a = weton("2026-12-03");
  const b = weton("2027-01-07");
  assert.equal(a.weton, b.weton);
});

test("wetonan berikutnya", () => {
  assert.deepEqual(wetonanBerikutnya("2026-12-03", "2026-12-03", 2), ["2027-01-07", "2027-02-11"]);
  assert.deepEqual(wetonanBerikutnya("2026-12-03", "2027-01-06", 1), ["2027-01-07"]);
  for (const t of wetonanBerikutnya("1990-05-20", "2026-12-03", 3)) {
    assert.equal(weton(t).weton, "Minggu Pon");
  }
});
