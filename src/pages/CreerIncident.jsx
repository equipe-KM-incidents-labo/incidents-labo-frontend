import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Info } from 'lucide-react';
import { api } from '../api/client';
import { MessageErreur } from '../components/EtatsAffichage';
import { LIBELLES_ETAT_POSTE } from '../utils/etiquettes';

const PRIORITES = [
  { valeur: 'BASSE', libelle: 'Basse', aide: 'Gêne mineure' },
  { valeur: 'MOYENNE', libelle: 'Moyenne', aide: 'Poste utilisable' },
  { valeur: 'HAUTE', libelle: 'Haute', aide: 'Poste bloqué' },
];

export default function CreerIncident() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [postes, setPostes] = useState([]);
  const [locaux, setLocaux] = useState([]);
  const [description, setDescription] = useState('');
  const [priorite, setPriorite] = useState('MOYENNE');
  const [posteId, setPosteId] = useState(() => searchParams.get('posteId') || '');
  const [technicienAssigne, setTechnicienAssigne] = useState('');
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    Promise.all([api.listerPostes(), api.listerLocaux()])
      .then(([postesCharges, locauxCharges]) => {
        setPostes(postesCharges);
        setLocaux(locauxCharges);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const nomsLocaux = useMemo(
    () => new Map(locaux.map((local) => [local.id, local.nom])),
    [locaux]
  );

  async function soumettre(evenement) {
    evenement.preventDefault();
    setErreur(null);
    if (!posteId) {
      setErreur('Veuillez sélectionner un poste.');
      return;
    }
    setEnCours(true);
    try {
      const incident = await api.creerIncident({
        description,
        priorite,
        posteId: Number(posteId),
        technicienAssigne: technicienAssigne.trim() || null,
      });
      navigate(`/incidents/${incident.id}`);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnCours(false);
    }
  }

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
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900">
          Signaler un incident
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Décrivez le problème constaté afin que l'équipe technique puisse intervenir.
        </p>
      </div>

      {erreur && <MessageErreur message={erreur} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={soumettre}
          className="space-y-5 rounded-xl border border-stone-200/80 bg-white p-6 lg:col-span-2"
        >
          <label className="block text-sm font-medium text-stone-800">
            Description du problème
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              placeholder="Ex. Écran noir au démarrage, câble réseau débranché ou logiciel manquant…"
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand focus:outline-none"
            />
          </label>

          <label className="block text-sm font-medium text-stone-800">
            Poste concerné
            <select
              value={posteId}
              onChange={(e) => setPosteId(e.target.value)}
              required
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-brand focus:outline-none"
            >
              <option value="">— Sélectionner un poste —</option>
              {postes.map((poste) => {
                const nomLocal = nomsLocaux.get(poste.localId);
                const etat = LIBELLES_ETAT_POSTE[poste.etat] || poste.etat;
                return (
                  <option key={poste.id} value={poste.id}>
                    {nomLocal ? `${nomLocal} — ` : ''}Poste {poste.numero} ({etat})
                  </option>
                );
              })}
            </select>
          </label>

          <fieldset>
            <legend className="text-sm font-medium text-stone-800">Priorité</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-3">
              {PRIORITES.map((option) => {
                const actif = priorite === option.valeur;
                return (
                  <button
                    key={option.valeur}
                    type="button"
                    onClick={() => setPriorite(option.valeur)}
                    aria-pressed={actif}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      actif
                        ? 'border-brand bg-brand/6 text-brand'
                        : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <span className="block text-sm font-semibold">{option.libelle}</span>
                    <span className="block text-xs text-stone-500">{option.aide}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="block text-sm font-medium text-stone-800">
            Technicien assigné <span className="font-normal text-stone-400">(optionnel)</span>
            <input
              type="text"
              value={technicienAssigne}
              onChange={(e) => setTechnicienAssigne(e.target.value)}
              placeholder="Nom du technicien"
              className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-4">
            <Link
              to="/incidents"
              className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50"
            >
              Annuler
            </Link>
            <button
              type="submit"
              disabled={enCours}
              className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
            >
              {enCours ? 'Envoi…' : 'Signaler l’incident'}
            </button>
          </div>
        </form>

        <aside className="h-fit rounded-xl border border-stone-200/80 bg-white p-5 text-sm text-stone-600">
          <div className="flex items-center gap-2 font-semibold text-stone-900">
            <Info className="h-4 w-4 text-brand" aria-hidden="true" />
            Pour choisir la bonne priorité: 
          </div>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-stone-500">
            <li>
              Indiquez tout message d'erreur visible à l'écran pour accélérer le
              diagnostic.
            </li>
            <li>
              Choisissez la priorité <strong className="text-stone-700">Haute</strong> uniquement
              si le poste est inutilisable.
            </li>
            <li>
              Si aucun technicien n'est précisé, le signalement reste au statut{' '}
              <strong className="text-stone-700">Ouvert</strong>.
            </li>
          </ul>
        </aside>
      </div>
    </motion.section>
  );
}
