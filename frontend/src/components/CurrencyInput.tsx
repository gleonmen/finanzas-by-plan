import { formatGrouped, parseGrouped } from "../lib/format";

interface Props {
  value: number;
  onChange: (value: number) => void;
  id?: string;
  placeholder?: string;
}

/**
 * Text input that always displays the amount with thousands separators
 * (e.g. "1.250.000") while exposing a plain numeric value to the caller.
 */
export function CurrencyInput({ value, onChange, id, placeholder }: Props) {
  const display = value ? formatGrouped(value) : "";
  return (
    <input
      id={id}
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder ?? "0"}
      value={display}
      onChange={(e) => onChange(parseGrouped(e.target.value))}
    />
  );
}
