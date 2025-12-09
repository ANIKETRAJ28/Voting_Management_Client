import { useConnect } from 'wagmi';

export function DisconnectDropdown() {
  const { connectors, connect } = useConnect();
  return (
    <div className="absolute top-11 flex flex-col items-start px-2 py-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg transition-colors">
      {connectors.map((connector) => (
        <button
          className="flex items-center px-4 py-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
          key={connector.uid}
          onClick={() => connect({ connector })}
        >
          {connector.name}
        </button>
      ))}
    </div>
  );
}
