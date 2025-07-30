import { useState } from 'react';
import { dummyPickups } from '../data/pickups';
import { Pickup } from '../types';

export const usePickups = () => {
  const [pickups] = useState<Pickup[]>(dummyPickups);
  const getByStatus = (status: string) => pickups.filter(p => p.status === status);
  const getByVolunteer = (volunteerId: string) => pickups.filter(p => p.volunteerId === volunteerId);
  return { pickups, getByStatus, getByVolunteer };
}; 