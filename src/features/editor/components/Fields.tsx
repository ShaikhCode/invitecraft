export function Field({
  label,
  value,
  change,
  type = "text",
  max = 120,
  placeholder,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  type?: string;
  max?: number;
  placeholder?: string;
}) {
  const props = { value, maxLength: max, placeholder, dir: "auto" };
  return (
    <label>
      {label}
      {type === "textarea" ? (
        <textarea
          {...props}
          rows={4}
          onChange={(e) => change(e.target.value)}
        />
      ) : (
        <input
          {...props}
          type={type}
          onChange={(e) => change(e.target.value)}
        />
      )}
    </label>
  );
}

export function Choice<T extends string>({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: T;
  options: readonly T[];
  change: (v: T) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value as T)}>
        {options.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}
