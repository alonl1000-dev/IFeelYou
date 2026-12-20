import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";

// A whole-card radio/checkbox choice. Selected = primary-soft background, primary border, check mark.
export default function ChoiceCard({ name, value, checked, onChange, type = "radio", icon, image, description, children }) {
  return (
    <label
      className={cn(
        "flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-[10px] border bg-surface px-4 py-3 transition-colors duration-150 ease-out has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
        checked ? "border-primary bg-primary-soft" : "border-input hover:border-primary",
      )}
    >
      <input type={type} name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <span className={cn("flex gap-3", description ? "items-start" : "items-center", checked && "font-semibold")}>
        {image && (
          <Image
            src={image}
            alt=""
            className="h-16 w-16 shrink-0 rounded-[10px] object-cover md:h-20 md:w-20"
          />
        )}
        {icon && (
          <span aria-hidden="true" className={cn("shrink-0", description && "mt-0.5", checked ? "text-primary" : "text-muted-foreground")}>
            {icon}
          </span>
        )}
        <span>
          <span className="block">{children}</span>
          {description && <span className="mt-1 block text-small font-normal text-muted-foreground">{description}</span>}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
          checked ? "border-primary bg-primary text-primary-foreground" : "border-input",
        )}
      >
        {checked && <Check className="h-4 w-4" strokeWidth={2} />}
      </span>
    </label>
  );
}