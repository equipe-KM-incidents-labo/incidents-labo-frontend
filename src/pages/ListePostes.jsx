import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Building2, Monitor, Plus } from 'lucide-react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import Badge from '../components/Badge';
import { LIBELLES_ETAT_POSTE, STYLES_ETAT_POSTE } from '../utils/etiquettes';

export default function ListePostes() {
  const { localId } = useParams();
  const [local, setLocal] = useState(null);
  const [postes, setPostes] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.trouverLocal(localId), api.listerPostes(localId)])
      .then(([localCharge, postesCharges]) => {
        setLocal(localCharge);
        setPostes(postesCharges);
      })
      .catch((e) => setErreur(e.message));
  }, [localId]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!postes || !local) return <Chargement />;

  const nbFonctionnels = postes.filter((p) => p.etat === 'FONCTIONNEL').length;
  const nbHorsService = postes.filter((p) => p.etat === 'HORS_SERVICE').length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour aux locaux
        </Link>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                Local {local.nom}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-medium text-stone-600">
                <Building2 className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                {local.batiment}
              </span>
            </div>
            <p className="mt-1 text-sm text-stone-500">
              {nbFonctionnels} fonctionnel{nbFonctionnels > 1 ? 's' : ''} · {nbHorsService} hors
              service
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Un poste peut être mis hors service automatiquement lorsque le seuil configuré
              d'incidents haute priorité non résolus est atteint.
            </p>
          </div>

          <Link
            to="/incidents/nouveau"
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Signaler un incident
          </Link>
        </div>
      </div>

      {postes.length === 0 ? (
        <div className="rounded-lg border border-stone-300/70 bg-white/90 p-8 text-center text-sm text-stone-500 shadow-sm">
          Aucun poste enregistré pour ce local.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {postes.map((poste, index) => {
            const estHorsService = poste.etat === 'HORS_SERVICE';
            return (
              <motion.li
                key={poste.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, delay: Math.min(index * 0.03, 0.2) }}
                className={`flex flex-col justify-between rounded-lg border bg-white/90 p-5 shadow-sm ${
                  estHorsService ? 'border-red-200 bg-red-50/20' : 'border-stone-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        estHorsService
                          ? 'bg-red-100 text-red-700'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      <Monitor className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-stone-900">Poste {poste.numero}</h2>
                      <p className="text-xs text-stone-400">ID #{poste.id}</p>
                    </div>
                  </div>
                  <Badge
                    libelle={LIBELLES_ETAT_POSTE[poste.etat] || poste.etat}
                    classeCouleur={STYLES_ETAT_POSTE[poste.etat]}
                    point
                  />
                </div>

                <div className="mt-5 border-t border-stone-100 pt-3">
                  <Link
                    to={`/incidents/nouveau?posteId=${poste.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Signaler un problème sur ce poste
                  </Link>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </motion.section>
  );
}
