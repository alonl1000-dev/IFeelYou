import { useCallback, useEffect, useRef, useState } from "react";

const SESSION_MAX_MS = 45 * 60 * 1000; // 45 minutes
const WARN_AT_MS = 40 * 60 * 1000; // 40 minutes elapsed = 5 minutes left

// One Agora call: join with server-issued credentials, publish mic + camera, track the other party.
// The call auto-ends after 45 minutes; a warning notice fires 5 minutes before the end.
export default function useAgoraCall() {
  const clientRef = useRef(null);
  const tracksRef = useRef({ mic: null, cam: null });
  const joinTimeRef = useRef(0);
  const tickRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | joining | in_call | left
  const [remote, setRemote] = useState(null); // { videoTrack, hasVideo }
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [localTrack, setLocalTrack] = useState(null);
  const [endingSoon, setEndingSoon] = useState(false);
  const [endedByLimit, setEndedByLimit] = useState(false);

  const stopTimer = useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const leave = useCallback(async () => {
    stopTimer();
    const { mic, cam } = tracksRef.current;
    mic?.close();
    cam?.close();
    tracksRef.current = { mic: null, cam: null };
    setLocalTrack(null);
    setRemote(null);
    setEndingSoon(false);
    await clientRef.current?.leave().catch(() => {});
    clientRef.current = null;
    setStatus("left");
  }, [stopTimer]);

  const join = useCallback(async ({ appId, channel, uid, token }) => {
    setStatus("joining");
    const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
    AgoraRTC.setLogLevel(3);
    const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    clientRef.current = client;
    client.on("user-published", async (user, mediaType) => {
      await client.subscribe(user, mediaType);
      if (mediaType === "audio") user.audioTrack?.play();
      setRemote({ videoTrack: user.videoTrack || null, hasVideo: !!user.videoTrack });
    });
    client.on("user-unpublished", (user, mediaType) => {
      if (mediaType === "video") setRemote({ videoTrack: null, hasVideo: false });
    });
    client.on("user-left", () => setRemote(null));
    try {
      await client.join(appId, channel, token, uid);
      const [mic, cam] = await AgoraRTC.createMicrophoneAndCameraTracks();
      tracksRef.current = { mic, cam };
      setLocalTrack(cam);
      await client.publish([mic, cam]);
      setStatus("in_call");
      setEndingSoon(false);
      setEndedByLimit(false);
      joinTimeRef.current = Date.now();
      tickRef.current = setInterval(() => {
        const elapsed = Date.now() - joinTimeRef.current;
        if (elapsed >= WARN_AT_MS) setEndingSoon(true);
        if (elapsed >= SESSION_MAX_MS) {
          setEndedByLimit(true);
          leave();
        }
      }, 1000);
    } catch (e) {
      await leave();
      setStatus("idle");
      throw e;
    }
  }, [leave, stopTimer]);

  const toggleMic = useCallback(async () => {
    const next = !micOn;
    await tracksRef.current.mic?.setEnabled(next);
    setMicOn(next);
  }, [micOn]);

  const toggleCam = useCallback(async () => {
    const next = !camOn;
    await tracksRef.current.cam?.setEnabled(next);
    setCamOn(next);
  }, [camOn]);

  useEffect(() => () => { stopTimer(); leave(); }, [leave, stopTimer]);

  return { status, remote, localTrack, micOn, camOn, endingSoon, endedByLimit, join, leave, toggleMic, toggleCam };
}