import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { createElection } from '@/Util/contract';

export function ElectionCreateModal({
  showModal,
  setShowModal,
}: {
  showModal: boolean;
  setShowModal: (val: boolean) => void;
}) {
  const [title, setTitle] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      setTitle('');
    });
  }, [showModal]);

  const handleCreateElection = async () => {
    try {
      if (!title.trim()) return;
      await createElection(title.trim());
      setShowModal(false);
    } catch (error) {
      console.log('error...', error);
    }
  };
  return (
    <div
      onClick={() => setShowModal(false)}
      className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-200/50 dark:border-gray-700/50"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl text-gray-900 dark:text-white">Create New Election</h2>
          <button
            onClick={() => setShowModal(false)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">Election Title</label>
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter election title"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>

            <button
              onClick={handleCreateElection}
              disabled={!title.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
