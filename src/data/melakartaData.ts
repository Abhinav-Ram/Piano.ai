export interface MelakartaRaga {
  num: number;
  name: string;
  chakra: number;
  chakraName: string;
  r: 1 | 2 | 3;
  g: 1 | 2 | 3;
  m: 1 | 2;
  d: 1 | 2 | 3;
  n: 1 | 2 | 3;
}

export const CHAKRA_NAMES = [
  'Indu (1st Chakra)',
  'Netra (2nd Chakra)',
  'Agni (3rd Chakra)',
  'Veda (4th Chakra)',
  'Bana (5th Chakra)',
  'Rutu (6th Chakra)',
  'Rishi (7th Chakra)',
  'Vasu (8th Chakra)',
  'Brahma (9th Chakra)',
  'Disi (10th Chakra)',
  'Rudra (11th Chakra)',
  'Aditya (12th Chakra)'
];

export const MELAKARTA_RAGAS: MelakartaRaga[] = [
  // Chakra 1: Indu
  { num: 1, name: 'kanakAngi', chakra: 1, chakraName: 'Indu', r: 1, g: 1, m: 1, d: 1, n: 1 },
  { num: 2, name: 'rathnAngi', chakra: 1, chakraName: 'Indu', r: 1, g: 1, m: 1, d: 1, n: 2 },
  { num: 3, name: 'gAnamUrthi', chakra: 1, chakraName: 'Indu', r: 1, g: 1, m: 1, d: 1, n: 3 },
  { num: 4, name: 'vanaspathi', chakra: 1, chakraName: 'Indu', r: 1, g: 1, m: 1, d: 2, n: 2 },
  { num: 5, name: 'mAnavathi', chakra: 1, chakraName: 'Indu', r: 1, g: 1, m: 1, d: 2, n: 3 },
  { num: 6, name: 'thAnarUpi', chakra: 1, chakraName: 'Indu', r: 1, g: 1, m: 1, d: 3, n: 3 },

  // Chakra 2: Netra
  { num: 7, name: 'sEnAvathi', chakra: 2, chakraName: 'Netra', r: 1, g: 2, m: 1, d: 1, n: 1 },
  { num: 8, name: 'HanumathOdi', chakra: 2, chakraName: 'Netra', r: 1, g: 2, m: 1, d: 1, n: 2 },
  { num: 9, name: 'DhEnukA', chakra: 2, chakraName: 'Netra', r: 1, g: 2, m: 1, d: 1, n: 3 },
  { num: 10, name: 'nAtakapriya', chakra: 2, chakraName: 'Netra', r: 1, g: 2, m: 1, d: 2, n: 2 },
  { num: 11, name: 'kOkilapriya', chakra: 2, chakraName: 'Netra', r: 1, g: 2, m: 1, d: 2, n: 3 },
  { num: 12, name: 'rUpavathi', chakra: 2, chakraName: 'Netra', r: 1, g: 2, m: 1, d: 3, n: 3 },

  // Chakra 3: Agni
  { num: 13, name: 'gAyakapriya', chakra: 3, chakraName: 'Agni', r: 1, g: 3, m: 1, d: 1, n: 1 },
  { num: 14, name: 'vakulAbharaNam', chakra: 3, chakraName: 'Agni', r: 1, g: 3, m: 1, d: 1, n: 2 },
  { num: 15, name: 'mAyAmALava gowLA', chakra: 3, chakraName: 'Agni', r: 1, g: 3, m: 1, d: 1, n: 3 },
  { num: 16, name: 'chakravAkam', chakra: 3, chakraName: 'Agni', r: 1, g: 3, m: 1, d: 2, n: 2 },
  { num: 17, name: 'sUryakAntam', chakra: 3, chakraName: 'Agni', r: 1, g: 3, m: 1, d: 2, n: 3 },
  { num: 18, name: 'HAtakAmbari', chakra: 3, chakraName: 'Agni', r: 1, g: 3, m: 1, d: 3, n: 3 },

  // Chakra 4: Veda
  { num: 19, name: 'JankAradhvani', chakra: 4, chakraName: 'Veda', r: 2, g: 2, m: 1, d: 1, n: 1 },
  { num: 20, name: 'naTabhairavi', chakra: 4, chakraName: 'Veda', r: 2, g: 2, m: 1, d: 1, n: 2 },
  { num: 21, name: 'kIravANi', chakra: 4, chakraName: 'Veda', r: 2, g: 2, m: 1, d: 1, n: 3 },
  { num: 22, name: 'KaraHarapriya', chakra: 4, chakraName: 'Veda', r: 2, g: 2, m: 1, d: 2, n: 2 },
  { num: 23, name: 'gowrimanOHari', chakra: 4, chakraName: 'Veda', r: 2, g: 2, m: 1, d: 2, n: 3 },
  { num: 24, name: 'varuNapriya', chakra: 4, chakraName: 'Veda', r: 2, g: 2, m: 1, d: 3, n: 3 },

  // Chakra 5: Bana
  { num: 25, name: 'mAraranjani', chakra: 5, chakraName: 'Bana', r: 2, g: 3, m: 1, d: 1, n: 1 },
  { num: 26, name: 'chArukeshi', chakra: 5, chakraName: 'Bana', r: 2, g: 3, m: 1, d: 1, n: 2 },
  { num: 27, name: 'sarasAngi', chakra: 5, chakraName: 'Bana', r: 2, g: 3, m: 1, d: 1, n: 3 },
  { num: 28, name: 'HarikAmbhOji', chakra: 5, chakraName: 'Bana', r: 2, g: 3, m: 1, d: 2, n: 2 },
  { num: 29, name: 'DhIrashankarAbharaNam', chakra: 5, chakraName: 'Bana', r: 2, g: 3, m: 1, d: 2, n: 3 },
  { num: 30, name: 'nAgAnandhini', chakra: 5, chakraName: 'Bana', r: 2, g: 3, m: 1, d: 3, n: 3 },

  // Chakra 6: Rutu
  { num: 31, name: 'yAgapriya', chakra: 6, chakraName: 'Rutu', r: 3, g: 3, m: 1, d: 1, n: 1 },
  { num: 32, name: 'rAgavarDhani', chakra: 6, chakraName: 'Rutu', r: 3, g: 3, m: 1, d: 1, n: 2 },
  { num: 33, name: 'gAngeyabhushani', chakra: 6, chakraName: 'Rutu', r: 3, g: 3, m: 1, d: 1, n: 3 },
  { num: 34, name: 'vAgaDhIsvari', chakra: 6, chakraName: 'Rutu', r: 3, g: 3, m: 1, d: 2, n: 2 },
  { num: 35, name: 'shUlini', chakra: 6, chakraName: 'Rutu', r: 3, g: 3, m: 1, d: 2, n: 3 },
  { num: 36, name: 'chalanAta', chakra: 6, chakraName: 'Rutu', r: 3, g: 3, m: 1, d: 3, n: 3 },

  // Chakra 7: Rishi
  { num: 37, name: 'sAlagam', chakra: 7, chakraName: 'Rishi', r: 1, g: 1, m: 2, d: 1, n: 1 },
  { num: 38, name: 'jalArnavam', chakra: 7, chakraName: 'Rishi', r: 1, g: 1, m: 2, d: 1, n: 2 },
  { num: 39, name: 'JAlavarALi', chakra: 7, chakraName: 'Rishi', r: 1, g: 1, m: 2, d: 1, n: 3 },
  { num: 40, name: 'navanItham', chakra: 7, chakraName: 'Rishi', r: 1, g: 1, m: 2, d: 2, n: 2 },
  { num: 41, name: 'pAvani', chakra: 7, chakraName: 'Rishi', r: 1, g: 1, m: 2, d: 2, n: 3 },
  { num: 42, name: 'raGupriya', chakra: 7, chakraName: 'Rishi', r: 1, g: 1, m: 2, d: 3, n: 3 },

  // Chakra 8: Vasu
  { num: 43, name: 'gavAmbodhi', chakra: 8, chakraName: 'Vasu', r: 1, g: 2, m: 2, d: 1, n: 1 },
  { num: 44, name: 'bhavapriya', chakra: 8, chakraName: 'Vasu', r: 1, g: 2, m: 2, d: 1, n: 2 },
  { num: 45, name: 'shubhapanthuvarALi', chakra: 8, chakraName: 'Vasu', r: 1, g: 2, m: 2, d: 1, n: 3 },
  { num: 46, name: 'shadhvidha mArgiNi', chakra: 8, chakraName: 'Vasu', r: 1, g: 2, m: 2, d: 2, n: 2 },
  { num: 47, name: 'suvarNAngi', chakra: 8, chakraName: 'Vasu', r: 1, g: 2, m: 2, d: 2, n: 3 },
  { num: 48, name: 'dhivyAmaNi', chakra: 8, chakraName: 'Vasu', r: 1, g: 2, m: 2, d: 3, n: 3 },

  // Chakra 9: Brahma
  { num: 49, name: 'dhavalAmbari', chakra: 9, chakraName: 'Brahma', r: 1, g: 3, m: 2, d: 1, n: 1 },
  { num: 50, name: 'nAmanArAyaNi', chakra: 9, chakraName: 'Brahma', r: 1, g: 3, m: 2, d: 1, n: 2 },
  { num: 51, name: 'kAmavardhini (Pantuvarali)', chakra: 9, chakraName: 'Brahma', r: 1, g: 3, m: 2, d: 1, n: 3 },
  { num: 52, name: 'rAmapriya', chakra: 9, chakraName: 'Brahma', r: 1, g: 3, m: 2, d: 2, n: 2 },
  { num: 53, name: 'gamanashrama', chakra: 9, chakraName: 'Brahma', r: 1, g: 3, m: 2, d: 2, n: 3 },
  { num: 54, name: 'vishvAmbhari', chakra: 9, chakraName: 'Brahma', r: 1, g: 3, m: 2, d: 3, n: 3 },

  // Chakra 10: Disi
  { num: 55, name: 'shyAmaLAngi', chakra: 10, chakraName: 'Disi', r: 2, g: 2, m: 2, d: 1, n: 1 },
  { num: 56, name: 'shanmuKapriya', chakra: 10, chakraName: 'Disi', r: 2, g: 2, m: 2, d: 1, n: 2 },
  { num: 57, name: 'simHendra madhyamam', chakra: 10, chakraName: 'Disi', r: 2, g: 2, m: 2, d: 1, n: 3 },
  { num: 58, name: 'HemAvathi', chakra: 10, chakraName: 'Disi', r: 2, g: 2, m: 2, d: 2, n: 2 },
  { num: 59, name: 'DharmAvathi', chakra: 10, chakraName: 'Disi', r: 2, g: 2, m: 2, d: 2, n: 3 },
  { num: 60, name: 'nIthimathi', chakra: 10, chakraName: 'Disi', r: 2, g: 2, m: 2, d: 3, n: 3 },

  // Chakra 11: Rudra
  { num: 61, name: 'kAnthAmaNi', chakra: 11, chakraName: 'Rudra', r: 2, g: 3, m: 2, d: 1, n: 1 },
  { num: 62, name: 'rishabhapriya', chakra: 11, chakraName: 'Rudra', r: 2, g: 3, m: 2, d: 1, n: 2 },
  { num: 63, name: 'lathAngi', chakra: 11, chakraName: 'Rudra', r: 2, g: 3, m: 2, d: 1, n: 3 },
  { num: 64, name: 'vAchaspathi', chakra: 11, chakraName: 'Rudra', r: 2, g: 3, m: 2, d: 2, n: 2 },
  { num: 65, name: 'mEchakalyANi', chakra: 11, chakraName: 'Rudra', r: 2, g: 3, m: 2, d: 2, n: 3 },
  { num: 66, name: 'chithrAmbari', chakra: 11, chakraName: 'Rudra', r: 2, g: 3, m: 2, d: 3, n: 3 },

  // Chakra 12: Aditya
  { num: 67, name: 'sucharithra', chakra: 12, chakraName: 'Aditya', r: 3, g: 3, m: 2, d: 1, n: 1 },
  { num: 68, name: 'jyothisvarUpiNi', chakra: 12, chakraName: 'Aditya', r: 3, g: 3, m: 2, d: 1, n: 2 },
  { num: 69, name: 'dhAtuvardhani', chakra: 12, chakraName: 'Aditya', r: 3, g: 3, m: 2, d: 1, n: 3 },
  { num: 70, name: 'nAsika bhUshaNi', chakra: 12, chakraName: 'Aditya', r: 3, g: 3, m: 2, d: 2, n: 2 },
  { num: 71, name: 'kosalam', chakra: 12, chakraName: 'Aditya', r: 3, g: 3, m: 2, d: 2, n: 3 },
  { num: 72, name: 'rasikapriya', chakra: 12, chakraName: 'Aditya', r: 3, g: 3, m: 2, d: 3, n: 3 }
];

