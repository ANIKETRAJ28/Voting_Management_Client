import { axiosInstance } from '@/Config/axiosConfig';
import type { IVote } from '@/Interface/vote';

export async function getVoteByElectionIdVoterId(election_id: bigint, voter_id: number) {
  const response = await axiosInstance.get(`/vote/${election_id}/${voter_id}`);
  console.log(response);
  return response.data.data as IVote;
}

export async function hasVoted(election_id: bigint, voter_id: number) {
  const response = await axiosInstance.get(`/vote/hasVote/${election_id}/${voter_id}`);
  console.log(response);
  return response.data.data;
}
