interface StatProps {
  label: string;
  value: string;
  variant?: "income" | "expense" | "default";
}

export function Stat({ label, value, variant = "default" }: StatProps) {
  const cls = variant === "default" ? "stat-value" : `stat-value ${variant}`;
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className={cls}>{value}</div>
    </div>
  );
}
