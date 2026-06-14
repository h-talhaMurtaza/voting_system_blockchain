import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section style={{ background:"var(--gradient-hero)",position:"relative",overflow:"hidden",padding:"5rem 1.5rem 4rem" }}>
        <div aria-hidden style={{ position:"absolute",inset:0,background:"radial-gradient(ellipse at 20% 50%,rgba(139,92,246,0.25) 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(6,182,212,0.2) 0%,transparent 55%)",pointerEvents:"none" }} />
        <div style={{ maxWidth:800,margin:"0 auto",textAlign:"center",position:"relative" }}>
          <div style={{ display:"inline-flex",alignItems:"center",gap:"0.5rem",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:"9999px",padding:"0.3rem 1rem",fontSize:"0.78rem",fontWeight:600,color:"rgba(255,255,255,0.8)",marginBottom:"1.5rem",letterSpacing:"0.05em",textTransform:"uppercase" }}>
            <span style={{ width:7,height:7,background:"var(--accent-green)",borderRadius:"50%",boxShadow:"0 0 8px var(--accent-green)" }} />
            Ethereum Blockchain &bull; Hardhat Localhost
          </div>
          <h1 style={{ fontSize:"clamp(2.2rem,6vw,3.75rem)",fontWeight:900,lineHeight:1.08,letterSpacing:"-0.03em",color:"white",marginBottom:"1.25rem" }}>
            Decentralized Voting<br />
            <span style={{ background:"linear-gradient(90deg,#60a5fa,#c084fc,#22d3ee)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text" }}>
              Powered by Smart Contracts
            </span>
          </h1>
          <p style={{ fontSize:"1.1rem",color:"rgba(255,255,255,0.72)",maxWidth:580,margin:"0 auto 2.5rem",lineHeight:1.7 }}>
            Create tamper-proof polls, register eligible voters by wallet address, and cast one immutable vote — all stored transparently on the blockchain.
          </p>
          <div style={{ display:"flex",gap:"1rem",justifyContent:"center",flexWrap:"wrap" }}>
            <Link href="/create-poll" id="hero-create-poll-btn" className="btn-primary" style={{ fontSize:"1rem",padding:"0.75rem 2rem" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
              Create a Poll
            </Link>
            <Link href="/polls" id="hero-browse-polls-btn" className="btn-secondary" style={{ fontSize:"1rem",padding:"0.75rem 2rem",color:"white",borderColor:"rgba(255,255,255,0.3)" }}>
              Browse Polls
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding:"4rem 1.5rem" }}>
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div style={{ textAlign:"center",marginBottom:"2.5rem" }}>
            <h2 style={{ fontSize:"1.75rem",fontWeight:800,marginBottom:"0.5rem" }}>How It Works</h2>
            <p style={{ color:"var(--text-secondary)" }}>From poll creation to result — all on-chain, all transparent.</p>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:"1.25rem" }}>
            {[
              { step:"01", title:"Create a Poll",      desc:"Set title, candidates, time window, and register eligible voter wallet addresses.", color:"var(--accent-blue)" },
              { step:"02", title:"Verify Eligibility", desc:"Only addresses registered by the creator can participate — enforced in Solidity.", color:"var(--accent-violet)" },
              { step:"03", title:"Cast Your Vote",     desc:"Connect MetaMask, pick a candidate, and submit one immutable transaction.", color:"var(--accent-cyan)" },
              { step:"04", title:"View Results",       desc:"After the poll ends, results are permanently readable on the blockchain.", color:"var(--accent-green)" },
            ].map(({ step, title, desc, color }) => (
              <div key={step} className="card" style={{ padding:"1.5rem",textAlign:"center" }}>
                <div style={{ fontWeight:800,fontSize:"1.75rem",color,marginBottom:"0.5rem",lineHeight:1 }}>{step}</div>
                <h3 style={{ fontWeight:700,fontSize:"0.95rem",marginBottom:"0.4rem" }}>{title}</h3>
                <p style={{ fontSize:"0.82rem",color:"var(--text-secondary)",lineHeight:1.55 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ background:"var(--bg-surface)",borderTop:"1px solid var(--border)",borderBottom:"1px solid var(--border)",padding:"3rem 1.5rem" }}>
        <div style={{ maxWidth:1100,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:"2rem",textAlign:"center" }}>
          {[
            { value:"100%", label:"On-Chain Transparency",   color:"var(--accent-blue)"   },
            { value:"1",    label:"Vote Per Wallet Per Poll", color:"var(--accent-violet)" },
            { value:"∞",   label:"Polls You Can Create",    color:"var(--accent-cyan)"   },
            { value:"0",    label:"Centralised Servers",     color:"var(--accent-green)"  },
          ].map(({ value, label, color }) => (
            <div key={label}>
              <div style={{ fontSize:"2.25rem",fontWeight:900,color,lineHeight:1,marginBottom:"0.4rem" }}>{value}</div>
              <p style={{ fontSize:"0.82rem",color:"var(--text-secondary)" }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section style={{ padding:"4rem 1.5rem",textAlign:"center" }}>
        <h2 style={{ fontSize:"1.6rem",fontWeight:800,marginBottom:"0.75rem" }}>Ready to vote on the blockchain?</h2>
        <p style={{ color:"var(--text-secondary)",marginBottom:"1.75rem" }}>Connect your MetaMask wallet and get started in seconds.</p>
        <div style={{ display:"flex",gap:"1rem",justifyContent:"center",flexWrap:"wrap" }}>
          <Link href="/create-poll" className="btn-primary" id="bottom-create-poll-btn">Create Your First Poll</Link>
          <Link href="/polls" className="btn-secondary" id="bottom-browse-polls-btn">View Existing Polls</Link>
        </div>
      </section>
    </div>
  );
}
