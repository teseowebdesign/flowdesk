import { useState } from "react";
import { MOCK_PROJECTS } from "../lib/data";
import Timeline from "../components/Timeline";
import PhaseDetail from "../components/PhaseDetail";
import ActivityLog from "../components/ActivityLog";
import { useToast } from "../components/UI";

export default function ClientView({ onBack }) {
  const project = MOCK_PROJECTS[0];
  const [selectedPhase, setSelectedPhase] = useState(project.phases[2]);
  const toast = useToast();

  const handleAction = (action, phase) => {
    const messages = {
      approve: "✓ Approvazione inviata al designer",
      revision: "✎ Revisione richiesta — il designer è stato notificato",
      upload: "📎 File caricato con successo",
      pay: "💳 Ricevuta caricata — in attesa di conferma",
    };
    if (messages[action]) toast(messages[action], "success");
  };

  return (
    <div className="page">
      {/* Minimal client nav */}
      <nav className="nav">
        <div className="container nav-inner">
          <div className="nav-logo">Flow<span>Desk</span></div>
          <div className="nav-actions">
            <span style={{ fontSize:13, color:"var(--muted)" }}>Vista cliente · {project.clientName}</span>
          </div>
        </div>
      </nav>

      {/* Delay banner */}
      {project.clientDelayDays > 0 && (
        <div style={{ background:"var(--amber-bg)", borderBottom:"1px solid #fcd34d44", padding:"11px 28px", display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:8, height:8, borderRadius:"50%", background:"#f59e0b", animation:"pulse 1.8s infinite", flexShrink:0 }}/>
          <span style={{ fontSize:13, color:"#92400e" }}>
            <strong>Stai causando un ritardo di +{project.clientDelayDays} giorni</strong> sulla consegna. Carica i materiali richiesti.
          </span>
        </div>
      )}

      <div className="container" style={{ padding:"28px 28px 60px" }}>

        {/* Header */}
        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontSize:24, fontWeight:700, letterSpacing:-0.6, margin:"0 0 4px" }}>{project.title}</h1>
          <div style={{ fontSize:14, color:"var(--muted)" }}>
            Gestito da <strong style={{color:"var(--black)"}}>Luca Designer</strong> · Consegna: <strong style={{color: project.clientDelayDays>0 ? "#b45309" : "var(--black)"}}>{project.deliveryCurrent}</strong>
          </div>
        </div>

        {/* Timeline */}
        <div className="card" style={{ marginBottom:16 }}>
          <div className="card-header">
            <span style={{ fontSize:11, fontWeight:600, color:"var(--muted)", letterSpacing:0.6, textTransform:"uppercase" }}>Il tuo progetto</span>
          </div>
          <div style={{ padding:"20px 24px" }}>
            <Timeline
              phases={project.phases}
              selectedId={selectedPhase?.id}
              onSelect={setSelectedPhase}
            />
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 300px", gap:16 }}>
          <div className="card card-pad">
            <PhaseDetail phase={selectedPhase} view="client" onAction={handleAction} />
          </div>
          <div className="card card-pad" style={{ maxHeight:420, overflowY:"auto" }}>
            <ActivityLog entries={project.log} />
          </div>
        </div>
      </div>
    </div>
  );
}
