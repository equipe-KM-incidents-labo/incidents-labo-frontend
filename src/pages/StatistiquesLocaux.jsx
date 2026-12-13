import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Building2, Clock, Monitor, Search, TriangleAlert } from 'lucide-react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import {
  calculerStatistiquesParLocal,
  formaterDuree,
  formaterListePostes,
} from '../utils/statistiquesLocaux';

function libelleTempsMoyen(stats) {
  if (stats.incidentsResolus === 0) return 'Aucun incident résolu';
  if (stats.tempsMoyenMs == null) return 'Durée indisponible';
  return formaterDuree(stats.tempsMoyenMs);
}

function libellePoste(stats) {
  if (stats.postesLesPlusSignales.length === 0) {
    return { titre: 'Aucun incident signalé', detail: 'Pas encore de signalement' };
  }
  const plusieurs = stats.postesLesPlusSignales.length > 1;
  const n = stats.occurrencesPoste;
  const incident = n > 1 ? 'incidents' : 'incident';
  return {
    titre: formaterListePostes(stats.postesLesPlusSignales),
    detail: plusieurs ? `${n} ${incident} chacun` : `${n} ${incident}`,
  };
}

function CarteResume({ titre, valeur, classeValeur = 'text-stone-900', sousTitre }) {
  return (
    <div className="rounded-lg border border-stone-300/70 bg-white/90 p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{titre}</p>
      <p className={`mt-1 text-2xl font-bold ${classeValeur}`}>{valeur}</p>
      {sousTitre && <p className="mt-1 text-xs text-stone-400">{sousTitre}</p>}
    </div>
  );
}

function LigneMetrique({ icone: Icone, libelle, valeur, detail, classeValeur = 'text-sm font-semibold text-stone-900' }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="flex items-center gap-2 text-sm text-stone-500">
        <Icone className="h-4 w-4 shrink-0 text-stone-400" aria-hidden="true" />
        {libelle}
      </dt>
      <dd className="text-right">
        <span className={`block ${classeValeur}`}>{valeur}</span>
        <span className="text-xs text-stone-400">{detail}</span>
      </dd>
    </div>
  );
}

