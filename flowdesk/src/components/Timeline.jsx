import { useState } from "react";
import { STATUS_MAP, OWNER_MAP } from "../lib/data";
import { SLATimer } from "./UI";

function PhasePill({ phase, active, onClick }) {
  const st = STATUS_MAP[phase.status];
  const locked = phase.status === "locked";
  const [hov, setHov] = useState(false);

  return (
    <button
      onClick={() => !locked && onClick(phase)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        all:"unset",
        cursor: locked ? "default" : "pointer",
        display:"flex", flexDirection:"column", alignItems:"flex-start",
        width:158, flexShrink:0,
        background: active ? "var(--black)" : hov && !locked ? "var(--light)" : "var(--white)",
        border:`1.5px solid ${active ? "var(--black)" : locked ? "var(--border)" : hov ? "#aaa" : "var(--border)"}`,
        borderRadius:16, padding:"15px 14px 13px",
        transition:"all 0.15s ease",
        opacity: locked ? 0.45 : 1,
        boxShadow: active
          ? "0 4px 20px rgba(0,0,0,0.2)"
          : hov && !locked ? "0 2px 10px rgba(0,0,0,0.07)"
          : "none",
        position:"relative",
      }}
    >
      {phase.gate && (
        <div style={{
          position:"absolute", top:-8, right:10,
          background: active ? "rgba(255,255,255,0.15)" : "var(--light)",
          borderRadius:20, padding:"2px 7px",
          fontSize:9, fontWeight:700, letterSpacing:0.8,
          color: active ? "rgba(255,255,255,0.5)" : "var(--muted)",
          textTransform:"uppercase",
        }}>gate</div>
      )}

      {/* Status dot + label */}
      <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:9 }}>
        <div style={{
          width:7, height:7, borderRadius:"50%",
          background: active ? "rgba(255,255,255,0.7)" : st.color,
          animation: phase.status === "waiting_client" ? "pulse 1.8s infinite" : "none",
        }}/>
        <span style={{
          fontSize:10, fontWeight:600, letterSpacing:0.2, fontFamily:"var(--font-mono)",
          color: active ? "rgba(255,255,255,0.55)" : st.color,
        }}>{st.label}</span>
      </div>

      {/* Title */}
      <div style={{
        fontSize:13, fontWeight:700, lineHeight:1.25, marginBottom:9,
        color: active ? "var(--white)" : "var(--black)",
        letterSpacing:-0.2,
      }}>{phase.title}</div>

      {/* Owner + Due */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", width:"100%", gap:4 }}>
        <span style={{ fontSize:11, color: active ? "rgba(255,255,255,0.45)" : "var(--muted)" }}>
          {phase.owner === "freelancer" ? "Designer" : "Cliente"}
        </span>
        <span style={{ fontSize:11, color: active ? "rgba(255,255,255,0.35)" : "#ccc", fontFamily:"var(--font-mono)" }}>
          {phase.due}
        </span>
      </div>

      {/* Revision pills */}
      {phase.rev && !locked && (
        <div style={{ display:"flex", gap:3, marginTop:9 }}>
          {Array.from({length:phase.rev.total}).map((_,i)=>(
            <div key={i} style={{
              width:20, height:4, borderRadius:2,
              background: i < phase.rev.used
                ? (active ? "rgba(255,255,255,0.7)" : "var(--black)")
                : (active ? "rgba(255,255,255,0.2)" : "var(--border)"),
            }}/>
          ))}
        </div>
      )}

      {/* SLA Timer */}
      {phase.sla && phase.status === "waiting_client" && (
        <div style={{ marginTop:8 }}>
          <SLATimer startedAt={phase.sla.startedAt} hours={phase.sla.hours} />
        </div>
      )}
    </button>
  );
}

function Arrow({ done }) {
  return (
    <div style={{ display:"flex", alignItems:"center", flexShrink:0, width:20 }}>
      <div style={{ height:1.5, width:"100%", background: done ? "var(--black)" : "var(--border)" }}/>
      <svg width="5" height="8" viewBox="0 0 5 8" fill="none" style={{ flexShrink:0, marginLeft:-1 }}>
        <path d="M0 0L5 4L0 8" stroke={done ? "var(--black)" : "var(--border)"} strokeWidth="1.5" fill="none"/>
      </svg>
    </div>
  );
}

export default function Timeline({ phases, selectedId, onSelect }) {
  return (
    <div style={{ overflowX:"auto", paddingBottom:6 }}>
      <div style={{ display:"flex", alignItems:"center", width:"fit-content", gap:0 }}>
        {phases.map((ph, i) => (
          <div key={ph.id} style={{ display:"flex", alignItems:"center" }}>
            <PhasePill
              phase={ph}
              active={selectedId === ph.id}
              onClick={onSelect}
            />
            {i < phases.length - 1 && (
              <Arrow done={ph.status === "completed" || ph.status === "approved"} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
