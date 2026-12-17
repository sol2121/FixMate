export type DemoServiceRequestStatus =
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type DemoServiceRequest = {
  id: string;
  customerId: string;
  problemTitle: string;
  category: string;
  technicianId: string | null;
  requestDate: string;
  preferredServiceDate: string;
  preferredTime?: string;
  location: string;
  status: DemoServiceRequestStatus;
  description: string;
  additionalNotes?: string;
};

export type NewDemoServiceRequest = Omit<
  DemoServiceRequest,
  'id' | 'customerId' | 'requestDate' | 'status'
>;

// Fictional sample requests for display only; no request represents a real customer.
export const demoServiceRequests: DemoServiceRequest[] = [
  {
    id: 'FM-DEMO-1042',
    customerId: 'demo-customer-01',
    problemTitle: 'Kitchen tap keeps dripping',
    category: 'Plumbing',
    technicianId: null,
    requestDate: '2026-12-01',
    preferredServiceDate: '2026-12-05',
    location: 'Fictional demo area · Dilla Central',
    status: 'Pending',
    description:
      'A sample request describing a steady drip from the kitchen tap. No service request has been submitted.',
  },
  {
    id: 'FM-DEMO-1055',
    customerId: 'demo-customer-01',
    problemTitle: 'Electric stove burner not heating',
    category: 'Electric Stove',
    technicianId: 'demo-abel',
    requestDate: '2026-11-12',
    preferredServiceDate: '2026-11-15',
    location: 'Dilla Central (Sesa)',
    status: 'Completed',
    description:
      'Sample completed request used to preview payment and rating screens. No real repair took place.',
  },
  {
    id: 'FM-DEMO-1038',
    customerId: 'demo-customer-02',
    problemTitle: 'Refrigerator not cooling',
    category: 'Home Appliances',
    technicianId: 'demo-dawit',
    requestDate: '2026-11-29',
    preferredServiceDate: '2026-12-04',
    location: 'Fictional demo area · Dilla Market area',
    status: 'Accepted',
    description:
      'A fictional sample request for an appliance assessment. The demo status does not represent a real appointment.',
  },
  {
    id: 'FM-DEMO-1029',
    customerId: 'demo-customer-03',
    problemTitle: 'Wall light fitting needs assessment',
    category: 'Electrical',
    technicianId: 'demo-abel',
    requestDate: '2026-11-27',
    preferredServiceDate: '2026-12-01',
    location: 'Fictional demo area · Dilla South',
    status: 'In Progress',
    description:
      'A fictional electrical service example. Contact a qualified electrician for electrical concerns; do not attempt hazardous repairs.',
  },
  {
    id: 'FM-DEMO-1016',
    customerId: 'demo-customer-03',
    problemTitle: 'Computer starts slowly',
    category: 'Computer & IT',
    technicianId: 'demo-mekdes',
    requestDate: '2026-11-17',
    preferredServiceDate: '2026-11-20',
    location: 'Fictional demo area · Dilla East',
    status: 'Completed',
    description:
      'A fictional example of a computer support request marked complete for UI demonstration.',
  },
  {
    id: 'FM-DEMO-1007',
    customerId: 'demo-customer-04',
    problemTitle: 'Dining chair needs adjustment',
    category: 'Furniture',
    technicianId: 'demo-natnael',
    requestDate: '2026-11-10',
    preferredServiceDate: '2026-11-14',
    location: 'Fictional demo area · Dilla West',
    status: 'Cancelled',
    description:
      'A fictional sample request shown as cancelled. No customer or technician was contacted.',
  },
];
