import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowDownToLine, ArrowRight, Calendar, Plus, RotateCcw, Search, User } from 'lucide-react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import Badge from '../components/Badge';
import {
  LIBELLES_PRIORITE,
  LIBELLES_STATUT,
  STYLES_PRIORITE,
  STYLES_STATUT,
  formaterDate,
} from '../utils/etiquettes';

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [erreurExport, setErreurExport] = useState(null);
  const [filtreStatut, setFiltreStatut] = useState('TOUS');
  const [filtrePriorite, setFiltrePriorite] = useState('TOUTES');
  const [recherche, setRecherche] = useState('');
  const [exportEnCours, setExportEnCours] = useState(false);

  useEffect(() => {
    api
      .listerIncidents()
      .then(setIncidents)
      .catch((e) => setErreur(e.message));
  }, []);

  const incidentsFiltres = useMemo(() => {
    if (!incidents) return [];
    const terme = recherche.trim().toLowerCase();
    return incidents.filter((incident) => {
      const okStatut = filtreStatut === 'TOUS' || incident.statut === filtreStatut;
      const okPriorite = filtrePriorite === 'TOUTES' || incident.priorite === filtrePriorite;
      const okRecherche =
        !terme ||
        incident.description?.toLowerCase().includes(terme) ||
        incident.technicienAssigne?.toLowerCase().includes(terme);
      return okStatut && okPriorite && okRecherche;
    });
  }, [incidents, filtreStatut, filtrePriorite, recherche]);

  const filtresActifs =
    filtreStatut !== 'TOUS' || filtrePriorite !== 'TOUTES' || recherche.trim() !== '';

  function reinitialiserFiltres() {
    setFiltreStatut('TOUS');
    setFiltrePriorite('TOUTES');
    setRecherche('');
  }

  async function exporterIncidents() {
    setErreurExport(null);
    setExportEnCours(true);
    try {
      const fichier = await api.exporterIncidents();
      const url = URL.createObjectURL(fichier);
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = 'km-labos-incidents.csv';
      document.body.append(lien);
      lien.click();
      lien.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setErreurExport(e.message);
    } finally {
      setExportEnCours(false);
    }
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incidents) return <Chargement />;

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Incidents</h1>
          <p className="mt-1 text-sm text-stone-500">
            {incidentsFiltres.length} incident{incidentsFiltres.length > 1 ? 's' : ''} affiché
            {incidentsFiltres.length > 1 ? 's' : ''} sur {incidents.length}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={exporterIncidents}
            disabled={exportEnCours}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-50"
          >
            <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            {exportEnCours ? 'Export…' : 'Exporter CSV'}
          </button>
          <Link
            to="/incidents/nouveau"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Signaler un incident
          </Link>
        </div>
      </div>

      {erreurExport && <MessageErreur message={erreurExport} />}

      {/* Barre de filtres */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-stone-300/70 bg-white/90 p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <label className="block text-xs font-medium text-stone-500">
            Recherche
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Description ou technicien…"
                className="w-full rounded-lg border border-stone-200 bg-white py-2 pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand focus:outline-none"
              />
            </div>
          </label>
        </div>

        <label className="block text-xs font-medium text-stone-500">
          Statut
          <select
            value={filtreStatut}
            onChange={(e) => setFiltreStatut(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-brand focus:outline-none"
          >
            <option value="TOUS">Tous</option>
            <option value="OUVERT">Ouvert</option>
            <option value="ASSIGNE">Assigné</option>
            <option value="EN_COURS">En cours</option>
            <option value="RESOLU">Résolu</option>
            <option value="FERME">Fermé</option>
          </select>
        </label>

        <label className="block text-xs font-medium text-stone-500">
          Priorité
          <select
            value={filtrePriorite}
            onChange={(e) => setFiltrePriorite(e.target.value)}
            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-brand focus:outline-none"
          >
            <option value="TOUTES">Toutes</option>
            <option value="HAUTE">Haute</option>
            <option value="MOYENNE">Moyenne</option>
            <option value="BASSE">Basse</option>
          </select>
        </label>

        {filtresActifs && (
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end border-t border-stone-100 pt-2">
            <button
              type="button"
              onClick={reinitialiserFiltres}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>

      {incidentsFiltres.length === 0 ? (
        <div className="rounded-lg border border-stone-300/70 bg-white/90 p-8 text-center text-sm text-stone-500 shadow-sm">
          Aucun incident ne correspond aux filtres sélectionnés.
        </div>
      ) : (
        <ul className="space-y-3">
          {incidentsFiltres.map((incident, index) => (
            <motion.li
              key={incident.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: Math.min(index * 0.03, 0.2) }}
            >
              <Link
                to={`/incidents/${incident.id}`}
                className="group flex flex-col gap-3 rounded-lg border border-stone-300/70 bg-white/90 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-stone-400">
                      #{incident.id}
                    </span>
                    <Badge
                      libelle={LIBELLES_PRIORITE[incident.priorite] || incident.priorite}
                      classeCouleur={STYLES_PRIORITE[incident.priorite]}
                    />
                    <Badge
                      libelle={LIBELLES_STATUT[incident.statut] || incident.statut}
                      classeCouleur={STYLES_STATUT[incident.statut]}
                      point
                    />
                  </div>

                  <h2 className="text-base font-semibold text-stone-900 group-hover:text-brand">
                    {incident.description}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                      {formaterDate(incident.dateSignalement)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                      {incident.technicienAssigne || 'Non assigné'}
                    </span>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100">
                  Détails
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </motion.section>
  );
}
