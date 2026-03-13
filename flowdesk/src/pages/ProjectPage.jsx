import { useState, useCallback } from "react";
import { PROJECT_TYPES } from "../lib/data";
import { Avatar, useToast } from "../components/UI";
import Timeline from "../components/Timeline";
import PhaseDetail from "../components/PhaseDetail";
import ActivityLog from "../components/ActivityLog";

export default function ProjectPage({ project: initialProject, onBack }) {
  const [project, setProject] = useState(initialProject);
  const [selectedPhase, setSelectedPhase] = useState(initialProject.phases[2]);
  const [view, setView] = useState("freelancer");
  const toast = useToast();

  const handleAction = useCallback((action, phase) => {
    switch (action) {
      case "reminder":
        toast("📧 Reminder inviato al cliente", "success");
        break;
      case "force":
        toast("⚡ Avanzamento forzato — registrato nel log", "success");
        setProject(p => ({
          ...p,
          log: [{ id: Date.now(), actor:"freelancer", text:`Ha forzato l'avanzamento su "${phase.title}"`, time:"Adesso" }, ...p.log],
        }));
        break;
      case "submit":
        toast("📤 Approvazione richiesta al cliente", "success");
        setProject(p => ({
          ...p,
          phases: p.phases.map(ph => ph.id === phase.id ? {...ph, status:"waiting_client"} : ph),
          log: [{ id:Date.now(), actor:"freelancer", text:`Ha richiesto approvazione su "${phase.title}"`, time:"Adesso" }, ...p.log],
        }));
        setSelectedPhase(ph => ph.id === phase.id ? {...ph, status:"waiting_client"} : ph);
        break;
      case "approve":
        toast("✓ Fase approvata!", "success");
        setProject(p => ({
          ...p,
          phases: p.phases.map(ph => ph.id === phase.id ? {...ph, status:"approved"} : ph),
          log: [{ id:Date.now(), actor:"client", text:`Ha approvato "${phase.title}"`, time:"Adesso" }, ...p.log],
        }));
        setSelectedPhase(ph => ph.id === phase.id ? {...ph, status:"approved"} : ph);
        break;
      case "revision":
        toast("✎ Revisione richiesta al designer", "success");
        setProject(p => ({
          ...p,
          phases: p.phases.map(ph => ph.id === phase.id
            ? {...ph, status:"in_revision", rev: ph.rev ? {...ph.rev, used: ph.rev.used+1} : null}
            : ph),
          log: [{ id:Date.now(), actor:"client", text:`Ha richiesto revisione su "${phase.title}"`, time:"Adesso" }, ...p.log],
        }));
        setSelectedPhase(ph => ph.id === phase.id ? {...ph, status:"in_revision", rev: ph.rev ? {...ph.rev, used: Math.min(ph.rev.used+1, ph.rev.total)} : null} : ph);
        break;
      case "upload":
      case "pay":
        toast("📎 File caricato — in attesa di conferma", "success");
        setProject(p => ({
          ...p,
          log: [{ id:Date.now(), actor:"client", text:`Ha caricato un file su "${phase.title}"`, time:"Adesso" }, ...p.log],
        }));
        break;
      default: break;
    }
  }, [toast]);

  const copyLink = () => {
    navigator.clipboard?.writeText(`https://flowdesk.app/c/${project.id}`).catch(()=>{});
    toast("🔗 Link cliente copiato!", "success");
  };

  const hasDelay = project.clientDelayDays > 0;

  return (
    <div className="page">
      {/* Nav */}
      <nav className="nav">
        <div className="container nav-inner">
          <button className="btn btn-ghost btn-sm" onClick={onBack} style={{ padding:"6px 10px" }}>← Dashboard</button>
          <span className="nav-sep">/</span>
          <span className="nav-crumb">{project.title}</span>
          <div className="nav-actions">
            {/* View toggle */}
            <div style={{ display:"flex", background:"var(--light)", borderRadius:9, padding:3 }}>
              {[{k:"freelancer",l:"Designer"},{k:"client",l:"Cliente"}].map(({k,l}) => (
                <button key={k} onClick={() => setView(k)} style={{
                  background: view===k ? "var(--white)" : "transparent",
                  border:"none", borderRadius:7, padding:"5px 13px",
                  fontSize:12, fontWeight: view===k ? 600 : 500,
                  color: view===k ? "var(--black)" : "var(--muted)",
                  cursor:"pointer", transition:"all 0.15s",
                  boxShadow: view===k ? "0 1px 4px rgba(0,0,0,0.1)" : "none",
                }}>{l}</button>
              ))}
            </div>
            <button className="btn btn-primary btn-sm" onClick={copyLink}>🔗 Condividi</button>
            <Avatar name="Luca Designer" size={30} />
          </div>
        </div>
      </nav>

      {/* Client alert */}
      {view === "client" && hasDelay && (
        <div style={{ background:"var(--amber-bg)", borderBottom:"1px solid #fcd34d44", padding:"11px 28px", display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:8, height:8, borderRadius:"50%", background:"#f59e0b", animation:"pulse 1.8s infinite", flexShrink:0 }}/>
          <span style={{ fontSize:13, color:"var(--amber)" }}>
            <strong>Stai causando un ritardo di +{project.clientDelayDays} giorni</strong> sulla consegna. Carica i materiali per sbloccare la produzione.
          </span>
        </div>
      )}

      <div className="container" style={{ padding:"28px 28px 60px" }}>

        {/* Project header */}
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24, flexWrap:"wrap", gap:16 }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:5 }}>
              <h1 style={{ fontSize:26, fontWeight:700, letterSpacing:-0.7, margin:0, color:"var(--black)" }}>{project.title}</h1>
              <span className="tag tag-black">● Attivo</span>
            </div>
            <div style={{ fontSize:14, color:"var(--muted)" }}>
              {project.clientName} · {project.clientEmail} · {PROJECT_TYPES[project.type]}
            </div>
          </div>

          <div style={{ display:"flex", gap:10, alignItems:"stretch" }}>
            <div className="card card-pad" style={{ padding:"11px 16px", textAlign:"right" }}>
              <div style={{ fontSize:10, fontWeight:600, color:"var(--muted)", letterSpacing:0.5, textTransform:"uppercase", marginBottom:3 }}>Consegna</div>
              {hasDelay && <div className="mono" style={{ fontSize:13, color:"var(--muted)", textDecoration:"line-through" }}>{project.deliveryOriginal}</div>}
              <div className="mono" style={{ fontSize:17, fontWeight:700, color: hasDelay ? "#b45309" : "var(--black)" }}>{project.deliveryCurrent}</div>
            </div>
            {hasDelay && (
              <div style={{ background:"var(--amber-bg)", border:"1px solid #fcd34d44", borderRadius:"var(--radius-lg)", padding:"11px 16px", textAlign:"center" }}>
                <div style={{ fontSize:10, fontWeight:700, color:"#b45309", letterSpacing:0.5, textTransform:"uppercase", marginBottom:3 }}>Ritardi cliente</div>
                <div className="mono" style={{ fontSize:26, fontWeight:700, color:"#f59e0b", letterSpacing:-1, lineHeight:1 }}>+{project.clientDelayDays}</div>
                <div style={{ fontSize:11, color:"#b45309", marginTop:2 }}>giorni</div>
              </div>
            )}
          </div>
        </div>

        {/* Timeline card */}
        <div className="card" style={{ marginBottom:16 }}>
          <div className="card-header">
            <span style={{ fontSize:11, fontWeight:600, color:"var(--muted)", letterSpacing:0.6, textTransform:"uppercase" }}>Timeline Progetto</span>
          </div>
          <div style={{ padding:"20px 24px" }}>
            <Timeline
              phases={project.phases}
              selectedId={selectedPhase?.id}
              onSelect={ph => setSelectedPhase(ph)}
            />
          </div>
        </div>

        {/* Bottom grid */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 300px", gap:16 }}>
          {/* Phase detail */}
          <div className="card card-pad" style={{ minHeight:320 }}>
            <PhaseDetail
              phase={selectedPhase}
              view={view}
              onAction={handleAction}
            />
          </div>
          {/* Activity log */}
          <div className="card card-pad" style={{ maxHeight:460, overflowY:"auto" }}>
            <ActivityLog entries={project.log} />
          </div>
        </div>
      </div>
    </div>
  );
}
