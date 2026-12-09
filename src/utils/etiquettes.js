export const STATUTS_ORDRE = ['OUVERT', 'ASSIGNE', 'EN_COURS', 'RESOLU', 'FERME'];

export const LIBELLES_STATUT = {
  OUVERT: 'Ouvert',
  ASSIGNE: 'Assigné',
  EN_COURS: 'En cours',
  RESOLU: 'Résolu',
  FERME: 'Fermé',
};

export const STYLES_STATUT = {
  OUVERT: 'bg-sky-50 text-sky-800 border-sky-200',
  ASSIGNE: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  EN_COURS: 'bg-amber-50 text-amber-800 border-amber-200',
  RESOLU: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  FERME: 'bg-stone-100 text-stone-600 border-stone-200',
};

export const LIBELLES_PRIORITE = {
  HAUTE: 'Haute',
  MOYENNE: 'Moyenne',
  BASSE: 'Basse',
};

export const STYLES_PRIORITE = {
  HAUTE: 'bg-red-50 text-red-700 border-red-200',
  MOYENNE: 'bg-amber-50 text-amber-800 border-amber-200',
  BASSE: 'bg-stone-100 text-stone-700 border-stone-200',
};

export const LIBELLES_ETAT_POSTE = {
  FONCTIONNEL: 'Fonctionnel',
  HORS_SERVICE: 'Hors service',
};

export const STYLES_ETAT_POSTE = {
  FONCTIONNEL: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  HORS_SERVICE: 'bg-red-50 text-red-700 border-red-200',
};

export function formaterDate(valeur) {
  if (!valeur) return '—';
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('fr-CA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
