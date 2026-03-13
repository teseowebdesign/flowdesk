import { useState } from "react";
import { useToast } from "../components/UI";

const TOTAL_STEPS = 7;

const TYPES = [
  { value:"web_design", label:"Web Design", icon:"🖥️" },
  { value:"branding",   label:"Branding",   icon:"🎨" },
  { value:"marketing",  label:"Marketing",  icon:"📣" },
  { value:"design",     label:"Graphic Design", icon:"✏️" },
  { value:"other",      label:"Altro",      icon:"⚡" },
];
const DURATIONS = [
  { value:"14",    label:"Meno di 2 settimane" },
  { value:"28",    label:"2–4 settimane" },
  { value:"60",    label:"1–2 mesi" },
  { value:"custom",label:"Personalizzato" },
];
const PAYMENTS = [
  { value:"deposit_balance", label:"Acconto + saldo finale" },
  { value:"milestone",       label:"Pagamenti a milestone" },
  { value:"final_only",      label:"Solo saldo finale" },
  { value:"none",            label:"Nessun pagamento" },
];
const SLA_OPTIONS = [
  { value:"24",  label:"24 ore" },
  { value:"48",  label:"48 ore" },
  { value:"72",  label:"3 giorni" },
  { value:"custom", label:"Personalizzato" },
];
const SLA_ACTIONS = [
  { value:"slide",   label:"Slitta la timeline automaticamente" },
  { value:"notify",  label:"Notifica il designer per decidere" },
  { value:"approve", label:"Approvazione automatica (solo approvazioni)" },
];
const NOTIFICATION_LEVELS = [
  { value:"soft",     label:"Soft", desc:"Solo milestone importanti" },
  { value:"standard", label:"Standard", desc:"Aggiornamenti principali" },
  { value:"strong",   label:"Forte", desc:"Ogni aggiornamento" },
];

