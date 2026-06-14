import Link from "next/link";
import { PollData, getPollStatus, formatTimestamp } from "../lib/contract";

const STATUS_CONFIG = {
  active:   { label: "Active",   className: "badge-active",   dot: "var(--accent-green)"   },
  upcoming: { label: "Upcoming", className: "badge-upcoming", dot: "var(--accent-yellow)"  },
  ended:    { label: "Ended",    className: "badge-ended",    dot: "var(--text-secondary)" },
};

export default function PollCard({ poll }: { poll: PollData }) {
  const status = getPollStatus(poll.startTime, poll.endTime);
  const cfg = STATUS_CONFIG[status];
  return (
    <Link href={`/polls/${poll.id}`} style={{ textDecoration:"none" }}>
      <div className="card" style={{ padding:"1.5rem",cursor:"pointer",height:"100%",display:"flex",flexDirection:"column",gap:"0.875rem" }}>
        <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"0.75rem" }}>
          <div style={{ width:40,height:40,borderRadius:"10px",background:"rgba(59,130,246,0.12)",border:"1px solid rgba(59,130,246,0.2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <span className={`badge ${cfg.className}`}>
            <span style={{ width:6,height:6,borderRadius:"50%",background:cfg.dot,display:"inline-block" }} />
            {cfg.label}
          </span>
        </div>
        <div>
          <p style={{ fontSize:"0.7rem",color:"var(--text-muted)",marginBottom:"0.2rem" }}>Poll #{poll.id.toString()}</p>
          <h3 style={{ fontSize:"1rem",fontWeight:700,color:"var(--text-primary)",lineHeight:1.35,wordBreak:"break-word" }}>{poll.title}</h3>
          {poll.description && (
            <p style={{ fontSize:"0.82rem",color:"var(--text-secondary)",marginTop:"0.375rem",overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",lineHeight:1.5 }}>{poll.description}</p>
          )}
        </div>
        <div style={{ marginTop:"auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.5rem" }}>
          {[{ label:"Starts", val: formatTimestamp(poll.startTime) }, { label:"Ends", val: formatTimestamp(poll.endTime) }].map(({ label, val }) => (
            <div key={label} style={{ background:"var(--bg-surface)",borderRadius:"var(--radius-sm)",padding:"0.5rem" }}>
              <p style={{ fontSize:"0.65rem",color:"var(--text-muted)",marginBottom:"0.1rem",textTransform:"uppercase",letterSpacing:"0.05em" }}>{label}</p>
              <p style={{ fontSize:"0.75rem",color:"var(--text-secondary)",fontWeight:500 }}>{val}</p>
            </div>
          ))}
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:"0.375rem",color:"var(--accent-blue)",fontSize:"0.8rem",fontWeight:600 }}>
          View Details
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </div>
      </div>
    </Link>
  );
}
