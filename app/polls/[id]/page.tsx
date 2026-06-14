"use client";
import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { BrowserProvider } from "ethers";
import { connectWallet, getVotingContract, getSignedContract, PollData, CandidateData, getPollStatus, formatTimestamp, PollStatus } from "../../lib/contract";
import CandidateCard from "../../components/CandidateCard";

// Next.js 16 App Router: params is a Promise — use React.use() to unwrap it
export default function PollDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const pollId = Number(id);

  const [poll, setPoll]             = useState<PollData | null>(null);
  const [candidates, setCandidates] = useState<CandidateData[]>([]);
  const [wallet, setWallet]         = useState<string | null>(null);
  const [eligible, setEligible]     = useState(false);
  const [voted, setVoted]           = useState(false);
  const [status, setStatus]         = useState<PollStatus>("upcoming");
  const [selected, setSelected]     = useState<number | null>(null);
  const [pageLoading, setPageLoad]  = useState(true);
  const [voteLoading, setVoteLoad]  = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [voteError, setVoteErr]     = useState<string | null>(null);
  const [voteSuccess, setVoteSuc]   = useState<string | null>(null);
  const [txHash, setTxHash]         = useState<string | null>(null);

  const loadPoll = useCallback(async () => {
    setPageLoad(true); setError(null);
    try {
      if (!window.ethereum) { setError("MetaMask not found."); return; }
      const provider = new BrowserProvider(window.ethereum);
      const contract = getVotingContract(provider);
      const [pid, title, description, creator, startTime, endTime] = await contract.getPoll(pollId);
      const pollData: PollData = { id:pid, title, description, creator, startTime, endTime };
      setPoll(pollData);
      setStatus(getPollStatus(startTime, endTime));
      const raw = await contract.getCandidates(pollId);
      setCandidates(raw.map((c: { id:bigint; name:string; voteCount:bigint }) => ({ id:c.id, name:c.name, voteCount:c.voteCount })));
      const saved = localStorage.getItem("walletAddress");
      if (saved) {
        setWallet(saved);
        const [e, v] = await Promise.all([contract.isEligibleVoter(pollId, saved), contract.hasUserVoted(pollId, saved)]);
        setEligible(e); setVoted(v);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load poll.");
    } finally { setPageLoad(false); }
  }, [pollId]);

  useEffect(() => { loadPoll(); }, [loadPoll]);

  const handleConnect = useCallback(async () => {
    try {
      const { address } = await connectWallet();
      setWallet(address); localStorage.setItem("walletAddress", address);
      if (poll) {
        const provider = new BrowserProvider(window.ethereum);
        const contract = getVotingContract(provider);
        const [e, v] = await Promise.all([contract.isEligibleVoter(pollId, address), contract.hasUserVoted(pollId, address)]);
        setEligible(e); setVoted(v);
      }
    } catch { setError("Failed to connect wallet."); }
  }, [poll, pollId]);

  const handleVote = useCallback(async () => {
    if (selected === null) { setVoteErr("Select a candidate first."); return; }
    setVoteLoad(true); setVoteErr(null); setVoteSuc(null);
    try {
      const { contract } = await getSignedContract();
      const tx = await contract.castVote(pollId, selected);
      setTxHash(tx.hash);
      const receipt = await tx.wait();
      if (receipt?.status === 1) {
        setVoteSuc(`Vote cast for "${candidates[selected]?.name}"! ✓`);
        setVoted(true); setSelected(null);
        await loadPoll();
      } else { setVoteErr("Transaction failed on-chain."); }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Vote failed";
      setVoteErr(msg.includes("user rejected") ? "Rejected in MetaMask." : msg.includes("already voted") ? "Already voted." : msg.slice(0,200));
    } finally { setVoteLoad(false); }
  }, [selected, pollId, candidates, loadPoll]);

  const totalVotes = candidates.reduce((s,c) => s + Number(c.voteCount), 0);
  const winnerIdx = (() => {
    if (status !== "ended" || !candidates.length) return -1;
    let mx = 0;
    for (let i=1;i<candidates.length;i++) if (Number(candidates[i].voteCount) > Number(candidates[mx].voteCount)) mx=i;
    return Number(candidates[mx].voteCount) > 0 ? mx : -1;
  })();

  const STATUS_STYLE = {
    active:   { label:"Active",   cls:"badge-active",   bg:"rgba(16,185,129,0.06)"  },
    upcoming: { label:"Upcoming", cls:"badge-upcoming", bg:"rgba(245,158,11,0.06)"  },
    ended:    { label:"Ended",    cls:"badge-ended",    bg:"rgba(148,163,184,0.06)" },
  };

  if (pageLoading) return (
    <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:"1rem",padding:"8rem 0",color:"var(--text-secondary)" }}>
      <span className="spinner" style={{width:28,height:28}} />Loading poll…
    </div>
  );

  if (error && !poll) return (
    <div className="page-container">
      <div className="alert alert-error" style={{ marginTop:"2rem" }}>⚠ {error}</div>
      <Link href="/polls" className="btn-secondary" style={{ marginTop:"1.25rem",display:"inline-flex" }}>← Back to Polls</Link>
    </div>
  );

  if (!poll) return null;

  const scfg = STATUS_STYLE[status];

  return (
    <div className="page-container" style={{ maxWidth:820 }}>
      <Link href="/polls" style={{ color:"var(--text-muted)",fontSize:"0.83rem",textDecoration:"none",display:"inline-flex",alignItems:"center",gap:"0.35rem",marginBottom:"1.25rem" }}>
        ← Back to Polls
      </Link>

      {/* Poll Header */}
      <div className="card" style={{ padding:"2rem",marginBottom:"1.5rem",background:scfg.bg }}>
        <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"1rem",flexWrap:"wrap",marginBottom:"1rem" }}>
          <div>
            <p style={{ fontSize:"0.72rem",color:"var(--text-muted)",marginBottom:"0.3rem" }}>Poll #{poll.id.toString()}</p>
            <h1 style={{ fontSize:"1.6rem",fontWeight:800,letterSpacing:"-0.025em",lineHeight:1.2 }}>{poll.title}</h1>
          </div>
          <span className={`badge ${scfg.cls}`} style={{ flexShrink:0 }}>{scfg.label}</span>
        </div>
        {poll.description && <p style={{ color:"var(--text-secondary)",fontSize:"0.9rem",lineHeight:1.65,marginBottom:"1.25rem" }}>{poll.description}</p>}
        <hr className="divider" style={{ margin:"1rem 0" }} />
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:"0.75rem" }}>
          {[{label:"Creator",value:`${poll.creator.slice(0,6)}…${poll.creator.slice(-4)}`},{label:"Starts",value:formatTimestamp(poll.startTime)},{label:"Ends",value:formatTimestamp(poll.endTime)},{label:"Total Votes",value:String(totalVotes)}].map(({label,value})=>(
            <div key={label} style={{ background:"var(--bg-surface)",borderRadius:"var(--radius-sm)",padding:"0.65rem 0.875rem" }}>
              <p style={{ fontSize:"0.65rem",color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:"0.2rem" }}>{label}</p>
              <p style={{ fontSize:"0.82rem",fontWeight:600 }}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Eligibility Banner */}
      {!wallet ? (
        <div className="alert alert-info" style={{ marginBottom:"1.5rem" }}>
          <span style={{ flex:1 }}>Connect your wallet to check eligibility and vote.</span>
          <button id="poll-detail-connect-btn" onClick={handleConnect} className="btn-primary" style={{ fontSize:"0.82rem",padding:"0.4rem 1rem",flexShrink:0 }}>Connect Wallet</button>
        </div>
      ) : !eligible ? (
        <div className="alert alert-warning" style={{ marginBottom:"1.5rem" }}>
          ⚠ <strong>Not Eligible</strong> — wallet <code>{wallet.slice(0,8)}…{wallet.slice(-4)}</code> is not registered for this poll.
        </div>
      ) : voted ? (
        <div className="alert alert-success" style={{ marginBottom:"1.5rem" }}>✓ You have already voted. Your vote is on the blockchain.</div>
      ) : status === "upcoming" ? (
        <div className="alert alert-info" style={{ marginBottom:"1.5rem" }}>✓ You are eligible! Voting opens at {formatTimestamp(poll.startTime)}.</div>
      ) : status === "ended" ? (
        <div className="alert alert-warning" style={{ marginBottom:"1.5rem" }}>You were eligible but the voting window has closed.</div>
      ) : null}

      {/* Candidates */}
      <div className="card" style={{ padding:"1.75rem" }}>
        <h2 style={{ fontSize:"1rem",fontWeight:700,marginBottom:"1.25rem",display:"flex",alignItems:"center",gap:"0.5rem",color:status==="ended"?"var(--accent-green)":"var(--accent-blue)" }}>
          {status === "ended" ? "Final Results" : "Candidates"}
          <span style={{ marginLeft:"auto",fontSize:"0.78rem",color:"var(--text-muted)",fontWeight:400 }}>{totalVotes} total votes</span>
        </h2>

        <div style={{ display:"flex",flexDirection:"column",gap:"0.75rem" }}>
          {candidates.map((c,idx) => (
            <CandidateCard key={idx} index={idx} candidate={c} totalVotes={totalVotes}
              isSelected={selected===idx}
              canVote={status==="active" && eligible && !voted && !!wallet}
              onSelect={status==="active" && eligible && !voted ? setSelected : undefined}
              isWinner={status==="ended" && winnerIdx===idx} />
          ))}
        </div>

        {/* Vote Button */}
        {status === "active" && eligible && !voted && wallet && (
          <div style={{ marginTop:"1.5rem" }}>
            <hr className="divider" />
            {voteError   && <div className="alert alert-error"   style={{ marginBottom:"0.875rem" }}>⚠ {voteError}</div>}
            {voteSuccess  && <div className="alert alert-success" style={{ marginBottom:"0.875rem" }}>✓ {voteSuccess}{txHash && <span style={{ display:"block",fontSize:"0.7rem",fontFamily:"monospace" }}>TX: {txHash}</span>}</div>}
            {txHash && voteLoading && <div className="alert alert-info" style={{ marginBottom:"0.875rem" }}><span className="spinner" /> Pending…</div>}
            <button id="cast-vote-btn" onClick={handleVote} disabled={voteLoading || selected===null} className="btn-primary"
              style={{ width:"100%",fontSize:"1rem",padding:"0.85rem",justifyContent:"center" }}>
              {voteLoading ? <><span className="spinner" />Submitting…</> : selected!==null ? `Cast Vote for "${candidates[selected]?.name}"` : "← Select a Candidate Above"}
            </button>
          </div>
        )}

        {/* Winner Banner */}
        {status === "ended" && winnerIdx >= 0 && (
          <div style={{ marginTop:"1.5rem",background:"rgba(16,185,129,0.1)",border:"1px solid rgba(16,185,129,0.25)",borderRadius:"var(--radius-md)",padding:"1rem 1.25rem",display:"flex",alignItems:"center",gap:"0.75rem" }}>
            <span style={{ fontSize:"1.5rem" }}>🏆</span>
            <div>
              <p style={{ fontSize:"0.75rem",color:"var(--accent-green)",fontWeight:700,textTransform:"uppercase" }}>Winner</p>
              <p style={{ fontWeight:800,fontSize:"1.1rem" }}>{candidates[winnerIdx]?.name}</p>
              <p style={{ fontSize:"0.8rem",color:"var(--text-secondary)" }}>
                {Number(candidates[winnerIdx]?.voteCount)} votes ({totalVotes > 0 ? Math.round(Number(candidates[winnerIdx]?.voteCount)/totalVotes*100) : 0}%)
              </p>
            </div>
          </div>
        )}
        {status === "ended" && winnerIdx === -1 && (
          <div className="alert alert-warning" style={{ marginTop:"1.25rem" }}>This poll ended with no votes cast.</div>
        )}
      </div>
    </div>
  );
}
