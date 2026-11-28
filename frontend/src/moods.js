export const MOODS = {
  happy:   { emoji: '😊', label: 'Heureuse' },
  calm:    { emoji: '😌', label: 'Calme' },
  excited: { emoji: '🤩', label: 'Enthousiaste' },
  loved:   { emoji: '🥰', label: 'Aimée' },
  tired:   { emoji: '😴', label: 'Fatiguée' },
  sad:     { emoji: '😢', label: 'Triste' },
  anxious: { emoji: '😰', label: 'Anxieuse' },
  angry:   { emoji: '😠', label: 'En colère' },
};

export const todayISO = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local

export function prettyDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

export const NOTE_COLORS = ['#FFF4E0', '#FFD9E2', '#EBDCFF', '#D9F0E3', '#DDEBFF', '#FFE9D2'];
