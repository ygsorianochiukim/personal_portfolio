"use client";

import { useEffect, useRef, useState } from "react";

type PopupSpec = {
  id: number;
  title: string;
  body: React.ReactNode;
  buttons: string[];
  left: number;
  top: number;
};

const FORTUNES = [
  "You will find a sock today. It will not match.",
  "Beware the Wednesday. It approaches.",
  "A pigeon thinks about you sometimes.",
  "Your password is too obvious. (It's the cat's name, isn't it?)",
  "You will press Ctrl+S in your sleep tonight.",
  "Someone is googling you right now. It's you, in the future.",
  "Mercury is in microwave. This is bad for hot pockets.",
  "You forgot something. No, not that. Something else.",
  "Tomorrow you will have a craving. Honor it.",
  "The semicolon you missed is on line 47.",
];

const CONFETTI_COLORS = [
  "#ff0044",
  "#ffcc00",
  "#00ddff",
  "#33ff66",
  "#ff66ff",
  "#ffffff",
];

const DANCE_VIDEOS = ["/Download.mp4", "/Download (1).mp4", "/Download (2).mp4"];

export default function Home() {
  const [popups, setPopups] = useState<PopupSpec[]>([]);
  const popupIdRef = useRef(0);
  const claimBtnRef = useRef<HTMLButtonElement | null>(null);
  const runawayCountRef = useRef(0);
  const [claimPos, setClaimPos] = useState<{ left: number; top: number } | null>(
    null,
  );

  const [ramRunning, setRamRunning] = useState(false);
  const [ramPct, setRamPct] = useState(0);
  const [ramStatus, setRamStatus] = useState<string>("");

  const [fortune, setFortune] = useState<string>(
    "Click below to learn your future.",
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicOn, setMusicOn] = useState(false);

  function ensureMusicPlaying() {
    const a = audioRef.current;
    if (!a || !a.paused) return;
    void a
      .play()
      .then(() => setMusicOn(true))
      .catch(() => setMusicOn(false));
  }

  function openPopup(spec: Omit<PopupSpec, "id" | "left" | "top">) {
    const id = ++popupIdRef.current;
    const left = Math.max(
      20,
      Math.random() * Math.max(40, window.innerWidth - 380),
    );
    const top = Math.max(
      20,
      Math.random() * Math.max(40, window.innerHeight - 240),
    );
    setPopups((p) => [...p, { ...spec, id, left, top }]);
  }

  function closePopup(id: number) {
    setPopups((p) => p.filter((x) => x.id !== id));
  }

  function confettiBurst() {
    const root = document.body;
    for (let i = 0; i < 60; i++) {
      const c = document.createElement("div");
      c.style.position = "fixed";
      c.style.width = "10px";
      c.style.height = "10px";
      c.style.pointerEvents = "none";
      c.style.zIndex = "9999";
      c.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      c.style.left = Math.random() * window.innerWidth + "px";
      c.style.top = "-20px";
      const startRot = Math.random() * 360;
      c.style.transform = `rotate(${startRot}deg)`;
      root.appendChild(c);
      const dur = 1800 + Math.random() * 1500;
      const drift = (Math.random() - 0.5) * 300;
      c.animate(
        [
          { transform: `rotate(${startRot}deg)`, top: "-20px", opacity: 1 },
          {
            transform: `translateX(${drift}px) rotate(${Math.random() * 720}deg)`,
            top: window.innerHeight + 40 + "px",
            opacity: 1,
          },
        ],
        { duration: dur, easing: "ease-in" },
      ).onfinish = () => c.remove();
    }
  }

  function handleClaimMove(e: React.MouseEvent<HTMLButtonElement>) {
    const btn = claimBtnRef.current;
    if (!btn) return;
    if (runawayCountRef.current >= 6) return;
    const rect = btn.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    if (dist < 120) {
      runawayCountRef.current += 1;
      const maxX = window.innerWidth - rect.width - 40;
      const maxY = window.innerHeight - rect.height - 40;
      const nx = Math.max(20, Math.min(maxX, rect.left - dx * 2));
      const ny = Math.max(20, Math.min(maxY, rect.top - dy * 2));
      setClaimPos({ left: nx, top: ny });
    }
  }

  function handleClaimClick() {
    openPopup({
      title: "🎉 CONGRATULATIONS!",
      body: (
        <>
          <p>You caught the button! Your prize is:</p>
          <h2 style={{ textAlign: "center", margin: "10px 0" }}>Nothing 🎁</h2>
          <p>Thanks for playing!</p>
        </>
      ),
      buttons: ["Aw man"],
    });
  }

  function startRam() {
    if (ramRunning) return;
    setRamRunning(true);
    setRamPct(0);
    setRamStatus("");
    let pct = 0;
    const tick = () => {
      const inc = pct < 80 ? Math.random() * 15 : Math.random() * 1.2;
      pct = Math.min(99, pct + inc);
      setRamPct(pct);
      if (pct < 99) {
        setTimeout(tick, 250 + Math.random() * 300);
      } else {
        setRamStatus("Just one more moment... (this may take ∞ minutes)");
        setTimeout(() => {
          openPopup({
            title: "❌ Error 0xCAFEBABE",
            body: (
              <>
                <p>Could not install RAM because:</p>
                <ul style={{ paddingLeft: 20 }}>
                  <li>You can&apos;t actually download RAM</li>
                  <li>You never could</li>
                  <li>We just made that up</li>
                </ul>
                <p>Better luck next time!</p>
              </>
            ),
            buttons: ["Sigh"],
          });
          setRamRunning(false);
          setRamStatus("");
          setRamPct(0);
        }, 3000);
      }
    };
    tick();
  }

  function pickFortune() {
    setFortune("🔮 " + FORTUNES[Math.floor(Math.random() * FORTUNES.length)]);
    confettiBurst();
  }

  function reportBug() {
    openPopup({
      title: "🐞 Bug Report Submitted!",
      body: (
        <>
          <p>Thank you! Your bug has been:</p>
          <ul style={{ paddingLeft: 20 }}>
            <li>Carefully reviewed</li>
            <li>Tenderly considered</li>
            <li>Promptly ignored</li>
          </ul>
          <p>We will not get back to you.</p>
        </>
      ),
      buttons: ["Of course"],
    });
  }

  useEffect(() => {
    const t = setTimeout(() => {
      openPopup({
        title: "⚠ System Notification",
        body: (
          <>
            <p>
              <b>Your computer is fine.</b>
            </p>
            <p>
              Just kidding! It is. We just wanted you to read this in a scary
              font.
            </p>
            <p>Welcome to the prank zone. 🎈</p>
          </>
        ),
        buttons: ["OK", "Cancel"],
      });
    }, 600);

    let buf = "";
    const onKey = (e: KeyboardEvent) => {
      buf = (buf + e.key).slice(-3).toLowerCase();
      if (buf === "lol") confettiBurst();
    };
    window.addEventListener("keydown", onKey);

    // Try immediately — works if browser allows autoplay
    ensureMusicPlaying();

    // Fallback: any user interaction will kick it off, and we keep listening
    // forever so the music resumes if it ever gets paused (tab switch, etc.)
    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "touchstart",
      "scroll",
      "mousemove",
    ];
    events.forEach((ev) =>
      window.addEventListener(ev, ensureMusicPlaying, { passive: true }),
    );

    const onVisible = () => {
      if (document.visibilityState === "visible") ensureMusicPlaying();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      events.forEach((ev) =>
        window.removeEventListener(ev, ensureMusicPlaying),
      );
      document.removeEventListener("visibilitychange", onVisible);
      const a = audioRef.current;
      if (a) a.pause();
    };
  }, []);

  const dragRef = useRef<{
    id: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const d = dragRef.current;
      if (!d) return;
      setPopups((p) =>
        p.map((x) =>
          x.id === d.id
            ? { ...x, left: e.clientX - d.offsetX, top: e.clientY - d.offsetY }
            : x,
        ),
      );
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        fontFamily: '"Comic Sans MS", "Comic Sans", cursive',
        color: "yellow",
        textShadow: "2px 2px 0 #000, -2px -2px 0 #000",
        backgroundImage:
          "repeating-linear-gradient(45deg, #ff00ff, #ff00ff 20px, #00ffff 20px, #00ffff 40px)",
        overflowX: "hidden",
        position: "relative",
      }}
    >
      <audio
        ref={audioRef}
        src="/music.mp3"
        loop
        autoPlay
        preload="auto"
      />

      <style>{`
        @keyframes prank-rainbow {
          0%   { color: #ff0000; }
          25%  { color: #00ff00; }
          50%  { color: #0000ff; }
          75%  { color: #ffff00; }
          100% { color: #ff00ff; }
        }
        @keyframes prank-wobble {
          0%, 100% { transform: rotate(-2deg); }
          50%      { transform: rotate(2deg); }
        }
        @keyframes prank-spin { to { transform: rotate(360deg); } }
        @keyframes prank-marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
        @keyframes prank-name-scale {
          0%, 100% { transform: scale(1) rotate(-2deg); }
          25%      { transform: scale(1.25) rotate(2deg); }
          50%      { transform: scale(0.9)  rotate(-3deg); }
          75%      { transform: scale(1.15) rotate(3deg); }
        }
        @keyframes prank-letter-pop {
          0%, 100% { transform: scale(1)   translateY(0); }
          50%      { transform: scale(1.6) translateY(-12px); }
        }
        @keyframes prank-video-bob {
          0%, 100% { transform: translateY(0)    rotate(-6deg) scale(1);    }
          25%      { transform: translateY(-14px) rotate( 6deg) scale(1.08); }
          50%      { transform: translateY(0)    rotate(-4deg) scale(0.96); }
          75%      { transform: translateY(-14px) rotate( 6deg) scale(1.08); }
        }
        .prank-h1 {
          animation: prank-rainbow 1s infinite, prank-wobble 0.5s infinite;
        }
        .prank-marquee-track {
          display: inline-block;
          padding-left: 100%;
          animation: prank-marquee 18s linear infinite;
          white-space: nowrap;
        }
        .prank-name {
          display: inline-block;
          font-weight: 900;
          animation: prank-name-scale 1.4s ease-in-out infinite,
                     prank-rainbow 2s linear infinite;
          text-shadow: 3px 3px 0 #000, -3px -3px 0 #000, 0 0 18px #fff;
        }
        .prank-name span {
          display: inline-block;
          animation: prank-letter-pop 1s ease-in-out infinite;
        }
        .prank-video {
          width: 180px;
          height: 180px;
          object-fit: cover;
          border-radius: 12px;
          border: 4px solid yellow;
          box-shadow: 0 0 18px #ff00ff, 0 0 30px #00ffff;
          background: black;
          animation: prank-video-bob 0.6s ease-in-out infinite;
          margin: 0 8px;
        }
      `}</style>

      <div
        style={{
          position: "fixed",
          top: 10,
          right: 10,
          zIndex: 1000,
          padding: "8px 14px",
          background: musicOn ? "limegreen" : "#b00",
          color: "white",
          border: "3px solid white",
          borderRadius: 8,
          fontFamily: "inherit",
          fontSize: "1em",
          textShadow: "none",
          boxShadow: "2px 2px 0 #000",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {musicOn ? "🔊 Music: ALWAYS ON" : "🔇 Click anywhere to start music"}
      </div>

      <div
        style={{
          background: "black",
          color: "lime",
          fontFamily: "monospace",
          fontSize: "1.4em",
          padding: "6px 0",
          overflow: "hidden",
          textShadow: "none",
        }}
      >
        <div className="prank-marquee-track">
          🚨 CONGRATULATIONS!!! You are visitor number 1,000,000!!! 🎉 Click
          ANYWHERE to claim your prize! 🚨 Your computer may be infected with
          FUN! 🚨 Free RAM downloads now available! 🚨 A Nigerian prince has
          emailed YOU specifically! 🚨
        </div>
      </div>

      <div
        style={{
          background: "yellow",
          color: "red",
          fontWeight: "bold",
          textAlign: "center",
          padding: 10,
          fontSize: "1.5em",
          textShadow: "none",
          border: "5px dashed red",
          margin: 10,
        }}
      >
        ⚠️ WARNING: This website is 100% guaranteed* to be a prank ⚠️
        <br />
        <span style={{ fontSize: "0.5em" }}>*not actually guaranteed</span>
      </div>

      {/* Giant scaling name banner */}
      <div
        style={{
          textAlign: "center",
          padding: "20px 10px",
          background: "rgba(0,0,0,0.55)",
          borderTop: "4px solid #ff00ff",
          borderBottom: "4px solid #00ffff",
          margin: "10px 0",
          overflow: "hidden",
        }}
      >
        <div style={{ fontSize: "0.9em", opacity: 0.9, marginBottom: 6 }}>
          ✨ Brought to you by ✨
        </div>
        <div
          className="prank-name"
          style={{ fontSize: "3.2em", letterSpacing: "2px" }}
        >
          {"YVERT glynn soriano".split("").map((ch, i) => (
            <span
              key={i}
              style={{
                animationDelay: `${i * 0.07}s`,
                whiteSpace: "pre",
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      {/* Dancing video row */}
      <div
        style={{
          textAlign: "center",
          padding: "10px 0",
          background: "rgba(0,0,0,0.4)",
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 6,
        }}
      >
        {DANCE_VIDEOS.map((src, i) => (
          <video
            key={src}
            className="prank-video"
            src={src}
            autoPlay
            loop
            muted
            playsInline
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      <h1
        className="prank-h1"
        style={{
          fontSize: "3em",
          textAlign: "center",
          margin: 20,
        }}
      >
        ★ ★ ★ YOU HAVE WON!! ★ ★ ★
      </h1>

      <Card>
        <p style={{ fontSize: "1.3em" }}>
          Dear <b>Valued Customer #4815162342</b>,
        </p>
        <p>
          Our advanced AI has detected that you are the{" "}
          <b>1,000,000th visitor</b> to this page! As a reward, you have been
          selected to receive:
        </p>
        <ul style={{ fontSize: "1.2em", paddingLeft: 20 }}>
          <li>🍕 One (1) entire pizza</li>
          <li>💻 A brand new gaming laptop*</li>
          <li>🐱 The respect of three (3) cats</li>
          <li>🧠 +5 IQ points (limited time only)</li>
        </ul>
        <p style={{ fontSize: "0.7em" }}>
          *laptop is a drawing of a laptop on a napkin
        </p>
        <button
          ref={claimBtnRef}
          onMouseMove={handleClaimMove}
          onClick={handleClaimClick}
          style={{
            position: claimPos ? "fixed" : "relative",
            left: claimPos?.left,
            top: claimPos?.top,
            display: "block",
            margin: "30px auto",
            padding: "20px 40px",
            fontSize: "1.5em",
            background: "limegreen",
            color: "white",
            border: "4px solid white",
            borderRadius: 12,
            cursor: "pointer",
            transition: "top 0.2s, left 0.2s",
            fontFamily: "inherit",
            zIndex: 50,
          }}
        >
          CLAIM YOUR PRIZE NOW
        </button>
      </Card>

      <Card>
        <h2 style={{ textAlign: "center" }}>💾 Free RAM Download</h2>
        <p>Your computer is running slow? Download more RAM with one click!</p>
        <button
          onClick={startRam}
          disabled={ramRunning}
          style={{
            display: "block",
            margin: "0 auto",
            padding: "20px 40px",
            fontSize: "1.5em",
            background: "limegreen",
            color: "white",
            border: "4px solid white",
            borderRadius: 12,
            cursor: ramRunning ? "default" : "pointer",
            fontFamily: "inherit",
            opacity: ramRunning ? 0.7 : 1,
          }}
        >
          ⬇ Download 64GB of RAM
        </button>

        {ramRunning && (
          <div
            style={{
              background: "#222",
              border: "3px solid white",
              height: 30,
              borderRadius: 6,
              overflow: "hidden",
              marginTop: 10,
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${ramPct.toFixed(0)}%`,
                background: "linear-gradient(90deg, #0f0, #0ff)",
                color: "black",
                fontWeight: "bold",
                textAlign: "center",
                lineHeight: "30px",
                textShadow: "none",
                transition: "width 0.4s",
              }}
            >
              {ramPct.toFixed(0)}%
            </div>
          </div>
        )}
        {ramStatus && (
          <p style={{ textAlign: "center", marginTop: 10 }}>
            <span
              style={{
                display: "inline-block",
                width: 16,
                height: 16,
                border: "3px solid #fff",
                borderTopColor: "red",
                borderRadius: "50%",
                animation: "prank-spin 0.8s linear infinite",
                verticalAlign: "middle",
                marginRight: 6,
              }}
            />
            {ramStatus}
          </p>
        )}
      </Card>

      <Card>
        <h2 style={{ textAlign: "center" }}>
          🔮 Definitely-Real Fortune Teller
        </h2>
        <p style={{ fontSize: "1.3em", textAlign: "center" }}>{fortune}</p>
        <button
          onClick={pickFortune}
          style={{
            display: "block",
            margin: "0 auto",
            padding: "20px 40px",
            fontSize: "1.5em",
            background: "limegreen",
            color: "white",
            border: "4px solid white",
            borderRadius: 12,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Reveal My Destiny
        </button>
      </Card>

      <Card>
        <h2 style={{ textAlign: "center" }}>🐛 Bug Report</h2>
        <p>Notice anything weird? Report it here:</p>
        <p style={{ textAlign: "center" }}>
          <span
            onClick={reportBug}
            style={{
              color: "cyan",
              textDecoration: "underline",
              cursor: "pointer",
            }}
          >
            Click here to report a bug
          </span>
        </p>
      </Card>

      <div style={{ textAlign: "center", padding: 30, fontSize: "0.9em" }}>
        © 2026 TotallyLegitDownloads.biz — Not affiliated with anything real.
        <br />
        By scrolling this far, you have agreed to receive 47 (forty-seven) hugs.
        <br />
        <span style={{ opacity: 0.8, fontSize: "0.8em" }}>
          (psst: try typing &quot;lol&quot; anywhere)
        </span>
        <br />
        <span style={{ fontSize: "0.9em" }}>
          Made with chaos by{" "}
          <b style={{ color: "yellow" }}>YVERT glynn soriano</b>
        </span>
      </div>

      {popups.map((p) => (
        <div
          key={p.id}
          style={{
            position: "fixed",
            width: 360,
            left: p.left,
            top: p.top,
            background: "#c0c0c0",
            color: "black",
            border: "2px outset #fff",
            boxShadow: "4px 4px 0 #000",
            fontFamily: '"MS Sans Serif", Tahoma, sans-serif',
            textShadow: "none",
            zIndex: 999,
          }}
        >
          <div
            onMouseDown={(e) => {
              const target = e.currentTarget.parentElement as HTMLElement;
              const rect = target.getBoundingClientRect();
              dragRef.current = {
                id: p.id,
                offsetX: e.clientX - rect.left,
                offsetY: e.clientY - rect.top,
              };
            }}
            style={{
              background: "linear-gradient(90deg, navy, #1084d0)",
              color: "white",
              padding: "4px 8px",
              fontWeight: "bold",
              display: "flex",
              justifyContent: "space-between",
              cursor: "move",
              userSelect: "none",
            }}
          >
            <span>{p.title}</span>
            <button
              onClick={() => closePopup(p.id)}
              style={{
                background: "#c0c0c0",
                border: "1px outset white",
                width: 22,
                height: 20,
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>
          <div style={{ padding: 14 }}>
            {p.body}
            <div style={{ textAlign: "right", marginTop: 10 }}>
              {p.buttons.map((label, i) => (
                <button
                  key={i}
                  onClick={() => closePopup(p.id)}
                  style={{
                    background: "#c0c0c0",
                    border: "2px outset white",
                    padding: "4px 16px",
                    marginLeft: 6,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "rgba(0,0,0,0.7)",
        border: "3px solid yellow",
        padding: 20,
        margin: "20px auto",
        maxWidth: 600,
        borderRadius: 10,
      }}
    >
      {children}
    </div>
  );
}
