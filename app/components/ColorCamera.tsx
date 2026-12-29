"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, RefreshCw, ShieldCheck, X } from "lucide-react";

type Props = { targetName: string; targetHex: string };
function hexToHue(hex: string) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d) return 0;
  let hue = 0;
  if (max === r) hue = 60 * (((g - b) / d) % 6);
  else if (max === g) hue = 60 * ((b - r) / d + 2);
  else hue = 60 * ((r - g) / d + 4);
  return (hue + 360) % 360;
}
function hueDistance(a: number, b: number) {
  const delta = Math.abs(a - b);
  return Math.min(delta, 360 - delta);
}
function rgbToHsv(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return { h: (h + 360) % 360, s: max ? d / max : 0, v: max };
}
export default function ColorCamera({ targetName, targetHex }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const stableSinceRef = useRef<number | null>(null);
  const capturedRef = useRef(false);
  const lastUiUpdateRef = useRef(0);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [error, setError] = useState("");
  const [match, setMatch] = useState(0);
  const [captured, setCaptured] = useState("");
  const [status, setStatus] = useState("Open the rear camera to start scanning.");

  const stopCamera = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOpen(false);
  }, []);

  const capture = useCallback(() => {
    const video = videoRef.current, canvas = canvasRef.current;
    if (!video || !canvas || capturedRef.current || video.readyState < 2) return;
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCaptured(canvas.toDataURL("image/jpeg", 0.9));
    capturedRef.current = true;
    setStatus("Color match found. Photo captured!");
    stopCamera();
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setError(""); setCaptured(""); setMatch(0);
    stableSinceRef.current = null; capturedRef.current = false;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser does not support camera access. Try Safari or Chrome over HTTPS.");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { exact: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      const facing = stream.getVideoTracks()[0]?.getSettings().facingMode;
      if (facing && facing !== "environment") {
        stream.getTracks().forEach((item) => item.stop());
        throw new Error("A rear camera was not selected. Please use a device with a rear camera.");
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOpen(true);
      setStatus("Point at an object. Hold it inside the scan frame.");
    } catch (err) {
      const e = err as DOMException;
      if (e.name === "NotAllowedError") setError("Camera permission is blocked. Allow camera access in your browser settings, then try again.");
      else if (e.name === "NotFoundError" || e.name === "OverconstrainedError") setError("No rear camera was found. We won't switch to the front camera.");
      else setError(e.message || "Unable to open the rear camera. Check browser permissions and try again.");
      setStatus("Camera unavailable.");
    }
  }, []);

  useEffect(() => {
    if (!cameraOpen || capturedRef.current) return;
    const video = videoRef.current, canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!video || !canvas || !ctx) return;
    const targetHue = hexToHue(targetHex);
    const scan = (now: number) => {
      if (video.readyState >= 2 && video.videoWidth > 0) {
        const w = 120, h = 120;
        canvas.width = w; canvas.height = h;
        ctx.drawImage(video, video.videoWidth * 0.35, video.videoHeight * 0.30, video.videoWidth * 0.30, video.videoHeight * 0.40, 0, 0, w, h);
        const pixels = ctx.getImageData(0, 0, w, h).data;
        let eligible = 0, matched = 0;
        for (let i = 0; i < pixels.length; i += 16) {
          const hsv = rgbToHsv(pixels[i], pixels[i + 1], pixels[i + 2]);
          if (hsv.s < 0.24 || hsv.v < 0.10 || hsv.v > 0.99) continue;
          eligible++;
          if (hueDistance(hsv.h, targetHue) <= 27) matched++;
        }
        const ratio = eligible ? matched / eligible : 0;
        const updateUi = now - lastUiUpdateRef.current >= 160;
        if (updateUi) {
          lastUiUpdateRef.current = now;
          setMatch(ratio);
        }
        if (ratio >= 0.62 && eligible > 80) {
          if (stableSinceRef.current === null) stableSinceRef.current = now;
          if (updateUi) setStatus("Great match — hold steady...");
          if (now - stableSinceRef.current >= 1100) { capture(); return; }
        } else {
          stableSinceRef.current = null;
          if (updateUi) setStatus(ratio > 0.25 ? "Almost there. Center the object and hold steady." : "Searching for the target color...");
        }
      }
      frameRef.current = requestAnimationFrame(scan);
    };
    frameRef.current = requestAnimationFrame(scan);
    return () => { if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); };
  }, [cameraOpen, targetName, targetHex, capture]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <div className="camera-module">
      <div className="camera-heading">
        <div><span className="camera-kicker"><ShieldCheck size={13} /> LIVE COLOR SCANNER</span><h3>Find {targetName.toLowerCase()} in your camera.</h3></div>
        <span className="camera-target" style={{ background: targetHex }} />
      </div>
      <div className="camera-stage">
        {captured ? (
          <div className="capture-result"><img src={captured} alt="Automatically captured color match" /><div className="capture-confirm"><CheckCircle2 size={17} /> Auto-captured · Color match detected</div></div>
        ) : (
          <>
            <video ref={videoRef} className="camera-video" playsInline muted aria-label="Rear camera live preview" />
            {cameraOpen && <div className="scan-overlay"><div className="scan-corners" /><span>KEEP OBJECT IN FRAME</span></div>}
            {!cameraOpen && <div className="camera-placeholder"><Camera size={34} /><span>Rear camera preview</span></div>}
          </>
        )}
      </div>
      <canvas ref={canvasRef} className="camera-canvas" aria-hidden="true" />
      <div className="scan-status">
        <div className="scan-status-line"><span className={cameraOpen ? "scanner-live-dot" : "scanner-idle-dot"} />{status}</div>
        {cameraOpen && <div className="match-meter"><div><span>COLOR MATCH</span><strong>{Math.round(match * 100)}%</strong></div><div className="match-track"><i style={{ width: Math.min(100, match * 100) + "%" }} /></div></div>}
      </div>
      {error && <p className="camera-error" role="alert">{error}</p>}
      <div className="camera-actions">
        {!cameraOpen && !captured && <button className="btn btn-primary" onClick={startCamera}><Camera size={17} /> Open rear camera</button>}
        {cameraOpen && <button className="btn btn-secondary" onClick={() => { stopCamera(); setStatus("Scanner paused."); }}><X size={16} /> Stop camera</button>}
        {captured && <button className="btn btn-primary" onClick={() => { setCaptured(""); setMatch(0); setStatus("Open the rear camera to scan again."); }}><RefreshCw size={16} /> Scan again</button>}
      </div>
      <p className="camera-footnote">Automatic capture starts after a steady color match. Keep the object centered and avoid strong glare.</p>
    </div>
  );
}