function BoutonFiltreBatiment({ actif, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
        actif
          ? 'bg-brand text-white'
          : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
      }`}
    >
      {children}
    </button>
  );
}

export default function StatistiquesLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [postes, setPostes] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [recherche, setRecherche] = useState('');
  const [batimentActif, setBatimentActif] = useState('TOUS');
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.listerLocaux(), api.listerPostes(), api.listerIncidents()])
      .then(([locauxCharges, postesCharges, incidentsCharges]) => {
        setLocaux(locauxCharges);
        setPostes(postesCharges);
        setIncidents(incidentsCharges);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const statistiques = useMemo(
    () => (locaux ? calculerStatistiquesParLocal(locaux, postes, incidents) : []),
    [locaux, postes, incidents],
  );

  const batiments = useMemo(() => {
    if (!locaux) return [];
    return [...new Set(locaux.map((local) => local.batiment).filter(Boolean))];
  }, [locaux]);

  const statistiquesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return statistiques.filter(({ local }) => {
      const okBatiment = batimentActif === 'TOUS' || local.batiment === batimentActif;
      const okRecherche =
        !terme ||
        local.nom.toLowerCase().includes(terme) ||
        (local.batiment && local.batiment.toLowerCase().includes(terme));
      return okBatiment && okRecherche;
    });
  }, [statistiques, batimentActif, recherche]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!locaux) return <Chargement texte="Calcul des statistiques…" />;

  const totalOuverts = statistiques.reduce((somme, stats) => somme + stats.incidentsOuverts, 0);
  const totalDurees = statistiques.reduce((somme, stats) => somme + stats.dureesConnues, 0);
  const moyenneGlobaleMs =
    totalDurees === 0
      ? null
      : statistiques.reduce((somme, stats) => somme + stats.sommeDureesMs, 0) / totalDurees;
  const sansDateCloture = statistiques.some((stats) => stats.resolusSansDuree > 0);
  const sousTitreMoyenne =
    moyenneGlobaleMs != null
      ? null
      : statistiques.some((stats) => stats.incidentsResolus > 0)
        ? 'Durée indisponible'
        : 'Aucun incident résolu';

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Statistiques par local</h1>
        <p className="mt-1 max-w-2xl text-sm text-stone-500">
          Incidents encore ouverts, temps moyen de résolution et poste le plus souvent signalé
          dans chaque laboratoire.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CarteResume titre="Locaux" valeur={locaux.length} />
        <CarteResume
          titre="Incidents ouverts"
          valeur={totalOuverts}
          classeValeur={totalOuverts > 0 ? 'text-amber-800' : 'text-emerald-700'}
        />
        <CarteResume
          titre="Temps moyen global"
          valeur={moyenneGlobaleMs == null ? '—' : formaterDuree(moyenneGlobaleMs)}
          sousTitre={sousTitreMoyenne}
        />
      </div>

      {sansDateCloture && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Certains incidents résolus ou fermés n'ont pas de date de clôture. Ils sont exclus du
          temps moyen de résolution.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un local ou bâtiment…"
            aria-label="Rechercher un local ou bâtiment"
            className="w-full rounded-lg border border-stone-200 bg-white py-2 pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand focus:outline-none"
          />
        </div>

        {batiments.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par bâtiment">
            <BoutonFiltreBatiment
              actif={batimentActif === 'TOUS'}
              onClick={() => setBatimentActif('TOUS')}
            >
              Tous
            </BoutonFiltreBatiment>
            {batiments.map((batiment) => (
              <BoutonFiltreBatiment
                key={batiment}
                actif={batimentActif === batiment}
                onClick={() => setBatimentActif(batiment)}
              >
                {batiment}
              </BoutonFiltreBatiment>
            ))}
          </div>
        )}
      </div>

      {statistiquesFiltrees.length === 0 ? (
        <div className="rounded-lg border border-stone-300/70 bg-white/90 p-8 text-center text-sm text-stone-500 shadow-sm">
          Aucun local ne correspond à votre recherche.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {statistiquesFiltrees.map((stats, index) => {
            const poste = libellePoste(stats);
            const temps = libelleTempsMoyen(stats);
            const detailTemps =
              stats.incidentsResolus === 0
                ? 'Résolus ou fermés'
                : `${stats.incidentsResolus} résolu${stats.incidentsResolus > 1 ? 's' : ''} ou fermé${stats.incidentsResolus > 1 ? 's' : ''}`;

            return (
              <motion.li
                key={stats.local.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.2) }}
              >
                <article className="flex h-full flex-col rounded-lg border border-stone-300/70 bg-white/90 p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-stone-900">{stats.local.nom}</h2>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
                        <Building2 className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                        {stats.local.batiment || 'Bâtiment non précisé'}
                      </p>
                    </div>
                    <Link
                      to={`/locaux/${stats.local.id}/postes`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand hover:underline"
                    >
                      Postes
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <dl className="mt-5 space-y-3 border-t border-stone-100 pt-4">
                    <LigneMetrique
                      icone={TriangleAlert}
                      libelle="Incidents ouverts"
                      valeur={stats.incidentsOuverts}
                      classeValeur={`text-lg font-bold ${
                        stats.incidentsOuverts > 0 ? 'text-amber-800' : 'text-emerald-700'
                      }`}
                      detail={
                        stats.incidentsOuverts === 0 ? 'Aucun incident en cours' : 'Non résolus'
                      }
                    />
                    <LigneMetrique
                      icone={Clock}
                      libelle="Temps moyen"
                      valeur={temps}
                      detail={detailTemps}
                    />
                    <LigneMetrique
                      icone={Monitor}
                      libelle="Poste le plus signalé"
                      valeur={poste.titre}
                      detail={poste.detail}
                    />
                  </dl>
                </article>
              </motion.li>
            );
          })}
        </ul>
      )}
    </motion.section>
  );
}