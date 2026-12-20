import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-[10px] border border-input bg-surface px-4 text-[16px] text-foreground transition-colors duration-150 ease-out aria-[invalid=true]:border-destructive disabled:opacity-60";

const TextInput = forwardRef(function TextInput({ className, multiline, ...props }, ref) {
  if (multiline) {
    return <textarea ref={ref} className={cn(inputClass, "min-h-[120px] py-3 leading-relaxed", className)} {...props} />;
  }
  return <input ref={ref} className={cn(inputClass, "h-12", className)} {...props} />;
});

export default TextInput;