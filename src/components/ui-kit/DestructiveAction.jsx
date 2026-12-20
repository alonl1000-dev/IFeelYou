import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// A destructive action shows as a link and always asks for confirmation.
export default function DestructiveAction({ label, title, description, confirmLabel, onConfirm, loading }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className="btn-link text-destructive" disabled={loading}>{label}</button>
      </AlertDialogTrigger>
      <AlertDialogContent dir="rtl" className="rounded-[12px]">
        <AlertDialogHeader className="text-right sm:text-right">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:justify-start sm:space-x-0">
          <AlertDialogAction onClick={onConfirm} className="min-h-[44px] rounded-[10px] bg-destructive font-semibold text-destructive-foreground hover:bg-destructive/90">
            {confirmLabel}
          </AlertDialogAction>
          <AlertDialogCancel className="btn-secondary mt-0">חזרה</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}