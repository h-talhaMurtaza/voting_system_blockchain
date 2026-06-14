/**
 * app/lib/contract.ts — ethers v6 contract utility
 */
import { BrowserProvider, Contract, JsonRpcSigner } from "ethers";
import VotingSystemArtifact from "../../artifacts/contracts/VotingSystem.sol/VotingSystem.json";

export const CONTRACT_ADDRESS: string =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "";

export const CONTRACT_ABI = VotingSystemArtifact.abi;

export interface WalletConnection {
  provider: BrowserProvider;
  signer: JsonRpcSigner;
  address: string;
}

export async function connectWallet(): Promise<WalletConnection> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not installed. Please install the MetaMask browser extension.");
  }
  const provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  return { provider, signer, address };
}

export function getVotingContract(signerOrProvider?: JsonRpcSigner | BrowserProvider): Contract {
  if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
    throw new Error("Contract address is not set. Add NEXT_PUBLIC_CONTRACT_ADDRESS to .env.local");
  }
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
}

export async function getSignedContract(): Promise<{ contract: Contract; address: string }> {
  const { signer, address } = await connectWallet();
  const contract = getVotingContract(signer);
  return { contract, address };
}

export interface PollData {
  id: bigint;
  title: string;
  description: string;
  creator: string;
  startTime: bigint;
  endTime: bigint;
}

export interface CandidateData {
  id: bigint;
  name: string;
  voteCount: bigint;
}

export type PollStatus = "upcoming" | "active" | "ended";

export function getPollStatus(startTime: bigint, endTime: bigint): PollStatus {
  const now = BigInt(Math.floor(Date.now() / 1000));
  if (now < startTime) return "upcoming";
  if (now <= endTime) return "active";
  return "ended";
}

export function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts) * 1000).toLocaleString();
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ethereum?: any;
  }
}
