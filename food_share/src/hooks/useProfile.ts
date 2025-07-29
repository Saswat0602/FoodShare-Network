import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { dummyUsers } from '../data/users';
import { User } from '../types';

export const useProfile = (): User => {
  const user = useSelector((state: RootState) => (state as any).auth.user) || dummyUsers[0];
  return user;
}; 