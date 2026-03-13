import { useState, useEffect, useCallback, createContext, useContext, useRef } from "react";
import { supabase } from "./supabase.js";

/* ─── FONTS & GLOBAL CSS ─────────────────────────────────────────────────── */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --black:#141618;--dark:#1b1d1f;--mid:#333;--muted:#777;
  --border:#e4e4e4;--light:#f5f5f5;--white:#fff;
  --green:#1a7f37;--green-bg:#e9fbed;
  --amber:#92400e;--amber-bg:#fff7e6;
  --blue:#0a4d8c;--blue-bg:#e8f1fb;
  --red:#991b1b;--red-bg:#fee2e2;
  --font:'Instrument Sans',system-ui,sans-serif;
  --mono:'IBM Plex Mono',monospace;
  --r:14px;--rl:20px;--rp:999px;
}
html,body{font-family:var(--font);background:var(--light);color:var(--black);-webkit-font-smoothing:antialiased;min-height:100vh}
button,input,select,textarea{font-family:var(--font)}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes scaleIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
@keyframes toastUp{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes spin{to{transform:rotate(360deg)}}
.afu{animation:fadeUp .22s ease both}
.afi{animation:fadeIn .2s ease both}
.asi{animation:scaleIn .2s cubic-bezier(.34,1.56,.64,1) both}
`;

/* ─── MOCK / DEMO DATA ───────────────────────────────────────────────────── */
const DEMO_USER = { id:"u1", name:"Luca Moretti", email:"luca@teseowebdesign.com" };
const DEMO_PROJECTS = [
  { id:"p1", title:"Sito Web — Rossi Srl", clientName:"Marco Rossi", clientEmail:"marco@rossi.it", type:"web_design", status:"active", deliveryOriginal:"2 Apr", deliveryCurrent:"5 Apr", clientDelayDays:3, clientToken:"tok_abc123",
    phases:[
      {id:"a1",title:"Contratto",    ptype:"contract",  owner:"freelancer",status:"completed",     gate:true, rev:null,        due:"1 Mar", icon:"📄"},
      {id:"a2",title:"Acconto 30%", ptype:"payment",   owner:"client",    status:"completed",     gate:true, rev:null,        due:"3 Mar", icon:"💳"},
      {id:"a3",title:"Materiali",   ptype:"materials", owner:"client",    status:"waiting_client",gate:false,rev:null,        due:"7 Mar", icon:"📦",sla:{h:48,start:Date.now()-108e6}},
      {id:"a4",title:"Wireframe",   ptype:"production",owner:"freelancer",status:"locked",        gate:false,rev:{u:0,t:2},   due:"14 Mar",icon:"✏️"},
      {id:"a5",title:"Approv. UI",  ptype:"approval",  owner:"client",    status:"locked",        gate:true, rev:{u:0,t:2},   due:"16 Mar",icon:"✅"},
      {id:"a6",title:"Sviluppo",    ptype:"production",owner:"freelancer",status:"locked",        gate:false,rev:null,        due:"28 Mar",icon:"💻"},
      {id:"a7",title:"Review",      ptype:"approval",  owner:"client",    status:"locked",        gate:true, rev:{u:0,t:2},   due:"30 Mar",icon:"🎯"},
      {id:"a8",title:"Saldo",       ptype:"payment",   owner:"client",    status:"locked",        gate:true, rev:null,        due:"1 Apr", icon:"💰"},
      {id:"a9",title:"Consegna",    ptype:"delivery",  owner:"freelancer",status:"locked",        gate:false,rev:null,        due:"2 Apr", icon:"🚀"},
    ],
    log:[
      {id:9,actor:"system",    text:"Raccolta materiali sbloccata",      time:"3 Mar · 14:50"},
      {id:8,actor:"freelancer",text:"Pagamento acconto confermato",       time:"3 Mar · 14:50"},
      {id:7,actor:"client",    text:"Ricevuta di pagamento caricata",     time:"3 Mar · 14:22"},
      {id:6,actor:"freelancer",text:"Acconto richiesto (30% — €900)",    time:"3 Mar · 09:00"},
      {id:5,actor:"system",    text:"Fase acconto sbloccata",            time:"2 Mar · 16:05"},
      {id:4,actor:"freelancer",text:"Contratto firmato confermato",       time:"2 Mar · 16:05"},
      {id:3,actor:"client",    text:"Contratto firmato caricato",         time:"2 Mar · 15:30"},
      {id:2,actor:"freelancer",text:"Contratto caricato",                 time:"1 Mar · 10:14"},
      {id:1,actor:"system",    text:"Progetto creato",                   time:"1 Mar · 10:00"},
    ]},
  { id:"p2", title:"Brand Identity — Verde Studio", clientName:"Chiara Verde", clientEmail:"chiara@verdestudio.it", type:"branding", status:"active", deliveryOriginal:"20 Mar", deliveryCurrent:"20 Mar", clientDelayDays:0, clientToken:"tok_def456",
    phases:[
      {id:"b1",title:"Contratto",  ptype:"contract",  owner:"freelancer",status:"completed",  gate:true, rev:null,     due:"15 Feb",icon:"📄"},
      {id:"b2",title:"Acconto",    ptype:"payment",   owner:"client",    status:"completed",  gate:true, rev:null,     due:"16 Feb",icon:"💳"},
      {id:"b3",title:"Brief",      ptype:"materials", owner:"client",    status:"completed",  gate:false,rev:null,     due:"18 Feb",icon:"📦"},
      {id:"b4",title:"Concept ×3", ptype:"production",owner:"freelancer",status:"in_progress",gate:false,rev:{u:1,t:2},due:"5 Mar", icon:"🎨"},
      {id:"b5",title:"Scelta Dir.",ptype:"approval",  owner:"client",    status:"locked",     gate:true, rev:{u:0,t:1},due:"7 Mar", icon:"✅"},
      {id:"b6",title:"Brand Dev",  ptype:"production",owner:"freelancer",status:"locked",     gate:false,rev:null,     due:"14 Mar",icon:"✏️"},
      {id:"b7",title:"Approva.",   ptype:"approval",  owner:"client",    status:"locked",     gate:true, rev:{u:0,t:2},due:"16 Mar",icon:"🎯"},
      {id:"b8",title:"Saldo",      ptype:"payment",   owner:"client",    status:"locked",     gate:true, rev:null,     due:"18 Mar",icon:"💰"},
      {id:"b9",title:"Consegna",   ptype:"delivery",  owner:"freelancer",status:"locked",     gate:false,rev:null,     due:"20 Mar",icon:"🚀"},
    ],
    log:[{id:2,actor:"freelancer",text:"Iniziato i concept",time:"Oggi · 09:15"},{id:1,actor:"system",text:"Progetto creato",time:"15 Feb · 09:00"}]},
];

const PTYPES = {web_design:"Web Design",branding:"Branding",marketing:"Marketing",design:"Graphic Design",other:"Altro"};
const SM = {
  completed:      {label:"Completata",     col:"#1a7f37", bg:"#e9fbed"},
  waiting_client: {label:"Attesa cliente", col:"#b45309", bg:"#fff7e6"},
  in_revision:    {label:"In revisione",   col:"#5b21b6", bg:"#ede9fe"},
  approved:       {label:"Approvata",      col:"#1a7f37", bg:"#e9fbed"},
  in_progress:    {label:"In lavorazione", col:"#0a4d8c", bg:"#e8f1fb"},
  locked:         {label:"In attesa",      col:"#777",    bg:"#f5f5f5"},
  blocked:        {label:"Bloccata",       col:"#991b1b", bg:"#fee2e2"},
};

/* ─── TOAST ──────────────────────────────────────────────────────────────── */
const TC = createContext(null);
function ToastProvider({children}) {
  const [list,setList] = useState([]);
  const push = useCallback((msg,type="ok") => {
    const id = Date.now();
    setList(t => [...t,{id,msg,type}]);
    setTimeout(() => setList(t => t.filter(x => x.id!==id)), 3000);
  },[]);
  return <TC.Provider value={push}>
    {children}
    <div style={{position:"fixed",bottom:28,left:"50%",transform:"translateX(-50%)",zIndex:9999,display:"flex",flexDirection:"column",gap:8,pointerEvents:"none"}}>
      {list.map(t => (
        <div key={t.id} style={{background:t.type==="err"?"#991b1b":t.type==="warn"?"#b45309":"#1b1d1f",color:"#fff",borderRadius:"var(--r)",padding:"12px 20px",fontSize:13,fontWeight:500,boxShadow:"0 8px 32px rgba(0,0,0,.22)",animation:"toastUp .3s cubic-bezier(.34,1.56,.64,1)",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:8}}>
          {t.msg}
        </div>
      ))}
    </div>
  </TC.Provider>;
}
const useToast = () => useContext(TC);

/* ─── PRIMITIVES ─────────────────────────────────────────────────────────── */
function Btn({children,v="primary",sz="md",onClick,style:s={},disabled=false,full=false}) {
  const base = {display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,border:"none",borderRadius:"var(--rp)",fontWeight:600,fontFamily:"var(--font)",cursor:disabled?"not-allowed":"pointer",transition:"all .15s",whiteSpace:"nowrap",letterSpacing:"-.1px",opacity:disabled?.5:1,width:full?"100%":"auto"};
  const szs = {sm:{padding:"7px 14px",fontSize:12},md:{padding:"10px 20px",fontSize:14},lg:{padding:"14px 28px",fontSize:15}};
  const vs = {
    primary:{background:"var(--black)",color:"#fff"},
    secondary:{background:"var(--white)",color:"var(--black)",border:"1.5px solid var(--border)"},
    ghost:{background:"transparent",color:"var(--muted)"},
    danger:{background:"var(--red-bg)",color:"var(--red)"},
    amber:{background:"var(--amber-bg)",color:"var(--amber)"},
  };
  return <button disabled={disabled} style={{...base,...szs[sz],...vs[v],...s}} onClick={onClick}
    onMouseEnter={e=>{if(!disabled&&v==="primary"){e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,.2)";}}}
    onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="";}}>
    {children}
  </button>;
}

function Tag({children,col,bg}) {
  return <span style={{display:"inline-flex",alignItems:"center",gap:4,borderRadius:"var(--rp)",padding:"3px 10px",fontSize:11,fontWeight:600,color:col||"var(--muted)",background:bg||"var(--light)"}}>{children}</span>;
}

function Input({label,type="text",value,onChange,placeholder,required}) {
  const [focus,setFocus] = useState(false);
  return <div style={{display:"flex",flexDirection:"column",gap:6}}>
    {label && <label style={{fontSize:12,fontWeight:600,color:"var(--mid)",letterSpacing:.3,textTransform:"uppercase"}}>{label}{required&&<span style={{color:"var(--red)",marginLeft:2}}>*</span>}</label>}
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)}
      style={{background:"var(--white)",border:`1.5px solid ${focus?"var(--black)":"var(--border)"}`,borderRadius:"var(--r)",padding:"12px 16px",fontSize:15,color:"var(--black)",width:"100%",outline:"none",transition:"border-color .15s"}}/>
  </div>;
}

function Avatar({name,size=30}) {
  const i = (name||"?").split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();
  return <div style={{width:size,height:size,borderRadius:"50%",background:"var(--black)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.36,fontWeight:700,flexShrink:0}}>{i}</div>;
}

function Modal({onClose,children,width=420}) {
  useEffect(()=>{const h=e=>{if(e.key==="Escape")onClose()};window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);},[onClose]);
  return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",backdropFilter:"blur(6px)",zIndex:900,display:"flex",alignItems:"center",justifyContent:"center",padding:20}} onClick={onClose}>
    <div className="asi" style={{background:"var(--white)",borderRadius:"var(--rl)",padding:"32px 28px",maxWidth:width,width:"100%",boxShadow:"0 24px 60px rgba(0,0,0,.22)"}} onClick={e=>e.stopPropagation()}>
      {children}
    </div>
  </div>;
}

function Spinner() {
  return <div style={{width:18,height:18,border:"2.5px solid rgba(255,255,255,.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .7s linear infinite"}}/>
}

/* ─── NAV ────────────────────────────────────────────────────────────────── */
function Nav({crumb, onBack, actions, user, onNavigate}) {
  return <nav style={{background:"rgba(255,255,255,.88)",backdropFilter:"saturate(180%) blur(20px)",borderBottom:"1px solid var(--border)",position:"sticky",top:0,zIndex:200,height:56,display:"flex",alignItems:"center",padding:"0 28px",gap:10}}>
    <button onClick={()=>onNavigate("dashboard")} style={{all:"unset",cursor:"pointer",fontSize:16,fontWeight:700,letterSpacing:-.5,color:"var(--black)"}}>
      Flow<span style={{color:"var(--muted)",fontWeight:400}}>Desk</span>
    </button>
    {crumb && <>
      <span style={{color:"var(--border)",fontSize:16,userSelect:"none"}}>/</span>
      {onBack && <button onClick={onBack} style={{all:"unset",cursor:"pointer",fontSize:14,color:"var(--muted)",transition:"color .15s"}} onMouseEnter={e=>e.target.style.color="var(--black)"} onMouseLeave={e=>e.target.style.color="var(--muted)"}>{crumb}</button>}
      {!onBack && <span style={{fontSize:14,color:"var(--muted)"}}>{crumb}</span>}
    </>}
    <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
      {actions}
      {user && <div style={{display:"flex",alignItems:"center",gap:8,padding:"4px 10px 4px 6px",borderRadius:"var(--rp)",cursor:"pointer",transition:"background .15s"}}
        onClick={()=>onNavigate("settings")}
        onMouseEnter={e=>e.currentTarget.style.background="var(--light)"}
        onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
        <Avatar name={user.name} size={28}/>
        <span style={{fontSize:13,fontWeight:500,color:"var(--mid)"}}>{user.name.split(" ")[0]}</span>
      </div>}
    </div>
  </nav>;
}

/* ─── SLA TIMER ─────────────────────────────────────────────────────────── */
function SLATimer({start,hours}) {
  const [rem,setRem] = useState(0);
  useEffect(()=>{const t=()=>setRem((start+hours*3.6e6)-Date.now()); t(); const i=setInterval(t,1000); return()=>clearInterval(i);},[start,hours]);
  const exp=rem<=0,a=Math.abs(rem),h=Math.floor(a/3.6e6),m=Math.floor((a%3.6e6)/6e4),s=Math.floor((a%6e4)/1e3);
  return <span style={{fontFamily:"var(--mono)",fontSize:11,fontWeight:600,color:exp?"var(--red)":"#b45309"}}>{exp?`Scaduto · ${h}h ${m}m fa`:`${h}h ${String(m).padStart(2,"0")}m ${String(s).padStart(2,"0")}s`}</span>;
}

/* ─── TIMELINE ───────────────────────────────────────────────────────────── */
function Pill({phase,active,onClick}) {
  const st=SM[phase.status],locked=phase.status==="locked";
  const [hov,setHov]=useState(false);
  return <button onClick={()=>!locked&&onClick(phase)} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    style={{all:"unset",cursor:locked?"default":"pointer",display:"flex",flexDirection:"column",width:156,flexShrink:0,
      background:active?"var(--black)":hov&&!locked?"var(--light)":"var(--white)",
      border:`1.5px solid ${active?"var(--black)":hov&&!locked?"#aaa":"var(--border)"}`,
      borderRadius:16,padding:"14px 13px 12px",transition:"all .15s",opacity:locked?.45:1,
      boxShadow:active?"0 4px 20px rgba(0,0,0,.2)":hov&&!locked?"0 2px 10px rgba(0,0,0,.07)":"none",position:"relative"}}>
    {phase.gate && <div style={{position:"absolute",top:-8,right:10,background:active?"rgba(255,255,255,.15)":"var(--light)",borderRadius:20,padding:"2px 7px",fontSize:9,fontWeight:700,letterSpacing:.8,color:active?"rgba(255,255,255,.5)":"var(--muted)",textTransform:"uppercase"}}>gate</div>}
    <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:8}}>
      <div style={{width:7,height:7,borderRadius:"50%",background:active?"rgba(255,255,255,.7)":st.col,animation:phase.status==="waiting_client"?"pulse 1.8s infinite":"none"}}/>
      <span style={{fontSize:10,fontWeight:600,fontFamily:"var(--mono)",color:active?"rgba(255,255,255,.55)":st.col}}>{st.label}</span>
    </div>
    <div style={{fontSize:13,fontWeight:700,lineHeight:1.25,marginBottom:8,color:active?"#fff":"var(--black)",letterSpacing:-.2}}>{phase.title}</div>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%"}}>
      <span style={{fontSize:11,color:active?"rgba(255,255,255,.45)":"var(--muted)"}}>{phase.owner==="freelancer"?"Designer":"Cliente"}</span>
      <span style={{fontSize:11,fontFamily:"var(--mono)",color:active?"rgba(255,255,255,.35)":"#ccc"}}>{phase.due}</span>
    </div>
    {phase.rev && !locked && <div style={{display:"flex",gap:3,marginTop:8}}>
      {Array.from({length:phase.rev.t}).map((_,i)=><div key={i} style={{width:20,height:4,borderRadius:2,background:i<phase.rev.u?(active?"rgba(255,255,255,.7)":"var(--black)"):(active?"rgba(255,255,255,.2)":"var(--border)")}}/>)}
    </div>}
    {phase.sla && phase.status==="waiting_client" && <div style={{marginTop:8}}><SLATimer start={phase.sla.start} hours={phase.sla.h}/></div>}
  </button>;
}

function Timeline({phases,selectedId,onSelect}) {
  return <div style={{overflowX:"auto",paddingBottom:4}}>
    <div style={{display:"flex",alignItems:"center",width:"fit-content"}}>
      {phases.map((ph,i)=><div key={ph.id} style={{display:"flex",alignItems:"center"}}>
        <Pill phase={ph} active={selectedId===ph.id} onClick={onSelect}/>
        {i<phases.length-1 && <div style={{display:"flex",alignItems:"center",width:20,flexShrink:0}}>
          <div style={{height:1.5,flex:1,background:ph.status==="completed"||ph.status==="approved"?"var(--black)":"var(--border)"}}/>
          <svg width="5" height="8" viewBox="0 0 5 8" fill="none" style={{flexShrink:0,marginLeft:-1}}>
            <path d="M0 0L5 4L0 8" stroke={ph.status==="completed"||ph.status==="approved"?"var(--black)":"var(--border)"} strokeWidth="1.5" fill="none"/>
          </svg>
        </div>}
      </div>)}
    </div>
  </div>;
}

/* ─── PHASE DETAIL ───────────────────────────────────────────────────────── */
function PhaseDetail({phase,view,onAction}) {
  const [forceModal,setForceModal]=useState(false);
  const [revModal,setRevModal]=useState(false);
  const [revFeedback,setRevFeedback]=useState("");

  if(!phase) return <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:260,color:"var(--muted)",gap:8}}>
    <div style={{fontSize:28}}>👆</div><div style={{fontSize:13}}>Seleziona una fase dalla timeline</div>
  </div>;

  const st=SM[phase.status],locked=phase.status==="locked";

  return <div key={phase.id} className="afu">
    {forceModal && <Modal onClose={()=>setForceModal(false)}>
      <div style={{fontSize:32,marginBottom:16}}>⚡</div>
      <div style={{fontSize:19,fontWeight:700,letterSpacing:-.4,marginBottom:8}}>Forza avanzamento</div>
      <div style={{fontSize:14,color:"var(--muted)",lineHeight:1.65,marginBottom:24}}>
        Stai avanzando prima che <strong style={{color:"var(--black)"}}>{phase.title}</strong> sia completata dal cliente.<br/>
        Questa azione viene <strong>registrata nel log</strong> ed è visibile al cliente.
      </div>
      <div style={{display:"flex",gap:10}}>
        <Btn full onClick={()=>{setForceModal(false);onAction("force",phase);}}>Conferma</Btn>
        <Btn full v="secondary" onClick={()=>setForceModal(false)}>Annulla</Btn>
      </div>
    </Modal>}

    {revModal && <Modal onClose={()=>setRevModal(false)}>
      <div style={{fontSize:32,marginBottom:16}}>✎</div>
      <div style={{fontSize:19,fontWeight:700,letterSpacing:-.4,marginBottom:8}}>Chiedi revisione</div>
      <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:20}}>
        <label style={{fontSize:12,fontWeight:600,color:"var(--mid)",letterSpacing:.3,textTransform:"uppercase"}}>Il tuo feedback</label>
        <textarea value={revFeedback} onChange={e=>setRevFeedback(e.target.value)} placeholder="Descrivi cosa vorresti cambiare..." rows={4}
          style={{background:"var(--light)",border:"1.5px solid var(--border)",borderRadius:"var(--r)",padding:"12px 14px",fontSize:14,color:"var(--black)",resize:"vertical",outline:"none",fontFamily:"var(--font)"}}/>
      </div>
      <div style={{display:"flex",gap:10}}>
        <Btn full onClick={()=>{setRevModal(false);onAction("revision",phase,revFeedback);setRevFeedback("");}}>Invia</Btn>
        <Btn full v="secondary" onClick={()=>setRevModal(false)}>Annulla</Btn>
      </div>
    </Modal>}

    {/* Header */}
    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20,gap:12}}>
      <div>
        <div style={{fontSize:28,marginBottom:8}}>{phase.icon}</div>
        <h2 style={{fontSize:19,fontWeight:700,letterSpacing:-.4,margin:"0 0 8px"}}>{phase.title}</h2>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          <Tag col={st.col} bg={st.bg}><span style={{width:6,height:6,borderRadius:"50%",background:st.col,display:"inline-block"}}/>{st.label}</Tag>
          <Tag>{phase.owner==="freelancer"?"Designer":"Cliente"}</Tag>
          {phase.gate && <Tag>🔒 Gate</Tag>}
        </div>
      </div>
      <div style={{textAlign:"right",flexShrink:0}}>
        <div style={{fontSize:10,fontWeight:600,color:"var(--muted)",letterSpacing:.4,textTransform:"uppercase",marginBottom:3}}>Scadenza</div>
        <div style={{fontFamily:"var(--mono)",fontSize:15,fontWeight:600}}>{phase.due}</div>
      </div>
    </div>

    {/* Rev bar */}
    {phase.rev && !locked && <div style={{background:"var(--light)",borderRadius:"var(--r)",padding:"12px 16px",marginBottom:12,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <span style={{fontSize:13,color:"var(--mid)"}}>Revisioni incluse</span>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{display:"flex",gap:4}}>{Array.from({length:phase.rev.t}).map((_,i)=><div key={i} style={{width:28,height:6,borderRadius:3,background:i<phase.rev.u?"var(--black)":"var(--border)"}}/>)}</div>
        <span style={{fontFamily:"var(--mono)",fontSize:13,fontWeight:600}}>{phase.rev.u}/{phase.rev.t}</span>
      </div>
    </div>}

    {/* SLA */}
    {phase.sla && phase.status==="waiting_client" && <div style={{background:"var(--amber-bg)",borderRadius:"var(--r)",padding:"12px 16px",marginBottom:12,display:"flex",alignItems:"center",justifyContent:"space-between",border:"1px solid #fcd34d44"}}>
      <span style={{fontSize:13,color:"var(--amber)"}}>SLA risposta ({phase.sla.h}h)</span>
      <SLATimer start={phase.sla.start} hours={phase.sla.h}/>
    </div>}

    {/* Materials list */}
    {phase.ptype==="materials" && phase.status==="waiting_client" && <div style={{border:"1px solid var(--border)",borderRadius:"var(--r)",overflow:"hidden",marginBottom:14}}>
      <div style={{padding:"10px 16px",background:"var(--light)",borderBottom:"1px solid var(--border)"}}><span style={{fontSize:12,fontWeight:600,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.4}}>File richiesti</span></div>
      {["Brief del progetto (.pdf, .doc)","Logo in vettoriale (.ai, .svg, .eps)","Immagini prodotto — min. 5, alta risoluzione"].map((f,i,a)=>(
        <div key={i} style={{padding:"11px 16px",borderBottom:i<a.length-1?"1px solid var(--border)":"none",display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:18,height:18,borderRadius:4,border:"1.5px dashed var(--border)",flexShrink:0}}/>
          <span style={{fontSize:13,color:"var(--mid)"}}>{f}</span>
        </div>
      ))}
    </div>}

    {/* Completed */}
    {(phase.status==="completed"||phase.status==="approved") && <div style={{background:"var(--green-bg)",borderRadius:"var(--r)",padding:14,marginBottom:14,display:"flex",alignItems:"center",gap:12,border:"1px solid #bbf7d0"}}>
      <div style={{width:32,height:32,borderRadius:"50%",border:"2px solid var(--green)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0}}>✓</div>
      <div><div style={{fontSize:14,fontWeight:600,color:"var(--green)"}}>Fase completata</div>{phase.gate&&<div style={{fontSize:12,color:"#2da44e",marginTop:2}}>Gate aperto — fase successiva sbloccata</div>}</div>
    </div>}

    {locked && <div style={{background:"var(--light)",borderRadius:"var(--r)",padding:14,marginBottom:14}}>
      <div style={{fontSize:13,color:"var(--muted)"}}>🔒 In attesa del completamento delle fasi precedenti</div>
    </div>}

    {/* Freelancer actions */}
    {view==="freelancer" && !locked && <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:8}}>
      {phase.status==="waiting_client" && <><Btn v="secondary" onClick={()=>onAction("reminder",phase)}>📧 Invia reminder</Btn><Btn v="amber" onClick={()=>setForceModal(true)}>⚡ Forza avanzamento</Btn></>}
      {phase.status==="in_progress" && <Btn onClick={()=>onAction("submit",phase)}>📤 Richiedi approvazione</Btn>}
      {phase.status==="pending" && <Btn onClick={()=>onAction("start",phase)}>▶ Inizia fase</Btn>}
      {phase.status==="in_revision" && <Btn onClick={()=>onAction("submit",phase)}>📤 Ricarica e richiedi approvazione</Btn>}
    </div>}

    {/* Client actions */}
    {view==="client" && phase.status==="waiting_client" && <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:8}}>
      <div style={{background:"var(--amber-bg)",borderRadius:"var(--r)",padding:14,fontSize:13,color:"#92400e",lineHeight:1.65,border:"1px solid #fcd34d44"}}>
        👋 <strong>Tocca a te!</strong> Completa questa fase per sbloccare il progetto.
      </div>
      {phase.ptype==="materials" && <Btn full sz="lg" onClick={()=>onAction("upload",phase)}>📎 Carica file</Btn>}
      {(phase.ptype==="approval"||phase.ptype==="materials") && <div style={{display:"flex",gap:10}}>
        <Btn style={{flex:1}} onClick={()=>onAction("approve",phase)}>✓ Approvo</Btn>
        <Btn v="secondary" style={{flex:1}} onClick={()=>setRevModal(true)}>✎ Chiedo revisione</Btn>
      </div>}
      {phase.ptype==="payment" && <Btn full sz="lg" onClick={()=>onAction("pay",phase)}>💳 Ho pagato — carica ricevuta</Btn>}
    </div>}
  </div>;
}

/* ─── ACTIVITY LOG ───────────────────────────────────────────────────────── */
function Log({entries}) {
  const AC = {freelancer:{l:"Designer",c:"var(--blue)"},client:{l:"Cliente",c:"#b45309"},system:{l:"Sistema",c:"var(--muted)"}};
  return <div>
    <div style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.6,textTransform:"uppercase",marginBottom:16}}>Attività</div>
    {entries.map((e,i)=>{
      const c=AC[e.actor]||AC.system;
      return <div key={e.id} style={{display:"flex",gap:12,padding:"10px 0",borderBottom:i<entries.length-1?"1px solid var(--border)":"none"}}>
        <div style={{width:6,height:6,borderRadius:"50%",background:c.c,marginTop:6,flexShrink:0}}/>
        <div><div style={{fontSize:13,lineHeight:1.4}}><span style={{fontWeight:700,color:c.c}}>{c.l}</span> <span style={{color:"var(--mid)"}}>{e.text}</span></div>
        <div style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--muted)",marginTop:2}}>{e.time}</div></div>
      </div>;
    })}
  </div>;
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  SCREENS                                                                    */
/* ─────────────────────────────────────────────────────────────────────────── */

/* ─── AUTH SCREEN ────────────────────────────────────────────────────────── */
function AuthScreen({onLogin}) {
  const [mode,setMode]=useState("login"); // login | signup
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [pwd,setPwd]=useState("");
  const [loading,setLoading]=useState(false);
  const toast=useToast();

  const submit = async () => {
    if(!email||!pwd||(mode==="signup"&&!name)){toast("Compila tutti i campi","err");return;}
    setLoading(true);
    try {
      if(mode==="login"){
        const {data,error} = await supabase.auth.signInWithPassword({email,password:pwd});
        if(error) throw error;
        onLogin({id:data.user.id, name:data.user.user_metadata?.name||email.split("@")[0], email});
      } else {
        const {data,error} = await supabase.auth.signUp({email,password:pwd,options:{data:{name}}});
        if(error) throw error;
        onLogin({id:data.user.id, name, email});
        toast("Account creato! Benvenuto su FlowDesk ✓");
      }
    } catch(err){
      toast(err.message||"Errore di accesso","err");
    } finally {
      setLoading(false);
    }
  };

  return <div style={{minHeight:"100vh",background:"var(--white)",display:"flex"}}>
    {/* Left panel */}
    <div style={{flex:"0 0 50%",background:"var(--black)",display:"flex",flexDirection:"column",justifyContent:"space-between",padding:"48px 56px",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(circle at 20% 80%, rgba(255,255,255,.04) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,.03) 0%, transparent 50%)"}}/>
      <div style={{position:"relative"}}>
        <div style={{fontSize:22,fontWeight:700,letterSpacing:-.5,color:"#fff",marginBottom:2}}>FlowDesk</div>
        <div style={{fontSize:14,color:"rgba(255,255,255,.4)"}}>by Teseo Web Design</div>
      </div>
      <div style={{position:"relative"}}>
        <div style={{fontSize:11,fontWeight:600,color:"rgba(255,255,255,.3)",letterSpacing:1,textTransform:"uppercase",marginBottom:20}}>Cosa dicono i freelance</div>
        <blockquote style={{fontSize:18,fontWeight:500,color:"rgba(255,255,255,.85)",lineHeight:1.6,letterSpacing:-.2,marginBottom:20}}>
          "Finalmente un sistema dove il cliente capisce quando tocca a lui. I ritardi si sono dimezzati."
        </blockquote>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:36,height:36,borderRadius:"50%",background:"rgba(255,255,255,.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"#fff"}}>S</div>
          <div><div style={{fontSize:14,fontWeight:600,color:"rgba(255,255,255,.8)"}}>Sara Conti</div><div style={{fontSize:12,color:"rgba(255,255,255,.4)"}}>Web designer, Milano</div></div>
        </div>
      </div>
      <div style={{position:"relative",fontSize:12,color:"rgba(255,255,255,.25)"}}>© 2025 FlowDesk · €10/mese · Cancella quando vuoi</div>
    </div>

    {/* Right panel */}
    <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"48px 56px"}}>
      <div style={{maxWidth:380,width:"100%"}} className="afu">
        <div style={{marginBottom:32}}>
          <h1 style={{fontSize:26,fontWeight:700,letterSpacing:-.6,marginBottom:6}}>{mode==="login"?"Bentornato":"Crea il tuo account"}</h1>
          <div style={{fontSize:14,color:"var(--muted)"}}>
            {mode==="login"?"Non hai un account? ":"Hai già un account? "}
            <button onClick={()=>setMode(mode==="login"?"signup":"login")} style={{all:"unset",cursor:"pointer",fontWeight:600,color:"var(--black)",borderBottom:"1px solid var(--black)"}}>
              {mode==="login"?"Registrati":"Accedi"}
            </button>
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:16,marginBottom:24}}>
          {mode==="signup" && <Input label="Il tuo nome" value={name} onChange={e=>setName(e.target.value)} placeholder="Es. Luca Moretti" required/>}
          <Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="tua@email.it" required/>
          <Input label="Password" type="password" value={pwd} onChange={e=>setPwd(e.target.value)} placeholder="••••••••" required/>
        </div>

        {mode==="login" && <div style={{fontSize:12,color:"var(--muted)",marginBottom:16,padding:"10px 14px",background:"var(--light)",borderRadius:"var(--r)"}}>
          Demo: <span style={{fontFamily:"var(--mono)",fontSize:11}}>luca@teseowebdesign.com</span> / <span style={{fontFamily:"var(--mono)",fontSize:11}}>demo</span>
        </div>}

        <Btn full sz="lg" onClick={submit} disabled={loading}>
          {loading ? <Spinner/> : mode==="login" ? "Accedi" : "Crea account"}
        </Btn>
      </div>
    </div>
  </div>;
}

/* ─── DASHBOARD ──────────────────────────────────────────────────────────── */
function Dashboard({user,projects,onNew,onOpen,onNavigate}) {
  const delayed = projects.filter(p=>p.clientDelayDays>0).length;
  const active  = projects.filter(p=>p.status==="active").length;

  return <div style={{minHeight:"100vh"}}>
    <Nav user={user} onNavigate={onNavigate} actions={
      <Btn sz="sm" onClick={onNew}>+ Nuovo progetto</Btn>
    }/>
    <div style={{maxWidth:1100,margin:"0 auto",padding:"36px 28px 60px"}}>

      {/* Header */}
      <div style={{marginBottom:32}}>
        <div style={{fontSize:13,color:"var(--muted)",marginBottom:4}}>Bentornato,</div>
        <h1 style={{fontSize:30,fontWeight:700,letterSpacing:-1}}>I tuoi progetti</h1>
      </div>

      {/* Stats */}
      <div style={{display:"flex",gap:12,marginBottom:32,flexWrap:"wrap"}}>
        {[
          {l:"Progetti attivi",v:active,s:"in lavorazione",a:undefined},
          {l:"Ritardi cliente",v:delayed>0?`${delayed} progetto`:"Nessuno",s:"oggi",a:delayed>0?"#b45309":undefined},
          {l:"Completati",v:"0",s:"questo mese",a:undefined},
          {l:"Piano",v:"Free",s:"passa a Pro",a:undefined},
        ].map((s,i)=>(
          <div key={i} style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:"18px 22px",flex:1,minWidth:140}}>
            <div style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.5,textTransform:"uppercase",marginBottom:8}}>{s.l}</div>
            <div style={{fontSize:24,fontWeight:700,letterSpacing:-1,color:s.a||"var(--black)",lineHeight:1}}>{s.v}</div>
            <div style={{fontSize:12,color:"var(--muted)",marginTop:4}}>{s.s}</div>
          </div>
        ))}
      </div>

      {/* Projects grid */}
      {projects.length===0 ? (
        <div style={{textAlign:"center",padding:"80px 20px",background:"var(--white)",borderRadius:"var(--rl)",border:"1.5px dashed var(--border)"}}>
          <div style={{fontSize:40,marginBottom:12}}>📋</div>
          <div style={{fontSize:18,fontWeight:600,marginBottom:8}}>Nessun progetto ancora</div>
          <div style={{fontSize:14,color:"var(--muted)",marginBottom:24}}>Crea il primo in 5 minuti</div>
          <Btn sz="lg" onClick={onNew}>Inizia ora</Btn>
        </div>
      ) : <>
        <div style={{fontSize:12,fontWeight:600,color:"var(--muted)",letterSpacing:.5,textTransform:"uppercase",marginBottom:14}}>Attivi — {active}</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:14}}>
          {projects.map(p=>{
            const done=p.phases.filter(ph=>ph.status==="completed"||ph.status==="approved").length;
            const pct=Math.round(done/p.phases.length*100);
            const active=p.phases.find(ph=>ph.status==="in_progress"||ph.status==="waiting_client");
            const del=p.clientDelayDays>0;
            return <div key={p.id} onClick={()=>onOpen(p)}
              style={{background:"var(--white)",border:`1.5px solid ${del?"#fbbf2455":"var(--border)"}`,borderRadius:"var(--rl)",padding:"22px 22px 18px",cursor:"pointer",transition:"all .18s",position:"relative",overflow:"hidden"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,.1)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="";}}>
              {del && <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:"linear-gradient(90deg,#f59e0b,#fbbf24)"}}/>}
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:14}}>
                <div><div style={{fontSize:15,fontWeight:700,letterSpacing:-.3,marginBottom:3}}>{p.title}</div>
                <div style={{fontSize:13,color:"var(--muted)"}}>{p.clientName} · {PTYPES[p.type]}</div></div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5}}>
                  {del && <Tag col="#b45309" bg="var(--amber-bg)">+{p.clientDelayDays}gg</Tag>}
                  <Tag col="#fff" bg="var(--black)">● Attivo</Tag>
                </div>
              </div>
              <div style={{marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <span style={{fontSize:12,color:"var(--muted)"}}>Avanzamento</span>
                  <span style={{fontFamily:"var(--mono)",fontSize:12,fontWeight:600}}>{pct}%</span>
                </div>
                <div style={{height:4,background:"var(--border)",borderRadius:4}}>
                  <div style={{height:"100%",width:`${pct}%`,background:"var(--black)",borderRadius:4,transition:"width .4s"}}/>
                </div>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"var(--muted)"}}>
                <span>{active?<>Fase: <strong style={{color:"var(--black)"}}>{active.title}</strong></>:"In corso"}</span>
                <span>Consegna: <strong style={{color:del?"#b45309":"var(--black)"}}>{p.deliveryCurrent}</strong></span>
              </div>
            </div>;
          })}
        </div>
      </>}
    </div>
  </div>;
}

/* ─── PROJECT PAGE ───────────────────────────────────────────────────────── */
function ProjectPage({project:init,user,onBack,onNavigate}) {
  const [project,setProject]=useState(init);
  const [sel,setSel]=useState(init.phases.find(p=>p.status==="waiting_client")||init.phases[0]);
  const [view,setView]=useState("freelancer");
  const toast=useToast();

  const act=useCallback((action,phase,extra="")=>{
    const msgs={reminder:"📧 Reminder inviato al cliente",force:"⚡ Forzatura registrata nel log",submit:"📤 Approvazione richiesta",approve:"✓ Approvazione confermata",revision:"✎ Revisione richiesta",upload:"📎 File caricato",pay:"💳 Ricevuta caricata",start:"▶ Fase avviata"};
    toast(msgs[action]||"✓");
    setProject(p=>{
      let phases=p.phases;
      let log=p.log;
      const now="Adesso";
      if(action==="submit") phases=phases.map(ph=>ph.id===phase.id?{...ph,status:"waiting_client",sla:{h:48,start:Date.now()}}:ph);
      if(action==="approve") phases=phases.map(ph=>ph.id===phase.id?{...ph,status:"approved"}:ph);
      if(action==="revision") phases=phases.map(ph=>ph.id===phase.id?{...ph,status:"in_revision",rev:ph.rev?{...ph.rev,u:Math.min(ph.rev.u+1,ph.rev.t)}:null}:ph);
      if(action==="start") phases=phases.map(ph=>ph.id===phase.id?{...ph,status:"in_progress"}:ph);
      const logEntry={id:Date.now(),actor:action==="approve"||action==="revision"||action==="pay"||action==="upload"?"client":"freelancer",text:{
        submit:`Richiesta approvazione su "${phase.title}"`,
        approve:`Approvato "${phase.title}"`,
        revision:`Revisione richiesta su "${phase.title}"${extra?": "+extra:""}`,
        force:`Avanzamento forzato su "${phase.title}"`,
        reminder:`Reminder inviato per "${phase.title}"`,
        upload:`File caricato su "${phase.title}"`,
        pay:`Ricevuta caricata su "${phase.title}"`,
        start:`Fase "${phase.title}" avviata`,
      }[action]||action,time:now};
      return {...p,phases,log:[logEntry,...log]};
    });
    setSel(ph=>ph.id===phase.id?{...ph,...(action==="submit"?{status:"waiting_client",sla:{h:48,start:Date.now()}}:action==="approve"?{status:"approved"}:action==="revision"?{status:"in_revision",rev:ph.rev?{...ph.rev,u:Math.min(ph.rev.u+1,ph.rev.t)}:null}:action==="start"?{status:"in_progress"}:{})}:ph);
  },[toast]);

  const copyLink=()=>{
    navigator.clipboard?.writeText(`https://flowdesk.app/c/${project.clientToken}`).catch(()=>{});
    toast("🔗 Link copiato! Invialo al cliente.");
  };
  const del=project.clientDelayDays>0;

  return <div style={{minHeight:"100vh"}}>
    <Nav user={user} onNavigate={onNavigate} crumb={project.title} onBack={onBack} actions={<>
      <div style={{display:"flex",background:"var(--light)",borderRadius:9,padding:3}}>
        {[{k:"freelancer",l:"Designer"},{k:"client",l:"Cliente"}].map(({k,l})=>(
          <button key={k} onClick={()=>setView(k)} style={{background:view===k?"var(--white)":"transparent",border:"none",borderRadius:7,padding:"5px 13px",fontSize:12,fontWeight:view===k?600:500,color:view===k?"var(--black)":"var(--muted)",cursor:"pointer",transition:"all .15s",boxShadow:view===k?"0 1px 4px rgba(0,0,0,.1)":"none"}}>{l}</button>
        ))}
      </div>
      <Btn sz="sm" onClick={copyLink}>🔗 Link cliente</Btn>
    </>}/>

    {view==="client"&&del&&<div style={{background:"var(--amber-bg)",borderBottom:"1px solid #fcd34d44",padding:"11px 28px",display:"flex",alignItems:"center",gap:10}}>
      <div style={{width:8,height:8,borderRadius:"50%",background:"#f59e0b",animation:"pulse 1.8s infinite",flexShrink:0}}/>
      <span style={{fontSize:13,color:"#92400e"}}><strong>Stai causando un ritardo di +{project.clientDelayDays} giorni</strong> sulla consegna. Carica i materiali richiesti.</span>
    </div>}

    <div style={{maxWidth:1100,margin:"0 auto",padding:"28px 28px 60px"}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22,flexWrap:"wrap",gap:14}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:5}}>
            <h1 style={{fontSize:24,fontWeight:700,letterSpacing:-.6,margin:0}}>{project.title}</h1>
            <Tag col="#fff" bg="var(--black)">● Attivo</Tag>
          </div>
          <div style={{fontSize:13,color:"var(--muted)"}}>{project.clientName} · {project.clientEmail} · {PTYPES[project.type]}</div>
        </div>
        <div style={{display:"flex",gap:10}}>
          <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:"10px 16px",textAlign:"right"}}>
            <div style={{fontSize:10,fontWeight:600,color:"var(--muted)",letterSpacing:.4,textTransform:"uppercase",marginBottom:3}}>Consegna</div>
            {del&&<div style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--muted)",textDecoration:"line-through"}}>{project.deliveryOriginal}</div>}
            <div style={{fontFamily:"var(--mono)",fontSize:16,fontWeight:700,color:del?"#b45309":"var(--black)"}}>{project.deliveryCurrent}</div>
          </div>
          {del&&<div style={{background:"var(--amber-bg)",border:"1px solid #fcd34d44",borderRadius:"var(--rl)",padding:"10px 16px",textAlign:"center"}}>
            <div style={{fontSize:10,fontWeight:700,color:"#b45309",letterSpacing:.4,textTransform:"uppercase",marginBottom:3}}>Ritardi</div>
            <div style={{fontFamily:"var(--mono)",fontSize:24,fontWeight:700,color:"#f59e0b",letterSpacing:-1,lineHeight:1}}>+{project.clientDelayDays}</div>
            <div style={{fontSize:11,color:"#b45309",marginTop:2}}>giorni</div>
          </div>}
        </div>
      </div>

      {/* Timeline */}
      <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",marginBottom:14,overflow:"hidden"}}>
        <div style={{padding:"14px 22px",borderBottom:"1px solid var(--border)"}}><span style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.6,textTransform:"uppercase"}}>Timeline</span></div>
        <div style={{padding:"18px 22px"}}><Timeline phases={project.phases} selectedId={sel?.id} onSelect={setSel}/></div>
      </div>

      {/* Bottom */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 290px",gap:14}}>
        <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:"22px",minHeight:300}}>
          <PhaseDetail phase={sel} view={view} onAction={act}/>
        </div>
        <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:"22px",maxHeight:450,overflowY:"auto"}}>
          <Log entries={project.log}/>
        </div>
      </div>
    </div>
  </div>;
}

