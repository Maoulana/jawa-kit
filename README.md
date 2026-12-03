# jawa-kit

Weton, neptu, wuku, dan transliterasi **Latin → aksara Jawa** (Hanacaraka) dalam JavaScript murni. Tanpa dependensi, jalan di browser dan Node.js.

**Demo:** https://maoulana.github.io/jawa-kit/

![Demo](docs/demo.png)

## Fitur

- **Weton**: hari + pasaran (Legi, Pahing, Pon, Wage, Kliwon), neptu, dan wuku (30 wuku pawukon).
- **Wetonan berikutnya**: tanggal-tanggal siklus selapan (35 hari) berikutnya.
- **Aksara Jawa**: sandhangan (wulu, suku, taling, taling tarung, pepet), panyigeg (cecak, layar, wignyan, pangkon), pasangan, cakra, keret, pengkal, angka Jawa, dan pada lingsa/lungsi.

## Pemakaian

```js
import { weton, wetonanBerikutnya, keAksara } from "./src/index.js";

weton("1945-08-17");
// { tanggal: "1945-08-17", hari: "Jumat", pasaran: "Legi", weton: "Jumat Legi",
//   neptuHari: 6, neptuPasaran: 5, neptu: 11, wuku: "Manahil", wukuKe: 23 }

wetonanBerikutnya("1990-05-20", "2026-12-03", 2); // ["2026-12-27", "2027-01-31"]

keAksara("sugeng rawuh");        // "ꦱꦸꦒꦼꦁ ꦫꦮꦸꦃ"
keAksara("saté");                // "ꦱꦠꦺ"
keAksara("sate", { e: "taling" }); // "ꦱꦠꦺ"
```

`weton()` menerima `Date`, string `"YYYY-MM-DD"`, atau `[tahun, bulan, tanggal]`.

## Cara hitung

- **Pasaran**: selisih hari dari acuan **17 Agustus 1945 = Jumat Legi**, modulo 5.
- **Neptu**: hari (Minggu 5, Senin 4, Selasa 3, Rabu 7, Kamis 8, Jumat 6, Sabtu 9) + pasaran (Legi 5, Pahing 9, Pon 7, Wage 4, Kliwon 8).
- **Wuku**: siklus 7 hari × 30 wuku yang dimulai hari Minggu; acuan 26 Desember 1999 = awal wuku Sungsang.
- Tanggal memakai kalender Gregorian. Tes membandingkan hasil dengan kalender Jawa daring untuk tanggal 1900–2026.

## Aturan aksara & batasan

- Huruf **e** polos dibaca **pepet** (ê) secara default. Tulis **é/è** untuk taling dan **ê** untuk pepet, atau pakai opsi `{ e: "taling" }`.
- Vokal di awal kata ditulis dengan **ha** (mis. *aku* → ꦲꦏꦸ). Vokal setelah *i* / *u* disambung dengan *ya* / *wa* (*sia* → ꦱꦶꦪ, *buah* → ꦧꦸꦮꦃ).
- Spasi antarkata dipertahankan dan konsonan akhir kata diberi pangkon. Penulisan tradisional tanpa spasi (pasangan lintas kata) belum didukung.
- Belum didukung: aksara murda, aksara swara, pa cêrêk/nga lêlêt (ꦉ, ꦊ), dan transliterasi balik (Jawa → Latin).
- Huruf serapan f, v, z ditulis dengan cecak telu (ꦥ꦳, ꦮ꦳, ꦗ꦳).

Kalau menemukan hasil yang keliru, buka issue dengan contoh kata dan tulisan yang benar.

## Menjalankan tes

```bash
npm test   # node --test, butuh Node.js 18+
```

## Lisensi

MIT
