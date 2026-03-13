const ACTOR_CONFIG = {
  freelancer: { label:"Designer", color:"var(--blue)"  },
  client:     { label:"Cliente",  color:"#b45309"       },
  system:     { label:"Sistema",  color:"var(--muted)"  },
};

export default function ActivityLog({ entries }) {
  return (
    <div style={{ display:"flex", flexDirection:"column" }}>
      <div style={{ fontSize:11, fontWeight:600, color:"var(--muted)", letterSpacing:0.6, textTransform:"uppercase", marginBottom:16 }}>
        Attività
      </div>
      {entries.map((e, i) => {
        const cfg = ACTOR_CONFIG[e.actor];
        return (
          <div key={e.id} style={{ display:"flex", gap:12, padding:"10px 0", borderBottom: i < entries.length-1 ? "1px solid var(--border)" : "none" }}>
            <div style={{ width:6, height:6, borderRadius:"50%", background:cfg.color, marginTop:6, flexShrink:0 }}/>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, lineHeight:1.4, color:"var(--mid)" }}>
                <span style={{ fontWeight:700, color:cfg.color }}>{cfg.label}</span>
                {" "}{e.text}
              </div>
              <div className="mono" style={{ fontSize:11, color:"var(--muted)", marginTop:2 }}>{e.time}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
