// kelola_soal.js
// Versi sudah disesuaikan untuk Android HalamanQuiz.java:
// field utama: kodeSoal, jenisSoal, nomorSoal, p1, q1, operator, p2, q2, jawabanBenar, opsi1, opsi2, opsi3.

const firebaseConfig = {
  apiKey: "AIzaSyBcCwKi4Pzfosamjd-GnIQD3LD_c-JiLig",
  authDomain: "appmathlyquiz-8b7f2.firebaseapp.com",
  databaseURL: "https://appmathlyquiz-8b7f2-default-rtdb.firebaseio.com",
  projectId: "appmathlyquiz-8b7f2",
  storageBucket: "appmathlyquiz-8b7f2.firebasestorage.app",
  messagingSenderId: "744552790636",
  appId: "1:744552790636:web:9712bb6080a47764093649",
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
const COLLECTION_ANDROID = "soal_quiz";
const COLLECTION_WEB_BANK = "bank_soal_web";
const COLLECTION_NAME = COLLECTION_ANDROID; // dipertahankan untuk kompatibilitas kode lama

const BANK_ANDROID = "android";
const BANK_WEB = "web";

let allSoalData = [];
let currentMode = "add";

// ========================================
// KONFIGURASI BANK SOAL
// ========================================

const KONFIG_BANK_SOAL = {
  MUDAH: {
    totalBank: 20,
    aktifQuiz: 10
  },

  SEDANG: {
    totalBank: 20,
    aktifQuiz: 10
  },

  SULIT: {
    totalBank: 10,
    aktifQuiz: 5
  }
};

// ========================================
// CEK APAKAH SOAL TERMASUK BANK QUIZ ANDROID
// ========================================

function checkAndroidQuizAktif(levelKey, nomorSoalLevel) {
  const key = normalizeLevelKey(levelKey, nomorSoalLevel);
  const config = KONFIG_BANK_SOAL[key];

  if (!config) return false;

  const nomor = Number(nomorSoalLevel) || 0;
  return nomor >= 1 && nomor <= config.totalBank;
}

function getKuotaTampilPerSesi(levelKey) {
  const key = normalizeLevelKey(levelKey);
  return KONFIG_BANK_SOAL[key]?.aktifQuiz || 0;
}


// Template bank soal Android lengkap.
// Android memiliki 100 soal lokal: 50 perkalian dan 50 pembagian.
// Pada quiz, sistem hanya mengambil sebagian secara acak sesuai level.
const DEFAULT_SOAL_BANK = [
  {
    "kodeSoal": "perkalian_1",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 1,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "perkalian_2",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 2,
    "operator": "×",
    "p1": 1,
    "q1": 3,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "perkalian_3",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 3,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "perkalian_4",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 4,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 4,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "perkalian_5",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 5,
    "operator": "×",
    "p1": 3,
    "q1": 4,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "perkalian_8",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 8,
    "operator": "×",
    "p1": 1,
    "q1": 4,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_9",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 9,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "perkalian_11",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 11,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 4
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_12",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 12,
    "operator": "×",
    "p1": 3,
    "q1": 4,
    "p2": 2,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_14",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 14,
    "operator": "×",
    "p1": 1,
    "q1": 3,
    "p2": 2,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 9
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_15",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 15,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 3,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_17",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 17,
    "operator": "×",
    "p1": 3,
    "q1": 5,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 6,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_18",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 18,
    "operator": "×",
    "p1": 4,
    "q1": 5,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_21",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 21,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 1,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 6
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_22",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 22,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 5,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 5,
      "denominator": 4
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_23",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 23,
    "operator": "×",
    "p1": 3,
    "q1": 4,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 9,
      "denominator": 4
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_24",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 24,
    "operator": "×",
    "p1": 2,
    "q1": 5,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_29",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 29,
    "operator": "×",
    "p1": 3,
    "q1": 4,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_30",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 30,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 7,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 7,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_31",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 31,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 2,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 4,
      "denominator": 15
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_33",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 33,
    "operator": "×",
    "p1": 3,
    "q1": 5,
    "p2": 4,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 4,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_34",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 34,
    "operator": "×",
    "p1": 2,
    "q1": 7,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 7
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_38",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 38,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 5,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 5,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_39",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 39,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 3,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "perkalian_50",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 50,
    "operator": "×",
    "p1": 3,
    "q1": 4,
    "p2": 2,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 10
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_1",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 1,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 4
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_2",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 2,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_3",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 3,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_7",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 7,
    "operator": "÷",
    "p1": 1,
    "q1": 4,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_8",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 8,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_9",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 9,
    "operator": "÷",
    "p1": 2,
    "q1": 5,
    "p2": 4,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_11",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 11,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 4,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_12",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 12,
    "operator": "÷",
    "p1": 3,
    "q1": 5,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 10
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_13",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 13,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 9
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_14",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 14,
    "operator": "÷",
    "p1": 1,
    "q1": 4,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 12
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_15",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 15,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 4,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 16
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_16",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 16,
    "operator": "÷",
    "p1": 2,
    "q1": 5,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 4,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_17",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 17,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 1,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 9,
      "denominator": 4
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_18",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 18,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_19",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 19,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 3,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 8,
      "denominator": 9
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_20",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 20,
    "operator": "÷",
    "p1": 3,
    "q1": 5,
    "p2": 2,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 9,
      "denominator": 10
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_21",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 21,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 5,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 10
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_22",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 22,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 6,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 9
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_23",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 23,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 3,
    "q2": 8,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "pembagian_26",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 26,
    "operator": "÷",
    "p1": 3,
    "q1": 5,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 6,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_29",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 29,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 1,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "pembagian_34",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 34,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    }
  },
  {
    "kodeSoal": "pembagian_35",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 35,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 4,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_36",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 36,
    "operator": "÷",
    "p1": 1,
    "q1": 5,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  },
  {
    "kodeSoal": "pembagian_37",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 37,
    "operator": "÷",
    "p1": 3,
    "q1": 5,
    "p2": 1,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 9,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    }
  }
];

