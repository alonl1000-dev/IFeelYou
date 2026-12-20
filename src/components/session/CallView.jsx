import VideoTile from "@/components/session/VideoTile";
import CallControls from "@/components/session/CallControls";

export default function CallView({ call, otherName }) {
  const waiting = !call.remote;
  return (
    <div className="space-y-4">
      <p role="status" aria-live="polite" className="text-center font-semibold">
        {waiting ? `ממתינים ל${otherName} להצטרף…` : `מחובר/ת עם ${otherName}`}
      </p>
      {call.endingSoon && (
        <div role="status" aria-live="polite" className="rounded-[12px] border border-warning/40 bg-warning/10 px-4 py-3 text-center">
          <p className="font-semibold text-warning">נותרו 5 דקות לסיום הפגישה — זמן טוב לסכם יחד ולהיפרד בעדינות.</p>
        </div>
      )}
      <div className="relative">
        <VideoTile
          track={call.remote?.videoTrack}
          label={`הווידאו של ${otherName}`}
          placeholder={waiting ? "עוד רגע מתחילים" : `המצלמה של ${otherName} כבויה`}
          className="aspect-[3/4] w-full rounded-[12px] sm:aspect-video"
        />
        <VideoTile
          track={call.camOn ? call.localTrack : null}
          mirror
          label="הווידאו שלך"
          placeholder="המצלמה כבויה"
          className="absolute bottom-3 end-3 aspect-[3/4] w-24 rounded-[10px] border-2 border-surface text-small sm:w-36"
        />
      </div>
      <CallControls micOn={call.micOn} camOn={call.camOn} onMic={call.toggleMic} onCam={call.toggleCam} onLeave={call.leave} />
    </div>
  );
}