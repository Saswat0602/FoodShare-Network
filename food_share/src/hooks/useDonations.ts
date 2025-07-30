import { useState } from 'react';
import { dummyDonations } from '../data/donations';
import { Donation } from '../types';

export const useDonations = () => {
  const [donations] = useState<Donation[]>(dummyDonations);
  const getDonationById = (id: string) => donations.find(d => d.id === id);
  return { donations, getDonationById };
}; 