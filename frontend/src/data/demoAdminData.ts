export type DemoCustomerStatus = 'Active' | 'Inactive';

export type DemoCustomer = {
  id: string;
  fullName: string;
  email: string;
  location: string;
  status: DemoCustomerStatus;
};

export type DemoTransaction = {
  id: string;
  requestId: string;
  customerId: string;
  technicianId: string;
  paymentDate: string | null;
  serviceAmount: number;
  paymentStatus:
    | 'Simulated success'
    | 'Not processed'
    | 'Simulated cancellation';
};

export type DemoPaymentSubmission = {
  id: string;
  serviceAmount: number;
  paymentStatus: 'Simulated success' | 'Simulated cancellation';
};

export const DEMO_PLATFORM_COMMISSION_RATE = 0.02;

// Fictional admin-only examples; these are not actual customer accounts.
export const demoCustomers: DemoCustomer[] = [
  {
    id: 'demo-customer-01',
    fullName: 'Samira Demo',
    email: 'demo.customer@example.test',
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

export const DEMO_CURRENT_CUSTOMER_ID = 'demo-customer-01';

// These fictional scenarios reference shared demo request IDs; no payments occurred.
export const demoTransactions: DemoTransaction[] = [
  {
    id: 'FM-DEMO-TXN-1016',
    requestId: 'FM-DEMO-1016',
    customerId: 'demo-customer-03',
    technicianId: 'demo-mekdes',
    paymentDate: '2026-11-20',
    serviceAmount: 750,
    paymentStatus: 'Simulated success',
  },
  {
    id: 'FM-DEMO-TXN-1038',
    requestId: 'FM-DEMO-1038',
    customerId: 'demo-customer-02',
    technicianId: 'demo-dawit',
    paymentDate: null,
    serviceAmount: 1050,
    paymentStatus: 'Not processed',
  },
  {
    id: 'FM-DEMO-CANCEL-1007',
    requestId: 'FM-DEMO-1007',
    customerId: 'demo-customer-04',
    technicianId: 'demo-natnael',
    paymentDate: '2026-11-14',
    serviceAmount: 550,
    paymentStatus: 'Simulated cancellation',
  },
];
