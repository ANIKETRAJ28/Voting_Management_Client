import { X } from 'lucide-react';
import { useState } from 'react';

export function DateTimeModal({
  endDateTime,
  setEndDateTime,
  setShowModal,
  handleStartVoting,
}: {
  endDateTime: string;
  setEndDateTime: (val: string) => void;
  setShowModal: (val: boolean) => void;
  handleStartVoting: () => void;
}) {
  const [error, setError] = useState(false);
  return (
    <div
      onClick={() => {
        setEndDateTime('');
        setShowModal(false);
      }}
      className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-gray-200/50 dark:border-gray-700/50"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl text-gray-900 dark:text-white">Start Voting Phase</h2>
          <button
            onClick={() => {
              setEndDateTime('');
              setShowModal(false);
            }}
            className="p-2 hover:bg-gray-100/50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Set the date and time when the voting period should end. Voters will be able to cast their votes until this
          deadline.
        </p>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">End Date</label>
              <input
                type="date"
                value={endDateTime.split('T')[0] || ''}
                onChange={(e) => {
                  setError(false);
                  const time = endDateTime.split('T')[1] || '23:59';
                  setEndDateTime(e.target.value ? `${e.target.value}T${time}` : '');
                }}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">End Time</label>
              <input
                type="time"
                value={endDateTime.split('T')[1] || ''}
                onChange={(e) => {
                  const date = endDateTime.split('T')[0] || new Date().toISOString().split('T')[0];
                  setEndDateTime(`${date}T${e.target.value}`);
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div
            className={`p-4 bg-${error ? 'red' : 'blue'}-50 dark:bg-${error ? 'red' : 'blue'}-900/20 border border-${error ? 'red' : 'blue'}-200 dark:border-${error ? 'red' : 'blue'}-800 rounded-xl`}
          >
            {endDateTime && !error && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Voting will end on:</p>
            )}
            <p className="text-gray-900 dark:text-white">
              {error
                ? 'Voting date time must be one day from current date time'
                : new Date(endDateTime).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
            </p>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => {
              setEndDateTime('');
              setShowModal(false);
            }}
            className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              if (endDateTime) {
                // console.log('needed date time...', (new Date().getTime() + 24 * 60 * 60).);
                // console.log('actual date time...', new Date(endDateTime).getTime().toLocaleString());
                const diff = new Date().getTime() < new Date(endDateTime).getTime();
                console.log('diff...', diff);
                if (diff) {
                  await handleStartVoting();
                  setEndDateTime('');
                  setShowModal(false);
                } else {
                  setError(true);
                }
              }
            }}
            disabled={!endDateTime}
            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Voting
          </button>
        </div>
      </div>
    </div>
  );
}
