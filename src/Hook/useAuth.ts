import { useContext } from 'react';

import { AuthContext } from '@/Context/AuthContext';

export function useAuthContext() {
  const authContext = useContext(AuthContext);
  if (authContext === undefined) {
    throw new Error('AuthContext must be within Provider');
  }
  return authContext;
}
