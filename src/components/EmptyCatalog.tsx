import { PackageSearch } from "lucide-react";

export default function EmptyCatalog({ title = "Próximamente nuevos productos", text }: { title?: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-gray-50 p-16 text-center dark:bg-white/5">
      <PackageSearch className="size-12 text-gray-300 dark:text-white/20" />
      <h2 className="font-display text-2xl font-bold uppercase text-ink dark:text-white">{title}</h2>
      <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">{text}</p>
    </div>
  );
}
