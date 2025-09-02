import { createContext } from 'react';
import { User } from '../types';

interface UserContextType {
  users: User[];
  setUsers: (users: User[]) => void;
}

export const UserContext = createContext<UserContextType>({
  users: [],
  setUsers: () => {},
});
