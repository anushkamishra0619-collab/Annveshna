import { useEffect, useRef, useState } from "react";
import { LuMapPin, LuTimer, LuShieldCheck, LuUser, LuBuilding2, LuGlobe, LuArrowRight, LuLogOut } from "react-icons/lu";
import { Logo, ThemeBtn } from "./ui";

function LandingAccess({ auth, onAuth, onSignOut, go }) {
  const [role, setRole] = useState("public");
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = (event) => {
    event.preventDefault();
    if (mode === "signup" && name.trim().length < 2) {
      setError("Enter your name to create a demo profile.");
      return;
    }
    if (password.length < 6) {
      setError("Enter a password with at least 6 characters.");
      return;
    }
    onAuth({ role, name: name.trim() || email.split("@")[0], email: email.trim() });
  };

  if (auth) {
    const official = auth.role === "official";
    return (
      <aside className="landing-access signed-in-card">
        <span className="access-kicker"><LuShieldCheck /> Demo access active</span>
        <h2>{official ? "Official dashboard" : "Welcome to CivicSync"}</h2>
        <p>Signed in as <b>{auth.name || auth.email}</b></p>
        <button className="btn primary access-submit" onClick={() => go(official ? "overview" : "public")}>
          {official ? "Open official dashboard" : "Open public dashboard"} <LuArrowRight />
        </button>
        {!official && <button className="btn access-submit" onClick={() => go("report")}>Report an issue</button>}
        <button className="access-signout" onClick={onSignOut}><LuLogOut /> Sign out</button>
      </aside>
    );
  }

  return (
    <aside className="landing-access">
      <span className="access-kicker"><LuShieldCheck /> CivicSync access</span>
      <h2>{mode === "signin" ? "Sign in to continue" : "Create your profile"}</h2>
      <p className="access-intro">Choose your portal. Public dashboard reports can also be viewed without signing in.</p>
      <div className="access-tabs" role="group" aria-label="Account action">
        <button type="button" className={mode === "signin" ? "selected" : ""} onClick={() => { setMode("signin"); setError(""); }}>Sign in</button>
        <button type="button" className={mode === "signup" ? "selected" : ""} onClick={() => { setMode("signup"); setError(""); }}>Sign up</button>
      </div>
      <form className="access-form" onSubmit={submit}>
        <label htmlFor="access-role">Sign in as</label>
        <select id="access-role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="public">Public / Citizen</option>
          <option value="official">Official</option>
        </select>
        {mode === "signup" && (
          <>
            <label htmlFor="access-name">Name</label>
            <input id="access-name" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
          </>
        )}
        <label htmlFor="access-email">Email</label>
        <input id="access-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <label htmlFor="access-password">Password</label>
        <input id="access-password" type="password" required minLength={6} value={password}
          onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" />
        {error && <span className="access-error" role="alert">{error}</span>}
        <button className="btn primary access-submit" type="submit">{mode === "signin" ? "Sign in" : "Create account"} <LuArrowRight /></button>
      </form>
      <small className="access-disclaimer">Demo sign-in is stored only in this browser. Accounts and passwords are not verified or sent to a server.</small>
    </aside>
  );
}

