import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import { deleteMyAccount } from "@/lib/account-fns";
import { useAuth } from "@/lib/AuthContext";

// Double confirmation: open the dialog, then type the word "מחיקה".
export default function DeleteAccount() {
  const { logout } = useAuth();
  const [word, setWord] = useState("");
  const del = useServerFn(deleteMyAccount);
  const m = useMutation({ mutationFn: () => del({ data: { confirm: "מחיקה" } }), onSuccess: logout });

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className="btn-link text-destructive">מחיקת החשבון וכל המידע</button>
      </AlertDialogTrigger>
      <AlertDialogContent dir="rtl" className="rounded-[12px]">
        <AlertDialogHeader className="text-right sm:text-right">
          <AlertDialogTitle>למחוק את החשבון?</AlertDialogTitle>
          <AlertDialogDescription>
            פגישות עתידיות יבוטלו, והשאלון, תוצאות הכלים והפרטים המזהים יימחקו. אי אפשר לשחזר את זה.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div>
          <label htmlFor="del-word" className="font-semibold">לאישור, יש לכתוב: מחיקה</label>
          <TextInput id="del-word" className="mt-2" value={word} onChange={(e) => setWord(e.target.value)} />
        </div>
        {m.error && <p role="alert" className="font-semibold text-destructive">המחיקה לא הצליחה. אפשר לנסות שוב.</p>}
        <AlertDialogFooter className="gap-2 sm:justify-start sm:space-x-0">
          <Button className="bg-destructive hover:bg-destructive/90" disabled={word.trim() !== "מחיקה"} loading={m.isPending} onClick={() => m.mutate()}>
            למחוק לצמיתות
          </Button>
          <AlertDialogCancel className="btn-secondary mt-0">חזרה</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}