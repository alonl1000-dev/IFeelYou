import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import SessionLobby from "@/components/session/SessionLobby";
import CallView from "@/components/session/CallView";
import useAgoraCall from "@/components/session/useAgoraCall";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getSessionInfo, getSessionToken } from "@/lib/session-fns";

export const Route = createFileRoute("/_authed/session/$appointmentId")({
  ssr: false,
  loader: ({ params }) => getSessionInfo({ data: { id: params.appointmentId } }),
  pendingComponent: () => <div className="mx-auto max-w-lg px-4 py-10"><ListSkeleton rows={2} /></div>,
  errorComponent: ({ error }) => <div className="mx-auto max-w-lg px-4 py-10"><ErrorState text={error.message || "הפגישה לא נמצאה."} /></div>,
  head: () => ({ meta: [{ title: "פגישת וידאו | IFeelYou" }, { name: "robots", content: "noindex" }] }),
  component: SessionPage,
});

function SessionPage() {
  const info = Route.useLoaderData();
  const fetchToken = useServerFn(getSessionToken);
  const call = useAgoraCall();
  const [error, setError] = useState("");

  const onJoin = async () => {
    setError("");
    try {
      const creds = await fetchToken({ data: { id: info.id } });
      await call.join(creds);
    } catch (e) {
      const denied = e?.name === "NotAllowedError" || /PERMISSION_DENIED/.test(e?.code || e?.message || "");
      setError(denied ? "אין גישה למצלמה או למיקרופון. אפשר לאשר גישה בהגדרות הדפדפן ולנסות שוב." : e?.message || "ההצטרפות לא הצליחה. אפשר לנסות שוב.");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-10">
      {call.status === "in_call" ? (
        <CallView call={call} otherName={info.other_name} />
      ) : (
        <SessionLobby info={info} joining={call.status === "joining"} error={error} left={call.status === "left"} endedByLimit={call.endedByLimit} onJoin={onJoin} />
      )}
    </div>
  );
}