export function getRagaKeySequence(raga: MelakartaRaga) {
  // S = t
  // R1 = T, R2 = y, R3 = Y
  // G1 = y, G2 = Y, G3 = u
  // M1 = i, M2 = I
  // P = o
  // D1 = O, D2 = p, D3 = P
  // N1 = p, N2 = P, N3 = a
  // S' = s

  const rKey = raga.r === 1 ? 'T' : raga.r === 2 ? 'y' : 'Y';
  const gKey = raga.g === 1 ? 'y' : raga.g === 2 ? 'Y' : 'u';
  const mKey = raga.m === 1 ? 'i' : 'I';
  const pKey = 'o';
  const dKey = raga.d === 1 ? 'O' : raga.d === 2 ? 'p' : 'P';
  const nKey = raga.n === 1 ? 'p' : raga.n === 2 ? 'P' : 'a';

  const arohanam = `t,${rKey},${gKey},${mKey},${pKey},${dKey},${nKey},s,`;
  const avarohanam = `s,${nKey},${dKey},${pKey},${mKey},${gKey},${rKey},t,`;

  return {
    arohanam,
    avarohanam,
    fullNotation: `${arohanam}\n${avarohanam}`,
    swaras: `S R${raga.r} G${raga.g} M${raga.m} P D${raga.d} N${raga.n} Ṡ`
  };
}
