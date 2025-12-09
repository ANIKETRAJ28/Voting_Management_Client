/* eslint-disable @typescript-eslint/ban-ts-comment */
import { axiosInstance } from '@/Config/axiosConfig';
import type { IElection, IElectionWithCandidates, IElectionWithCandidatesForHost } from '@/Interface/election';

export async function getActiveElections() {
  const response = await axiosInstance.get('/election/active');
  const electionData = response.data.data;
  // @ts-ignore
  const data: IElection[] = electionData.map((el) => ({
    ...el,
    created_at: new Date(Number(el.created_at) * 1000),
  }));
  return data;
}

export async function getHostedElections() {
  const response = await axiosInstance.get('/election/host');
  const electionData = response.data.data;
  // @ts-ignore
  const data: IElection[] = electionData.map((el) => ({
    ...el,
    created_at: new Date(Number(el.created_at) * 1000),
  }));
  return data;
}

export async function getCandidatureElections() {
  const response = await axiosInstance.get('/election/candidature');
  const electionData = response.data.data;
  // @ts-ignore
  const data: IElection[] = electionData.map((el) => ({
    ...el,
    created_at: new Date(Number(el.created_at) * 1000),
  }));
  return data;
}

export async function getVoterElections() {
  const response = await axiosInstance.get('/election/voter');
  const electionData = response.data.data;
  // @ts-ignore
  const data: IElection[] = electionData.map((el) => ({
    ...el,
    created_at: new Date(Number(el.created_at) * 1000),
  }));
  return data;
}

export async function getElectionDetailById(id: bigint) {
  const response = await axiosInstance.get(`/election/${id}`);
  const electionData = response.data.data;
  const data: IElectionWithCandidates | IElectionWithCandidatesForHost = {
    ...electionData,
    created_at: new Date(Number(electionData.created_at) * 1000),
  };
  return data;
}
