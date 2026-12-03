// Transliterasi Latin -> aksara Jawa (Hanacaraka), Unicode U+A980–U+A9DF.
// Tanpa dependensi. Lihat README untuk aturan dan batasan.

const AKSARA = {
  h: "\uA9B2", n: "\uA9A4", c: "\uA995", r: "\uA9AB", k: "\uA98F",
  d: "\uA9A2", t: "\uA9A0", s: "\uA9B1", w: "\uA9AE", l: "\uA9AD",
  p: "\uA9A5", dh: "\uA99D", j: "\uA997", y: "\uA9AA", ny: "\uA99A",
  m: "\uA9A9", g: "\uA992", b: "\uA9A7", th: "\uA99B", ng: "\uA994",
  // serapan: aksara dasar + cecak telu
  f: "\uA9A5\uA9B3", v: "\uA9AE\uA9B3", z: "\uA997\uA9B3",
  q: "\uA98F", x: "\uA98F\uA9C0\uA9B1",
};

const SANDHANGAN = {
  a: "",
  i: "\uA9B6",          // wulu
  u: "\uA9B8",          // suku
  "ê": "\uA9BC",        // pepet
  "é": "\uA9BA",        // taling
  o: "\uA9BA\uA9B4",    // taling tarung
};

const CECAK = "\uA981";
const LAYAR = "\uA982";
const WIGNYAN = "\uA983";
const PANGKON = "\uA9C0";
const CAKRA = "\uA9BF";
const KERET = "\uA9BD";
const PENGKAL = "\uA9BE";
const PADA_PANGKAT = "\uA9C7";
const PADA_LINGSA = "\uA9C8";
const PADA_LUNGSI = "\uA9C9";

const KONSONAN = ["ny", "ng", "dh", "th", ...Object.keys(AKSARA).filter((k) => k.length === 1)];

function normalVokal(ch, opsi) {
  if (ch === "a") return "a";
  if (ch === "i") return "i";
  if (ch === "u") return "u";
  if (ch === "o") return "o";
  if (ch === "é" || ch === "è") return "é";
  if (ch === "ê" || ch === "ě") return "ê";
  if (ch === "e") return opsi.e === "taling" ? "é" : "ê";
  return null;
}

// Pecah satu kata (huruf saja) menjadi token {t:'K', v:'ng'} / {t:'V', v:'a'}.
function tokenisasi(kata, opsi) {
  const out = [];
  let i = 0;
  while (i < kata.length) {
    const vok = normalVokal(kata[i], opsi);
    if (vok) { out.push({ t: "V", v: vok }); i++; continue; }
    const dua = kata.slice(i, i + 2);
    // "ng" + "g" (mis. "nggo") tetap ng; "n"+"y" selalu ny (konvensi ejaan Jawa)
    if (KONSONAN.includes(dua) && dua.length === 2) { out.push({ t: "K", v: dua }); i += 2; continue; }
    if (AKSARA[kata[i]]) { out.push({ t: "K", v: kata[i] }); i++; continue; }
    throw new Error(`Huruf tidak dikenal: "${kata[i]}"`);
  }
  return out;
}

const SEMIVOKAL = new Set(["r", "y", "l", "w"]);
const BUKAN_AWAL_GUGUS = new Set(["r", "h", "ng", "y", "w", "l"]);

// Kelompokkan token menjadi suku kata {awal:[K...], vokal, akhir:[K...]}.
function sukuKata(tok) {
  const suku = [];
  let i = 0;
  let pending = []; // konsonan sebelum vokal berikutnya
  const pushSuku = (awal, vokal) => suku.push({ awal, vokal, akhir: [] });
  while (i < tok.length) {
    if (tok[i].t === "K") { pending.push(tok[i].v); i++; continue; }
    // vokal
    if (suku.length === 0) {
      pushSuku(pending, tok[i].v);
    } else if (pending.length === 0) {
      pushSuku([], tok[i].v);
    } else {
      // bagi gugus konsonan: koda suku sebelumnya + awal suku ini
      let nAwal = 1;
      const n = pending.length;
      if (n >= 2 && SEMIVOKAL.has(pending[n - 1]) && !BUKAN_AWAL_GUGUS.has(pending[n - 2])) nAwal = 2;
      suku[suku.length - 1].akhir = pending.slice(0, n - nAwal);
      pushSuku(pending.slice(n - nAwal), tok[i].v);
    }
    pending = [];
    i++;
  }
  if (pending.length) {
    if (suku.length === 0) suku.push({ awal: [], vokal: null, akhir: pending });
    else suku[suku.length - 1].akhir = pending;
  }
  return suku;
}

function tulisKata(kata, opsi) {
  const suku = sukuKata(tokenisasi(kata, opsi));
  let out = "";
  let pasanganBerikut = false; // koda biasa sebelumnya -> konsonan awal ditulis pasangan
  let vokalSebelum = null;

  suku.forEach((s, idx) => {
    let awal = s.awal;
    if (s.vokal !== null) {
      // suku tanpa konsonan awal
      if (awal.length === 0) {
        if (idx > 0 && vokalSebelum === "i") awal = ["y"];
        else if (idx > 0 && vokalSebelum === "u") awal = ["w"];
        else awal = ["h"];
      }
      const [k1, ...sisa] = awal;
      out += pasanganBerikut ? PANGKON + AKSARA[k1] : AKSARA[k1];
      let vokal = SANDHANGAN[s.vokal];
      for (const k of sisa) {
        if (k === "r" && s.vokal === "ê") { out += KERET; vokal = ""; }
        else if (k === "r") out += CAKRA;
        else if (k === "y") out += PENGKAL;
        else out += PANGKON + AKSARA[k];
      }
      out += vokal;
      vokalSebelum = s.vokal;
    }
    pasanganBerikut = false;
    s.akhir.forEach((k, j) => {
      const terakhirDiKata = idx === suku.length - 1 && j === s.akhir.length - 1;
      if (k === "ng") out += CECAK;
      else if (k === "r") out += LAYAR;
      else if (k === "h") out += WIGNYAN;
      else {
        out += AKSARA[k];
        if (terakhirDiKata || j < s.akhir.length - 1) out += PANGKON;
        else pasanganBerikut = true;
      }
    });
  });
  return out;
}

function angka(str) {
  return PADA_PANGKAT + [...str].map((d) => String.fromCodePoint(0xa9d0 + Number(d))).join("") + PADA_PANGKAT;
}

/**
 * Ubah teks Latin ke aksara Jawa.
 * @param {string} teks
 * @param {{e?: 'pepet'|'taling'}} [opsi]  arti huruf "e" polos (default pepet).
 *        Tulis é/è untuk taling dan ê untuk pepet agar tidak ambigu.
 */
export function keAksara(teks, opsi = {}) {
  const o = { e: "pepet", ...opsi };
  return teks
    .toLowerCase()
    .normalize("NFC")
    .replace(/[a-zéèêě]+|\d+|[.,]/g, (m) => {
      if (/^\d+$/.test(m)) return angka(m);
      if (m === ",") return PADA_LINGSA;
      if (m === ".") return PADA_LUNGSI;
      return tulisKata(m, o);
    });
}
