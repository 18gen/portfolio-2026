import { cn } from "@/lib/utils";

/** What a project was built with or a job used, as small chips in a row that wraps. */
export function TechChips({ names, label, className }: { names: readonly string[]; label: string; className?: string }) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {names.map((name) => (
        <li key={name} className="rounded-md bg-white/6 px-2 py-1.5 font-mono text-xs leading-none text-soft">
          {name}
        </li>
      ))}
    </ul>
  );
}
