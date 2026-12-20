import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = { primary: "btn-primary", secondary: "btn-secondary", link: "btn-link" };

// primary = one per screen · secondary = outline · link = text.
// While loading: spinner + disabled, so a double click can't submit twice.
const Button = forwardRef(function Button(
  { variant = "primary", loading = false, disabled, className, children, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(VARIANTS[variant], className)}
      {...props}
    >
      {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
});

export default Button;