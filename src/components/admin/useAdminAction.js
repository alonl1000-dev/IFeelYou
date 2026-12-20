import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

// Runs an admin server function, toasts the result and refreshes the page data.
export default function useAdminAction(fn, successText) {
  const router = useRouter();
  const call = useServerFn(fn);
  return useMutation({
    mutationFn: (data) => call({ data }),
    onSuccess: (r) => {
      if (r?.ok === false) return toast.error(r.message);
      toast.success(typeof successText === "function" ? successText(r) : successText);
      router.invalidate();
    },
    onError: (e) => toast.error(e.message || "הפעולה לא הצליחה. אפשר לנסות שוב."),
  });
}