function OptionCard({ value, label, icon, desc, selected, onClick }) {
  return (
    <button onClick={() => onClick(value)} style={{
      all:"unset", cursor:"pointer",
      display:"flex", alignItems:"center", gap:14,
      padding:"14px 18px",
      background: selected ? "var(--black)" : "var(--white)",
      border:`1.5px solid ${selected ? "var(--black)" : "var(--border)"}`,
      borderRadius:"var(--radius)",
      transition:"all 0.15s",
      textAlign:"left", width:"100%",
    }}
    onMouseEnter={e => { if (!selected) e.currentTarget.style.borderColor="#888"; }}
    onMouseLeave={e => { if (!selected) e.currentTarget.style.borderColor="var(--border)"; }}
    >
      {icon && <span style={{ fontSize:20 }}>{icon}</span>}
      <div style={{ flex:1 }}>
        <div style={{ fontSize:14, fontWeight:600, color: selected ? "var(--white)" : "var(--black)" }}>{label}</div>
        {desc && <div style={{ fontSize:12, color: selected ? "rgba(255,255,255,0.6)" : "var(--muted)", marginTop:2 }}>{desc}</div>}
      </div>
      <div style={{ width:18, height:18, borderRadius:"50%", border:`2px solid ${selected ? "rgba(255,255,255,0.6)" : "var(--border)"}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
        {selected && <div style={{ width:8, height:8, borderRadius:"50%", background:"var(--white)" }}/>}
      </div>
    </button>
  );
}

function StepBar({ current, total }) {
  return (
    <div style={{ display:"flex", gap:4, marginBottom:32 }}>
      {Array.from({length:total}).map((_,i) => (
        <div key={i} style={{ flex:1, height:3, borderRadius:3, background: i < current ? "var(--black)" : "var(--border)", transition:"background 0.3s" }}/>
      ))}
    </div>
  );
}

export default function NewProjectWizard({ onBack, onCreate }) {
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title:"", clientName:"", clientEmail:"",
    type:"", duration:"28", paymentType:"deposit_balance",
    depositPct:30, revisionLimit:2, slaHours:"48",
    slaAction:"slide", needsMaterials:true, notificationLevel:"standard",
  });

  const set = (key, val) => setForm(f => ({...f, [key]:val}));

  const next = () => {
    if (step === 1 && (!form.title || !form.clientName || !form.clientEmail)) {
      toast("Compila tutti i campi", "error"); return;
    }
    if (step < TOTAL_STEPS) setStep(s => s+1);
    else handleCreate();
  };
  const back = () => step > 1 ? setStep(s=>s-1) : onBack();

  const handleCreate = () => {
    toast("✓ Progetto creato! Link inviato al cliente.", "success");
    setTimeout(() => onCreate({ id:"proj_new", ...form, status:"active", phases:[], log:[] }), 800);
  };

  const stepTitles = [
    "Informazioni base",
    "Tipo di progetto",
    "Durata stimata",
    "Gestione pagamenti",
    "Revisioni",
    "SLA cliente",
    "Materiali & notifiche",
  ];

  return (
    <div className="page" style={{ background:"var(--white)" }}>
      <nav className="nav">
        <div className="container nav-inner">
          <button className="btn btn-ghost btn-sm" onClick={back}>← Indietro</button>
          <span style={{ fontSize:14, color:"var(--muted)", fontWeight:500 }}>Nuovo progetto</span>
        </div>
      </nav>

      <div style={{ maxWidth:560, margin:"0 auto", padding:"48px 28px 80px" }}>
        <StepBar current={step} total={TOTAL_STEPS} />

        <div style={{ marginBottom:8 }}>
          <div className="mono" style={{ fontSize:11, fontWeight:600, color:"var(--muted)", letterSpacing:1, textTransform:"uppercase" }}>Step {step} di {TOTAL_STEPS}</div>
        </div>
        <h1 style={{ fontSize:28, fontWeight:700, letterSpacing:-0.8, marginBottom:28, color:"var(--black)" }}>{stepTitles[step-1]}</h1>

        {/* STEP 1 */}
        {step === 1 && (
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            <div className="field">
              <label className="label">Nome progetto</label>
              <input className="input" placeholder="es. Sito Web — Rossi Srl" value={form.title} onChange={e=>set("title",e.target.value)}/>
            </div>
            <div className="field">
              <label className="label">Nome cliente</label>
              <input className="input" placeholder="es. Marco Rossi" value={form.clientName} onChange={e=>set("clientName",e.target.value)}/>
            </div>
            <div className="field">
              <label className="label">Email cliente</label>
              <input className="input" type="email" placeholder="marco@rossi.it" value={form.clientEmail} onChange={e=>set("clientEmail",e.target.value)}/>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {TYPES.map(t => <OptionCard key={t.value} {...t} selected={form.type===t.value} onClick={v=>set("type",v)}/>)}
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {DURATIONS.map(d => <OptionCard key={d.value} {...d} selected={form.duration===d.value} onClick={v=>set("duration",v)}/>)}
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {PAYMENTS.map(p => <OptionCard key={p.value} {...p} selected={form.paymentType===p.value} onClick={v=>set("paymentType",v)}/>)}
            {form.paymentType === "deposit_balance" && (
              <div className="field" style={{ marginTop:8 }}>
                <label className="label">Percentuale acconto — {form.depositPct}%</label>
                <input type="range" min="10" max="60" step="5" value={form.depositPct}
                  onChange={e=>set("depositPct",Number(e.target.value))}
                  style={{ width:"100%", accentColor:"var(--black)" }}
                />
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"var(--muted)" }}>
                  <span>10%</span><span>60%</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 5 */}
        {step === 5 && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div className="field">
              <label className="label">Revisioni incluse per fase</label>
              <div style={{ display:"flex", gap:8, marginTop:4 }}>
                {[1,2,3].map(n => (
                  <button key={n} onClick={()=>set("revisionLimit",n)} style={{
                    flex:1, padding:"14px 0", border:`1.5px solid ${form.revisionLimit===n?"var(--black)":"var(--border)"}`,
                    borderRadius:"var(--radius)", background:form.revisionLimit===n?"var(--black)":"var(--white)",
                    color:form.revisionLimit===n?"var(--white)":"var(--black)",
                    fontSize:20, fontWeight:700, cursor:"pointer", transition:"all 0.15s",
                  }}>{n}</button>
                ))}
                <button onClick={()=>set("revisionLimit",99)} style={{
                  flex:1, padding:"14px 0", border:`1.5px solid ${form.revisionLimit===99?"var(--black)":"var(--border)"}`,
                  borderRadius:"var(--radius)", background:form.revisionLimit===99?"var(--black)":"var(--white)",
                  color:form.revisionLimit===99?"var(--white)":"var(--black)",
                  fontSize:14, fontWeight:600, cursor:"pointer", transition:"all 0.15s",
                }}>∞</button>
              </div>
            </div>
            <div style={{ background:"var(--light)", borderRadius:"var(--radius)", padding:16, fontSize:13, color:"var(--muted)", lineHeight:1.6 }}>
              Quando le revisioni finiscono, il sistema mostra un avviso a entrambi e il designer decide se procedere.
            </div>
          </div>
        )}

        {/* STEP 6 */}
        {step === 6 && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <div>
              <label className="label" style={{ marginBottom:10, display:"block" }}>Tempo massimo risposta cliente</label>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {SLA_OPTIONS.map(s => <OptionCard key={s.value} {...s} selected={form.slaHours===s.value} onClick={v=>set("slaHours",v)}/>)}
              </div>
            </div>
            <div>
              <label className="label" style={{ margin:"8px 0 10px", display:"block" }}>Se il cliente non risponde</label>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {SLA_ACTIONS.map(s => <OptionCard key={s.value} {...s} selected={form.slaAction===s.value} onClick={v=>set("slaAction",v)}/>)}
              </div>
            </div>
          </div>
        )}

        {/* STEP 7 */}
        {step === 7 && (
          <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            <div>
              <label className="label" style={{ marginBottom:10, display:"block" }}>Il progetto richiede materiali iniziali dal cliente?</label>
              <div style={{ display:"flex", gap:10 }}>
                {[{v:true,l:"Sì"},{v:false,l:"No"}].map(({v,l}) => (
                  <button key={String(v)} onClick={()=>set("needsMaterials",v)} style={{
                    flex:1, padding:"14px 0", border:`1.5px solid ${form.needsMaterials===v?"var(--black)":"var(--border)"}`,
                    borderRadius:"var(--radius)", background:form.needsMaterials===v?"var(--black)":"var(--white)",
                    color:form.needsMaterials===v?"var(--white)":"var(--black)",
                    fontSize:15, fontWeight:600, cursor:"pointer", transition:"all 0.15s",
                  }}>{l}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="label" style={{ marginBottom:10, display:"block" }}>Livello notifiche cliente</label>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {NOTIFICATION_LEVELS.map(n => <OptionCard key={n.value} value={n.value} label={n.label} desc={n.desc} selected={form.notificationLevel===n.value} onClick={v=>set("notificationLevel",v)}/>)}
              </div>
            </div>

            {/* Summary */}
            <div style={{ background:"var(--light)", borderRadius:"var(--radius)", padding:20, marginTop:8 }}>
              <div style={{ fontSize:12, fontWeight:600, color:"var(--muted)", letterSpacing:0.5, textTransform:"uppercase", marginBottom:12 }}>Riepilogo</div>
              {[
                ["Progetto", form.title || "—"],
                ["Cliente", form.clientName || "—"],
                ["Tipo", form.type || "—"],
                ["Durata", form.duration==="custom"?"Personalizzata":`${form.duration} giorni`],
                ["Revisioni", form.revisionLimit===99?"Illimitate":`${form.revisionLimit} per fase`],
                ["SLA cliente", `${form.slaHours}h`],
              ].map(([k,v]) => (
                <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid var(--border)", fontSize:13 }}>
                  <span style={{ color:"var(--muted)" }}>{k}</span>
                  <span style={{ fontWeight:600, color:"var(--black)" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Nav buttons */}
        <div style={{ display:"flex", gap:12, marginTop:36 }}>
          <button className="btn btn-secondary" onClick={back} style={{ flex:"0 0 auto", padding:"12px 20px" }}>Indietro</button>
          <button className="btn btn-primary" onClick={next} style={{ flex:1, padding:"14px 0", fontSize:15 }}>
            {step === TOTAL_STEPS ? "✓ Crea progetto e invia link" : "Continua →"}
          </button>
        </div>
      </div>
    </div>
  );
}
