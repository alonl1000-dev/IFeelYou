import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

// Any admin action that changes data asks for confirmation first.
export default function ConfirmAction({ label, title, description, confirmLabel = "לאשר", onConfirm, disabled, variant = "secondary" }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" disabled={disabled} className={cn(variant === "secondary" ? "btn-secondary" : "btn-link", variant === "danger" && "btn-link text-destructive")}>{label}</button>
      </AlertDialogTrigger>
      <AlertDialogContent dir="rtl" className="rounded-[12px]">
        <AlertDialogHeader className="text-right sm:text-right">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:justify-start sm:space-x-0">
          <AlertDialogAction className="btn-primary" onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
          <AlertDialogCancel className="btn-secondary mt-0">חזרה</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}