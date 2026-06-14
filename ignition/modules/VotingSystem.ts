import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

/**
 * Ignition deployment module for the VotingSystem contract.
 *
 * Deploy command:
 *   npx hardhat ignition deploy ./ignition/modules/VotingSystem.ts --network localhost
 */
const VotingSystemModule = buildModule("VotingSystemModule", (m) => {
  const votingSystem = m.contract("VotingSystem");
  return { votingSystem };
});

export default VotingSystemModule;
