"use client";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getSignedContract } from "../lib/contract";

interface Candidate { name: string; }

export default function CreatePollPage() {
  const router = useRouter();
  const [title, setTitle]         = useState("");
  const [description, setDesc]    = useState("");
  const [candidates, setCandidates] = useState<Candidate[]>([{ name:"" },{ name:"" }]);
  const [startTime, setStart]     = useState("");
  const [endTime, setEnd]         = useState("");
  const [voterInput, setVoters]   = useState("");
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [success, setSuccess]     = useState<string | null>(null);
  const [txHash, setTxHash]       = useState<string | null>(null);

  const addCandidate    = () => setCandidates(p => [...p, { name:"" }]);
  const removeCandidate = (i: number) => setCandidates(p => p.filter((_,idx) => idx !== i));
  const updateCandidate = (i: number, v: string) => setCandidates(p => p.map((c,idx) => idx===i ? {name:v} : c));

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setSuccess(null);
    const filled = candidates.filter(c => c.name.trim());
    if (filled.length < 2) { setError("At least 2 candidates required."); return; }
    if (!startTime || !endTime) { setError("Please set start and end times."); return; }
    const startUnix = Math.floor(new Date(startTime).getTime() / 1000);
    const endUnix   = Math.floor(new Date(endTime).getTime()   / 1000);
    if (startUnix >= endUnix) { setError("Start time must be before end time."); return; }
    if (endUnix <= Math.floor(Date.now()/1000)) { setError("End time must be in the future."); return; }
    const voters = voterInput.split("\n").map(a => a.trim()).filter(Boolean);
    if (!voters.length) { setError("Enter at least one voter address."); return; }
    const bad = voters.filter(a => !/^0x[0-9a-fA-F]{40}$/.test(a));
    if (bad.length) { setError(`Invalid address: ${bad[0]}`); return; }

    setLoading(true);
    try {
      const { contract } = await getSignedContract();
      const tx = await contract.createPoll(title.trim(), description.trim(), filled.map(c=>c.name.trim()), BigInt(startUnix), BigInt(endUnix), voters);
      setTxHash(tx.hash);
      const receipt = await tx.wait();
      if (receipt?.status === 1) {
        setSuccess("Poll created! Redirecting…");
        setTimeout(() => router.push("/polls"), 2000);
      } else { setError("Transaction failed."); }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      setError(msg.includes("user rejected") ? "Rejected in MetaMask." : msg.slice(0,200));
    } finally { setLoading(false); }
  }, [title, description, candidates, startTime, endTime, voterInput, router]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><span className="gradient-text">Create</span> a Poll</h1>
        <p className="page-subtitle">Define candidates, set a voting window, and register eligible voter addresses.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth:720 }}>
        {/* Details */}
        <div className="card" style={{ padding:"1.75rem",marginBottom:"1.5rem" }}>
          <h2 style={{ fontSize:"1rem",fontWeight:700,marginBottom:"1.25rem",color:"var(--accent-blue)" }}>Poll Details</h2>
          <div className="form-group">
            <label className="form-label" htmlFor="poll-title">Title *</label>
            <input id="poll-title" type="text" className="form-input" placeholder="e.g. Best Programming Language" value={title} onChange={e=>setTitle(e.target.value)} required maxLength={100} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="poll-desc">Description</label>
            <textarea id="poll-desc" className="form-input" placeholder="Describe what voters are deciding…" value={description} onChange={e=>setDesc(e.target.value)} rows={3} style={{ resize:"vertical" }} />
          </div>
        </div>

        {/* Candidates */}
        <div className="card" style={{ padding:"1.75rem",marginBottom:"1.5rem" }}>
          <h2 style={{ fontSize:"1rem",fontWeight:700,marginBottom:"1.25rem",color:"var(--accent-violet)" }}>Candidates / Options <span style={{ fontWeight:400,color:"var(--text-muted)",fontSize:"0.8rem" }}>(min. 2)</span></h2>
          <div style={{ display:"flex",flexDirection:"column",gap:"0.625rem",marginBottom:"1rem" }}>
            {candidates.map((c, idx) => (
              <div key={idx} style={{ display:"flex",gap:"0.5rem",alignItems:"center" }}>
                <div style={{ width:28,height:28,borderRadius:"50%",background:"rgba(139,92,246,0.15)",border:"1px solid rgba(139,92,246,0.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.75rem",fontWeight:700,color:"var(--accent-violet)",flexShrink:0 }}>
                  {String.fromCharCode(65+idx)}
                </div>
                <input type="text" className="form-input" id={`candidate-${idx}`} placeholder={`Option ${String.fromCharCode(65+idx)}`} value={c.name} onChange={e=>updateCandidate(idx,e.target.value)} style={{ flex:1 }} />
                {candidates.length > 2 && (
                  <button type="button" onClick={()=>removeCandidate(idx)} style={{ background:"rgba(239,68,68,0.12)",border:"1px solid rgba(239,68,68,0.25)",color:"var(--accent-red)",borderRadius:"var(--radius-sm)",padding:"0.35rem 0.6rem",cursor:"pointer",flexShrink:0 }}>✕</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" id="add-candidate-btn" onClick={addCandidate} className="btn-secondary" style={{ fontSize:"0.82rem",padding:"0.45rem 1rem" }}>+ Add Candidate</button>
        </div>

        {/* Timing */}
        <div className="card" style={{ padding:"1.75rem",marginBottom:"1.5rem" }}>
          <h2 style={{ fontSize:"1rem",fontWeight:700,marginBottom:"1.25rem",color:"var(--accent-cyan)" }}>Voting Window</h2>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem" }}>
            <div>
              <label className="form-label" htmlFor="start-time">Start Time *</label>
              <input id="start-time" type="datetime-local" className="form-input" value={startTime} onChange={e=>setStart(e.target.value)} required style={{ colorScheme:"dark" }} />
            </div>
            <div>
              <label className="form-label" htmlFor="end-time">End Time *</label>
              <input id="end-time" type="datetime-local" className="form-input" value={endTime} onChange={e=>setEnd(e.target.value)} required style={{ colorScheme:"dark" }} />
            </div>
          </div>
        </div>

        {/* Voters */}
        <div className="card" style={{ padding:"1.75rem",marginBottom:"1.5rem" }}>
          <h2 style={{ fontSize:"1rem",fontWeight:700,marginBottom:"0.5rem",color:"var(--accent-green)" }}>Eligible Voters *</h2>
          <p style={{ fontSize:"0.8rem",color:"var(--text-muted)",marginBottom:"0.875rem" }}>One wallet address per line (0x…). Only these wallets can vote.</p>
          <textarea id="voter-addresses" className="form-input" placeholder={"0xAbCd...1234\n0x5678...EfGh"} value={voterInput} onChange={e=>setVoters(e.target.value)} rows={6} style={{ fontFamily:"monospace",fontSize:"0.82rem",resize:"vertical" }} />
          <p style={{ fontSize:"0.75rem",color:"var(--text-muted)",marginTop:"0.375rem" }}>
            {voterInput.split("\n").filter(a=>a.trim()).length} address(es)
          </p>
        </div>

        {error   && <div className="alert alert-error"   style={{ marginBottom:"1rem" }}>⚠ {error}</div>}
        {success && <div className="alert alert-success" style={{ marginBottom:"1rem" }}>✓ {success}{txHash && <span style={{ display:"block",fontSize:"0.7rem",fontFamily:"monospace",marginTop:"0.25rem" }}>TX: {txHash}</span>}</div>}
        {txHash && loading && <div className="alert alert-info" style={{ marginBottom:"1rem" }}><span className="spinner" /> Waiting for confirmation…</div>}

        <button id="create-poll-submit-btn" type="submit" disabled={loading} className="btn-primary" style={{ fontSize:"1rem",padding:"0.8rem 2.5rem",width:"100%",justifyContent:"center" }}>
          {loading ? <><span className="spinner" />Submitting…</> : "Create Poll on Blockchain"}
        </button>
      </form>
    </div>
  );
}
