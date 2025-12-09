import type { IElection } from '@/Interface/election';

export const globalElections: IElection[] = [
  {
    id: BigInt(1),
    title: 'Board of Directors 2024',
    stage: 'Voting',
    host_address: '0x1234567890123456789012345678901234567890',
    created_at: BigInt(1),
    deadline: BigInt(1),
  },
  {
    id: BigInt(2),
    title: 'Q4 Protocol Upgrade',
    stage: 'Finalized',
    host_address: '0x9876543210987654321098765432109876543210',
    created_at: BigInt(2),
    deadline: BigInt(2),
  },
  {
    id: BigInt(3),
    title: 'Community Treasury Allocation',
    stage: 'Created',
    host_address: '0x1234567890123456789012345678901234567890',
    created_at: BigInt(3),
    deadline: BigInt(1),
  },
];
