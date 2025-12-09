import { Plus, Trash2 } from 'lucide-react';

interface IVoterForm {
  type: 'Voters';
  data: string[];
  add: () => void;
  remove: (idx: number) => void;
  update: (idx: number, value: string) => void;
  submit: () => void;
}

interface ICandidateForm {
  type: 'Candidates';
  data: { name: string; user_address: string }[];
  add: () => void;
  remove: (idx: number) => void;
  update: (idx: number, field: 'name' | 'user_address', value: string) => void;
  submit: () => void;
}

export function ElectionForm(data: IVoterForm | ICandidateForm) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-6 mb-8">
      <h2 className="text-xl text-gray-900 dark:text-white mb-4">Add {data.type}</h2>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
        {data.type === 'Candidates'
          ? 'Add candidates to begin the election process.'
          : 'Add voters to continue the election process.'}
      </p>

      <div className="space-y-4">
        {data.data.map((field, i) => (
          <div key={i} className="flex space-x-3">
            {data.type === 'Candidates' && typeof field === 'object' && (
              <input
                type="text"
                placeholder="Candidate Name"
                value={field.name}
                onChange={(e) => data.update(i, 'name', e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
            <input
              type="text"
              placeholder="Ethereum Address (0x...)"
              value={typeof field === 'object' ? field.user_address : field}
              onChange={(e) =>
                data.type === 'Candidates'
                  ? data.update(i, 'user_address', e.target.value)
                  : data.update(i, e.target.value)
              }
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {data.data.length > 1 && (
              <button
                onClick={() => data.remove(i)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex space-x-3 mt-4">
        <button
          onClick={data.add}
          className="flex items-center space-x-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add More</span>
        </button>
        <button
          onClick={data.submit}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Submit {data.type === 'Candidates' ? 'Candidates' : 'Voters'}
        </button>
      </div>
    </div>
  );
}
