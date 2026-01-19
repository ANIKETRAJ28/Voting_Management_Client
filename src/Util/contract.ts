import { type Address, parseEther } from 'viem';
import { getWalletClient, writeContract } from 'wagmi/actions';

import { CONTRACT_ADDRESS } from '@/Config/envConfig';
import abi from '@/Config/votingManager.json';
import { config } from '@/Config/wagmiConfig';

export function getContractAddress(): Address {
  return CONTRACT_ADDRESS;
}

export async function walletClient() {
  const wallet = await getWalletClient(config);
  if (wallet === undefined) throw new Error('Wallet not connected');
  return wallet;
}

export async function createElection(title: string) {
  const currentTimeSeconds = Math.floor(Date.now() / 1000);
  const transactionHash = await writeContract(config, {
    address: getContractAddress(),
    abi: abi,
    functionName: 'createElection',
    args: [title, currentTimeSeconds],
    value: parseEther('0.01'),
  });
  return transactionHash;
}

export async function addCandidate(id: string, data: { name: string; candidateAddress: string }[]) {
  const transactionHash = await writeContract(config, {
    address: getContractAddress(),
    abi: abi,
    functionName: 'addCandidates',
    args: [id, data],
  });
  return transactionHash;
}

export async function addVoters(id: bigint, voters: string[]) {
  const transactionHash = await writeContract(config, {
    address: getContractAddress(),
    abi: abi,
    functionName: 'addVoters',
    args: [id, voters],
  });
  return transactionHash;
}

export async function startVoting(id: bigint, deadline: bigint) {
  const transactionHash = await writeContract(config, {
    address: getContractAddress(),
    abi: abi,
    functionName: 'changeElectionToVotingStage',
    args: [id, deadline],
  });
  return transactionHash;
}

export async function castVote(id: bigint, candidate_address: string) {
  const transactionHash = await writeContract(config, {
    address: getContractAddress(),
    abi: abi,
    functionName: 'vote',
    args: [id, candidate_address],
  });
  return transactionHash;
}

export async function finalize(id: bigint) {
  const currentTimeSeconds = Math.floor(Date.now() / 1000);
  const transactionHash = await writeContract(config, {
    address: getContractAddress(),
    abi: abi,
    functionName: 'changeElectionToFinalizedStage',
    args: [id, currentTimeSeconds],
  });
  return transactionHash;
}
