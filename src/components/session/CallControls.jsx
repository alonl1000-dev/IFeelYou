import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { cn } from "@/lib/utils";

const round = "inline-flex h-14 w-14 items-center justify-center rounded-full border transition-colors duration-150";

export default function CallControls({ micOn, camOn, onMic, onCam, onLeave }) {
  return (
    <div className="flex items-center justify-center gap-4" role="toolbar" aria-label="פקדי השיחה">
      <button type="button" onClick={onMic} aria-pressed={!micOn} aria-label={micOn ? "השתקת המיקרופון" : "הפעלת המיקרופון"}
        className={cn(round, micOn ? "border-border bg-surface text-foreground" : "border-destructive bg-destructive text-destructive-foreground")}>
        {micOn ? <Mic className="h-6 w-6" aria-hidden="true" /> : <MicOff className="h-6 w-6" aria-hidden="true" />}
      </button>
      <button type="button" onClick={onCam} aria-pressed={!camOn} aria-label={camOn ? "כיבוי המצלמה" : "הפעלת המצלמה"}
        className={cn(round, camOn ? "border-border bg-surface text-foreground" : "border-destructive bg-destructive text-destructive-foreground")}>
        {camOn ? <Video className="h-6 w-6" aria-hidden="true" /> : <VideoOff className="h-6 w-6" aria-hidden="true" />}
      </button>
      <button type="button" onClick={onLeave} aria-label="יציאה מהפגישה"
        className={cn(round, "w-auto gap-2 border-destructive bg-destructive px-6 font-semibold text-destructive-foreground")}>
        <PhoneOff className="h-6 w-6" aria-hidden="true" />יציאה
      </button>
    </div>
  );
}