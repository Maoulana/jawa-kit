import { test } from "node:test";
import assert from "node:assert/strict";
import { TOKOH, cariTokoh, wetonTokoh, faktaTokoh } from "../src/index.js";

// Weton yang sudah dicocokkan dengan sumber luar (kalenderindo.id untuk >1900, artikel web untuk sebelumnya).
const HARAPAN = {
  soekarno: ["Kamis Pon", 15], hatta: ["Selasa Kliwon", 11], kartini: ["Senin Pahing", 13],
  diponegoro: ["Jumat Wage", 10], "ki-hajar-dewantara": ["Kamis Legi", 13], sudirman: ["Senin Pon", 11],
  sjahrir: ["Jumat Pahing", 15], "bung-tomo": ["Minggu Pahing", 14], "dewi-sartika": ["Kamis Legi", 13],
  tjokroaminoto: ["Rabu Kliwon", 15],
};

for (const t of TOKOH) {
  test(`weton ${t.nama}`, () => {
    const r = wetonTokoh(t.id);
    assert.deepEqual([r.weton, r.neptu], HARAPAN[t.id]);
  });
}

test("data tokoh lengkap dan unik", () => {
  assert.equal(new Set(TOKOH.map((t) => t.id)).size, TOKOH.length);
  for (const t of TOKOH) {
    assert.match(t.lahir, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(t.sumber.length >= 1);
    assert.equal(typeof t.wetonLuar, "boolean");
  }
});

test("cari lewat alias dan variasi penulisan", () => {
  assert.equal(cariTokoh("Bung Karno").id, "soekarno");
  assert.equal(cariTokoh("Sang Proklamator").id, "soekarno");
  assert.equal(cariTokoh("SOEKARNO").id, "soekarno");
  assert.equal(cariTokoh("Cokroaminoto").id, "tjokroaminoto");
  assert.equal(cariTokoh("tokoh tidak ada xyz"), undefined);
});

test("blok fakta untuk prompt", () => {
  const f = faktaTokoh("soekarno");
  assert.match(f, /Kamis Pon, neptu 15/);
  assert.match(f, /wuku Wayang/);
  assert.match(f, /menurut primbon/);
  assert.match(faktaTokoh("tjokroaminoto"), /belum ada sumber luar/);
  assert.equal(faktaTokoh("zzz"), null);
});
