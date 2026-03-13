import { useState } from "react";
import { STATUS_MAP, OWNER_MAP } from "../lib/data";
import { SLATimer, Modal } from "./UI";

const MATERIAL_FILES = [
  "Brief del progetto (.pdf, .doc)",
  "Logo in vettoriale (.ai, .svg, .eps)",
  "Immagini prodotto — min. 5, alta risoluzione",
];

function ForceModal({ phase, onConfirm, onClose }) {
  return (
    <Modal onClose={onClose}>
      <div style={{ width:48, height:48, borderRadius:14, background:"var(--amber-bg)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, marginBottom:20 }}>⚡</div>
      <div style={{ fontSize:19, fontWeight:700, letterSpacing:-0.4, marginBottom:8 }}>Forza avanzamento</div>
      <div style={{ fontSize:14, color:"var(--muted)", lineHeight:1.6, marginBottom:28 }}>
        Stai avanzando prima che <strong style={{color:"var(--black)"}}>{phase.title}</strong> sia completata. Questa azione viene registrata nel log ed è visibile al cliente.
      </div>
      <div style={{ display:"flex", gap:10 }}>
        <button className="btn btn-primary" style={{flex:1}} onClick={onConfirm}>Conferma</button>
        <button className="btn btn-secondary" style={{flex:1}} onClick={onClose}>Annulla</button>
      </div>
    </Modal>
  );
}

export default function PhaseDetail({ phase, view, onAction }) {
  const [forceModal, setForceModal] = useState(false);
  if (!phase) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:300, color:"var(--muted)", gap:8 }}>
      <div style={{ fontSize:24 }}>👆</div>
      <div style={{ fontSize:13 }}>Seleziona una fase dalla timeline</div>
    </div>
  );

  const st = STATUS_MAP[phase.status];
  const ow = OWNER_MAP[phase.owner];
  const locked = phase.status === "locked";

  return (
    <div className="anim-fadeUp" key={phase.id}>
      {forceModal && (
        <ForceModal
          phase={phase}
          onClose={() => setForceModal(false)}
          onConfirm={() => { setForceModal(false); onAction("force", phase); }}
        />
      )}

      {/* Header */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:22, gap:12 }}>
        <div>
          <div style={{ fontSize:24, marginBottom:8 }}>{phase.icon}</div>
          <h2 style={{ fontSize:20, fontWeight:700, letterSpacing:-0.5, margin:"0 0 8px" }}>{phase.title}</h2>
          <div style={{ display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
            <span className="tag" style={{ background:st.bg, color:st.color }}>
              <span style={{ width:6, height:6, borderRadius:"50%", background:st.color, display:"inline-block" }}/>
              {st.label}
            </span>
            <span className="tag" style={{ background:ow.bg, color:ow.color }}>{ow.label}</span>
            {phase.gate && <span className="tag tag-gray">🔒 Gate</span>}
          </div>
        </div>
        <div style={{ textAlign:"right", flexShrink:0 }}>
          <div style={{ fontSize:11, color:"var(--muted)", marginBottom:3, fontWeight:600, letterSpacing:0.3, textTransform:"uppercase" }}>Scadenza</div>
          <div className="mono" style={{ fontSize:15, fontWeight:600, color:"var(--black)" }}>{phase.due}</div>
        </div>
      </div>

      {/* Revision bar */}
      {phase.rev && !locked && (
        <div style={{ background:"var(--light)", borderRadius:"var(--radius)", padding:"14px 16px", marginBottom:14, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:13, color:"var(--mid)" }}>Revisioni incluse</span>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ display:"flex", gap:4 }}>
              {Array.from({length:phase.rev.total}).map((_,i)=>(
                <div key={i} style={{ width:28, height:6, borderRadius:3, background: i < phase.rev.used ? "var(--black)" : "var(--border)" }}/>
              ))}
            </div>
            <span className="mono" style={{ fontSize:13, fontWeight:600 }}>{phase.rev.used}/{phase.rev.total}</span>
          </div>
        </div>
      )}

      {/* SLA panel */}
      {phase.sla && phase.status === "waiting_client" && (
        <div style={{ background:"var(--amber-bg)", borderRadius:"var(--radius)", padding:"14px 16px", marginBottom:14, display:"flex", alignItems:"center", justifyContent:"space-between", border:"1px solid #fcd34d44" }}>
          <span style={{ fontSize:13, color:"var(--amber)" }}>SLA risposta cliente ({phase.sla.hours}h)</span>
          <SLATimer startedAt={phase.sla.startedAt} hours={phase.sla.hours} />
        </div>
      )}

      {/* Materials list */}
      {phase.type === "materials" && phase.status === "waiting_client" && (
        <div style={{ border:"1px solid var(--border)", borderRadius:"var(--radius)", overflow:"hidden", marginBottom:16 }}>
          <div style={{ padding:"11px 16px", background:"var(--light)", borderBottom:"1px solid var(--border)" }}>
            <span style={{ fontSize:12, fontWeight:600, color:"var(--mid)", textTransform:"uppercase", letterSpacing:0.4 }}>File richiesti al cliente</span>
          </div>
          {MATERIAL_FILES.map((f, i, arr) => (
            <div key={i} style={{ padding:"12px 16px", borderBottom:i<arr.length-1?"1px solid var(--border)":"none", display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:18, height:18, borderRadius:4, border:"1.5px dashed var(--border)", flexShrink:0 }}/>
              <span style={{ fontSize:13, color:"var(--mid)" }}>{f}</span>
            </div>
          ))}
        </div>
      )}

      {/* Completed */}
      {(phase.status === "completed" || phase.status === "approved") && (
        <div style={{ background:"var(--green-bg)", borderRadius:"var(--radius)", padding:16, marginBottom:16, display:"flex", alignItems:"center", gap:12, border:"1px solid #bbf7d0" }}>
          <div style={{ width:34, height:34, borderRadius:"50%", background:"var(--green-bg)", border:"2px solid var(--green)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>✓</div>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color:"var(--green)" }}>Fase completata</div>
            {phase.gate && <div style={{ fontSize:12, color:"#2da44e", marginTop:2 }}>Gate aperto — fase successiva sbloccata</div>}
          </div>
        </div>
      )}

      {/* Locked */}
      {locked && (
        <div style={{ background:"var(--light)", borderRadius:"var(--radius)", padding:16, marginBottom:16 }}>
          <div style={{ fontSize:13, color:"var(--muted)" }}>🔒 In attesa del completamento delle fasi precedenti</div>
        </div>
      )}

      {/* ─── FREELANCER ACTIONS ─── */}
      {view === "freelancer" && !locked && (
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginTop:8 }}>
          {phase.status === "waiting_client" && (
            <>
              <button className="btn btn-secondary" onClick={() => onAction("reminder", phase)}>
                📧 Invia reminder
              </button>
              <button className="btn btn-danger" onClick={() => setForceModal(true)}>
                ⚡ Forza avanzamento
              </button>
            </>
          )}
          {phase.status === "in_progress" && (
            <button className="btn btn-primary" onClick={() => onAction("submit", phase)}>
              📤 Richiedi approvazione
            </button>
          )}
          {phase.status === "pending" && (
            <button className="btn btn-primary" onClick={() => onAction("start", phase)}>
              ▶ Inizia fase
            </button>
          )}
        </div>
      )}

      {/* ─── CLIENT ACTIONS ─── */}
      {view === "client" && phase.status === "waiting_client" && (
        <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:8 }}>
          <div style={{ background:"var(--amber-bg)", borderRadius:"var(--radius)", padding:14, fontSize:13, color:"#92400e", lineHeight:1.6, border:"1px solid #fcd34d44" }}>
            👋 <strong>Tocca a te!</strong> Completa questa fase per sbloccare il progetto.
          </div>
          {phase.type === "materials" && (
            <button className="btn btn-primary btn-lg" onClick={() => onAction("upload", phase)}>
              📎 Carica file
            </button>
          )}
          {(phase.type === "approval" || phase.type === "materials") && (
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-primary" style={{flex:1}} onClick={() => onAction("approve", phase)}>
                ✓ Approvo
              </button>
              <button className="btn btn-secondary" style={{flex:1}} onClick={() => onAction("revision", phase)}>
                ✎ Chiedo revisione
              </button>
            </div>
          )}
          {phase.type === "payment" && (
            <button className="btn btn-primary btn-lg" onClick={() => onAction("pay", phase)}>
              💳 Ho pagato — carica ricevuta
            </button>
          )}
        </div>
      )}
    </div>
  );
}
