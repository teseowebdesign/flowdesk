import { useState } from "react";
import { MOCK_PROJECTS, STATUS_MAP, PROJECT_TYPES } from "../lib/data";
import { Avatar, StatCard } from "../components/UI";

function ProjectCard({ project, onClick }) {
  const activePhase = project.phases.find(p => p.status === "in_progress" || p.status === "waiting_client") || project.phases.find(p => p.status !== "locked" && p.status !== "completed");
  const completed = project.phases.filter(p => p.status === "completed" || p.status === "approved").length;
  const total = project.phases.length;
  const pct = Math.round((completed / total) * 100);
  const hasDelay = project.clientDelayDays > 0;

  return (
    <div onClick={onClick} style={{ background:"var(--white)", border:`1.5px solid ${hasDelay ? "#fbbf2455" : "var(--border)"}`, borderRadius:"var(--radius-lg)", padding:"22px 24px", cursor:"pointer", transition:"all 0.18s", position:"relative", overflow:"hidden" }}
      onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,0.1)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="none"; }}
    >
      {hasDelay && (
        <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"linear-gradient(90deg,#f59e0b,#fbbf24)" }}/>
      )}

      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:16 }}>
        <div>
          <div style={{ fontSize:16, fontWeight:700, color:"var(--black)", marginBottom:4, letterSpacing:-0.3 }}>{project.title}</div>
          <div style={{ fontSize:13, color:"var(--muted)" }}>{project.clientName} · {PROJECT_TYPES[project.type]}</div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:6 }}>
          {hasDelay && (
            <span className="tag tag-amber">+{project.clientDelayDays}gg ritardo</span>
          )}
          <span className="tag tag-black">● Attivo</span>
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
          <span style={{ fontSize:12, color:"var(--muted)" }}>Avanzamento</span>
          <span className="mono" style={{ fontSize:12, fontWeight:600, color:"var(--black)" }}>{pct}%</span>
        </div>
        <div style={{ height:4, background:"var(--border)", borderRadius:4 }}>
          <div style={{ height:"100%", width:`${pct}%`, background:"var(--black)", borderRadius:4, transition:"width 0.4s ease" }}/>
        </div>
      </div>

      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ fontSize:12, color:"var(--muted)" }}>
          {activePhase ? (
            <span>Fase attiva: <strong style={{color:"var(--black)"}}>{activePhase.title}</strong></span>
          ) : (
            <span>Tutte le fasi completate</span>
          )}
        </div>
        <div style={{ fontSize:12, color:"var(--muted)" }}>
          Consegna: <strong style={{color: hasDelay ? "#b45309" : "var(--black)"}}>{project.deliveryCurrent}</strong>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({ onNewProject, onOpenProject }) {
  const [projects] = useState(MOCK_PROJECTS);
  const activeProjects = projects.filter(p => p.status === "active");
  const totalDelayDays = projects.reduce((sum, p) => sum + p.clientDelayDays, 0);

  return (
    <div className="page">
      {/* Nav */}
      <nav className="nav">
        <div className="container nav-inner">
          <div className="nav-logo">
            Flow<span>Desk</span>
          </div>
          <div className="nav-actions">
            <Avatar name="Luca Designer" size={30} />
          </div>
        </div>
      </nav>

      <div className="container" style={{ padding:"36px 28px 60px" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:36, flexWrap:"wrap", gap:16 }}>
          <div>
            <div style={{ fontSize:13, color:"var(--muted)", fontWeight:500, marginBottom:4, letterSpacing:0.2 }}>Benvenuto,</div>
            <h1 style={{ fontSize:32, fontWeight:700, letterSpacing:-1, color:"var(--black)", margin:0 }}>
              I tuoi progetti
            </h1>
          </div>
          <button className="btn btn-primary btn-lg" onClick={onNewProject}>
            + Nuovo progetto
          </button>
        </div>

        {/* Stats */}
        <div style={{ display:"flex", gap:12, marginBottom:32, flexWrap:"wrap" }}>
          <StatCard label="Progetti attivi" value={activeProjects.length} sub="in lavorazione" />
          <StatCard label="Ritardi cliente" value={totalDelayDays > 0 ? `+${totalDelayDays}gg` : "0"} sub="totali accumulati" accent={totalDelayDays > 0 ? "#b45309" : undefined} />
          <StatCard label="Completati" value={projects.filter(p=>p.status==="completed").length} sub="questo mese" />
          <StatCard label="Revisioni" value="3/6" sub="usate questo mese" />
        </div>

        {/* Projects */}
        {activeProjects.length === 0 ? (
          <div style={{ textAlign:"center", padding:"80px 20px", background:"var(--white)", borderRadius:"var(--radius-lg)", border:"1.5px dashed var(--border)" }}>
            <div style={{ fontSize:40, marginBottom:16 }}>📋</div>
            <div style={{ fontSize:18, fontWeight:600, marginBottom:8 }}>Nessun progetto attivo</div>
            <div style={{ fontSize:14, color:"var(--muted)", marginBottom:24 }}>Crea il tuo primo progetto in 5 minuti</div>
            <button className="btn btn-primary" onClick={onNewProject}>Inizia ora</button>
          </div>
        ) : (
          <>
            <div style={{ fontSize:12, fontWeight:600, color:"var(--muted)", letterSpacing:0.5, textTransform:"uppercase", marginBottom:16 }}>
              Attivi — {activeProjects.length}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))", gap:14 }}>
              {activeProjects.map(p => (
                <ProjectCard key={p.id} project={p} onClick={() => onOpenProject(p)} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
