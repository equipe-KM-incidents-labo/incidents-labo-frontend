export default function Badge({ libelle, classeCouleur = 'bg-stone-100 text-stone-700 border-stone-200', point = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${classeCouleur}`}
    >
      {point && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {libelle}
    </span>
  );
}
