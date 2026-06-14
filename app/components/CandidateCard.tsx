import { CandidateData } from "../lib/contract";

const COLORS = ["var(--accent-blue)","var(--accent-violet)","var(--accent-cyan)","var(--accent-green)","#f472b6","var(--accent-yellow)"];

interface Props {
  candidate: CandidateData;
  totalVotes: number;
  isSelected?: boolean;
  onSelect?: (i: number) => void;
  index: number;
  canVote?: boolean;
  isWinner?: boolean;
}

export default function CandidateCard({ candidate, totalVotes, isSelected, onSelect, index, canVote, isWinner }: Props) {
  const votes = Number(candidate.voteCount);
  const pct   = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
  const color = COLORS[index % COLORS.length];

  return (
    <div
      onClick={() => canVote && onSelect?.(index)}
      style={{ background:isSelected?"rgba(59,130,246,0.1)":isWinner?"rgba(16,185,129,0.07)":"var(--bg-surface)", border:`1px solid ${isSelected?"var(--accent-blue)":isWinner?"rgba(16,185,129,0.3)":"var(--border)"}`, borderRadius:"var(--radius-md)", padding:"1rem 1.125rem", cursor:canVote?"pointer":"default", transition:"border-color 0.2s,background 0.2s,transform 0.15s", transform:isSelected?"scale(1.01)":"scale(1)", position:"relative" }}
    >
      {isWinner && <span style={{ position:"absolute",top:8,right:10,fontSize:"1rem" }} title="Winner">👑</span>}
      <div style={{ display:"flex",alignItems:"center",gap:"0.75rem",marginBottom:"0.75rem" }}>
        <div style={{ width:36,height:36,borderRadius:"50%",background:`${color}20`,border:`2px solid ${color}40`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:"0.85rem",color,flexShrink:0 }}>
          {String.fromCharCode(65 + index)}
        </div>
        <div style={{ flex:1,minWidth:0 }}>
          <p style={{ fontWeight:700,fontSize:"0.95rem",color:"var(--text-primary)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{candidate.name}</p>
          <p style={{ fontSize:"0.78rem",color:"var(--text-muted)" }}>{votes} vote{votes !== 1?"s":""}</p>
        </div>
        <div style={{ fontWeight:800,fontSize:"1rem",color,flexShrink:0 }}>{pct}%</div>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width:`${pct}%`,background:`linear-gradient(90deg,${color}cc,${color})` }} />
      </div>
      {canVote && isSelected && <p style={{ marginTop:"0.5rem",fontSize:"0.75rem",color:"var(--accent-blue)",fontWeight:600 }}>✓ Selected — click &quot;Cast Vote&quot; to confirm</p>}
      {canVote && !isSelected && <p style={{ marginTop:"0.5rem",fontSize:"0.73rem",color:"var(--text-muted)" }}>Click to select</p>}
    </div>
  );
}
