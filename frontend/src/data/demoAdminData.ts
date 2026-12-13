export type DemoCustomerStatus = 'Active' | 'Inactive';

export type DemoCustomer = {
  id: string;
  fullName: string;
  username?: string;
  email: string;
  phone?: string;
  location: string;
  status: DemoCustomerStatus;
};

export type DemoTransaction = {
  id: string;
  requestId: string;
  serviceAmount: number;
  paymentStatus:
    | 'Simulated success'
    | 'Not processed'
    | 'Simulated cancellation';
};

// Fictional admin-only examples; these are not actual customer accounts.
export const demoCustomers: DemoCustomer[] = [
  {
    id: 'demo-customer-01',
    fullName: 'Samira Demo',
    email: 'samira.customer@example.test',
    location: 'Dilla, Ethiopia · demo',
    status: 'Active',
  },
  {
    id: 'demo-customer-02',
    fullName: 'Mulugeta Sample',
    email: 'mulugeta.sample@example.test',
    location: 'Dilla Central · demo',
    status: 'Active',
  },
  {
    id: 'demo-customer-03',
    fullName: 'Rahel Example',
    email: 'rahel.example@example.test',
    location: 'Dilla South · demo',
    status: 'Inactive',
  },
  {
    id: 'demo-customer-04',
    fullName: 'Yonas Fiction',
    email: 'yonas.fiction@example.test',
    location: 'Dilla East · demo',
    status: 'Active',
  },
];

// These fictional scenarios reference shared demo request IDs; no payments occurred.
export const demoTransactions: DemoTransaction[] = [
  {
    id: 'FM-DEMO-TXN-1016',
    requestId: 'FM-DEMO-1016',
    serviceAmount: 750,
    paymentStatus: 'Simulated success',
  },
  {
    id: 'FM-DEMO-TXN-1038',
    requestId: 'FM-DEMO-1038',
    serviceAmount: 1050,
    paymentStatus: 'Not processed',
  },
  {
    id: 'FM-DEMO-CANCEL-1007',
    requestId: 'FM-DEMO-1007',
    serviceAmount: 550,
    paymentStatus: 'Simulated cancellation',
  },
];
