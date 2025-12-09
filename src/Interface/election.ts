import type { ICandidate } from './candidate';
import type { IVoter } from './voter';

export type IStage = 'Created' | 'RegisterCandidates' | 'RegisterVoters' | 'Voting' | 'Finalized';

export interface IElection {
  id: bigint;
  host_address: string;
  title: string;
  stage: IStage;
  created_at: bigint;
  deadline: bigint | null;
}

export interface IElectionForHost extends IElection {
  deposit: bigint;
  finalize_payout: bigint | null;
}

export interface IHostElection extends IElection {
  deposit: bigint;
}

export interface IElectionNotFound {
  error: true;
  id: bigint;
  message: string;
}

export interface IElectionWithCandidates extends IElection {
  candidates: ICandidate[];
}

export interface IElectionWithCandidatesForHost extends IElection {
  candidates: ICandidate[];
  voters: IVoter[];
}
