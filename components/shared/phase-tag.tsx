interface PhaseTagProps {
  name: string;
  color: string;
}

export function PhaseTag({ name, color }: PhaseTagProps) {
  return (
    <span
      className="inline-flex items-center rounded-sm px-1.5 py-0.5 text-[11px] font-medium leading-tight"
      style={{
        backgroundColor: `${color}20`,
        color: color,
      }}
    >
      {name}
    </span>
  );
}

export type { PhaseTagProps };
