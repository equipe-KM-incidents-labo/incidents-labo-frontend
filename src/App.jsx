import { Route, Routes } from 'react-router-dom';
import React, { Suspense, lazy } from 'react';
const BarreNavigation = lazy(()=> import('./components/BarreNavigation'))
const ListeLocaux = lazy(()=> import('./pages/ListeLocaux'))
const ListePostes = lazy(()=> import('./pages/ListePostes'))
const ListeIncidents = lazy(()=> import('./pages/ListeIncidents'))
const CreerIncident = lazy(()=> import('./pages/CreerIncident'))
const DetailIncident = lazy(()=> import('./pages/DetailIncident'))
const StatistiquesLocaux = lazy(()=> import('./pages/StatistiquesLocaux'))

export default function App() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-stone-500">Chargement…</div>}>
    <div className="min-h-screen bg-canvas text-stone-900">
      <BarreNavigation />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
          <Routes>
            <Route path="/" element={
              <Suspense fallback={<div>Loading...</div>}>
                <ListeLocaux />
              </Suspense>
            } />
            <Route path="/locaux/:localId/postes" element={
              <Suspense fallback={<div>Loading...</div>}>
                <ListePostes />
              </Suspense>
            } />
            <Route path="/incidents" element={
              <Suspense fallback={<div>Loading...</div>}>
                <ListeIncidents />
              </Suspense>
            } />
            <Route path="/incidents/nouveau" element={
              <Suspense fallback={<div>Loading...</div>}>
                <CreerIncident />
              </Suspense>
            } />
            <Route path="/incidents/:id" element={
              <Suspense fallback={<div>Loading...</div>}>
                <DetailIncident />
              </Suspense>
            } />
            <Route path="/statistiques" element={
              <Suspense fallback={<div>Loading...</div>}>
                <StatistiquesLocaux />
              </Suspense>
            } />
          </Routes>
        </div>
      </main>
    </div>
    </Suspense>
  );
}
