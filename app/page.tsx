"use client";

import { useEffect, useState } from "react";
import ColorCamera from "./components/ColorCamera";
import {
  ArrowRight, Camera, ChevronLeft, Clock3, Hash, Plus, ScanEye,
  Sparkles, Target, Trophy, Users, X,
} from "lucide-react";

type ModalMode = "create" | "join" | null;
type Screen = "home" | "game";
const COLORS = [
  { name: "GREEN", hex: "#9BE45A", text: "#17220d", hint: "Find something green around you." },
  { name: "RED", hex: "#F16A72", text: "#2b1013", hint: "Find something red around you." },
  { name: "BLUE", hex: "#68A9F8", text: "#0d1c30", hint: "Find something blue around you." },
  { name: "YELLOW", hex: "#F6D45B", text: "#2a2108", hint: "Find something yellow around you." },
  { name: "PURPLE", hex: "#B18AF5", text: "#211333", hint: "Find something purple around you." },
];

export default function Home() {
  const [modal, setModal] = useState<ModalMode>(null);
  const [screen, setScreen] = useState<Screen>("home");
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [activeColor, setActiveColor] = useState(COLORS[0]);
  const [seconds, setSeconds] = useState(30);
  const [room, setRoom] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (screen !== "game" || seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [screen, seconds]);

  function startDemo(mode: "create" | "join") {
    const code = mode === "create" ? Math.random().toString(36).slice(2, 8).toUpperCase() : roomCode.trim().toUpperCase();
    if (mode === "join" && code.length < 4) {
      setMessage("Enter a valid room code (at least 4 characters).");
      return;
    }
    setRoom(code);
    setActiveColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
    setSeconds(30);
    setMessage("");
    setModal(null);
    setScreen("game");
  }

  function nextRound() {
    setActiveColor(COLORS[(COLORS.findIndex((color) => color.name === activeColor.name) + 1) % COLORS.length]);
    setSeconds(30);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Color Hunt home">
          <span className="brand-mark"><Target size={20} strokeWidth={2.8} /></span>
          <span>colorhunt<span style={{ color: "var(--lime)" }}>.</span></span>
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#how-to-play">How to play</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </nav>
        <div className="top-actions">
          <button className="btn btn-secondary" onClick={() => setModal("join")}><Hash size={15} /> Join a room</button>
          <button className="btn btn-primary" onClick={() => setModal("create")}><Plus size={16} /> Create room</button>
        </div>
      </header>

      {screen === "home" ? (
        <>
          <section className="hero">
            <div>
              <div className="eyebrow"><span className="pulse-dot" /> THE REAL-WORLD PARTY GAME</div>
              <h1>Find it.<br /><span>Snap it.</span><br />Win it.</h1>
              <p className="hero-copy">Your surroundings are the game board. Race the clock, hunt down the right color, and challenge your friends to see who has the sharpest eye.</p>
              <div className="hero-actions">
                <button className="btn btn-primary" onClick={() => setModal("create")}>Start a game <ArrowRight size={17} /></button>
                <button className="btn btn-secondary" onClick={() => setModal("join")}><Users size={16} /> Join with code</button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 11, marginTop: 27, color: "#8992a6", fontSize: 11 }}>
                <div className="avatar-stack"><i /><i /><i /></div>
                <span><strong style={{ color: "#e7ebf4" }}>Made for the whole crew.</strong> One phone each. Zero boredom.</span>
              </div>
            </div>
            <div className="visual-wrap" aria-label="Green color hunt game preview">
              <div className="orbit" />
              <div className="float-chip one"><span style={{ color: "var(--lime)" }}>✦</span> LIVE COLOR HUNT</div>
              <div className="color-card">
                <div className="color-card-top"><span>ROUND 01 / 05</span><span>YOUR MISSION</span></div>
                <div className="color-swatch" />
                <div className="color-card-bottom"><strong>GO FIND GREEN.</strong><span className="timer-pill"><Clock3 size={13} /> 00:30</span></div>
              </div>
              <div className="float-chip two"><div className="avatar-stack"><i /><i /><i /></div><span>Friends are hunting...</span></div>
            </div>
          </section>

          <section id="how-to-play">
            <div className="section-heading">
              <div><div className="eyebrow">SIMPLE RULES. BIG ENERGY.</div><h2>How the hunt works</h2></div>
              <p>Ready, set, color hunt.</p>
            </div>
            <div className="feature-grid">
              <article className="feature-card"><div className="feature-icon"><Users size={19} /></div><h3>01. Get your crew together</h3><p>Create a private room and share the code. Friends join instantly from any phone or browser.</p></article>
              <article className="feature-card"><div className="feature-icon"><ScanEye size={19} /></div><h3>02. Hunt down the color</h3><p>A surprise color appears. You have 30 seconds to find a real-world object that matches.</p></article>
              <article className="feature-card"><div className="feature-icon"><Camera size={19} /></div><h3>03. Snap, submit, score</h3><p>Take a fresh photo. Our planned AI referee checks the color, then scores the round.</p></article>
            </div>
          </section>

          <section id="features" style={{ paddingBottom: 55 }}>
            <div className="section-heading"><div><div className="eyebrow">BUILT FOR THE MOMENT</div><h2>Every round gets competitive.</h2></div></div>
            <div className="feature-grid">
              <article className="feature-card"><div className="feature-icon"><Clock3 size={19} /></div><h3>Against the clock</h3><p>Fast 30-second rounds keep every player moving and every match exciting.</p></article>
              <article className="feature-card"><div className="feature-icon"><Sparkles size={19} /></div><h3>AI-powered referee</h3><p>Image verification is designed to judge the submitted object against the target color.</p></article>
              <article className="feature-card"><div className="feature-icon"><Trophy size={19} /></div><h3>Climb the leaderboard</h3><p>Earn points for correct finds and speed. One great round can change the standings.</p></article>
            </div>
          </section>
        </>
      ) : (
        <section className="game-screen">
          <div className="game-panel">
            <button className="btn btn-ghost" style={{ margin: "0 auto 15px" }} onClick={() => setScreen("home")}><ChevronLeft size={16} /> Leave demo</button>
            <div className="eyebrow" style={{ justifyContent: "center" }}><span className="pulse-dot" /> ROOM {room || "------"} · DEMO ROUND</div>
            <h1 style={{ margin: "14px 0 0", fontSize: "clamp(34px,8vw,52px)", letterSpacing: "-2px" }}>GO FIND <span style={{ color: activeColor.hex }}>{activeColor.name}.</span></h1>
            <p className="game-sub">{activeColor.hint}</p>
            <div className="game-swatch" style={{ background: activeColor.hex }} />
            <div className="countdown" style={{ color: seconds <= 5 ? "#ff8585" : "white" }}>00:{String(seconds).padStart(2, "0")}</div>
            <div className="progress-track"><div className="progress-fill" style={{ width: (seconds / 30 * 100) + "%" }} /></div>
            <p className="game-sub">{seconds > 0 ? "Find an object. Get your camera ready." : "Time is up. Round complete."}</p>
            <ColorCamera targetName={activeColor.name} targetHex={activeColor.hex} />
            <button className="btn btn-secondary" style={{ width: "100%", marginTop: 14 }} onClick={nextRound} disabled={seconds > 0}> <Camera size={17} /> Preview next round </button>
            <div className="notice">Camera scanning and local color matching are active in this preview. Multiplayer rooms, cloud photo submission, AI object verification, and synced scoring are still pending.</div>
          </div>
        </section>
      )}

      <footer className="footer" id="about"><span>© 2026 COLORHUNT. FIND YOUR COLOR.</span><span>Made for friends, teams & good times.</span></footer>

      {modal && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setModal(null); setMessage(""); } }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="eyebrow"><span className="pulse-dot" /> LET&apos;S PLAY</div>
              <button className="btn btn-ghost" aria-label="Close dialog" onClick={() => { setModal(null); setMessage(""); }}><X size={18} /></button>
            </div>
            <h2 id="modal-title">{modal === "create" ? "Start your own hunt." : "Jump into the hunt."}</h2>
            <p>{modal === "create" ? "Create a room and invite your friends with a shareable code." : "Got a room code from your host? Enter it below and get in."}</p>
            <label className="field-label" htmlFor="player-name">YOUR PLAYER NAME</label>
            <input className="field" id="player-name" maxLength={18} placeholder="e.g. Color Ninja" value={playerName} onChange={(event) => setPlayerName(event.target.value)} />
            {modal === "join" && <><label className="field-label" htmlFor="room-code">ROOM CODE</label><input className="field" id="room-code" maxLength={8} placeholder="ENTER CODE" value={roomCode} onChange={(event) => setRoomCode(event.target.value.toUpperCase())} /></>}
            {message && <p role="alert" style={{ color: "#ff9292", marginBottom: 0 }}>{message}</p>}
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => startDemo(modal)} disabled={!playerName.trim()}>{modal === "create" ? "Create room" : "Join room"} <ArrowRight size={16} /></button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
