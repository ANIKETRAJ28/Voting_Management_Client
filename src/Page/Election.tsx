import { Calendar, Check, CheckCircle2, CircleAlert, Clock, Trophy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getElectionDetailById } from '@/Api/election';
import { getVoteByElectionIdVoterId, hasVoted } from '@/Api/vote';
import { getVoterByElectionId } from '@/Api/voter';
import { DateTimeModal } from '@/Component/DateTimeModal';
import { ElectionForm } from '@/Component/ElectionForm';
import { connectSocket } from '@/Config/wsConfig';
import { useAuthContext } from '@/Hook/useAuth';
import type { ICandidate } from '@/Interface/candidate';
import type { IElectionWithCandidates, IElectionWithCandidatesForHost, IStage } from '@/Interface/election';
import type { IVote } from '@/Interface/vote';
import type { IVoter } from '@/Interface/voter';
import type {
  ICandidatesAddedForHostEvent,
  IFinalize,
  IStageChangedEvent,
  IVotedForHostEvent,
  IVotedForUsersEvent,
  IVotersAddedForHostEvent,
  IVotingStartedEvent,
  IwsEvent,
} from '@/Interface/ws';
import { getElectionInfo } from '@/Lib/election';
import { addCandidate, addVoters, castVote, finalize, startVoting } from '@/Util/contract';
import { dateString } from '@/Util/util';

