"use client";
import { useState, useEffect, useCallback } from "react";
import { connectWallet } from "../lib/contract";

export default function WalletConnect() {
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("walletAddress");
    if (saved) setAddress(saved);
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;
    const handleChange = (accounts: string[]) => {
      if (accounts.length === 0) { setAddress(null); localStorage.removeItem("walletAddress"); }
      else { setAddress(accounts[0]); localStorage.setItem("walletAddress", accounts[0]); }
    };
    window.ethereum.on("accountsChanged", handleChange);
    return () => window.ethereum?.removeListener("accountsChanged", handleChange);
  }, []);

  const handleConnect = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { address: addr } = await connectWallet();
      setAddress(addr);
      localStorage.setItem("walletAddress", addr);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to connect");
    } finally { setLoading(false); }
  }, []);

  const handleDisconnect = () => { setAddress(null); localStorage.removeItem("walletAddress"); };

  if (address) return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <div style={{ display:"flex",alignItems:"center",gap:"0.5rem",background:"rgba(16,185,129,0.1)",border:"1px solid rgba(16,185,129,0.3)",borderRadius:"9999px",padding:"0.3rem 0.9rem",fontSize:"0.8rem",color:"var(--accent-green)",fontWeight:600 }}>
        <span style={{ width:8,height:8,borderRadius:"50%",background:"var(--accent-green)",display:"inline-block",boxShadow:"0 0 6px var(--accent-green)" }} />
        {address.slice(0,6)}…{address.slice(-4)}
      </div>
      <button onClick={handleDisconnect} className="btn-secondary" style={{ padding:"0.3rem 0.75rem",fontSize:"0.75rem" }}>Disconnect</button>
    </div>
  );

  return (
    <div>
      <button id="wallet-connect-btn" onClick={handleConnect} disabled={loading} className="btn-primary" style={{ fontSize:"0.85rem",padding:"0.5rem 1.1rem" }}>
        {loading ? <><span className="spinner" style={{width:14,height:14}} />Connecting…</> : <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
          Connect Wallet
        </>}
      </button>
      {error && <p style={{ color:"var(--accent-red)",fontSize:"0.75rem",marginTop:"0.375rem" }}>{error}</p>}
    </div>
  );
}
