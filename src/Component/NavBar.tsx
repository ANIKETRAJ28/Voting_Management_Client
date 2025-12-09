import { Moon, Signature, Sun, Wallet2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount, useDisconnect, useSignMessage } from 'wagmi';

import { authenticateUser, getUser, logout, refreshToken, verifyUser } from '@/Api/auth';
import { Icon } from '@/assets/icon';
import { useAuthContext } from '@/Hook/useAuth';
import { useThemeContext } from '@/Hook/useTheme';

import { DisconnectDropdown } from './DisconnectDropdown';

export function NavBar() {
  const { theme, setTheme } = useThemeContext();
  const { address } = useAccount();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  const navigate = useNavigate();
  const { setId, setAdddress } = useAuthContext();

  const [toggleConnect, setToggleConnect] = useState(false);
  const [currentState, setCurrentState] = useState<'Connect' | 'Disconnect' | 'Verify'>(() => {
    if (localStorage.getItem('access_token')) return 'Disconnect';
    else if (sessionStorage.getItem('nonce')) return 'Verify';
    return 'Connect';
  });

  const handleConnect = async () => {
    if (address === undefined) return;
    const nonce = await authenticateUser(address);
    sessionStorage.setItem('nonce', nonce);
  };

  const handleSign = async () => {
    if (address == undefined) return;
    const nonce = sessionStorage.getItem('nonce');
    if (address == undefined || nonce == undefined) {
      disconnect();
      return;
    }
    const signature = await signMessageAsync({ message: nonce });
    const token = await verifyUser({ address, nonce, signature });
    sessionStorage.removeItem('nonce');
    localStorage.setItem('access_token', token);
    setCurrentState('Disconnect');
    const data = await getUser();
    setId(data.id);
    setAdddress(data.address);
  };

  const handleDisconnect = async () => {
    const token = localStorage.getItem('access_token');
    if (token !== null) {
      await logout(token);
    }
    setId(undefined);
    setAdddress(undefined);
    localStorage.removeItem('access_token');
    setCurrentState('Connect');
    navigate('/');
  };

  const handleNonce = async () => {
    const nonce = sessionStorage.getItem('nonce');
    if (nonce === null) await handleConnect();
    setCurrentState('Verify');
  };

  const handleRefreshToken = async () => {
    try {
      const token = await refreshToken();
      localStorage.setItem('access_token', token);
      setCurrentState('Disconnect');
      const data = await getUser();
      setId(data.id);
      setAdddress(data.address);
    } catch {
      await handleNonce();
    }
  };

  const handleAccessToken = async () => {
    const accessToken = localStorage.getItem('access_token');

    if (accessToken) {
      setCurrentState('Disconnect');
      const data = await getUser();
      setId(data.id);
      setAdddress(data.address);
      return;
    }
    await handleRefreshToken();
  };

  const handler = async () => await handleAccessToken();

  useEffect(() => {
    if (address) queueMicrotask(async () => handler());
  }, [address]);

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <Icon />
            <span className="text-gray-900 dark:text-white hidden sm:block">VoteChain</span>
          </div>

          <div className="flex items-center space-x-6">
            <button
              onClick={setTheme}
              className="cursor-pointer p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              ) : (
                <Sun className="w-5 h-5 text-gray-300" />
              )}
            </button>

            <div className="relative flex gap-2">
              {currentState === 'Connect' && (
                <button
                  onClick={() => {
                    console.log('here...');
                    setToggleConnect(!toggleConnect);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 gap-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                >
                  <Wallet2 className="w-4 h-4" />
                  <span>Connect</span>
                </button>
              )}
              {currentState === 'Disconnect' && (
                <button
                  onClick={async () => await handleDisconnect()}
                  className="flex items-center space-x-2 px-4 py-2 gap-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                >
                  <Wallet2 className="w-4 h-4" />
                  <span>Disconnect</span>
                </button>
              )}
              {currentState === 'Verify' && (
                <button
                  onClick={async () => await handleSign()}
                  className="flex items-center space-x-2 px-4 py-2 gap-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                >
                  <Signature className="w-4 h-4" />
                  <span>Verify</span>
                </button>
              )}

              {currentState === 'Connect' && toggleConnect && <DisconnectDropdown />}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
