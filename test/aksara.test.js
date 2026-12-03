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
