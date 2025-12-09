import { Navigate } from 'react-router-dom';
import { useAccount } from 'wagmi';

export function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { isConnected } = useAccount();

  if (!isConnected || localStorage.getItem('access_token') === null) return <Navigate to="/" replace />;
  else return children;
}
