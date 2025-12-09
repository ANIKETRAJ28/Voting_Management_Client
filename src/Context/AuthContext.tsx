import { createContext } from 'react';

export interface IAuthContext {
  id: string | undefined;
  setId: (id: string | undefined) => void;
  address: string | undefined;
  setAdddress: (address: string | undefined) => void;
}

export const AuthContext = createContext<IAuthContext | undefined>(undefined);