/* ─── WIZARD ─────────────────────────────────────────────────────────────── */
const WTYPES=[{v:"web_design",l:"Web Design",i:"🖥️"},{v:"branding",l:"Branding / Identity",i:"🎨"},{v:"marketing",l:"Marketing / Social",i:"📣"},{v:"design",l:"Graphic Design",i:"✏️"},{v:"other",l:"Altro",i:"⚡"}];
const WPAY=[{v:"deposit_balance",l:"Acconto + saldo finale"},{v:"milestone",l:"Pagamenti a milestone"},{v:"final_only",l:"Solo saldo finale"},{v:"none",l:"Nessun pagamento"}];
const WSLA=[{v:"24",l:"24 ore"},{v:"48",l:"48 ore (consigliato)"},{v:"72",l:"3 giorni"},{v:"custom",l:"Personalizzato"}];
const WSLA_A=[{v:"slide",l:"Slitta la timeline",d:"I giorni di ritardo vengono aggiunti alla consegna"},{v:"notify",l:"Notificami",d:"Ricevi un'email e decidi tu cosa fare"},{v:"approve",l:"Approvazione auto",d:"Solo per le fasi di approvazione"}];
const WNOTIF=[{v:"soft",l:"Soft",d:"Solo le milestone importanti"},{v:"standard",l:"Standard",d:"Gli aggiornamenti principali"},{v:"strong",l:"Forte",d:"Ogni singolo aggiornamento"}];

