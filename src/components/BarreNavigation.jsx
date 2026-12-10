import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, BarChart3, Building2, Menu, Plus, X } from 'lucide-react';

const LIENS_NAVIGATION = [
  { to: '/', label: 'Locaux', icone: Building2 },
  { to: '/incidents', label: 'Incidents', icone: AlertTriangle },
  { to: '/statistiques', label: 'Statistiques par local', icone: BarChart3 },
];

function estLienActif(cheminActuel, cible) {
  if (cible === '/') {
    return cheminActuel === '/' || cheminActuel.startsWith('/locaux');
  }
  if (cible === '/incidents') {
    return (
      cheminActuel === '/incidents' ||
      (cheminActuel.startsWith('/incidents/') && cheminActuel !== '/incidents/nouveau')
    );
  }
  return cheminActuel === cible;
}

function LogoMarque() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        fill="none"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="var(--color-brand-hover)" />
        <rect x="7" y="7" width="8" height="8" rx="2" fill="var(--color-canvas)" />
        <rect x="17" y="7" width="8" height="8" rx="2" fill="var(--color-brand-soft)" />
        <rect x="7" y="17" width="8" height="8" rx="2" fill="var(--color-brand-soft)" />
        <rect x="17" y="17" width="8" height="8" rx="2" fill="var(--color-accent)" />
      </svg>
      <div>
        <span className="block text-base font-bold tracking-tight text-stone-900">
          KM Labos
        </span>
        <span className="block text-xs text-stone-500">Département d'informatique</span>
      </div>
    </Link>
  );
}

function LienMenu({ to, label, icone: Icone, actif, layoutId, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={actif ? 'page' : undefined}
      className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
        actif ? 'text-brand' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
      }`}
    >
      {actif && (
        <motion.span
          layoutId={layoutId}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="absolute inset-0 rounded-lg bg-brand/8"
        />
      )}
      <Icone className="relative h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="relative">{label}</span>
    </Link>
  );
}

export default function BarreNavigation() {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { pathname } = useLocation();

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-stone-200 lg:bg-white">
        <div className="border-b border-stone-100 px-5 py-5">
          <LogoMarque />
        </div>

        <div className="p-4">
          <Link
            to="/incidents/nouveau"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Signaler un incident
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3" aria-label="Navigation principale">
          {LIENS_NAVIGATION.map((lien) => (
            <LienMenu
              key={lien.to}
              {...lien}
              actif={estLienActif(pathname, lien.to)}
              layoutId="nav-pill-desktop"
            />
          ))}
        </nav>

        <div className="border-t border-stone-100 px-5 py-4 text-xs text-stone-400">
          Portail de maintenance des laboratoires
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <LogoMarque />
          <div className="flex items-center gap-2">
            <Link
              to="/incidents/nouveau"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Signaler
            </Link>
            <button
              type="button"
              onClick={() => setMenuOuvert((ouvert) => !ouvert)}
              className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-100"
              aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOuvert}
            >
              {menuOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOuvert && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-t border-stone-100 bg-white px-4 py-3"
              aria-label="Navigation mobile"
            >
              <div className="flex flex-col space-y-1">
                {LIENS_NAVIGATION.map((lien) => (
                  <LienMenu
                    key={lien.to}
                    {...lien}
                    actif={estLienActif(pathname, lien.to)}
                    layoutId="nav-pill-mobile"
                    onClick={() => setMenuOuvert(false)}
                  />
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
