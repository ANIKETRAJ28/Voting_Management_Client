import { axiosInstance } from '@/Config/axiosConfig';
import type { IVoter } from '@/Interface/voter';

export async function getVoterByElectionId(id: bigint) {
  const response = await axiosInstance.get(`/voter/election/${id}`);
  console.log(response);
  return response.data.data as IVoter;
}
