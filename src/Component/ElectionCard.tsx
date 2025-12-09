import { Calendar, Clock, Hourglass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import type { IElection } from '@/Interface/election';
import { getElectionInfo } from '@/Lib/election';
import { dateString, truncateAddress } from '@/Util/util';

export const ElectionCard = ({ election }: { election: IElection }) => {
  const navigate = useNavigate();

  const electionInfo = getElectionInfo(election.stage);

  return (
    <div
      onClick={() => navigate(`/election/${election.id}`)}
      className="group p-8 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl hover:shadow-xl transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-6">
        <div className={`px-3 py-1.5 rounded-lg text-sm ${electionInfo.bgColor}`}>
          <span className="text-gray-600 dark:text-gray-400">ID: {election.id}</span>
        </div>
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full ${electionInfo.bgColor}`}>
          <div className={`w-2 h-2 rounded-full ${electionInfo.dotColor}`}></div>
          <span className={`text-sm ${electionInfo.color}`}>{electionInfo.label}</span>
        </div>
      </div>

      <h3 className="text-2xl text-gray-900 dark:text-white mb-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {election.title}
      </h3>

      <p className="text-gray-600 dark:text-gray-400 mb-8 min-h-12">{electionInfo.description}</p>

      <div className="flex items-center justify-between">
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full font-medium bg-gray-50 dark:bg-gray-800`}>
          <span className={`text-sm text-gray-600 dark:text-gray-500`}>{truncateAddress(election.host_address)}</span>
        </div>
        <div className="flex justify-end items-center space-x-2 text-gray-500 dark:text-gray-400">
          {election.stage === 'Finalized' ? (
            <>
              <Calendar className="w-5 h-5" />
              <span>Ended {dateString(election.deadline!)}</span>
            </>
          ) : election.stage === 'Voting' ? (
            <>
              <Clock className="w-5 h-5" />
              <span>{dateString(election.deadline!)}</span>
            </>
          ) : (
            <>
              <Hourglass className="w-5 h-5" />
              <span>{dateString(election.created_at)}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
