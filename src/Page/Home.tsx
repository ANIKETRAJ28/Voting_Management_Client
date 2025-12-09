import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuthContext } from '@/Hook/useAuth';

export const Home = () => {
  const [showMessage, setShowMessage] = useState(false);
  const { id } = useAuthContext();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      queueMicrotask(() => setShowMessage(false));
    }
  }, [id]);

  return (
    <div className="min-h-[calc(100vh-4.1rem)] bg-blue-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="space-y-8">
          <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
            <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
            <span className="text-sm uppercase tracking-wide">Decentralized Voting</span>
          </div>

          <h1 className="text-5xl lg:text-6xl text-gray-900 dark:text-white">
            The Future of <span className="text-blue-600 dark:text-blue-400">Democracy</span> is On-Chain.
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-400">
            Transparent, immutable, and secure elections powered by blockchain technology. Host or participate in
            elections with zero trust required.
          </p>

          <div className="relative flex flex-col">
            {showMessage && (
              <span className="absolute left-0 bottom-12 text-xs text-red-600 dark:text-red-400">
                {sessionStorage.getItem('nonce')
                  ? '*Verify the to launch the app'
                  : '*Connect Wallet and sign the nonce to launch the app'}
              </span>
            )}
            <button
              className="w-fit px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              onClick={() => {
                if (id) navigate('/dashboard');
                else setShowMessage(true);
              }}
            >
              Launch App
            </button>
          </div>
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-blue-600 dark:text-blue-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h3 className="text-gray-900 dark:text-white mb-2">Secure & Transparent</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              All votes are recorded on the blockchain, ensuring complete transparency and immutability.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-purple-600 dark:text-purple-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-gray-900 dark:text-white mb-2">Fast & Efficient</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Create and manage elections in minutes with instant vote counting and results.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-green-600 dark:text-green-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="text-gray-900 dark:text-white mb-2">Decentralized</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              No central authority controls the voting process, ensuring fair and democratic elections.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