const WEB_ONLY_SOAL_BANK = [
  {
    "kodeSoal": "pembagian_4",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 4,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_4.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_5",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 5,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 1,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_5.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_6",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 6,
    "operator": "÷",
    "p1": 3,
    "q1": 5,
    "p2": 3,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_6.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_10",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 10,
    "operator": "÷",
    "p1": 1,
    "q1": 3,
    "p2": 2,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_10.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_24",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 24,
    "operator": "÷",
    "p1": 1,
    "q1": 4,
    "p2": 1,
    "q2": 8,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_24.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_25",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 25,
    "operator": "÷",
    "p1": 2,
    "q1": 5,
    "p2": 1,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_25.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_27",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 27,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 1,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_27.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_28",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 28,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 1,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_28.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_30",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 30,
    "operator": "÷",
    "p1": 2,
    "q1": 5,
    "p2": 2,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_30.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_31",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 31,
    "operator": "÷",
    "p1": 3,
    "q1": 5,
    "p2": 3,
    "q2": 10,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_31.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_32",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 32,
    "operator": "÷",
    "p1": 1,
    "q1": 3,
    "p2": 1,
    "q2": 6,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_32.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_33",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 33,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 1,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_33.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_38",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 38,
    "operator": "÷",
    "p1": 1,
    "q1": 4,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_38.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_39",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 39,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 2,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_39.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_40",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 40,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 1,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_40.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_41",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 41,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 4
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_41.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_42",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 42,
    "operator": "÷",
    "p1": 2,
    "q1": 5,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_42.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_43",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 43,
    "operator": "÷",
    "p1": 1,
    "q1": 3,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 6
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_43.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_44",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 44,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_44.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_45",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 45,
    "operator": "÷",
    "p1": 2,
    "q1": 3,
    "p2": 3,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 8,
      "denominator": 9
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_45.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_46",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 46,
    "operator": "÷",
    "p1": 3,
    "q1": 5,
    "p2": 5,
    "q2": 6,
    "jawabanBenar": {
      "numerator": 18,
      "denominator": 25
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_46.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_47",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 47,
    "operator": "÷",
    "p1": 1,
    "q1": 4,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_47.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_48",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 48,
    "operator": "÷",
    "p1": 2,
    "q1": 5,
    "p2": 1,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_48.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_49",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 49,
    "operator": "÷",
    "p1": 3,
    "q1": 4,
    "p2": 1,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/pembagian_49.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "pembagian_50",
    "jenisKey": "pembagian",
    "jenisSoal": "Pembagian Pecahan",
    "nomorSoal": 50,
    "operator": "÷",
    "p1": 1,
    "q1": 2,
    "p2": 3,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/pembagian_50.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_6",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 6,
    "operator": "×",
    "p1": 2,
    "q1": 5,
    "p2": 5,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/perkalian_6.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_7",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 7,
    "operator": "×",
    "p1": 3,
    "q1": 5,
    "p2": 5,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/perkalian_7.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_10",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 10,
    "operator": "×",
    "p1": 1,
    "q1": 3,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_10.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_13",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 13,
    "operator": "×",
    "p1": 2,
    "q1": 5,
    "p2": 5,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_13.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_16",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 16,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 1,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_16.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_19",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 19,
    "operator": "×",
    "p1": 1,
    "q1": 6,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_19.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_20",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 20,
    "operator": "×",
    "p1": 3,
    "q1": 7,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 6,
      "denominator": 7
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_20.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_25",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 25,
    "operator": "×",
    "p1": 1,
    "q1": 3,
    "p2": 3,
    "q2": 5,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_25.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_26",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 26,
    "operator": "×",
    "p1": 2,
    "q1": 7,
    "p2": 7,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/perkalian_26.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_27",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 27,
    "operator": "×",
    "p1": 3,
    "q1": 8,
    "p2": 4,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/perkalian_27.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_28",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 28,
    "operator": "×",
    "p1": 4,
    "q1": 5,
    "p2": 5,
    "q2": 8,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_28.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_32",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 32,
    "operator": "×",
    "p1": 1,
    "q1": 4,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_32.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_35",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 35,
    "operator": "×",
    "p1": 1,
    "q1": 3,
    "p2": 4,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 4,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_35.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_36",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 36,
    "operator": "×",
    "p1": 3,
    "q1": 4,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/perkalian_36.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_37",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 37,
    "operator": "×",
    "p1": 2,
    "q1": 5,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 6,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_37.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_40",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 40,
    "operator": "×",
    "p1": 3,
    "q1": 7,
    "p2": 7,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 1
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_40.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_41",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 41,
    "operator": "×",
    "p1": 1,
    "q1": 6,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_41.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_42",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 42,
    "operator": "×",
    "p1": 2,
    "q1": 5,
    "p2": 5,
    "q2": 6,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_42.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_43",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 43,
    "operator": "×",
    "p1": 3,
    "q1": 8,
    "p2": 4,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 1,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_43.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_44",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 44,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 3,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 2
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 8
    },
    "gambarSoal": "bank_soal_web/perkalian_44.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_45",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 45,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 1,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 2,
      "denominator": 3
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_45.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_46",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 46,
    "operator": "×",
    "p1": 1,
    "q1": 4,
    "p2": 3,
    "q2": 2,
    "jawabanBenar": {
      "numerator": 3,
      "denominator": 8
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_46.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_47",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 47,
    "operator": "×",
    "p1": 3,
    "q1": 5,
    "p2": 2,
    "q2": 1,
    "jawabanBenar": {
      "numerator": 6,
      "denominator": 5
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_47.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_48",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 48,
    "operator": "×",
    "p1": 2,
    "q1": 3,
    "p2": 5,
    "q2": 4,
    "jawabanBenar": {
      "numerator": 5,
      "denominator": 6
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_48.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  },
  {
    "kodeSoal": "perkalian_49",
    "jenisKey": "perkalian",
    "jenisSoal": "Perkalian Pecahan",
    "nomorSoal": 49,
    "operator": "×",
    "p1": 1,
    "q1": 2,
    "p2": 7,
    "q2": 3,
    "jawabanBenar": {
      "numerator": 7,
      "denominator": 6
    },
    "opsi1": {
      "numerator": 1,
      "denominator": 1
    },
    "opsi2": {
      "numerator": 2,
      "denominator": 1
    },
    "opsi3": {
      "numerator": 3,
      "denominator": 2
    },
    "gambarSoal": "bank_soal_web/perkalian_49.jpg",
    "gambarUrl": "",
    "bankKey": "web",
    "androidQuizAktif": false,
    "sumber": "zip_web_only"
  }
];

const ANDROID_FULL_SOAL_BANK = [
  ...DEFAULT_SOAL_BANK,
  ...WEB_ONLY_SOAL_BANK,
].map((item) => ({
  ...item,
  bankKey: BANK_ANDROID,
  bankTarget: BANK_ANDROID,
  sourceCollection: COLLECTION_ANDROID,
  androidQuizAktif: true,
  sumber: "android_full_bank",
}));

function getEl(id) {
  return document.getElementById(id);
}

function setValue(id, value) {
  const el = getEl(id);
  if (el) el.value = value ?? "";
}

function getValue(id) {
  const el = getEl(id);
  return el ? el.value.trim() : "";
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeJsString(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("'", "\\'")
    .replaceAll('"', '\\"')
    .replaceAll("\n", "\\n")
    .replaceAll("\r", "\\r");
}

function getCollectionByBank(bankKey) {
  return bankKey === BANK_WEB ? COLLECTION_WEB_BANK : COLLECTION_ANDROID;
}

function getBankKeyByCollection(collectionName) {
  return collectionName === COLLECTION_WEB_BANK ? BANK_WEB : BANK_ANDROID;
}

function getBankKey(soal) {
  if (soal.bankKey === BANK_WEB || soal.bankTarget === BANK_WEB) return BANK_WEB;
  if (soal.sourceCollection === COLLECTION_WEB_BANK) return BANK_WEB;
  return BANK_ANDROID;
}

function getBankLabel(soal) {
  return getBankKey(soal) === BANK_WEB ? "Salinan Bank Web" : "Bank Soal Android";
}

function getBankBadgeClass(soal) {
  return getBankKey(soal) === BANK_WEB ? "bank-badge bank-web" : "bank-badge bank-android";
}

function makeRowKey(sourceCollection, docId) {
  return `${sourceCollection || COLLECTION_ANDROID}::${docId}`;
}

function getRowKey(soal) {
  return makeRowKey(soal.sourceCollection || getCollectionByBank(getBankKey(soal)), soal.id);
}

function findSoalByRowKey(rowKey) {
  return allSoalData.find((item) => getRowKey(item) === rowKey || item.id === rowKey);
}

function sortSoalData(data) {
  return [...data].sort((a, b) => {
    const bankA = getBankKey(a) === BANK_ANDROID ? 0 : 1;
    const bankB = getBankKey(b) === BANK_ANDROID ? 0 : 1;
    if (bankA !== bankB) return bankA - bankB;

    const kodeA = getKodeSoal(a);
    const kodeB = getKodeSoal(b);
    return kodeA.localeCompare(kodeB, "id", { numeric: true }) ||
      (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0);
  });
}

function getSelectedBankFilter() {
  const filterBank = getEl("filterBank");
  return filterBank ? filterBank.value : "all";
}

function getSelectedJenisFilter() {
  const filterJenis = getEl("filterJenis");
  return filterJenis ? filterJenis.value : "all";
}

function getSelectedLevelFilter() {
  const filterLevel = getEl("filterLevel");
  return filterLevel ? filterLevel.value : "all";
}

function normalizeLevelKey(value, nomorSoal) {
  const text = String(value || "").trim().toUpperCase();
  if (text === "MUDAH" || text === "SEDANG" || text === "SULIT") return text;
  return getLevelByNomorSoal(nomorSoal);
}

function getLevelByNomorSoal(nomorSoal) {
  const n = Number(nomorSoal) || 1;
  if (n <= 20) return "MUDAH";
  if (n <= 40) return "SEDANG";
  return "SULIT";
}

function getLevelLabel(levelKey) {
  const key = normalizeLevelKey(levelKey);
  if (key === "SEDANG") return "Sedang";
  if (key === "SULIT") return "Sulit";
  return "Mudah";
}

function getLevelBadgeClass(levelKey) {
  const key = normalizeLevelKey(levelKey);
  if (key === "SEDANG") return "bank-badge bank-web";
  if (key === "SULIT") return "bank-badge bank-android";
  return "bank-badge";
}

function getFormBankTarget() {
  return BANK_ANDROID;
}

function filterAndRenderData() {
  const searchInput = getEl("searchInput");
  const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const selectedBank = getSelectedBankFilter();
  const selectedJenis = getSelectedJenisFilter();
  const selectedLevel = getSelectedLevelFilter();

  const filtered = allSoalData.filter((soal) => {
    const bankKey = getBankKey(soal);
    const parts = getQuestionParts(soal);
    const jenisKey = normalizeJenisKey(soal.jenisKey || soal.jenisSoal || parts.operator || getKodeSoal(soal));
    const levelKey = normalizeLevelKey(soal.levelKey, soal.nomorSoal);

    if (selectedBank !== "all" && bankKey !== selectedBank) return false;
    if (selectedJenis !== "all" && jenisKey !== selectedJenis) return false;
    if (selectedLevel !== "all" && levelKey !== selectedLevel) return false;

    if (!keyword) return true;

    return (
      String(soal.id || "").toLowerCase().includes(keyword) ||
      String(getKodeSoal(soal) || "").toLowerCase().includes(keyword) ||
      String(soal.jenisSoal || "").toLowerCase().includes(keyword) ||
      String(getLevelLabel(soal.levelKey) || "").toLowerCase().includes(keyword) ||
      String(getBankLabel(soal) || "").toLowerCase().includes(keyword) ||
      String(formatQuestion(soal) || "").toLowerCase().includes(keyword) ||
      String(formatFraction(soal.jawabanBenar)).toLowerCase().includes(keyword) ||
      String(formatFraction(soal.opsi1)).toLowerCase().includes(keyword) ||
      String(formatFraction(soal.opsi2)).toLowerCase().includes(keyword) ||
      String(formatFraction(soal.opsi3)).toLowerCase().includes(keyword)
    );
  });

  renderTable(sortSoalData(filtered));
}

function normalizeJenisKey(value) {
  const text = String(value || "").toLowerCase();
  if (text.includes("bagi") || text.includes("pembagian") || text.includes("÷")) return "pembagian";
  return "perkalian";
}

function getJenisLabel(jenisKey) {
  return jenisKey === "pembagian" ? "Pembagian Pecahan" : "Perkalian Pecahan";
}

function getOperatorByJenis(jenisKey) {
  return jenisKey === "pembagian" ? "÷" : "×";
}

function makeKodeSoal(jenisKey, nomorSoal) {
  if (!jenisKey || !nomorSoal) return "";
  return `${jenisKey}_${Number(nomorSoal)}`;
}

function isFractionObject(value) {
  return (
    value &&
    typeof value === "object" &&
    ("numerator" in value || "pembilang" in value || "num" in value) &&
    ("denominator" in value || "penyebut" in value || "den" in value)
  );
}

function parseFraction(value) {
  if (value === null || value === undefined || value === "") {
    return { num: "", den: "" };
  }

  if (isFractionObject(value)) {
    return {
      num: value.numerator ?? value.pembilang ?? value.num ?? "",
      den: value.denominator ?? value.penyebut ?? value.den ?? "",
    };
  }

  if (typeof value === "string" && value.includes("/")) {
    const parts = value.split("/");
    return { num: parts[0]?.trim() ?? "", den: parts[1]?.trim() ?? "" };
  }

  return { num: value, den: 1 };
}

function buildFraction(numValue, denValue) {
  return {
    numerator: Number(numValue),
    denominator: Number(denValue),
  };
}

function formatFraction(value) {
  const parsed = parseFraction(value);
  if (parsed.num === "" || parsed.den === "") return "-";
  return Number(parsed.den) === 1 ? String(parsed.num) : `${parsed.num}/${parsed.den}`;
}

function fractionText(num, den) {
  if (num === "" || den === "") return "-";
  return Number(den) === 1 ? String(num) : `${num}/${den}`;
}

function showPageInfo(message, type = "success") {
  const alertContainer = getEl("alertContainer");
  if (!alertContainer) return;

  const alertClass = type === "danger" ? "alert-danger" : "alert-success";
  alertContainer.innerHTML = `
    <div class="alert ${alertClass} alert-dismissible fade show mb-0" role="alert">
      ${escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
    </div>
  `;
  alertContainer.style.display = "block";
  alertContainer.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getKodeSoal(soal) {
  const direct = soal.kodeSoal || soal.kode || soal.idSoal || "";
  if (direct) return direct;

  const id = soal.id || "";
  if (/^(perkalian|pembagian)_\d+$/i.test(id)) return id.toLowerCase();

  const jenisKey = normalizeJenisKey(soal.jenisKey || soal.jenisSoal || soal.operator || soal.soalTeks);
  const nomorSoal = soal.nomorSoal || soal.nomor || "";
  return nomorSoal ? makeKodeSoal(jenisKey, nomorSoal) : "";
}

function getQuestionParts(soal) {
  const nested = soal.soal && typeof soal.soal === "object" ? soal.soal : {};

  return {
    p1: soal.p1 ?? soal.pembilang1 ?? nested.p1 ?? nested.pembilang1 ?? "",
    q1: soal.q1 ?? soal.penyebut1 ?? nested.q1 ?? nested.penyebut1 ?? "",
    operator: soal.operator ?? nested.operator ?? getOperatorByJenis(normalizeJenisKey(soal.jenisKey || soal.jenisSoal || soal.soalTeks)),
    p2: soal.p2 ?? soal.pembilang2 ?? nested.p2 ?? nested.pembilang2 ?? "",
    q2: soal.q2 ?? soal.penyebut2 ?? nested.q2 ?? nested.penyebut2 ?? "",
  };
}

function formatQuestion(soal) {
  const parts = getQuestionParts(soal);
  if (parts.p1 !== "" && parts.q1 !== "" && parts.p2 !== "" && parts.q2 !== "") {
    return `${fractionText(parts.p1, parts.q1)} ${parts.operator} ${fractionText(parts.p2, parts.q2)}`;
  }

  return soal.soalTeks || soal.soal || soal.pertanyaan || "Belum ada data soal";
}

function validateNumber(value, label) {
  const text = String(value).trim();
  if (!text) {
    alert(`${label} harus diisi.`);
    return false;
  }
  if (Number.isNaN(Number(text))) {
    alert(`${label} harus berupa angka.`);
    return false;
  }
  return true;
}

function validateFraction(numValue, denValue, label) {
  if (!validateNumber(numValue, `${label} pembilang`)) return false;
  if (!validateNumber(denValue, `${label} penyebut`)) return false;
  if (Number(denValue) === 0) {
    alert(`${label} tidak boleh memiliki penyebut 0.`);
    return false;
  }
  return true;
}

function updateKodePreview() {
  const bankKey = getFormBankTarget();
  const jenisKey = getValue("jenisSoal");
  const nomorSoal = getValue("nomorSoal");
  const kode = makeKodeSoal(jenisKey, nomorSoal);

  setValue("operator", getOperatorByJenis(jenisKey));
  setValue("kodeSoal", kode);
}

function showForm(mode = "add") {
  currentMode = mode;
  const formCard = getEl("formSoalCard");
  const formTitle = getEl("formTitle");
  const saveBtn = getEl("saveBtn");

  if (formCard) {
    formCard.style.display = "block";
    formCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (formTitle) formTitle.textContent = mode === "edit" ? "✏️ Edit Soal" : "➕ Tambah Soal Baru";
  if (saveBtn) saveBtn.textContent = mode === "edit" ? "💾 Simpan Perubahan" : "💾 Simpan Soal";
}

function hideForm() {
  const formCard = getEl("formSoalCard");
  if (formCard) formCard.style.display = "none";
}

function resetForm() {
  setValue("docId", "");
  setValue("sourceCollection", COLLECTION_ANDROID);
  setValue("bankTarget", BANK_ANDROID);
  setValue("jenisSoal", "perkalian");
  setValue("nomorSoal", "");
  setValue("kodeSoal", "");
  setValue("levelKey", "MUDAH");
  setValue("p1", "");
  setValue("q1", "");
  setValue("operator", "×");
  setValue("p2", "");
  setValue("q2", "");
  setValue("jawabanBenarNum", "");
  setValue("jawabanBenarDen", "");
  setValue("opsi1Num", "");
  setValue("opsi1Den", "");
  setValue("opsi2Num", "");
  setValue("opsi2Den", "");
  setValue("opsi3Num", "");
  setValue("opsi3Den", "");
}

function openAddForm() {
  resetForm();
  showForm("add");
}

function openEditForm(rowKey) {
  const soal = findSoalByRowKey(rowKey);
  if (!soal) {
    alert("Soal tidak ditemukan.");
    return;
  }

  const kodeSoal = getKodeSoal(soal);
  const parts = getQuestionParts(soal);
  const jenisKey = normalizeJenisKey(soal.jenisKey || soal.jenisSoal || parts.operator || kodeSoal);

  const jawaban = parseFraction(soal.jawabanBenar);
  const opsi1 = parseFraction(soal.opsi1);
  const opsi2 = parseFraction(soal.opsi2);
  const opsi3 = parseFraction(soal.opsi3);

  setValue("docId", soal.id);
  setValue("sourceCollection", soal.sourceCollection || getCollectionByBank(getBankKey(soal)));
  setValue("bankTarget", getBankKey(soal));
  setValue("jenisSoal", jenisKey);
  setValue("nomorSoal", soal.nomorSoal || soal.nomor || (kodeSoal.split("_")[1] || ""));
  setValue("kodeSoal", kodeSoal);
  setValue("levelKey", normalizeLevelKey(soal.levelKey, soal.nomorSoal));
  setValue("p1", parts.p1);
  setValue("q1", parts.q1);
  setValue("operator", parts.operator || getOperatorByJenis(jenisKey));
  setValue("p2", parts.p2);
  setValue("q2", parts.q2);

  setValue("jawabanBenarNum", jawaban.num);
  setValue("jawabanBenarDen", jawaban.den);
  setValue("opsi1Num", opsi1.num);
  setValue("opsi1Den", opsi1.den);
  setValue("opsi2Num", opsi2.num);
  setValue("opsi2Den", opsi2.den);
  setValue("opsi3Num", opsi3.num);
  setValue("opsi3Den", opsi3.den);

  showForm("edit");
}

async function fetchSoalData() {
  const loadingMsg = getEl("loadingMsg");
  const emptyMsg = getEl("emptyMsg");
  const table = getEl("soalTable");

  if (loadingMsg) {
    loadingMsg.style.display = "block";
    loadingMsg.textContent = "⏳ Memuat 100 bank soal Android dari Firebase...";
  }
  if (emptyMsg) emptyMsg.style.display = "none";
  if (table) table.style.display = "none";

  try {
    const androidSnapshot = await db.collection(COLLECTION_ANDROID).get();

    allSoalData = [];

    androidSnapshot.forEach((doc) => {
      allSoalData.push({
        id: doc.id,
        ...doc.data(),
        sourceCollection: COLLECTION_ANDROID,
        bankKey: BANK_ANDROID,
        bankTarget: BANK_ANDROID,
        androidQuizAktif: true,
      });
    });

    allSoalData = sortSoalData(allSoalData);
    filterAndRenderData();
    if (loadingMsg) loadingMsg.style.display = "none";
  } catch (error) {
    console.error(error);
    if (loadingMsg) loadingMsg.textContent = "❌ Gagal memuat data: " + error.message;
  }
}

function renderTable(data) {
  const soalList = getEl("soalList");
  const table = getEl("soalTable");
  const emptyMsg = getEl("emptyMsg");

  if (!soalList || !table) return;
  soalList.innerHTML = "";

  if (!data.length) {
    table.style.display = "none";
    if (emptyMsg) emptyMsg.style.display = "block";
    return;
  }

  table.style.display = "table";
  if (emptyMsg) emptyMsg.style.display = "none";

  data.forEach((soal, index) => {
    const row = document.createElement("tr");
    const rowKeyJs = escapeJsString(getRowKey(soal));
    const kodeSoal = getKodeSoal(soal);
    const parts = getQuestionParts(soal);
    const jenisKey = normalizeJenisKey(soal.jenisKey || soal.jenisSoal || parts.operator || kodeSoal);
    const levelKey = normalizeLevelKey(soal.levelKey, soal.nomorSoal);

    row.innerHTML = `
      <td>${index + 1}</td>
      <td>
        <strong>${escapeHtml(kodeSoal || "Belum ada kode")}</strong><br>
        <small class="text-muted">Doc: ${escapeHtml(soal.id)}</small>
        ${soal.gambarSoal ? `<br><small class="text-muted">Gambar: ${escapeHtml(soal.gambarSoal)}</small>` : ""}
      </td>
      <td>${escapeHtml(getJenisLabel(jenisKey))}</td>
      <td><span class="${getLevelBadgeClass(levelKey)}">${escapeHtml(getLevelLabel(levelKey))}</span></td>
      <td><span class="question-chip">${escapeHtml(formatQuestion(soal))}</span></td>
      <td>${escapeHtml(formatFraction(soal.jawabanBenar))}</td>
      <td>${escapeHtml(formatFraction(soal.opsi1))}</td>
      <td>${escapeHtml(formatFraction(soal.opsi2))}</td>
      <td>${escapeHtml(formatFraction(soal.opsi3))}</td>
      <td class="text-nowrap">
        <button class="btn-edit" type="button" onclick="openEditForm('${rowKeyJs}')">✏️ Edit</button>
        <button class="btn-delete" type="button" onclick="deleteSoal('${rowKeyJs}', this)">🗑 Hapus</button>
      </td>
    `;

    soalList.appendChild(row);
  });
}

function collectFormData() {
  const bankKey = getFormBankTarget();
  const jenisKey = getValue("jenisSoal");
  const nomorSoal = getValue("nomorSoal");
  const kodeSoal = makeKodeSoal(jenisKey, nomorSoal);
  const operator = getOperatorByJenis(jenisKey);
  const levelKey = normalizeLevelKey(getValue("levelKey"), nomorSoal);

  const p1 = getValue("p1");
  const q1 = getValue("q1");
  const p2 = getValue("p2");
  const q2 = getValue("q2");

  const jawabanBenarNum = getValue("jawabanBenarNum");
  const jawabanBenarDen = getValue("jawabanBenarDen");
  const opsi1Num = getValue("opsi1Num");
  const opsi1Den = getValue("opsi1Den");
  const opsi2Num = getValue("opsi2Num");
  const opsi2Den = getValue("opsi2Den");
  const opsi3Num = getValue("opsi3Num");
  const opsi3Den = getValue("opsi3Den");

  if (!nomorSoal || Number(nomorSoal) < 1 || Number(nomorSoal) > 50) {
    alert("Nomor soal harus diisi angka 1 sampai 50.");
    return null;
  }

  if (!validateNumber(p1, "Pembilang pecahan pertama")) return null;
  if (!validateNumber(q1, "Penyebut pecahan pertama")) return null;
  if (!validateNumber(p2, "Pembilang pecahan kedua")) return null;
  if (!validateNumber(q2, "Penyebut pecahan kedua")) return null;
  if (Number(q1) === 0 || Number(q2) === 0) {
    alert("Penyebut soal tidak boleh 0.");
    return null;
  }

  if (!validateFraction(jawabanBenarNum, jawabanBenarDen, "Jawaban benar")) return null;
  if (!validateFraction(opsi1Num, opsi1Den, "Opsi 1")) return null;
  if (!validateFraction(opsi2Num, opsi2Den, "Opsi 2")) return null;
  if (!validateFraction(opsi3Num, opsi3Den, "Opsi 3")) return null;

  const soalTeks = `${fractionText(p1, q1)} ${operator} ${fractionText(p2, q2)}`;

  return {
    kodeSoal,
    bankKey,
    bankTarget: bankKey,
    sourceCollection: getCollectionByBank(bankKey),
    androidQuizAktif: bankKey === BANK_ANDROID,
    jenisKey,
    jenisSoal: getJenisLabel(jenisKey),
    nomorSoal: Number(nomorSoal),
    levelKey,
    levelLabel: getLevelLabel(levelKey),
    p1: Number(p1),
    q1: Number(q1),
    operator,
    p2: Number(p2),
    q2: Number(q2),
    soal: {
      p1: Number(p1),
      q1: Number(q1),
      operator,
      p2: Number(p2),
      q2: Number(q2),
    },
    soalTeks,
    jawabanBenar: buildFraction(jawabanBenarNum, jawabanBenarDen),
    opsi1: buildFraction(opsi1Num, opsi1Den),
    opsi2: buildFraction(opsi2Num, opsi2Den),
    opsi3: buildFraction(opsi3Num, opsi3Den),
    gambarSoal: "",
    gambarUrl: "",
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  };
}

async function saveSoal() {
  const saveBtn = getEl("saveBtn");
  const oldDocId = getValue("docId");
  const oldCollection = getValue("sourceCollection") || COLLECTION_ANDROID;
  const dataSoal = collectFormData();
  if (!dataSoal) return;

  const targetCollection = COLLECTION_ANDROID;
  const oldSoal = oldDocId ? findSoalByRowKey(makeRowKey(oldCollection, oldDocId)) : null;

  if (oldSoal && oldSoal.gambarSoal && !dataSoal.gambarSoal) {
    dataSoal.gambarSoal = oldSoal.gambarSoal;
  }
  if (oldSoal && oldSoal.gambarUrl && !dataSoal.gambarUrl) {
    dataSoal.gambarUrl = oldSoal.gambarUrl;
  }

  try {
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = currentMode === "edit" ? "Menyimpan perubahan..." : "Menyimpan...";
    }

    if (!oldDocId) {
      dataSoal.createdAt = firebase.firestore.FieldValue.serverTimestamp();
    }

    await db.collection(targetCollection).doc(dataSoal.kodeSoal).set({
      ...dataSoal,
      sourceCollection: targetCollection,
    }, { merge: true });

    // Kalau dokumen lama pindah kode atau pindah bank/collection, hapus dokumen lama agar tidak dobel.
    if (oldDocId && (oldDocId !== dataSoal.kodeSoal || oldCollection !== targetCollection)) {
      await db.collection(oldCollection).doc(oldDocId).delete();
    }

    const isEditMode = currentMode === "edit";
    alert(isEditMode ? "✅ Soal berhasil diperbarui." : "✅ Soal berhasil ditambahkan.");
    resetForm();
    hideForm();
    await fetchSoalData();
    showPageInfo(isEditMode ? "Data Berhasil Diperbarui" : "Data Berhasil Ditambahkan");
  } catch (error) {
    console.error(error);
    alert("❌ Gagal menyimpan soal: " + error.message);
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = currentMode === "edit" ? "💾 Simpan Perubahan" : "💾 Simpan Soal";
    }
  }
}

async function deleteSoal(rowKey, btn) {
  const soal = findSoalByRowKey(rowKey);
  if (!soal) {
    alert("Soal tidak ditemukan.");
    return;
  }

  const sourceCollection = COLLECTION_ANDROID;
  const yakin = confirm(`Yakin ingin menghapus soal ini dari Bank Soal Android?
Doc ID: ${soal.id}`);
  if (!yakin) return;

  try {
    if (btn) btn.disabled = true;
    await db.collection(sourceCollection).doc(soal.id).delete();
    allSoalData = allSoalData.filter((item) => getRowKey(item) !== getRowKey(soal));
    filterAndRenderData();
    alert("✅ Soal berhasil dihapus.");
  } catch (error) {
    console.error(error);
    alert("❌ Gagal menghapus soal: " + error.message);
    if (btn) btn.disabled = false;
  }
}

async function syncDefault50Soal() {
  const btn = getEl("btnSyncDefault");
  const yakin = confirm("Sinkronkan bank soal Android lengkap 100 soal ke koleksi soal_quiz? Data dengan kode yang sama akan dilengkapi/diperbarui. Android tetap hanya menampilkan 10/10/5 soal per level secara acak.");
  if (!yakin) return;

  try {
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Menyinkronkan...";
    }

    const batch = db.batch();
    ANDROID_FULL_SOAL_BANK.forEach((item) => {
      const ref = db.collection(COLLECTION_ANDROID).doc(item.kodeSoal);
      batch.set(ref, {
        ...item,
        soal: {
          p1: item.p1,
          q1: item.q1,
          operator: item.operator,
          p2: item.p2,
          q2: item.q2,
        },
        soalTeks: `${fractionText(item.p1, item.q1)} ${item.operator} ${fractionText(item.p2, item.q2)}`,
        gambarSoal: "",
        gambarUrl: "",
        bankKey: BANK_ANDROID,
        bankTarget: BANK_ANDROID,
        sourceCollection: COLLECTION_ANDROID,
        androidQuizAktif: true,
        levelKey: normalizeLevelKey(item.levelKey, item.nomorSoal),
        levelLabel: getLevelLabel(normalizeLevelKey(item.levelKey, item.nomorSoal)),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    });

    await batch.commit();
    alert("✅ Bank soal Android lengkap berhasil disinkronkan ke Firebase: 50 perkalian + 50 pembagian.");
    await fetchSoalData();
  } catch (error) {
    console.error(error);
    alert("❌ Gagal sinkron 100 soal Android: " + error.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "🔄 Sinkronkan Bank Soal Android (100 Soal)";
    }
  }
}

function setupSearch() {
  const searchInput = getEl("searchInput");
  const filterJenis = getEl("filterJenis");
  const filterLevel = getEl("filterLevel");

  if (searchInput) searchInput.addEventListener("input", filterAndRenderData);
  if (filterJenis) filterJenis.addEventListener("change", filterAndRenderData);
  if (filterLevel) filterLevel.addEventListener("change", filterAndRenderData);
}

function setupLogout() {
  const sidebarLogout = getEl("sidebarLogout");
  if (!sidebarLogout) return;

  sidebarLogout.addEventListener("click", function (e) {
    e.preventDefault();
    const modalEl = getEl("logoutModal");
    if (modalEl && window.bootstrap) {
      new bootstrap.Modal(modalEl).show();
    } else if (confirm("Yakin ingin logout?")) {
      window.location.href = "login.html";
    }
  });
}

async function prosesLogout() {
  try {
    if (window.firebase && firebase.auth) {
      await firebase.auth().signOut();
    }
  } catch (error) {
    console.warn("Logout Firebase Auth dilewati:", error.message);
  } finally {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = "login.html";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const btnTambahSoal = getEl("btnTambahSoal");
  const btnTutupForm = getEl("btnTutupForm");
  const btnResetForm = getEl("btnResetForm");
  const saveBtn = getEl("saveBtn");
  const btnSyncDefault = getEl("btnSyncDefault");
  const jenisSoal = getEl("jenisSoal");
  const nomorSoal = getEl("nomorSoal");
  const confirmLogoutBtn = getEl("confirmLogoutBtn");

  if (btnTambahSoal) btnTambahSoal.addEventListener("click", openAddForm);
  if (btnTutupForm) btnTutupForm.addEventListener("click", hideForm);
  if (btnResetForm) btnResetForm.addEventListener("click", function () { resetForm(); hideForm(); });
  if (saveBtn) saveBtn.addEventListener("click", saveSoal);
  if (btnSyncDefault) btnSyncDefault.addEventListener("click", syncDefault50Soal);
  if (jenisSoal) jenisSoal.addEventListener("change", updateKodePreview);
  if (nomorSoal) nomorSoal.addEventListener("input", updateKodePreview);
  if (confirmLogoutBtn) confirmLogoutBtn.addEventListener("click", prosesLogout);

  setupSearch();
  setupLogout();
  fetchSoalData();
});
