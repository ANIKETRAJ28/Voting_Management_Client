import { useState } from 'react';

import { AuthContext } from '@/Context/AuthContext';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [id, setId] = useState<string | undefined>(undefined);
  const [address, setAddress] = useState<string | undefined>(undefined);

  return (
    <AuthContext.Provider value={{ id: id, setId: setId, address: address, setAdddress: setAddress }}>
      {children}
    </AuthContext.Provider>
  );
}