export default function Landing({ go, theme, toggle, auth, onAuth, onSignOut, notice, toast }) {
  const portalGridRef = useRef(null);
  const portalRingRef = useRef(null);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const lastFrameRef = useRef(0);
  const dragRef = useRef({ active: false, x: 0, moved: false });
  const [portalRadius, setPortalRadius] = useState(300);
  const cards = [
    [LuUser, "Citizen Portal", "Report an issue in seconds, track it live, and watch missed deadlines climb to higher authority.", "report"],
    [LuBuilding2, "Official Dashboard", "Assigned complaints, deadline countdowns, escalation alerts and resolution verification in one console.", "overview"],
    [LuGlobe, "Public Dashboard", "Open city statistics, department performance and a public complaint feed. Transparency for everyone.", "public"],
  ];

  const portalAngle = 360 / cards.length;

  useEffect(() => {
    const updateRadius = () => {
      const card = portalGridRef.current?.querySelector(".portal-card");
      if (card) setPortalRadius(card.getBoundingClientRect().width * 0.86);
    };
    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  useEffect(() => {
    const ring = portalRingRef.current;
    if (!ring) return undefined;
    let frameId;
    const rotationSpeed = 42;
    const draw = (now) => {
      const dt = lastFrameRef.current ? Math.min((now - lastFrameRef.current) / 1000, 0.1) : 0;
      lastFrameRef.current = now;
      if (!dragRef.current.active) {
        if (Math.abs(velocityRef.current) > 0.01) {
          rotationRef.current += velocityRef.current * dt;
          velocityRef.current *= 0.94;
        } else {
          rotationRef.current += rotationSpeed * dt;
        }
      }
      ring.style.transform = `translateZ(${-portalRadius}px) rotateY(${rotationRef.current}deg)`;
      frameId = window.requestAnimationFrame(draw);
    };
    frameId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frameId);
  }, [portalRadius]);

  const handlePortalKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      rotationRef.current += portalAngle;
      velocityRef.current = 0;
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      rotationRef.current -= portalAngle;
      velocityRef.current = 0;
    }
  };

  const handlePointerDown = (event) => {
    if (event.target.closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { active: true, x: event.clientX, moved: false };
    velocityRef.current = 0;
    lastFrameRef.current = 0;
  };
  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.x;
    dragRef.current.x = event.clientX;
    if (Math.abs(dx) > 2) dragRef.current.moved = true;
    const rotation = dx * 0.5;
    rotationRef.current += rotation;
    velocityRef.current = rotation * 60;
  };
  const handlePointerUp = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current.active = false;
  };
  const advancePortal = () => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    rotationRef.current -= portalAngle;
    velocityRef.current = 0;
  };

  return (
    <div className="landing">
      {toast && <div className="toast-notice" role="status">{toast}</div>}
      <div className="wrap">
        <div className="landing-top">
          <Logo sub="Civic Issue Escalation" />
          <div style={{ display: "flex", gap: 12 }}>
            <ThemeBtn theme={theme} toggle={toggle} />
            <button className="btn soft" style={{ border: "1px solid #f1c0ac" }} onClick={() => go("report")}>Report an Issue</button>
          </div>
        </div>
        <div className="landing-content">
          <div className="landing-hero">
            <div className="landing-intro">
              <div className="eyebrow" style={{ color: "var(--accent)", letterSpacing: "0.2em" }}>Civic Issue Escalation System</div>
              <h1>Your complaint cannot be <em>ignored</em> anymore.</h1>
              <p className="lead">
                Report a civic problem in seconds. It reaches the right officer with a fix deadline. Missed deadline? It climbs to higher authority - all the way to the Commissioner.
              </p>
              <div className="chips">
                <span><LuMapPin /> GPS auto-tag</span>
                <span><LuTimer /> Deadline tracking</span>
                <span><LuShieldCheck /> Escalation tracking</span>
              </div>
            </div>
            <LandingAccess auth={auth} onAuth={onAuth} onSignOut={onSignOut} go={go} />
          </div>
          {notice && <div className="access-notice" role="status">{notice}</div>}
          <div
            className="portal-grid"
            role="group"
            aria-label="CivicSync portals carousel. Drag or use the arrow keys to rotate."
            tabIndex={0}
            onKeyDown={handlePortalKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            ref={portalGridRef}
          >
            <div className="portal-ring-tilt">
              <div className="portal-ring" ref={portalRingRef}>
                {cards.map(([I, t, d, to], index) => (
                  <div
                    className="portal-face"
                    key={t}
                    style={{ transform: `rotateY(${index * portalAngle}deg) translateZ(${portalRadius}px)` }}
                  >
                    <article
                      className="card portal portal-card"
                      onClick={advancePortal}
                      aria-label={t}
                    >
                      <div className="ic"><I /></div>
                      <h3>{t}</h3>
                      <p>{d}</p>
                      <button
                        type="button"
                        className="open portal-open"
                        onClick={(event) => {
                          event.stopPropagation();
                          go(to);
                        }}
                      >
                        Open <LuArrowRight />
                      </button>
                    </article>
                    <div className="portal-back" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <footer className="landing-footer">
        <div className="wrap">
          <div className="landing-footer-main">
            <div className="landing-footer-brand">
              <div className="logo-mark"><LuShieldCheck /></div>
              <div>
                <strong>CivicSync</strong>
                <p>Report civic issues, follow their progress, and help build a more accountable city.</p>
              </div>
            </div>
            <nav className="landing-footer-nav" aria-label="Footer navigation">
              <h2>Explore portals</h2>
              <button type="button" onClick={() => go("report")}>Citizen Portal</button>
              <button type="button" onClick={() => go("overview")}>Official Dashboard</button>
              <button type="button" onClick={() => go("public")}>Public Dashboard</button>
            </nav>
          </div>
          <div className="landing-footer-bottom">
            <span>© {new Date().getFullYear()} CivicSync. All rights reserved.</span>
            <span>Stay connected. Stay impactful.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}