function OptCard({v,l,i,d,selected,onClick}) {
  return <button onClick={()=>onClick(v)} style={{all:"unset",cursor:"pointer",display:"flex",alignItems:"center",gap:14,padding:"13px 16px",background:selected?"var(--black)":"var(--white)",border:`1.5px solid ${selected?"var(--black)":"var(--border)"}`,borderRadius:"var(--r)",transition:"all .15s",textAlign:"left",width:"100%"}}
    onMouseEnter={e=>{if(!selected)e.currentTarget.style.borderColor="#888";}}
    onMouseLeave={e=>{if(!selected)e.currentTarget.style.borderColor="var(--border)";}}>
    {i&&<span style={{fontSize:18,flexShrink:0}}>{i}</span>}
    <div style={{flex:1}}>
      <div style={{fontSize:14,fontWeight:600,color:selected?"#fff":"var(--black)"}}>{l}</div>
      {d&&<div style={{fontSize:12,color:selected?"rgba(255,255,255,.6)":"var(--muted)",marginTop:2}}>{d}</div>}
    </div>
    <div style={{width:18,height:18,borderRadius:"50%",border:`2px solid ${selected?"rgba(255,255,255,.5)":"var(--border)"}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
      {selected&&<div style={{width:8,height:8,borderRadius:"50%",background:"#fff"}}/>}
    </div>
  </button>;
}

function Wizard({user,onBack,onCreate,onNavigate}) {
  const toast=useToast();
  const [step,setStep]=useState(1);
  const T=7;
  const [f,setF]=useState({title:"",clientName:"",clientEmail:"",type:"",dur:"28",pay:"deposit_balance",pct:30,rev:2,sla:"48",slaA:"slide",mats:true,notif:"standard"});
  const set=(k,v)=>setF(x=>({...x,[k]:v}));
  const TITLES=["Informazioni base","Tipo di progetto","Durata stimata","Gestione pagamenti","Revisioni incluse","SLA risposta cliente","Materiali e notifiche"];

  const go=()=>{
    if(step===1&&(!f.title||!f.clientName||!f.clientEmail)){toast("Compila tutti i campi obbligatori","err");return;}
    if(step<T){setStep(s=>s+1);}
    else{
      toast("✓ Progetto creato! Link inviato al cliente.");
      setTimeout(()=>onCreate({id:"p_"+Date.now(),...f,status:"active",type:f.type||"web_design",
        deliveryOriginal:"2 Apr",deliveryCurrent:"2 Apr",clientDelayDays:0,clientToken:"tok_"+Date.now(),
        phases:DEMO_PROJECTS[0].phases,log:[{id:1,actor:"system",text:"Progetto creato",time:"Adesso"}]}),600);
    }
  };

  return <div style={{minHeight:"100vh",background:"var(--white)"}}>
    <Nav user={user} onNavigate={onNavigate} actions={<Btn v="ghost" sz="sm" onClick={onBack}>← Annulla</Btn>}/>
    <div style={{maxWidth:520,margin:"0 auto",padding:"44px 28px 80px"}}>
      {/* Progress */}
      <div style={{display:"flex",gap:3,marginBottom:32}}>
        {Array.from({length:T}).map((_,i)=><div key={i} style={{flex:1,height:3,borderRadius:3,background:i<step?"var(--black)":"var(--border)",transition:"background .3s"}}/>)}
      </div>
      <div style={{fontFamily:"var(--mono)",fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>Step {step} di {T}</div>
      <h1 style={{fontSize:26,fontWeight:700,letterSpacing:-.7,marginBottom:28}}>{TITLES[step-1]}</h1>

      {step===1 && <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <Input label="Nome progetto" value={f.title} onChange={e=>set("title",e.target.value)} placeholder="Es. Sito Web — Rossi Srl" required/>
        <Input label="Nome cliente" value={f.clientName} onChange={e=>set("clientName",e.target.value)} placeholder="Es. Marco Rossi" required/>
        <Input label="Email cliente" type="email" value={f.clientEmail} onChange={e=>set("clientEmail",e.target.value)} placeholder="marco@rossi.it" required/>
        <div style={{background:"var(--light)",borderRadius:"var(--r)",padding:14,fontSize:13,color:"var(--muted)",lineHeight:1.6}}>💡 Il cliente riceverà un link via email per accedere alla sua vista del progetto. Non deve registrarsi.</div>
      </div>}

      {step===2 && <div style={{display:"flex",flexDirection:"column",gap:10}}>{WTYPES.map(t=><OptCard key={t.v} v={t.v} l={t.l} i={t.i} selected={f.type===t.v} onClick={v=>set("type",v)}/>)}</div>}

      {step===3 && <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[{v:"14",l:"Meno di 2 settimane"},{v:"28",l:"2–4 settimane"},{v:"60",l:"1–2 mesi"},{v:"custom",l:"Personalizzato"}].map(d=><OptCard key={d.v} v={d.v} l={d.l} selected={f.dur===d.v} onClick={v=>set("dur",v)}/>)}
      </div>}

      {step===4 && <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {WPAY.map(p=><OptCard key={p.v} v={p.v} l={p.l} selected={f.pay===p.v} onClick={v=>set("pay",v)}/>)}
        {f.pay==="deposit_balance"&&<div style={{marginTop:8,display:"flex",flexDirection:"column",gap:6}}>
          <label style={{fontSize:12,fontWeight:600,color:"var(--mid)",letterSpacing:.3,textTransform:"uppercase"}}>Percentuale acconto — {f.pct}%</label>
          <input type="range" min="10" max="60" step="5" value={f.pct} onChange={e=>set("pct",Number(e.target.value))} style={{accentColor:"var(--black)"}}/>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"var(--muted)"}}><span>10%</span><span>60%</span></div>
        </div>}
      </div>}

      {step===5 && <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div style={{display:"flex",gap:8}}>
          {[1,2,3].map(n=><button key={n} onClick={()=>set("rev",n)} style={{flex:1,padding:"14px 0",border:`1.5px solid ${f.rev===n?"var(--black)":"var(--border)"}`,borderRadius:"var(--r)",background:f.rev===n?"var(--black)":"var(--white)",color:f.rev===n?"#fff":"var(--black)",fontSize:22,fontWeight:700,cursor:"pointer",transition:"all .15s"}}>{n}</button>)}
          <button onClick={()=>set("rev",99)} style={{flex:1,padding:"14px 0",border:`1.5px solid ${f.rev===99?"var(--black)":"var(--border)"}`,borderRadius:"var(--r)",background:f.rev===99?"var(--black)":"var(--white)",color:f.rev===99?"#fff":"var(--black)",fontSize:16,fontWeight:600,cursor:"pointer",transition:"all .15s"}}>∞</button>
        </div>
        <div style={{background:"var(--light)",borderRadius:"var(--r)",padding:14,fontSize:13,color:"var(--muted)",lineHeight:1.6}}>Quando le revisioni incluse finiscono, il sistema avvisa entrambi e decidi tu come procedere.</div>
      </div>}

      {step===6 && <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div><div style={{fontSize:12,fontWeight:600,color:"var(--mid)",letterSpacing:.3,textTransform:"uppercase",marginBottom:10}}>Tempo max risposta cliente</div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>{WSLA.map(s=><OptCard key={s.v} v={s.v} l={s.l} selected={f.sla===s.v} onClick={v=>set("sla",v)}/>)}</div></div>
        <div><div style={{fontSize:12,fontWeight:600,color:"var(--mid)",letterSpacing:.3,textTransform:"uppercase",marginBottom:10,marginTop:4}}>Se non risponde entro il tempo</div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>{WSLA_A.map(s=><OptCard key={s.v} v={s.v} l={s.l} d={s.d} selected={f.slaA===s.v} onClick={v=>set("slaA",v)}/>)}</div></div>
      </div>}

      {step===7 && <div style={{display:"flex",flexDirection:"column",gap:18}}>
        <div><div style={{fontSize:12,fontWeight:600,color:"var(--mid)",letterSpacing:.3,textTransform:"uppercase",marginBottom:10}}>Raccolta materiali iniziali</div>
          <div style={{display:"flex",gap:10}}>
            {[{v:true,l:"Sì, richiedi al cliente"},{v:false,l:"No, partiamo subito"}].map(({v,l})=>(
              <button key={String(v)} onClick={()=>set("mats",v)} style={{flex:1,padding:"13px 0",border:`1.5px solid ${f.mats===v?"var(--black)":"var(--border)"}`,borderRadius:"var(--r)",background:f.mats===v?"var(--black)":"var(--white)",color:f.mats===v?"#fff":"var(--black)",fontSize:13,fontWeight:600,cursor:"pointer",transition:"all .15s"}}>{l}</button>
            ))}
          </div>
        </div>
        <div><div style={{fontSize:12,fontWeight:600,color:"var(--mid)",letterSpacing:.3,textTransform:"uppercase",marginBottom:10}}>Notifiche al cliente</div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>{WNOTIF.map(n=><OptCard key={n.v} v={n.v} l={n.l} d={n.d} selected={f.notif===n.v} onClick={v=>set("notif",v)}/>)}</div>
        </div>
        {/* Summary */}
        <div style={{background:"var(--light)",borderRadius:"var(--r)",padding:20}}>
          <div style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.5,textTransform:"uppercase",marginBottom:12}}>Riepilogo progetto</div>
          {[["Progetto",f.title||"—"],["Cliente",f.clientName||"—"],["Tipo",PTYPES[f.type]||"—"],["Revisioni",f.rev===99?"Illimitate":`${f.rev} per fase`],["SLA cliente",`${f.sla}h`],["Se non risponde",{slide:"Timeline slitta",notify:"Notifica designer",approve:"Approvazione auto"}[f.slaA]]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid var(--border)",fontSize:13}}>
              <span style={{color:"var(--muted)"}}>{k}</span><span style={{fontWeight:600}}>{v}</span>
            </div>
          ))}
        </div>
      </div>}

      <div style={{display:"flex",gap:10,marginTop:32}}>
        <Btn v="secondary" onClick={()=>step>1?setStep(s=>s-1):onBack()} style={{padding:"12px 20px"}}>Indietro</Btn>
        <Btn full sz="lg" onClick={go} style={{flex:1}}>{step===T?"✓ Crea e invia link al cliente →":"Continua →"}</Btn>
      </div>
    </div>
  </div>;
}

/* ─── SETTINGS ───────────────────────────────────────────────────────────── */
function Settings({user,onNavigate,onLogout}) {
  const toast=useToast();
  const [name,setName]=useState(user.name);
  const [email,setEmail]=useState(user.email);
  const [saved,setSaved]=useState(false);

  const save=()=>{setSaved(true);toast("✓ Profilo aggiornato");setTimeout(()=>setSaved(false),2000);};

  return <div style={{minHeight:"100vh"}}>
    <Nav user={user} onNavigate={onNavigate} crumb="Impostazioni"/>
    <div style={{maxWidth:640,margin:"0 auto",padding:"36px 28px 60px"}}>
      <h1 style={{fontSize:26,fontWeight:700,letterSpacing:-.6,marginBottom:32}}>Impostazioni</h1>

      {/* Profile */}
      <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",overflow:"hidden",marginBottom:16}}>
        <div style={{padding:"16px 24px",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.5,textTransform:"uppercase"}}>Profilo</span>
        </div>
        <div style={{padding:24}}>
          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
            <Avatar name={user.name} size={56}/>
            <div>
              <div style={{fontSize:16,fontWeight:700}}>{user.name}</div>
              <div style={{fontSize:13,color:"var(--muted)",marginTop:2}}>{user.email}</div>
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:16,marginBottom:24}}>
            <Input label="Nome completo" value={name} onChange={e=>setName(e.target.value)}/>
            <Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)}/>
          </div>
          <Btn onClick={save}>{saved?"✓ Salvato":"Salva modifiche"}</Btn>
        </div>
      </div>

      {/* Plan */}
      <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",overflow:"hidden",marginBottom:16}}>
        <div style={{padding:"16px 24px",borderBottom:"1px solid var(--border)"}}>
          <span style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.5,textTransform:"uppercase"}}>Piano</span>
        </div>
        <div style={{padding:24}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div><div style={{fontSize:16,fontWeight:700}}>Piano Free</div><div style={{fontSize:13,color:"var(--muted)",marginTop:2}}>Fino a 3 progetti attivi</div></div>
            <Tag col="var(--muted)" bg="var(--light)">Free</Tag>
          </div>
          <div style={{background:"var(--black)",borderRadius:"var(--r)",padding:20,color:"#fff",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div><div style={{fontSize:15,fontWeight:700,marginBottom:2}}>FlowDesk Pro</div><div style={{fontSize:13,color:"rgba(255,255,255,.6)"}}>Progetti illimitati · Templates · Analytics</div></div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:22,fontWeight:700}}>€10<span style={{fontSize:13,fontWeight:400,opacity:.6}}>/mese</span></div>
              <Btn sz="sm" style={{marginTop:8,background:"rgba(255,255,255,.15)",color:"#fff",border:"1px solid rgba(255,255,255,.2)"}} onClick={()=>toast("Stripe in arrivo! 🚀","warn")}>Passa a Pro</Btn>
            </div>
          </div>
        </div>
      </div>

      {/* Danger */}
      <div style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",overflow:"hidden"}}>
        <div style={{padding:"16px 24px",borderBottom:"1px solid var(--border)"}}>
          <span style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.5,textTransform:"uppercase"}}>Account</span>
        </div>
        <div style={{padding:24}}>
          <Btn v="danger" onClick={onLogout}>Esci dall'account</Btn>
        </div>
      </div>
    </div>
  </div>;
}

/* ─── TEMPLATES PAGE ─────────────────────────────────────────────────────── */
const SYS_TEMPLATES = [
  {id:"t1",title:"Web Design Standard",type:"web_design",icon:"🖥️",phases:11,desc:"Contratto, acconto, materiali, wireframe, design, sviluppo, consegna"},
  {id:"t2",title:"Branding / Identity",type:"branding",icon:"🎨",phases:11,desc:"Brief, concept, sviluppo brand identity, guidelines, consegna"},
  {id:"t3",title:"Landing Page",type:"web_design",icon:"📐",phases:8,desc:"Veloce: contratto, design, sviluppo, test, consegna"},
  {id:"t4",title:"Social Media Pack",type:"marketing",icon:"📣",phases:7,desc:"Brief, moodboard, produzione, revisione, consegna file"},
];

function Templates({user,onNavigate}) {
  const toast=useToast();
  return <div style={{minHeight:"100vh"}}>
    <Nav user={user} onNavigate={onNavigate} crumb="Template"/>
    <div style={{maxWidth:900,margin:"0 auto",padding:"36px 28px 60px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:32}}>
        <div><h1 style={{fontSize:26,fontWeight:700,letterSpacing:-.6,marginBottom:4}}>Template</h1>
        <div style={{fontSize:14,color:"var(--muted)"}}>Strutture di progetto pronte. Seleziona un template quando crei un nuovo progetto.</div></div>
        <Btn sz="sm" v="secondary" onClick={()=>toast("Template personalizzati disponibili su Pro 🚀","warn")}>+ Nuovo template</Btn>
      </div>

      <div style={{fontSize:11,fontWeight:600,color:"var(--muted)",letterSpacing:.5,textTransform:"uppercase",marginBottom:14}}>Template di sistema</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
        {SYS_TEMPLATES.map(t=>(
          <div key={t.id} style={{background:"var(--white)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:22,cursor:"pointer",transition:"all .18s"}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 6px 24px rgba(0,0,0,.08)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="";}}>
            <div style={{fontSize:28,marginBottom:12}}>{t.icon}</div>
            <div style={{fontSize:15,fontWeight:700,letterSpacing:-.3,marginBottom:4}}>{t.title}</div>
            <div style={{fontSize:12,color:"var(--muted)",lineHeight:1.6,marginBottom:16}}>{t.desc}</div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <Tag>{PTYPES[t.type]}</Tag>
              <span style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--muted)"}}>{t.phases} fasi</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{marginTop:32,background:"var(--black)",borderRadius:"var(--rl)",padding:"28px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:20}}>
        <div><div style={{fontSize:16,fontWeight:700,color:"#fff",marginBottom:4}}>Crea i tuoi template</div>
        <div style={{fontSize:13,color:"rgba(255,255,255,.55)"}}>Con FlowDesk Pro puoi salvare le tue strutture di progetto personalizzate e riutilizzarle in un click.</div></div>
        <Btn sz="md" style={{background:"rgba(255,255,255,.12)",color:"#fff",border:"1px solid rgba(255,255,255,.2)",flexShrink:0}} onClick={()=>toast("Stripe in arrivo! 🚀","warn")}>Passa a Pro — €10/mese</Btn>
      </div>
    </div>
  </div>;
}

/* ─── ROOT APP ───────────────────────────────────────────────────────────── */
export default function FlowDesk() {
  const [user,setUser]     = useState(null);
  const [route,setRoute]   = useState("auth");
  const [projects,setProjects] = useState(DEMO_PROJECTS);
  const [activeProj,setActiveProj] = useState(null);

  const nav = useCallback((r,p=null) => { setActiveProj(p); setRoute(r); }, []);

  const login  = (u) => { setUser(u); setRoute("dashboard"); };
  const logout = () => { setUser(null); setRoute("auth"); };

  const createProject = useCallback((p) => {
    setProjects(ps => [p,...ps]);
    nav("project", p);
  },[nav]);

  return <>
    <style>{GLOBAL_CSS}</style>
    <ToastProvider>
      {route==="auth"      && <AuthScreen onLogin={login}/>}
      {route==="dashboard" && <Dashboard user={user} projects={projects} onNew={()=>nav("new")} onOpen={p=>nav("project",p)} onNavigate={nav}/>}
      {route==="new"       && <Wizard user={user} onBack={()=>nav("dashboard")} onCreate={createProject} onNavigate={nav}/>}
      {route==="project"   && activeProj && <ProjectPage project={activeProj} user={user} onBack={()=>nav("dashboard")} onNavigate={nav}/>}
      {route==="settings"  && <Settings user={user} onNavigate={nav} onLogout={logout}/>}
      {route==="templates" && <Templates user={user} onNavigate={nav}/>}
    </ToastProvider>
  </>;
}