export function ElectionPage() {
  const { election_id } = useParams();
  const navigate = useNavigate();
  const { address } = useAuthContext();

  const [election, setElection] = useState<IElectionWithCandidates | IElectionWithCandidatesForHost | undefined>();
  const [candidatesList, setCandidatesList] = useState<{ name: string; user_address: string }[]>([
    { name: '', user_address: '' },
  ]);

  const [voterList, setVoterList] = useState<string[]>(['']);
  const [showStartVotingModal, setShowStartVotingModal] = useState(false);
  const [votingEndDateTime, setVotingEndDateTime] = useState('');
  const [voter, setVoter] = useState<IVoter | null>(null);
  const [vote, setVote] = useState<IVote | null>(null);

  const socket = useRef<WebSocket | null>(null);

  const { id } = useAuthContext();

  useEffect(() => {
    if (id === undefined) return;
    const ws = connectSocket(id);
    console.log(`user join... ${id}`);
    socket.current = ws;
    return () => {
      console.log(`user left... ${id}`);
    };
  }, [id]);

  useEffect(() => {
    if (election_id === undefined || address === undefined) return;
    const electionId = BigInt(election_id);
    async function getElectionDetail() {
      const ele = await getElectionDetailById(electionId);
      console.log('election...', ele);
      let isVoter = ele.host_address !== address;
      if (ele.candidates.some((election) => election.user_address === address)) isVoter = false;
      setElection(ele);
      if (isVoter) {
        const userVoter = await getVoterByElectionId(electionId);
        setVoter(userVoter);
        const hadVoted = await hasVoted(electionId, userVoter.id);
        if (!hadVoted) return;
        const userVote = await getVoteByElectionIdVoterId(electionId, userVoter.id);
        setVote(userVote);
      }
    }
    getElectionDetail();
  }, [address, election_id]);

  useEffect(() => {
    if (socket.current === null) return;
    const ws = socket.current;
    ws.onmessage = (event) => {
      if (election_id == undefined) return;
      const electionId = BigInt(election_id);
      console.log('event data...', event);
      const eventData: IwsEvent = JSON.parse(event.data);
      const candidatesAddedForHostEvent: ICandidatesAddedForHostEvent = 'onCandidatesAddedForHost';
      const votersAddedForHostEvent: IVotersAddedForHostEvent = 'onVotersAddedForHost';
      const stageChangedEvent: IStageChangedEvent = 'onStageChanged';
      const votingStartedEvent: IVotingStartedEvent = 'onVotingStarted';
      const votedForUsersEvent: IVotedForUsersEvent = 'onVotedForVoter';
      const votedForHostEvent: IVotedForHostEvent = 'onVotedForHost';
      const finalize: IFinalize = 'onFinalize';
      // console.log(eventData);
      switch (eventData.event) {
        case candidatesAddedForHostEvent: {
          const data: { id: bigint; candidates: Omit<ICandidate, 'election_id'>[] } = eventData.data;
          data.id = BigInt(data.id);
          if (data.id === electionId) {
            setElection((prev) =>
              prev ? { ...prev, stage: 'RegisterCandidates', candidates: data.candidates } : prev,
            );
          }
          return;
        }
        case votersAddedForHostEvent: {
          const data: { id: bigint; voters: Omit<IVoter, 'election_id'>[] } = eventData.data;
          data.id = BigInt(data.id);
          if (data.id === electionId) {
            setElection((prev) => (prev ? { ...prev, stage: 'RegisterVoters', voters: data.voters } : prev));
          }
          return;
        }
        case stageChangedEvent: {
          const data: { id: bigint; stage: IStage } = eventData.data;
          data.id = BigInt(data.id);
          if (data.id === electionId) {
            setElection((prev) => (prev ? { ...prev, stage: data.stage } : prev));
          }
          return;
        }
        case votingStartedEvent: {
          const data: { id: bigint; deadline: bigint } = eventData.data;
          data.id = BigInt(data.id);
          data.deadline = BigInt(data.deadline);
          if (data.id === electionId) {
            setElection((prev) => (prev ? { ...prev, stage: 'Voting', deadline: data.deadline } : prev));
          }
          return;
        }
        case votedForHostEvent: {
          const data: { id: bigint; candidate_id: number; voter_id: number; votes: bigint } = eventData.data;
          data.id = BigInt(data.id);
          data.candidate_id = Number(data.candidate_id);
          data.votes = BigInt(data.votes);
          if (data.id === electionId) {
            setElection((prev) =>
              prev
                ? {
                    ...prev,
                    candidates: prev.candidates.map((candidate) =>
                      candidate.id === data.candidate_id ? { ...candidate, votes: data.votes } : candidate,
                    ),
                    ...('voters' in prev
                      ? {
                          voters: prev.voters.map((voter) =>
                            voter.id === data.voter_id ? { ...voter, hasVoted: true } : voter,
                          ),
                        }
                      : {}),
                  }
                : prev,
            );
          }
          return;
        }
        case votedForUsersEvent: {
          const data: { id: bigint; candidate_id: number; voter_id: number; votes: bigint } = eventData.data;
          data.id = BigInt(data.id);
          data.candidate_id = Number(data.candidate_id);
          data.votes = BigInt(data.votes);
          if (data.id === electionId) {
            setElection((prev) =>
              prev
                ? {
                    ...prev,
                    candidates: prev.candidates.map(
                      (candidate): ICandidate =>
                        candidate.id === data.candidate_id ? { ...candidate, votes: data.votes } : candidate,
                    ),
                  }
                : prev,
            );
          }
          return;
        }
        case finalize: {
          setElection((prevElection) => (prevElection ? { ...prevElection, stage: 'Finalized' } : prevElection));
          return;
        }
        default:
          break;
      }
    };

    ws.onerror = (err) => {
      console.error('❌ WebSocket error:', err);
    };

    return () => {
      ws.onmessage = null;
    };
  }, [election_id, socket]);

  if (!election) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Election not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 text-blue-600 dark:text-blue-400 hover:underline"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const addCandidateToList = () => {
    setCandidatesList((prev) => [...prev, { name: '', user_address: '' }]);
  };

  const removeCandidateFromList = (index: number) => {
    if (candidatesList.length > 1) {
      setCandidatesList((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const updateCandidateFromList = (index: number, field: 'name' | 'user_address', value: string) => {
    const updated = [...candidatesList];
    updated[index][field] = value;
    setCandidatesList(updated);
  };

  const handleSubmitCandidates = async () => {
    if (election_id === undefined) return;
    const validCandidates = candidatesList.filter((c) => c.name.trim() && c.user_address.trim());
    if (validCandidates.length > 0) {
      const reqData: { name: string; candidateAddress: string }[] = validCandidates.map((el) => ({
        name: el.name,
        candidateAddress: el.user_address,
      }));
      await addCandidate(election_id, reqData);
      setCandidatesList([{ name: '', user_address: '' }]);
    }
  };

  const addVoterToList = () => {
    setVoterList((prev) => [...prev, '']);
  };

  const removeVoterFromList = (index: number) => {
    if (voterList.length > 1) {
      setVoterList((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const updateVoterFromList = (index: number, value: string) => {
    const updated = [...voterList];
    updated[index] = value;
    setVoterList(updated);
  };

  const handleSubmitVoters = async () => {
    if (election_id === undefined) return;
    const validVoters = voterList.filter((v) => v.trim());
    if (validVoters.length > 0) {
      await addVoters(BigInt(election_id), validVoters);
      setVoterList(['']);
    }
  };

  const handleStartVoting = async () => {
    if (election_id === undefined) return;
    const votingDateTime = new Date(votingEndDateTime).getTime() / 1000;
    await startVoting(BigInt(election_id), BigInt(votingDateTime));
  };

  const handleVote = async (candidate_address: string) => {
    if (election.stage === 'Voting' && voter && !vote) {
      await castVote(election.id, candidate_address);
    }
  };

  const handleFinalize = async () => {
    if (election.id === undefined) return;
    const hash = await finalize(election.id);
    console.log('hash...', hash);
  };

  // const showCandidateVoters = (candidate: any) => {
  //   if (election.host_address === address) {
  //     setModalVoters(candidate.voters);
  //     setShowVoterModal(true);
  //   }
  // };

  const electionInfo = getElectionInfo(election.stage);

  const winner =
    election.stage === 'Finalized' && election.candidates.length > 0
      ? election.candidates.reduce((max, c) => (c.votes > max.votes ? c : max))
      : null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Election Header */}
        <div className="w-full flex flex-col gap-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 mb-8">
          <div className="w-full flex justify-between items-start">
            <div className="w-full flex flex-col gap-2">
              <div className={`w-fit px-3 py-1.5 rounded-lg text-sm ${electionInfo.bgColor}`}>
                <span className="text-gray-600 dark:text-gray-400">Election ID: {election.id}</span>
              </div>
              <h1 className="text-3xl text-gray-900 dark:text-white">{election.title}</h1>
              <p className="text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate w-full overflow-hidden text-ellipsis">
                Host: {election.host_address}
              </p>
            </div>
          </div>

          <div className={`w-fit flex items-center space-x-2 px-3 py-1.5 rounded-full ${electionInfo.bgColor}`}>
            <div className={`w-2 h-2 rounded-full ${electionInfo.dotColor}`}></div>
            <span className={`text-sm ${electionInfo.color}`}>{electionInfo.label}</span>
          </div>

          {election.stage === 'Voting' &&
            voter &&
            (vote ? (
              <div className="flex items-center space-x-2 text-sm text-blue-600 dark:text-blue-500">
                <CheckCircle2 className="h-4 w-4" />
                <span>You have successfully cast your vote!</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-500">
                <CircleAlert className="h-4 w-4" />
                <span>You have not cast your vote!</span>
              </div>
            ))}
          <div className="flex flex-col gap-2">
            <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 text-sm">
              <Calendar className="w-4 h-4" />
              <span>Created: {dateString(election.created_at)}</span>
            </div>
            {election.deadline && (
              <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 text-sm">
                <Clock className="w-4 h-4" />
                <span>Ends at: {dateString(election.deadline)}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400">Candidates:</p>
              <p className="text-xl text-gray-900 dark:text-white">{election.candidates.length}</p>
            </div>
            {'voters' in election && (
              <div>
                <p className="text-gray-500 dark:text-gray-400">Total Voters:</p>
                <p className="text-xl text-gray-900 dark:text-white">{election.voters.length}</p>
              </div>
            )}
          </div>
        </div>

        {/* Host Info */}
        {/* {election.host_address === address && election.stage !== 'Finalized' && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-8">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-white text-xs">ℹ</span>
              </div>
              <p className="text-sm text-blue-900 dark:text-blue-300">
                As a host, you can click on any candidate to view their voter list and transaction details.
              </p>
            </div>
          </div>
        )} */}

        {/* Created Stage - Add Candidates */}
        {election.stage === 'Created' && election.host_address === address && (
          <ElectionForm
            type="Candidates"
            data={candidatesList}
            add={addCandidateToList}
            remove={removeCandidateFromList}
            update={updateCandidateFromList}
            submit={handleSubmitCandidates}
          />
        )}

        {election.stage !== 'Created' && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl text-gray-900 dark:text-white mb-4">Candidates</h2>
            <div className="space-y-3">
              {election.candidates.map((candidate) => (
                <div
                  // onClick={() => (election.host_address === address ? showCandidateVoters(candidate) : handleVote(candidate.id))}
                  key={candidate.id}
                  onClick={() => handleVote(candidate.user_address)}
                  className={`flex flex-col gap-y-4 p-8 rounded-2xl transition-all border 
                    ${
                      voter && vote && vote.candidate_id === candidate.id
                        ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-700'
                        : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700'
                    } 
                    ${voter && !hasVoted ? 'cursor-pointer' : ''} ${election.host_address === address ? 'cursor-pointer' : ''}
                  `}
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center bg-blue-600 dark:bg-blue-900`}
                    >
                      <span className={`text-lg text-blue-100 dark:text-blue-400`}>{candidate.name.charAt(0)}</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-white flex items-center space-x-2">
                        <h3 className="text-2xl text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {candidate.name}
                        </h3>
                        {voter && vote && vote.candidate_id === candidate.id && (
                          <Check className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        )}
                      </div>
                    </div>
                  </div>
                  <p
                    className={`text-sm text-gray-600 dark:text-gray-500 truncate w-full overflow-hidden text-ellipsis`}
                  >
                    {candidate.user_address}
                  </p>

                  <div className={`w-fit space-x-2 px-3 py-1.5 rounded-full font-medium bg-gray-50 dark:bg-gray-800`}>
                    <span className="text-sm text-gray-600 dark:text-gray-500">Votes: {candidate.votes}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!(election.stage === 'Created' || election.stage === 'RegisterCandidates') && 'voters' in election && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 mb-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl text-gray-900 dark:text-white mb-4">Voters</h2>
            <div className="space-y-3">
              {election.voters.map((voter) => (
                <div
                  key={voter.id}
                  className="flex flex-col gap-y-4 p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl transition-all cursor-pointer"
                >
                  <div className={`flex items-center space-x-2 text-sm ${electionInfo.color}`}>
                    {voter.has_voted ? (
                      <CheckCircle2 className="h-4 w-4 text-sm text-blue-600 dark:text-blue-500" />
                    ) : (
                      <CircleAlert className="h-4 w-4 text-sm text-red-600 dark:text-red-500" />
                    )}
                    <p className="text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate w-full overflow-hidden text-ellipsis">
                      {voter.user_address}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RegisterCandidates Stage - Show Candidates & Add Voters */}
        {election.stage === 'RegisterCandidates' && election.host_address === address && (
          <ElectionForm
            type="Voters"
            data={voterList}
            add={addVoterToList}
            remove={removeVoterFromList}
            update={updateVoterFromList}
            submit={handleSubmitVoters}
          />
        )}

        {/* RegisterVoters Stage - Start Voting */}
        {election && election.stage === 'RegisterVoters' && 'voters' in election && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 mb-8">
            <h2 className="text-xl text-gray-900 dark:text-white mb-4">Ready to Start Voting</h2>
            <button
              onClick={() => setShowStartVotingModal(true)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Start Voting Stage
            </button>
          </div>
        )}
        {showStartVotingModal && (
          <DateTimeModal
            endDateTime={votingEndDateTime}
            setEndDateTime={setVotingEndDateTime}
            setShowModal={setShowStartVotingModal}
            handleStartVoting={handleStartVoting}
          />
        )}

        {/* Voting Stage */}
        {election.stage === 'Voting' && election.host_address === address && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl text-gray-900 dark:text-white mb-4">Finalize Election</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
              End the voting period and declare the winner.
            </p>
            <button
              onClick={async () => await handleFinalize()}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Finalize Election
            </button>
          </div>
        )}

        {/* Finalized Stage */}
        {election.stage === 'Finalized' && (
          <>
            {winner && (
              <div className="bg-linear-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-8 mb-8">
                <div className="flex items-center space-x-4 mb-4">
                  <Trophy className="w-12 h-12 text-yellow-600 dark:text-yellow-400" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Winner</p>
                    <h2 className="text-3xl text-gray-900 dark:text-white">{winner.name}</h2>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-300">
                  Total Votes: <span className="text-2xl">{winner.votes}</span>
                </p>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
              <h2 className="text-xl text-gray-900 dark:text-white mb-6">Final Results</h2>
              <div className="space-y-3">
                {election.candidates
                  .sort((a, b) => Number(b.votes) - Number(a.votes))
                  .map((candidate, index) => (
                    <div
                      key={candidate.id}
                      // onClick={() => election.host_address === address ? showCandidateVoters(candidate) : undefined}
                      className={`flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg ${
                        election.host_address === address
                          ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600'
                          : ''
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl text-gray-400">#{index + 1}</div>
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                          <span className="text-lg text-blue-600 dark:text-blue-400">{candidate.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="text-gray-900 dark:text-white">{candidate.name}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{candidate.user_address}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl text-gray-900 dark:text-white">{candidate.votes}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Votes</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
