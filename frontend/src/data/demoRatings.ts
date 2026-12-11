export type DemoCustomerRating = {
  id: string;
  requestId: string;
  customerId: string;
  technicianId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  feedback: string;
  submittedAt: string;
};
