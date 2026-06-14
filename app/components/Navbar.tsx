"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import WalletConnect from "./WalletConnect";

const LINKS = [
  { href: "/",            label: "Home"         },
  { href: "/polls",       label: "Browse Polls" },
  { href: "/create-poll", label: "Create Poll"  },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav className="navbar">
      <div style={{ maxWidth:1100,margin:"0 auto",padding:"0 1.5rem",height:64,display:"flex",alignItems:"center",justifyContent:"space-between",gap:"1rem" }}>
        <Link href="/" style={{ display:"flex",alignItems:"center",gap:"0.5rem",textDecoration:"none",flexShrink:0 }}>
          <div style={{ width:34,height:34,borderRadius:"10px",background:"var(--gradient-button)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 14px rgba(59,130,246,0.4)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
          <span style={{ fontWeight:800,fontSize:"1.1rem",background:"var(--gradient-button)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text" }}>ChainVote</span>
        </Link>

        <div style={{ display:"flex",alignItems:"center",gap:"0.25rem",flex:1,justifyContent:"center" }}>
          {LINKS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} style={{ padding:"0.4rem 0.9rem",borderRadius:"var(--radius-md)",fontSize:"0.875rem",fontWeight:active?700:500,color:active?"var(--accent-blue)":"var(--text-secondary)",background:active?"rgba(59,130,246,0.1)":"transparent",textDecoration:"none",transition:"color 0.2s,background 0.2s",border:active?"1px solid rgba(59,130,246,0.2)":"1px solid transparent" }}>
                {label}
              </Link>
            );
          })}
        </div>

        <div style={{ flexShrink:0 }}><WalletConnect /></div>
      </div>
    </nav>
  );
}
