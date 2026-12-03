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
// Token {t:'B'} menandai batas kata (mode tanpa spasi): gugus konsonan tidak boleh melewatinya.
function sukuKata(tok) {
  const suku = [];
  let pending = []; // konsonan sebelum vokal berikutnya
  let batas = -1; // jumlah konsonan pending sebelum batas kata, -1 = tak ada batas
  const pushSuku = (awal, vokal) => suku.push({ awal, vokal, akhir: [] });
  for (const tk of tok) {
    if (tk.t === "B") { batas = pending.length; continue; }
    if (tk.t === "K") { pending.push(tk.v); continue; }
    if (suku.length === 0) {
      pushSuku(pending, tk.v);
    } else if (pending.length === 0) {
      pushSuku([], tk.v);
    } else {
      const n = pending.length;
      let nAwal = 1;
      if (batas >= 0) nAwal = n - batas;
      else if (n >= 2 && SEMIVOKAL.has(pending[n - 1]) && !BUKAN_AWAL_GUGUS.has(pending[n - 2])) nAwal = 2;
      suku[suku.length - 1].akhir = pending.slice(0, n - nAwal);
      pushSuku(pending.slice(n - nAwal), tk.v);
    }
    pending = [];
    batas = -1;
  }
  if (pending.length) {
    if (suku.length === 0) suku.push({ awal: [], vokal: null, akhir: pending });
    else suku[suku.length - 1].akhir = pending;
  }
  return suku;
}

// Tulis satu kata, atau beberapa kata yang disambung tanpa spasi (gaya tradisional).
function tulisFrase(kataKata, opsi) {
  const tok = [];
  kataKata.forEach((kata, i) => {
    const t = tokenisasi(kata, opsi);
    if (i > 0) {
      tok.push({ t: "B" });
      if (t[0].t === "V") tok.push({ t: "K", v: "h" }); // kata berawalan vokal ditulis dengan ha
    }
    tok.push(...t);
  });
  const suku = sukuKata(tok);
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
      const terakhir = idx === suku.length - 1 && j === s.akhir.length - 1;
      if (k === "ng") out += CECAK;
      else if (k === "r") out += LAYAR;
      else if (k === "h") out += WIGNYAN;
      else {
        out += AKSARA[k];
        if (terakhir || j < s.akhir.length - 1) out += PANGKON;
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
 * @param {{e?: 'pepet'|'taling', spasi?: boolean}} [opsi]
 *   e: arti huruf "e" polos (default pepet). Tulis é/è untuk taling dan ê untuk pepet agar tidak ambigu.
 *   spasi: false = kata disambung tanpa spasi seperti tulisan tradisional (konsonan akhir jadi pasangan).
 */
export function keAksara(teks, opsi = {}) {
  const o = { e: "pepet", spasi: true, ...opsi };
  const pola = o.spasi
    ? /[a-zéèêě]+|\d+|[.,]/g
    : /[a-zéèêě]+(?: +[a-zéèêě]+)*|\d+|[.,]/g;
  return teks
    .toLowerCase()
    .normalize("NFC")
    .replace(pola, (m) => {
      if (/^\d+$/.test(m)) return angka(m);
      if (m === ",") return PADA_LINGSA;
      if (m === ".") return PADA_LUNGSI;
      return tulisFrase(m.split(/ +/), o);
    });
}

// ---------------------------------------------------------------------------
// Aksara Jawa -> Latin

const KE_LATIN_KONSONAN = {
  ...Object.fromEntries(
    Object.entries(AKSARA).filter(([k, v]) => v.length === 1 && k !== "q").map(([k, v]) => [v, k]),
  ),
  // aksara murda dan varian, dibaca seperti aksara dasarnya
  "\uA99F": "n", "\uA991": "k", "\uA9A1": "t", "\uA9AF": "s", "\uA9A6": "p",
  "\uA998": "ny", "\uA993": "g", "\uA9A8": "b", "\uA99E": "dh", "\uA99C": "th",
  "\uA9B0": "s", "\uA990": "k", "\uA996": "c", "\uA999": "j",
};
const KE_LATIN_SWARA = {
  "\uA984": "a", "\uA985": "i", "\uA986": "i", "\uA987": "i", "\uA988": "u",
  "\uA98C": "é", "\uA98D": "ai", "\uA98E": "o",
  "\uA989": "rê", "\uA98A": "lê", "\uA98B": "lê",
};
const REKAN = { p: "f", w: "v", j: "z", k: "kh", d: "dz", g: "gh", h: "h" };

/**
 * Ubah aksara Jawa ke Latin.
 * @param {string} teks
 * @param {{pepet?: string, taling?: string}} [opsi]  ejaan pepet (default "e") dan taling (default "é").
 * Batasan: ꦲ di awal kata dibaca sebagai vokal (ꦲꦏꦸ -> "aku"), di tengah kata sebagai "h".
 */
export function keLatin(teks, opsi = {}) {
  const ejaan = { pepet: "e", taling: "é", ...opsi };
  const VOKAL = {
    "\uA9B6": "i", "\uA9B7": "i", "\uA9B8": "u", "\uA9B9": "u",
    "\uA9BA": ejaan.taling, "\uA9BB": "ai", "\uA9BC": ejaan.pepet,
  };
  let out = "";
  let suku = null; // {awal, vokal, akhir}
  const tutup = () => {
    if (suku) out += suku.awal + suku.vokal + suku.akhir;
    suku = null;
  };
  const awalKata = () => out === "" || /[\s.,!?;:()"'\-]$/.test(out);

  for (const ch of teks.normalize("NFC")) {
    if (KE_LATIN_KONSONAN[ch] !== undefined) {
      tutup();
      let lat = KE_LATIN_KONSONAN[ch];
      if (lat === "h" && awalKata()) lat = "";
      suku = { awal: lat, vokal: "a", akhir: "" };
    } else if (suku && ch === "\uA9B3") { // cecak telu (aksara rekan)
      const dasar = suku.awal.slice(-1);
      if (REKAN[dasar]) suku.awal = suku.awal.slice(0, -1) + REKAN[dasar];
    } else if (suku && ch === "\uA9BF") suku.awal += "r";
    else if (suku && ch === "\uA9BD") { suku.awal += "r"; suku.vokal = ejaan.pepet; }
    else if (suku && ch === "\uA9BE") suku.awal += "y";
    else if (suku && ch === "\uA9B4") suku.vokal = suku.vokal === ejaan.taling ? "o" : "a";
    else if (suku && VOKAL[ch] !== undefined) suku.vokal = VOKAL[ch];
    else if (suku && ch === "\uA9C0") suku.vokal = "";
    else if (ch === "\uA981" || ch === "\uA980") { if (suku) suku.akhir += "ng"; else out += "ng"; }
    else if (ch === "\uA982") { if (suku) suku.akhir += "r"; else out += "r"; }
    else if (ch === "\uA983") { if (suku) suku.akhir += "h"; else out += "h"; }
    else if (KE_LATIN_SWARA[ch] !== undefined) { tutup(); suku = { awal: KE_LATIN_SWARA[ch], vokal: "", akhir: "" }; }
    else if (ch >= "\uA9D0" && ch <= "\uA9D9") { tutup(); out += String(ch.codePointAt(0) - 0xa9d0); }
    else if (ch === PADA_PANGKAT) tutup();
    else if (ch === PADA_LINGSA) { tutup(); out += ","; }
    else if (ch === PADA_LUNGSI) { tutup(); out += "."; }
    else { tutup(); out += ch; }
  }
  tutup();
  return out;
}
