import type { IStage } from '@/Interface/election';

export const getElectionInfo = (stage: IStage) => {
  switch (stage) {
    case 'Created':
      return {
        label: 'Upcoming',
        color: 'text-orange-600 dark:text-orange-500',
        bgColor: 'bg-orange-50 dark:bg-orange-950/30',
        dotColor: 'bg-orange-600 dark:bg-orange-500',
        description: 'Candidates registration in progress.',
      };
    case 'RegisterCandidates':
      return {
        label: 'Candidates Registered',
        color: 'text-yellow-600 dark:text-yellow-500',
        bgColor: 'bg-yellow-50 dark:bg-yellow-950/30',
        dotColor: 'bg-yellow-600 dark:bg-yellow-500',
        description: 'Voters registration in progress.',
      };
    case 'RegisterVoters':
      return {
        label: 'Voters Registered',
        color: 'text-yellow-600 dark:text-yellow-500',
        bgColor: 'bg-yellow-50 dark:bg-yellow-950/30',
        dotColor: 'bg-yellow-600 dark:bg-yellow-500',
        description: 'Voting will be started soon.',
      };
    case 'Voting':
      return {
        label: 'Active',
        color: 'text-green-600 dark:text-green-500',
        bgColor: 'bg-green-50 dark:bg-green-950/30',
        dotColor: 'bg-green-600 dark:bg-green-500',
        description: 'Voting in progress.',
      };
    case 'Finalized':
      return {
        label: 'Ended',
        color: 'text-red-600 dark:text-red-500',
        bgColor: 'bg-red-50 dark:bg-red-950/30',
        dotColor: 'bg-red-600 dark:bg-red-500',
        description: 'Election over.',
      };
    default:
      return {
        label: stage,
        color: 'text-gray-600 dark:text-gray-500',
        bgColor: 'bg-gray-50 dark:bg-gray-800',
        dotColor: 'bg-gray-600 dark:bg-gray-500',
        description: 'Election details',
      };
  }
};
