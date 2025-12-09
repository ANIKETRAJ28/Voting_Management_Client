export interface IVote {
  id: number;
  election_id: bigint;
  voter_id: number;
  candidate_id: number;
  timestamp: Date;
}
