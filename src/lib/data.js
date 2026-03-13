// ─── MOCK DATA ─────────────────────────────────────────────
export const MOCK_PROJECTS = [
  {
    id: "proj_001",
    title: "Sito Web — Rossi Srl",
    clientName: "Marco Rossi",
    clientEmail: "marco@rossi.it",
    type: "web_design",
    status: "active",
    deliveryOriginal: "2 Apr",
    deliveryCurrent: "5 Apr",
    clientDelayDays: 3,
    createdAt: "1 Mar 2025",
    phases: [
      { id:"ph1", title:"Contratto",       type:"contract",   owner:"freelancer", status:"completed",      gate:true,  rev:null,            due:"1 Mar",  icon:"📄" },
      { id:"ph2", title:"Acconto 30%",     type:"payment",    owner:"client",     status:"completed",      gate:true,  rev:null,            due:"3 Mar",  icon:"💳" },
      { id:"ph3", title:"Materiali",       type:"materials",  owner:"client",     status:"waiting_client", gate:false, rev:null,            due:"7 Mar",  icon:"📦", sla:{ hours:48, startedAt: Date.now()-1000*60*60*30 } },
      { id:"ph4", title:"Wireframe",       type:"production", owner:"freelancer", status:"locked",         gate:false, rev:{used:0,total:2}, due:"14 Mar", icon:"✏️" },
      { id:"ph5", title:"Approv. UI",      type:"approval",   owner:"client",     status:"locked",         gate:true,  rev:{used:0,total:2}, due:"16 Mar", icon:"✅" },
      { id:"ph6", title:"Sviluppo",        type:"production", owner:"freelancer", status:"locked",         gate:false, rev:null,            due:"28 Mar", icon:"💻" },
      { id:"ph7", title:"Review Finale",   type:"approval",   owner:"client",     status:"locked",         gate:true,  rev:{used:0,total:2}, due:"30 Mar", icon:"🎯" },
      { id:"ph8", title:"Saldo Finale",    type:"payment",    owner:"client",     status:"locked",         gate:true,  rev:null,            due:"1 Apr",  icon:"💰" },
      { id:"ph9", title:"Consegna",        type:"delivery",   owner:"freelancer", status:"locked",         gate:false, rev:null,            due:"2 Apr",  icon:"🚀" },
    ],
    log: [
      { id:9, actor:"system",     text:"Raccolta materiali sbloccata",          time:"3 Mar · 14:50" },
      { id:8, actor:"freelancer", text:"Pagamento acconto confermato",           time:"3 Mar · 14:50" },
      { id:7, actor:"client",     text:"Ricevuta di pagamento caricata",         time:"3 Mar · 14:22" },
      { id:6, actor:"freelancer", text:"Acconto richiesto (30% — €900)",        time:"3 Mar · 09:00" },
      { id:5, actor:"system",     text:"Fase acconto sbloccata",                time:"2 Mar · 16:05" },
      { id:4, actor:"freelancer", text:"Contratto firmato confermato",           time:"2 Mar · 16:05" },
      { id:3, actor:"client",     text:"Contratto firmato caricato",             time:"2 Mar · 15:30" },
      { id:2, actor:"freelancer", text:"Contratto caricato",                     time:"1 Mar · 10:14" },
      { id:1, actor:"system",     text:"Progetto creato",                        time:"1 Mar · 10:00" },
    ],
  },
  {
    id: "proj_002",
    title: "Brand Identity — Verde Studio",
    clientName: "Chiara Verde",
    clientEmail: "chiara@verdestudio.it",
    type: "branding",
    status: "active",
    deliveryOriginal: "20 Mar",
    deliveryCurrent: "20 Mar",
    clientDelayDays: 0,
    createdAt: "15 Feb 2025",
    phases: [
      { id:"ph1", title:"Contratto",    type:"contract",   owner:"freelancer", status:"completed", gate:true,  rev:null,            due:"15 Feb", icon:"📄" },
      { id:"ph2", title:"Acconto",      type:"payment",    owner:"client",     status:"completed", gate:true,  rev:null,            due:"16 Feb", icon:"💳" },
      { id:"ph3", title:"Brief",        type:"materials",  owner:"client",     status:"completed", gate:false, rev:null,            due:"18 Feb", icon:"📦" },
      { id:"ph4", title:"Concept x3",   type:"production", owner:"freelancer", status:"in_progress", gate:false, rev:{used:1,total:2}, due:"5 Mar",  icon:"🎨" },
      { id:"ph5", title:"Scelta Dir.",  type:"approval",   owner:"client",     status:"locked",    gate:true,  rev:{used:0,total:1}, due:"7 Mar",  icon:"✅" },
      { id:"ph6", title:"Brand Dev",    type:"production", owner:"freelancer", status:"locked",    gate:false, rev:null,            due:"14 Mar", icon:"✏️" },
      { id:"ph7", title:"Approvazione", type:"approval",   owner:"client",     status:"locked",    gate:true,  rev:{used:0,total:2}, due:"16 Mar", icon:"🎯" },
      { id:"ph8", title:"Saldo",        type:"payment",    owner:"client",     status:"locked",    gate:true,  rev:null,            due:"18 Mar", icon:"💰" },
      { id:"ph9", title:"Consegna",     type:"delivery",   owner:"freelancer", status:"locked",    gate:false, rev:null,            due:"20 Mar", icon:"🚀" },
    ],
    log: [
      { id:4, actor:"freelancer", text:"Ha iniziato il lavoro sui concept",  time:"Oggi · 09:15" },
      { id:3, actor:"client",     text:"Brief caricato e approvato",         time:"18 Feb · 11:30" },
      { id:2, actor:"client",     text:"Acconto pagato",                     time:"16 Feb · 14:00" },
      { id:1, actor:"system",     text:"Progetto creato",                    time:"15 Feb · 09:00" },
    ],
  },
];

export const STATUS_MAP = {
  completed:      { label:"Completata",      color:"var(--green)",  bg:"var(--green-bg)" },
  waiting_client: { label:"Attesa cliente",  color:"#b45309",       bg:"var(--amber-bg)" },
  in_revision:    { label:"In revisione",    color:"var(--purple)", bg:"var(--purple-bg)" },
  approved:       { label:"Approvata",       color:"var(--green)",  bg:"var(--green-bg)" },
  in_progress:    { label:"In lavorazione",  color:"var(--blue)",   bg:"var(--blue-bg)" },
  locked:         { label:"In attesa",       color:"var(--muted)",  bg:"var(--light)" },
  blocked:        { label:"Bloccata",        color:"var(--red)",    bg:"var(--red-bg)" },
};

export const OWNER_MAP = {
  freelancer: { label:"Designer", color:"var(--blue)", bg:"var(--blue-bg)" },
  client:     { label:"Cliente",  color:"#b45309",     bg:"var(--amber-bg)" },
};

export const PROJECT_TYPES = {
  web_design: "Web Design",
  branding:   "Branding",
  marketing:  "Marketing",
  design:     "Graphic Design",
  other:      "Altro",
};
