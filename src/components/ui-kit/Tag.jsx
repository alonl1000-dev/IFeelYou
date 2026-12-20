import { cn } from "@/lib/utils";

// Fully rounded tag. As a toggle (pressed !== undefined) it's a filter chip.
export default function Tag({ children, pressed, onClick, className }) {
  const base = "inline-flex items-center rounded-full px-3 text-[14px] font-semibold";
  if (pressed === undefined) {
    return <span className={cn(base, "min-h-[28px] bg-primary-soft text-primary", className)}>{children}</span>;
  }
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        base,
        "min-h-[44px] border transition-colors duration-150 ease-out",
        pressed ? "border-primary bg-primary-soft text-primary" : "border-input bg-surface text-foreground hover:border-primary",
        className,
      )}
    >
      {children}
    </button>
  );
}