import { AlertCircle, Loader2 } from 'lucide-react';

export default function Chargement({ texte = 'Chargement des données…' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 rounded-xl border border-stone-200/80 bg-white px-6 py-12 text-sm text-stone-500">
      <Loader2 className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />
      <span>{texte}</span>
    </div>
  );
}

export function MessageErreur({ message }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
      <p className="font-medium">{message}</p>
    </div>
  );
}
