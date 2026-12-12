import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, Check, Monitor, User } from 'lucide-react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import Badge from '../components/Badge';
import {
  LIBELLES_ETAT_POSTE,
  LIBELLES_PRIORITE,
  LIBELLES_STATUT,
  STATUTS_ORDRE,
  STYLES_ETAT_POSTE,
  STYLES_PRIORITE,
  STYLES_STATUT,
  formaterDate,
} from '../utils/etiquettes';

export default function DetailIncident() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [poste, setPoste] = useState(null);
  const [local, setLocal] = useState(null);
  const [technicienSaisi, setTechnicienSaisi] = useState('');
  const [erreur, setErreur] = useState(null);
  const [majEnCours, setMajEnCours] = useState(false);

  useEffect(() => {
    let annule = false;

    async function charger() {
      try {
        const incidentCharge = await api.trouverIncident(id);
        if (annule) return;
        setIncident(incidentCharge);
        setTechnicienSaisi(incidentCharge.technicienAssigne || '');
        setErreur(null);

        const posteCharge = await api.trouverPoste(incidentCharge.posteId);
        if (annule) return;
        setPoste(posteCharge);

        if (posteCharge?.localId) {
          const localCharge = await api.trouverLocal(posteCharge.localId);
          if (!annule) setLocal(localCharge);
        }
      } catch (e) {
        if (!annule) setErreur(e.message);
      }
    }

    charger();
    return () => {
      annule = true;
    };
  }, [id]);

  async function changerStatut(nouveauStatut) {
    setErreur(null);
    setMajEnCours(true);
    try {
      const miseAJour = await api.changerStatutIncident(id, nouveauStatut);
      setIncident(miseAJour);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setMajEnCours(false);
    }
  }

  async function assignerTechnicien(evenement) {
    evenement.preventDefault();
    if (!technicienSaisi.trim()) return;
    setErreur(null);
    setMajEnCours(true);
    try {
      const miseAJour = await api.assignerTechnicien(id, technicienSaisi.trim());
      setIncident(miseAJour);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setMajEnCours(false);
    }
  }

  if (erreur && !incident) return <MessageErreur message={erreur} />;
  if (!incident) return <Chargement />;

  const indexStatutCourant = STATUTS_ORDRE.indexOf(incident.statut);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour aux incidents
        </Link>
      </div>

      {erreur && <MessageErreur message={erreur} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-lg border border-stone-300/70 bg-white/90 p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                Incident #{incident.id}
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

            <h1 className="mt-3 text-xl font-bold leading-snug text-stone-900">
              {incident.description}
            </h1>
          </div>

          {/* Progression et actions de statut */}
          <div className="rounded-lg border border-stone-300/70 bg-white/90 p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-stone-900">Cycle de traitement</h2>

            <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {STATUTS_ORDRE.map((statut, index) => {
                const passe = indexStatutCourant > index;
                const courant = indexStatutCourant === index;
                return (
                  <li
                    key={statut}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                      courant
                        ? 'border-brand bg-brand/8 text-brand'
                        : passe
                          ? 'border-emerald-200 bg-emerald-50/60 text-emerald-800'
                          : 'border-stone-200 bg-stone-50 text-stone-400'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        courant
                          ? 'bg-brand text-white'
                          : passe
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-200 text-stone-500'
                      }`}
                    >
                      {passe ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : index + 1}
                    </span>
                    <span className="truncate">{LIBELLES_STATUT[statut]}</span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 border-t border-stone-100 pt-4">
              <p className="text-xs font-medium text-stone-500">Changer le statut :</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {STATUTS_ORDRE.map((statut) => {
                  const estActuel = statut === incident.statut;
                  return (
                    <button
                      key={statut}
                      type="button"
                      disabled={estActuel || majEnCours}
                      onClick={() => changerStatut(statut)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        estActuel
                          ? 'border-brand bg-brand text-white opacity-60 cursor-default'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-brand/50 hover:text-brand disabled:opacity-50'
                      }`}
                    >
                      {LIBELLES_STATUT[statut]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Panneau latéral d'informations */}
        <aside className="space-y-6">
          <div className="rounded-lg border border-stone-300/70 bg-white/90 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-stone-900">Informations</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-stone-500">
                  <Monitor className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                  Poste concerné
                </dt>
                <dd className="mt-1 flex flex-wrap items-center gap-2 font-medium text-stone-900">
                  {poste ? (
                    <>
                      <span>
                        {local ? `${local.nom} · ` : ''}Poste {poste.numero}
                      </span>
                      <Badge
                        libelle={LIBELLES_ETAT_POSTE[poste.etat] || poste.etat}
                        classeCouleur={STYLES_ETAT_POSTE[poste.etat]}
                        point
                      />
                    </>
                  ) : (
                    '—'
                  )}
                </dd>
                {local && (
                  <Link
                    to={`/locaux/${local.id}/postes`}
                    className="mt-1 inline-block text-xs font-medium text-brand hover:underline"
                  >
                    Voir le local {local.nom}
                  </Link>
                )}
              </div>

              <div className="border-t border-stone-100 pt-3">
                <dt className="flex items-center gap-1.5 text-xs text-stone-500">
                  <Calendar className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                  Signalé le
                </dt>
                <dd className="mt-1 font-medium text-stone-900">
                  {formaterDate(incident.dateSignalement)}
                </dd>
              </div>

              <div className="border-t border-stone-100 pt-3">
                <dt className="flex items-center gap-1.5 text-xs text-stone-500">
                  <User className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                  Technicien assigné
                </dt>
                <dd className="mt-1 font-medium text-stone-900">
                  {incident.technicienAssigne || 'Aucun technicien'}
                </dd>
              </div>
            </dl>
          </div>

          <form
            onSubmit={assignerTechnicien}
            className="rounded-lg border border-stone-300/70 bg-white/90 p-5 shadow-sm"
          >
            <label className="block text-sm font-semibold text-stone-900">
              Assigner un technicien
              <input
                type="text"
                value={technicienSaisi}
                onChange={(e) => setTechnicienSaisi(e.target.value)}
                placeholder="Nom du technicien"
                required
                className="mt-2 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-normal text-stone-900 placeholder:text-stone-400 focus:border-brand focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={majEnCours || !technicienSaisi.trim()}
              className="mt-3 w-full rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
            >
              Enregistrer l'assignation
            </button>
          </form>
        </aside>
      </div>
    </motion.section>
  );
}
