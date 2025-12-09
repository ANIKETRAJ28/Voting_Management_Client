import { Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { getActiveElections, getCandidatureElections, getHostedElections, getVoterElections } from '@/Api/election';
import { ElectionCard } from '@/Component/ElectionCard';
import { ElectionCreateModal } from '@/Component/ElectionCreateModal';
import { connectSocket } from '@/Config/wsConfig';
import { useAuthContext } from '@/Hook/useAuth';
import type { IElection } from '@/Interface/election';
import type {
  ICandidatesAddedForCandidatesEvent,
  IElectionCreatedEvent,
  IStageChangedEvent,
  IVotersAddedForVotersEvent,
  IVotingStartedEvent,
  IwsEvent,
} from '@/Interface/ws';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'hosted' | 'candidature' | 'voter'>('hosted');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [currentElections, setCurrentElections] = useState<IElection[]>([]);
  const [activeElections, setActiveElections] = useState<IElection[]>([]);

  const { id } = useAuthContext();

  const socket = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (id === undefined) return;
    async function getActive() {
      const res = await getActiveElections();
      setActiveElections(res);
    }
    getActive();
  }, [id]);

  useEffect(() => {
    async function getCurrentElection(activeTab: 'hosted' | 'candidature' | 'voter') {
      if (activeTab === 'hosted') {
        const res = await getHostedElections();
        setCurrentElections(res);
      } else if (activeTab === 'candidature') {
        const res = await getCandidatureElections();
        setCurrentElections(res);
      } else if (activeTab === 'voter') {
        const res = await getVoterElections();
        setCurrentElections(res);
      }
    }
    getCurrentElection(activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (id === undefined) return;
    const ws = connectSocket(id);
    console.log(`user join... ${id}`);
    socket.current = ws;
    return () => {
      console.log(`user left... ${id}`);
      ws.close();
    };
  }, [id]);

  useEffect(() => {
    if (socket.current === null) return;
    const ws = socket.current;
    ws.onmessage = (event) => {
      const eventData: IwsEvent = JSON.parse(event.data);
      const electionCreatedEvent: IElectionCreatedEvent = 'onElectionCreated';
      const candidatesAddedForCandidatesEvent: ICandidatesAddedForCandidatesEvent = 'onCandidatesAddedForCandidate';
      const votersAddedForVotersEvent: IVotersAddedForVotersEvent = 'onVotersAddedForVoter';
      const votingStartedEvent: IVotingStartedEvent = 'onVotingStarted';
      const stageChangedEvent: IStageChangedEvent = 'onStageChanged';
      switch (eventData.event) {
        case electionCreatedEvent: {
          if (activeTab === 'hosted') {
            eventData.data.created_at = new Date(Number(eventData.data.created_at));
            setActiveElections((prevElections) => [eventData.data, ...prevElections]);
          }
          return;
        }
        case candidatesAddedForCandidatesEvent: {
          if (activeTab === 'candidature') {
            eventData.data.created_at = new Date(Number(eventData.data.created_at));
            setActiveElections((prevElections) => [eventData.data, ...prevElections]);
          }
          return;
        }
        case votersAddedForVotersEvent: {
          if (activeTab === 'voter') {
            eventData.data.created_at = new Date(Number(eventData.data.created_at));
            setActiveElections((prevElections) => [eventData.data, ...prevElections]);
          }
          return;
        }
        case votingStartedEvent: {
          setActiveElections((prevElections) => [eventData.data, ...prevElections]);
          return;
        }
        case stageChangedEvent: {
          setActiveElections((prev) => prev.map((ele) => ({ ...ele, stage: eventData.data.stage })));
          return;
        }
        default:
          return;
      }
    };

    ws.onerror = (err) => {
      console.error('❌ WebSocket error:', err);
    };

    return () => {
      ws.onmessage = null;
    };
  }, [activeTab, id]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-blue-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex sm:flex-row flex-col gap-4 sm:gap-0 justify-between sm:items-center mb-8">
          <div>
            <h1 className="text-3xl text-gray-900 dark:text-white mb-2">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage and participate in blockchain elections</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="w-fit flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Create Election</span>
          </button>
        </div>

        {/* Active Elections */}
        {activeElections.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl text-gray-900 dark:text-white mb-6">Active Elections</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {activeElections.map((election) => (
                <ElectionCard key={election.id} election={election} />
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('hosted')}
              className={`pb-4 border-b-2 transition-colors ${
                activeTab === 'hosted'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              Hosted
            </button>
            <button
              onClick={() => setActiveTab('candidature')}
              className={`pb-4 border-b-2 transition-colors ${
                activeTab === 'candidature'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              Candidature
            </button>
            <button
              onClick={() => setActiveTab('voter')}
              className={`pb-4 border-b-2 transition-colors ${
                activeTab === 'voter'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              Voter Elections
            </button>
          </div>
        </div>

        {/* Other Elections */}
        <div className="grid md:grid-cols-2 gap-6">
          {currentElections.map((election) => (
            <ElectionCard key={election.id} election={election} />
          ))}
        </div>

        {currentElections.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">No elections found</p>
          </div>
        )}
      </div>

      {/* Create Election Modal */}
      {showCreateModal && <ElectionCreateModal showModal={showCreateModal} setShowModal={setShowCreateModal} />}
    </div>
  );
};
