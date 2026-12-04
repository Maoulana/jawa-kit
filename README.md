# jawa-kit

Weton, neptu, wuku, dan transliterasi **Latin → aksara Jawa** (Hanacaraka) dalam JavaScript murni. Tanpa dependensi, jalan di browser dan Node.js.

**Demo:** https://maoulana.github.io/jawa-kit/

![Demo](docs/demo.png)

<img src="docs/kartu.png" alt="Contoh kartu weton" width="270">

## Fitur

- **Weton**: hari + pasaran (Legi, Pahing, Pon, Wage, Kliwon), neptu, dan wuku (30 wuku pawukon).
- **Wetonan berikutnya**: tanggal-tanggal siklus selapan (35 hari) berikutnya.
- **Tanggal Jawa**: tanggal, bulan, tahun windu, dan tahun Jawa (aritmetika kurup Asapon, 1936–2169).
- **Kartu weton**: gambar 1080×1920 (pas untuk Story/Shorts) berisi weton, neptu, wuku, tanggal Jawa, dan nama dalam aksara Jawa. Di HP langsung bisa dibagikan.
- **Weton tokoh**: 10 tokoh (Soekarno, Hatta, Kartini, Diponegoro, dst.) dengan tanggal lahir dan sumbernya, dicari lewat nama atau alias ("Bung Karno"), plus `faktaTokoh()` yang menghasilkan blok fakta siap tempel ke prompt model bahasa.
- **Aksara Jawa → Latin**: transliterasi balik, termasuk aksara murda, swara, rekan, dan angka Jawa.
- **Mode tanpa spasi**: kata disambung seperti tulisan tradisional (konsonan akhir jadi pasangan).
- **Aksara Jawa**: sandhangan (wulu, suku, taling, taling tarung, pepet), panyigeg (cecak, layar, wignyan, pangkon), pasangan, cakra, keret, pengkal, angka Jawa, dan pada lingsa/lungsi.

## Pemakaian

```js
import { weton, wetonanBerikutnya, tanggalJawa, keAksara, keLatin } from "./src/index.js";

weton("1945-08-17");
// { tanggal: "1945-08-17", hari: "Jumat", pasaran: "Legi", weton: "Jumat Legi",
//   neptuHari: 6, neptuPasaran: 5, neptu: 11, wuku: "Manahil", wukuKe: 23 }

wetonanBerikutnya("1990-05-20", "2026-12-03", 2); // ["2026-12-27", "2027-01-31"]

keAksara("sugeng rawuh");        // "ꦱꦸꦒꦼꦁ ꦫꦮꦸꦃ"
keAksara("saté");                // "ꦱꦠꦺ"
keAksara("sate", { e: "taling" }); // "ꦱꦠꦺ"
keAksara("mangan roti", { spasi: false }); // "ꦩꦔꦤ꧀ꦫꦺꦴꦠꦶ"
keLatin("ꦲꦏ꧀ꦱꦫꦗꦮ");             // "aksarajawa"

tanggalJawa("2026-12-03");
// { tanggal: 22, bulan: "Jumadilakir", bulanKe: 6, tahun: 1960, tahunWindu: "Be",
//   teks: "22 Jumadilakir Be 1960" }
```

`weton()` menerima `Date`, string `"YYYY-MM-DD"`, atau `[tahun, bulan, tanggal]`.

### Weton tokoh

```js
import { wetonTokoh, faktaTokoh } from "./src/index.js";
wetonTokoh("Bung Karno").weton;   // "Kamis Pon"
faktaTokoh("soekarno");           // "Soekarno lahir 1901-06-06: weton Kamis Pon, neptu 15 ... Pakai persis angka ini ..."
```

Tanggal lahir dicocokkan dari beberapa sumber web. Weton dicocokkan dengan sumber luar untuk 9 dari 10 tokoh; Tjokroaminoto baru hasil hitung (`wetonLuar: false`, dan `faktaTokoh` memberi tahu hal itu).

## Cara hitung

- **Pasaran**: selisih hari dari acuan **17 Agustus 1945 = Jumat Legi**, modulo 5.
- **Neptu**: hari (Minggu 5, Senin 4, Selasa 3, Rabu 7, Kamis 8, Jumat 6, Sabtu 9) + pasaran (Legi 5, Pahing 9, Pon 7, Wage 4, Kliwon 8).
- **Wuku**: siklus 7 hari × 30 wuku yang dimulai hari Minggu; acuan 26 Desember 1999 = awal wuku Sungsang.
- **Tanggal Jawa**: aritmetika windu (8 tahun, 2.835 hari) dan kurup Asapon (120 tahun dikurangi 1 hari), acuan 1 Sura Alip 1867 = Selasa Pon, 24 Maret 1936. Tes mencocokkan weton tanggal 1 semua bulan 1936–2045 dengan tabel Kalender Abadi Asapon. Hari Jawa sebenarnya berganti saat magrib; di sini berganti pukul 00.00. Beberapa kalender daring bisa berbeda 1 hari.
- Tanggal memakai kalender Gregorian. Tes membandingkan hasil dengan kalender Jawa daring untuk tanggal 1900–2026.

## Aturan aksara & batasan

- Huruf **e** polos dibaca **pepet** (ê) secara default. Tulis **é/è** untuk taling dan **ê** untuk pepet, atau pakai opsi `{ e: "taling" }`.
- Vokal di awal kata ditulis dengan **ha** (mis. *aku* → ꦲꦏꦸ). Vokal setelah *i* / *u* disambung dengan *ya* / *wa* (*sia* → ꦱꦶꦪ, *buah* → ꦧꦸꦮꦃ).
- Secara default spasi antarkata dipertahankan dan konsonan akhir kata diberi pangkon. Opsi `{ spasi: false }` menyambung kata dengan pasangan.
- Latin → Jawa belum menulis aksara murda, aksara swara, dan pa cêrêk/nga lêlêt (ꦉ, ꦊ). Arah balik sudah bisa membacanya.
- Arah balik: ꦲ di awal kata dibaca sebagai vokal (ꦲꦏꦸ → *aku*), taling tarung → *o*, dan tulisan tanpa spasi tidak bisa dipisah kembali per kata.
- Huruf serapan f, v, z ditulis dengan cecak telu (ꦥ꦳, ꦮ꦳, ꦗ꦳).

Kalau menemukan hasil yang keliru, buka issue dengan contoh kata dan tulisan yang benar.

## Menjalankan tes

```bash
npm test   # node --test, butuh Node.js 18+
```

## Lisensi

MIT
