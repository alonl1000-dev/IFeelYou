// Label above, help text below, error explains how to fix.
export default function Field({ id, label, help, error, children }) {
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-semibold">{label}</label>
      {children({ "aria-describedby": [helpId, errorId].filter(Boolean).join(" ") || undefined, "aria-invalid": !!error })}
      {help && <p id={helpId} className="text-small text-muted-foreground">{help}</p>}
      {error && <p id={errorId} role="alert" className="text-small font-semibold text-destructive">{error}</p>}
    </div>
  );
}