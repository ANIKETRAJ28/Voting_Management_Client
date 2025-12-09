export interface IVoter {
  id: number;
  user_address: string;
  election_id: bigint;
  has_voted: boolean;
}
