const STATUTS_RESOLUS = new Set(['RESOLU', 'FERME']);

function cleId(id) {
  const nombre = Number(id);
  return Number.isNaN(nombre) ? id : nombre;
}

function estResolu(incident) {
  return STATUTS_RESOLUS.has(incident?.statut);
}

function dateFin(incident) {
  return incident?.dateResolution || incident?.dateFermeture || incident?.dateCloture || null;
}

/** Durée entre le signalement et la clôture, ou null si elle ne peut pas être calculée. */
export function dureeResolutionMs(incident) {
  if (!estResolu(incident)) return null;
  const finBrute = dateFin(incident);
  if (!finBrute || !incident.dateSignalement) return null;

  const debut = new Date(incident.dateSignalement).getTime();
  const fin = new Date(finBrute).getTime();
  if (Number.isNaN(debut) || Number.isNaN(fin) || fin < debut) return null;
  return fin - debut;
}

function formaterQuantite(valeur, singulier, pluriel) {
  const texte = String(valeur).replace('.', ',');
  return `${texte} ${valeur === 1 ? singulier : pluriel}`;
}

/** Affiche une durée en minutes, heures ou jours. */
export function formaterDuree(ms) {
  if (ms == null || Number.isNaN(ms) || ms < 0) return null;
  if (ms < 60_000) return "Moins d'une minute";

  const heures = ms / 3_600_000;
  if (heures < 48) {
    return formaterQuantite(Math.round(heures * 10) / 10, 'heure', 'heures');
  }

  const jours = ms / 86_400_000;
  return formaterQuantite(Math.round(jours * 10) / 10, 'jour', 'jours');
}

function libelleNumeroPoste(poste) {
  const numero = String(poste.numero ?? '').trim();
  if (!numero) return 'Poste sans numéro';
  return /^poste\b/i.test(numero) ? numero : `Poste ${numero}`;
}

export function formaterListePostes(postes) {
  const noms = postes.map(libelleNumeroPoste);
  if (noms.length <= 1) return noms[0] || '';
  if (noms.length === 2) return `${noms[0]} et ${noms[1]}`;
  return `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)}`;
}

/**
 * Regroupe, pour chaque local, les incidents ouverts, le temps moyen de résolution
 * et le ou les postes les plus signalés (égalité conservée).
 */
export function calculerStatistiquesParLocal(locaux = [], postes = [], incidents = []) {
  const posteParId = new Map(postes.map((poste) => [cleId(poste.id), poste]));
  const accumuler = new Map(
    locaux.map((local) => [
      cleId(local.id),
      {
        incidentsOuverts: 0,
        incidentsResolus: 0,
        resolusSansDuree: 0,
        sommeDureesMs: 0,
        dureesConnues: 0,
        compteParPoste: new Map(),
      },
    ]),
  );

  for (const incident of incidents) {
    const poste = posteParId.get(cleId(incident.posteId));
    if (!poste) continue;
    const stats = accumuler.get(cleId(poste.localId));
    if (!stats) continue;

    if (estResolu(incident)) {
      stats.incidentsResolus += 1;
      const duree = dureeResolutionMs(incident);
      if (duree == null) {
        stats.resolusSansDuree += 1;
      } else {
        stats.sommeDureesMs += duree;
        stats.dureesConnues += 1;
      }
    } else {
      stats.incidentsOuverts += 1;
    }

    const posteId = cleId(poste.id);
    stats.compteParPoste.set(posteId, (stats.compteParPoste.get(posteId) || 0) + 1);
  }

  return locaux.map((local) => {
    const stats = accumuler.get(cleId(local.id));
    let maximum = 0;
    for (const total of stats.compteParPoste.values()) {
      if (total > maximum) maximum = total;
    }

    const postesLesPlusSignales =
      maximum === 0
        ? []
        : [...stats.compteParPoste.entries()]
            .filter(([, total]) => total === maximum)
            .map(([posteId]) => posteParId.get(posteId))
            .filter(Boolean)
            .sort((a, b) =>
              libelleNumeroPoste(a).localeCompare(libelleNumeroPoste(b), 'fr', { numeric: true }),
            );

    return {
      local,
      incidentsOuverts: stats.incidentsOuverts,
      incidentsResolus: stats.incidentsResolus,
      resolusSansDuree: stats.resolusSansDuree,
      dureesConnues: stats.dureesConnues,
      sommeDureesMs: stats.sommeDureesMs,
      tempsMoyenMs: stats.dureesConnues > 0 ? stats.sommeDureesMs / stats.dureesConnues : null,
      postesLesPlusSignales,
      occurrencesPoste: maximum,
    };
  });
}
