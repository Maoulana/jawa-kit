import { test } from "node:test";
// Bentuk acuan sastra, klambi, sekolah dicek di Wiktionary dan r12a.github.io/scripts/javanese.
import assert from "node:assert/strict";
import { keAksara } from "../src/aksara.js";

const KASUS = [
  ["aku", "ꦲꦏꦸ"],
  ["hanacaraka", "ꦲꦤꦕꦫꦏ"],
  ["kunamanuk", "ꦏꦸꦤꦩꦤꦸꦏ꧀"],
  ["jawa", "ꦗꦮ"],
  ["mangan", "ꦩꦔꦤ꧀"],
  ["pasar", "ꦥꦱꦂ"],
  ["omah", "ꦲꦺꦴꦩꦃ"],
  ["sastra", "ꦱꦱ꧀ꦠꦿ"],
  ["putra", "ꦥꦸꦠꦿ"],
  ["kanggo", "ꦏꦁꦒꦺꦴ"],
  ["pring", "ꦥꦿꦶꦁ"],
  ["kreta", "ꦏꦽꦠ"],
  ["nyanyi", "ꦚꦚꦶ"],
  ["dhalang", "ꦝꦭꦁ"],
  ["thukul", "ꦛꦸꦏꦸꦭ꧀"],
  ["sekolah", "ꦱꦼꦏꦺꦴꦭꦃ"],
  ["saté", "ꦱꦠꦺ"],
  ["sia", "ꦱꦶꦪ"],
  ["buah", "ꦧꦸꦮꦃ"],
  ["karya", "ꦏꦂꦪ"],
  ["pyan", "ꦥꦾꦤ꧀"],
  ["indra", "ꦲꦶꦤ꧀ꦢꦿ"],
  ["klambi", "ꦏ꧀ꦭꦩ꧀ꦧꦶ"],
];

for (const [latin, jawa] of KASUS) {
  test(`${latin} -> ${jawa}`, () => assert.equal(keAksara(latin), jawa));
}

test("huruf besar dan spasi", () => {
  assert.equal(keAksara("Aku Jawa"), "ꦲꦏꦸ ꦗꦮ");
});

test("opsi e = taling", () => {
  assert.equal(keAksara("sate", { e: "taling" }), "ꦱꦠꦺ");
  assert.equal(keAksara("sate"), "ꦱꦠꦼ");
});

test("angka dan tanda baca", () => {
  assert.equal(keAksara("17"), "꧇꧑꧗꧇");
  assert.equal(keAksara("aku, jawa."), "ꦲꦏꦸ꧈ ꦗꦮ꧉");
});

test("karakter lain dibiarkan", () => {
  assert.equal(keAksara("aku!"), "ꦲꦏꦸ!");
});

import { keLatin } from "../src/aksara.js";

test("tanpa spasi: konsonan akhir jadi pasangan, kata berawalan vokal pakai ha", () => {
  assert.equal(keAksara("mangan roti", { spasi: false }), "ꦩꦔꦤ꧀ꦫꦺꦴꦠꦶ");
  assert.equal(keAksara("aku iki", { spasi: false }), "ꦲꦏꦸꦲꦶꦏꦶ");
  assert.equal(keAksara("omah iki", { spasi: false }), "ꦲꦺꦴꦩꦃꦲꦶꦏꦶ");
  assert.equal(keAksara("pitik abang", { spasi: false }), "ꦥꦶꦠꦶꦏ꧀ꦲꦧꦁ");
  assert.equal(keAksara("aku, kowe", { spasi: false }), "ꦲꦏꦸ꧈ ꦏꦺꦴꦮꦼ");
});

// Kata tanpa ambiguitas harus kembali utuh: Latin -> aksara -> Latin.
const BOLAK_BALIK = ["aku", "kunamanuk", "jawa", "mangan", "pasar", "omah", "sastra", "putra", "kanggo",
  "pring", "kreta", "nyanyi", "dhalang", "thukul", "sekolah", "saté", "karya", "pyan", "indra", "klambi",
  "sugeng rawuh", "aku, jawa."];
for (const w of BOLAK_BALIK) {
  test(`bolak-balik: ${w}`, () => assert.equal(keLatin(keAksara(w)), w));
}

test("Jawa -> Latin: tulisan nyata", () => {
  assert.equal(keLatin("ꦲꦏ꧀ꦱꦫꦗꦮ"), "aksarajawa");          // Wikipedia: aksara Jawa
  assert.equal(keLatin("ꦏꦸꦤꦩꦤꦸꦏ꧀"), "kunamanuk");
  assert.equal(keLatin("꧇꧑꧗꧇"), "17");
  assert.equal(keLatin("ꦥ꦳ꦏ꧀ꦠ"), "fakta");                 // aksara rekan
  assert.equal(keLatin("ꦲꦶꦉꦁ"), "irêng");                   // pa cêrêk
});

test("Jawa -> Latin: opsi ejaan pepet", () => {
  assert.equal(keLatin("ꦱꦼꦏꦺꦴꦭꦃ", { pepet: "ê" }), "sêkolah");
});
