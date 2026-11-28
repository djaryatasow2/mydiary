// Récitateurs disponibles sur EveryAyah (dossier Alafasy_128kbps, etc.).
// L'URL d'un verset est : {dossier}/{sourate sur 3 chiffres}{verset sur 3 chiffres}.mp3
export const QURAN_RECITERS = [
  { id: 'alafasy', name: 'Mishary Rashid Alafasy', folder: 'Alafasy_128kbps' },
  { id: 'sudais', name: 'Abdurrahman As-Sudais', folder: 'Abdurrahmaan_As-Sudais_192kbps' },
  { id: 'shuraym', name: 'Saoud Ash-Shuraym', folder: 'Saood_ash-Shuraym_128kbps' },
  { id: 'muaiqly', name: 'Maher Al-Muaiqly', folder: 'MaherAlMuaiqly128kbps' },
  { id: 'husary', name: 'Mahmoud Khalil Al-Husary', folder: 'Husary_128kbps' },
  { id: 'minshawi', name: 'Mohamed Siddiq El-Minshawi', folder: 'Minshawy_Murattal_128kbps' },
  { id: 'shaatree', name: 'Abu Bakr Ash-Shaatree', folder: 'Abu_Bakr_Ash-Shaatree_128kbps' },
  { id: 'abdulbasit', name: 'Abdul Basit Abdus-Samad (Murattal)', folder: 'Abdul_Basit_Murattal_192kbps' },
  { id: 'hudhaify', name: 'Ali Al-Hudhaify', folder: 'Hudhaify_128kbps' },
  { id: 'ayyoub', name: 'Muhammad Ayyub', folder: 'Muhammad_Ayyoub_128kbps' },
  { id: 'dussary', name: 'Yasser Ad-Dussary', folder: 'Yasser_Ad-Dussary_128kbps' },
  { id: 'fares', name: 'Fares Abbad', folder: 'Fares_Abbad_64kbps' },
  { id: 'qatami', name: 'Nasser Al-Qatami', folder: 'Nasser_Alqatami_128kbps' },
  { id: 'ghamdi', name: 'Saad Al-Ghamdi', folder: 'Ghamadi_40kbps' },
  { id: 'rifai', name: 'Hani Ar-Rifai', folder: 'Hani_Rifai_192kbps' },
  { id: 'bukhatir', name: 'Salah Bukhatir', folder: 'Salaah_AbdulRahman_Bukhatir_128kbps' },
  { id: 'qasim', name: 'Muhsin Al-Qasim', folder: 'Muhsin_Al_Qasim_192kbps' },
  { id: 'jibreel', name: 'Muhammad Jibreel', folder: 'Muhammad_Jibreel_128kbps' },
  { id: 'abdulbasit-mujawwad', name: 'Abdul Basit (Mujawwad)', folder: 'Abdul_Basit_Mujawwad_128kbps' },
  { id: 'minshawi-mujawwad', name: 'El-Minshawi (Mujawwad)', folder: 'Minshawy_Mujawwad_192kbps' },
];

export function getReciter(id) {
  return QURAN_RECITERS.find((reciter) => reciter.id === id) || QURAN_RECITERS[0];
}

export function reciterAudioUrl(reciter, surahNumber, ayahNumber) {
  const surah = String(surahNumber).padStart(3, '0');
  const ayah = String(ayahNumber).padStart(3, '0');
  return `https://everyayah.com/data/${reciter.folder}/${surah}${ayah}.mp3`;
}
