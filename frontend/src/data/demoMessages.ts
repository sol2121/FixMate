import type { DemoMessageThread } from '../screens/MessagesScreen';

export const demoCustomerThreads: DemoMessageThread[] = [
  {
    id: 'thread-customer-sara',
    participantName: 'Sara Bekele',
    participantRole: 'Technician',
    requestId: 'FM-DEMO-1042',
    topic: 'Kitchen tap drip',
    messages: [
      {
        id: 'm1',
        sender: 'other',
        text: 'Sample message: I can visit Dilla Central after confirming a safe time.',
        timestamp: '09:12',
      },
      {
        id: 'm2',
        sender: 'self',
        text: 'Sample reply: The leak is at the kitchen tap near the sink.',
        timestamp: '09:18',
      },
    ],
  },
];

export const demoTechnicianThreads: DemoMessageThread[] = [
  {
    id: 'thread-tech-samira',
    participantName: 'Samira Demo',
    participantRole: 'Customer',
    requestId: 'FM-DEMO-1042',
    topic: 'Kitchen tap drip',
    messages: [
      {
        id: 't1',
        sender: 'other',
        text: 'Sample message: The kitchen tap keeps dripping.',
        timestamp: '09:10',
      },
    ],
  },
];
