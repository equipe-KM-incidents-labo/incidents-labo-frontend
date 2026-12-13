import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Building2, Monitor, Search } from 'lucide-react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import Badge from '../components/Badge';

export default function ListeLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [postes, setPostes] = useState([]);
  const [recherche, setRecherche] = useState('');
  const [batimentActif, setBatimentActif] = useState('TOUS');
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.listerLocaux(), api.listerPostes()])
      .then(([locauxCharges, postesCharges]) => {
        setLocaux(locauxCharges);
        setPostes(postesCharges);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const batiments = useMemo(() => {
    if (!locaux) return [];
    return [...new Set(locaux.map((local) => local.batiment).filter(Boolean))];
  }, [locaux]);

  const statsParLocal = useMemo(() => {
    const carte = new Map();
    for (const poste of postes) {
      const courant = carte.get(poste.localId) || { total: 0, horsService: 0 };
      courant.total += 1;
      if (poste.etat === 'HORS_SERVICE') {
        courant.horsService += 1;
      }
      carte.set(poste.localId, courant);
    }
    return carte;
  }, [postes]);

  const locauxFiltres = useMemo(() => {
    if (!locaux) return [];
    const terme = recherche.trim().toLowerCase();
    return locaux.filter((local) => {
      const okBatiment = batimentActif === 'TOUS' || local.batiment === batimentActif;
      const okRecherche =
        !terme ||
        local.nom.toLowerCase().includes(terme) ||
        (local.batiment && local.batiment.toLowerCase().includes(terme));
      return okBatiment && okRecherche;
    });
  }, [locaux, batimentActif, recherche]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!locaux) return <Chargement />;

  const totalHorsService = postes.filter((p) => p.etat === 'HORS_SERVICE').length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Locaux informatiques
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Sélectionnez un local pour inspecter l'état de ses postes de travail.
          </p>
        </div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
        >
          Consulter tous les incidents
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Résumé rapide */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-300/70 bg-white/90 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Locaux</p>
          <p className="mt-1 text-2xl font-bold text-stone-900">{locaux.length}</p>
        </div>
        <div className="rounded-lg border border-stone-300/70 bg-white/90 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
            Postes enregistrés
          </p>
          <p className="mt-1 text-2xl font-bold text-stone-900">{postes.length}</p>
        </div>
        <div className="rounded-lg border border-stone-300/70 bg-white/90 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
            Postes hors service
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${
              totalHorsService > 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {totalHorsService}
          </p>
        </div>
      </div>

      {/* Barre de recherche et filtre par bâtiment */}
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
            <button
              type="button"
              onClick={() => setBatimentActif('TOUS')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                batimentActif === 'TOUS'
                  ? 'bg-brand text-white'
                  : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              Tous
            </button>
            {batiments.map((batiment) => (
              <button
                key={batiment}
                type="button"
                onClick={() => setBatimentActif(batiment)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  batimentActif === batiment
                    ? 'bg-brand text-white'
                    : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                {batiment}
              </button>
            ))}
          </div>
        )}
      </div>

      {locauxFiltres.length === 0 ? (
        <div className="rounded-lg border border-stone-300/70 bg-white/90 p-8 text-center text-sm text-stone-500 shadow-sm">
          Aucun local ne correspond à votre recherche.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locauxFiltres.map((local, index) => {
            const stats = statsParLocal.get(local.id) || { total: 0, horsService: 0 };
            return (
              <motion.li
                key={local.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.2) }}
              >
                <Link
                  to={`/locaux/${local.id}/postes`}
                  className="group flex h-full flex-col justify-between rounded-lg border border-stone-300/70 bg-white/90 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-stone-900 group-hover:text-brand">
                        {local.nom}
                      </h2>
                      {stats.horsService > 0 ? (
                        <Badge
                          libelle={`${stats.horsService} hors service`}
                          classeCouleur="bg-red-50 text-red-700 border-red-200"
                          point
                        />
                      ) : (
                        <Badge
                          libelle="Opérationnel"
                          classeCouleur="bg-emerald-50 text-emerald-700 border-emerald-200"
                          point
                        />
                      )}
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-stone-500">
                      <Building2 className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                      <span>{local.batiment}</span>
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Monitor className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                      {stats.total} {stats.total > 1 ? 'postes' : 'poste'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-brand opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100">
                      Voir les postes
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </motion.li>
            );
          })}
        </ul>
      )}
    </motion.section>
  );
}
