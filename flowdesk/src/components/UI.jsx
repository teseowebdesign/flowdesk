import { useState, useEffect, createContext, useContext, useCallback } from "react";

// ─── TOAST ───────────────────────────────────────────────
const ToastCtx = createContext(null);
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, type = "default") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)", display:"flex", flexDirection:"column", gap:8, zIndex:9999 }}>
        {toasts.map(t => (
          <div key={t.id} className="toast" style={{ background: t.type==="error" ? "#991b1b" : "var(--dark)" }}>
            {t.type === "success" && <span>✓</span>}
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

// ─── MODAL ───────────────────────────────────────────────
export function Modal({ onClose, children }) {
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal anim-scaleIn" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// ─── SLA TIMER ──────────────────────────────────────────
export function SLATimer({ startedAt, hours }) {
  const [rem, setRem] = useState(0);
  useEffect(() => {
    const tick = () => setRem((startedAt + hours * 3600000) - Date.now());
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, [startedAt, hours]);
  const expired = rem <= 0;
  const abs = Math.abs(rem);
  const h = Math.floor(abs / 3600000);
  const m = Math.floor((abs % 3600000) / 60000);
  const s = Math.floor((abs % 60000) / 1000);
  return (
    <span className="mono" style={{ fontSize:11, fontWeight:600, color: expired ? "var(--red)" : "#b45309" }}>
      {expired
        ? `Scaduto · ${h}h ${m}m fa`
        : `${h}h ${String(m).padStart(2,"0")}m ${String(s).padStart(2,"0")}s`
      }
    </span>
  );
}

// ─── STAT CARD ───────────────────────────────────────────
export function StatCard({ label, value, sub, accent }) {
  return (
    <div className="card card-pad" style={{ flex:1, minWidth:140 }}>
      <div style={{ fontSize:11, fontWeight:600, color:"var(--muted)", letterSpacing:0.5, textTransform:"uppercase", marginBottom:8 }}>{label}</div>
      <div style={{ fontSize:26, fontWeight:700, letterSpacing:-1, color: accent || "var(--black)", lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:12, color:"var(--muted)", marginTop:4 }}>{sub}</div>}
    </div>
  );
}

// ─── AVATAR ──────────────────────────────────────────────
export function Avatar({ name, size = 32 }) {
  const initials = name?.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase() || "?";
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:"var(--black)", color:"var(--white)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.38, fontWeight:700, flexShrink:0 }}>
      {initials}
    </div>
  );
}
