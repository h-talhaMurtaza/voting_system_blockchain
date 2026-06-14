"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { BrowserProvider } from "ethers";
import { getVotingContract, PollData, getPollStatus } from "../lib/contract";
import PollCard from "../components/PollCard";

type Filter = "all" | "active" | "upcoming" | "ended";

export default function PollsPage() {
  const [polls, setPolls]     = useState<PollData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [filter, setFilter]   = useState<Filter>("all");

  const loadPolls = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      if (!window.ethereum) { setError("MetaMask not detected. Please install MetaMask."); setLoading(false); return; }
      const provider = new BrowserProvider(window.ethereum);
      const contract = getVotingContract(provider);
      const count: bigint = await contract.getPollCount();
      const list: PollData[] = [];
      for (let i = 1; i <= Number(count); i++) {
        const [id, title, description, creator, startTime, endTime] = await contract.getPoll(i);
        list.push({ id, title, description, creator, startTime, endTime });
      }
      setPolls(list.reverse());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load polls. Make sure Hardhat node is running and contract address is set.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadPolls(); }, [loadPolls]);

  const shown = filter === "all" ? polls : polls.filter(p => getPollStatus(p.startTime, p.endTime) === filter);

  return (
    <div className="page-container">
      <div className="page-header" style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:"1rem" }}>
        <div>
          <h1 className="page-title"><span className="gradient-text">Browse</span> Polls</h1>
          <p className="page-subtitle">All polls stored permanently on the Ethereum blockchain.</p>
        </div>
        <Link href="/create-poll" className="btn-primary" id="polls-create-btn">+ Create Poll</Link>
      </div>

      {/* Filter */}
      <div style={{ display:"flex",gap:"0.4rem",marginBottom:"1.75rem",flexWrap:"wrap",background:"var(--bg-surface)",border:"1px solid var(--border)",borderRadius:"var(--radius-md)",padding:"0.35rem",width:"fit-content" }}>
        {(["all","active","upcoming","ended"] as Filter[]).map(f => (
          <button key={f} id={`filter-${f}`} onClick={()=>setFilter(f)} style={{ background:filter===f?"var(--gradient-button)":"transparent",color:filter===f?"white":"var(--text-secondary)",border:"none",borderRadius:"var(--radius-sm)",padding:"0.4rem 0.9rem",fontSize:"0.8rem",fontWeight:filter===f?700:500,cursor:"pointer",transition:"background 0.2s,color 0.2s",textTransform:"capitalize" }}>
            {f === "all" ? "All Polls" : f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      {loading && <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:"0.875rem",padding:"5rem 0",color:"var(--text-secondary)" }}><span className="spinner" style={{width:24,height:24}} />Loading from blockchain…</div>}

      {error && !loading && (
        <div className="alert alert-error">
          <span>⚠ {error}</span>
          <button onClick={loadPolls} style={{ marginLeft:"auto",background:"rgba(239,68,68,0.2)",border:"1px solid rgba(239,68,68,0.35)",color:"#f87171",borderRadius:"var(--radius-sm)",padding:"0.3rem 0.75rem",fontSize:"0.78rem",cursor:"pointer" }}>Retry</button>
        </div>
      )}

      {!loading && !error && polls.length === 0 && (
        <div style={{ textAlign:"center",padding:"5rem 2rem",color:"var(--text-secondary)" }}>
          <p style={{ fontSize:"1.1rem",fontWeight:700,marginBottom:"0.5rem",color:"var(--text-primary)" }}>No polls yet</p>
          <p style={{ marginBottom:"1.5rem" }}>Be the first to create a blockchain poll!</p>
          <Link href="/create-poll" className="btn-primary" id="empty-create-btn">Create First Poll</Link>
        </div>
      )}

      {!loading && !error && shown.length > 0 && (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:"1.25rem" }}>
          {shown.map(poll => <PollCard key={poll.id.toString()} poll={poll} />)}
        </div>
      )}

      {!loading && !error && shown.length === 0 && polls.length > 0 && (
        <p style={{ textAlign:"center",color:"var(--text-secondary)",padding:"3rem 0" }}>No {filter} polls found.</p>
      )}
    </div>
  );
}
