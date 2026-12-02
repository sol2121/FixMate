import { demoTechnicians } from './demoTechnicians';

export type DemoServiceRequestStatus =
  | 'Pending'
  | 'Accepted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type DemoServiceRequest = {
  id: string;
  problemTitle: string;
  category: string;
  technicianId: string | null;
  requestDate: string;
  preferredServiceDate: string;
  location: string;
  status: DemoServiceRequestStatus;
  description: string;
};

const technicianIdByName = (name: string) =>
  demoTechnicians.find((technician) => technician.fullName === name)?.id ?? null;

// Fictional sample requests for display only; no request represents a real customer.
export const demoServiceRequests: DemoServiceRequest[] = [
  {
    id: 'FM-DEMO-1042',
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
    id: 'FM-DEMO-1038',
    problemTitle: 'Refrigerator not cooling',
    category: 'Home Appliances',
    technicianId: technicianIdByName('Dawit Girma'),
    requestDate: '2026-11-29',
    preferredServiceDate: '2026-12-04',
    location: 'Fictional demo area · Dilla Market area',
    status: 'Accepted',
    description:
      'A fictional sample request for an appliance assessment. The demo status does not represent a real appointment.',
  },
  {
    id: 'FM-DEMO-1029',
    problemTitle: 'Wall light fitting needs assessment',
    category: 'Electrical',
    technicianId: technicianIdByName('Abel Tadesse'),
    requestDate: '2026-11-27',
    preferredServiceDate: '2026-12-01',
    location: 'Fictional demo area · Dilla South',
    status: 'In Progress',
    description:
      'A fictional electrical service example. Contact a qualified electrician for electrical concerns; do not attempt hazardous repairs.',
  },
  {
    id: 'FM-DEMO-1016',
    problemTitle: 'Computer starts slowly',
    category: 'Computer & IT',
    technicianId: technicianIdByName('Mekdes Worku'),
    requestDate: '2026-11-17',
    preferredServiceDate: '2026-11-20',
    location: 'Fictional demo area · Dilla East',
    status: 'Completed',
    description:
      'A fictional example of a computer support request marked complete for UI demonstration.',
  },
  {
    id: 'FM-DEMO-1007',
    problemTitle: 'Dining chair needs adjustment',
    category: 'Furniture',
    technicianId: technicianIdByName('Natnael Tesfaye'),
    requestDate: '2026-11-10',
    preferredServiceDate: '2026-11-14',
    location: 'Fictional demo area · Dilla West',
    status: 'Cancelled',
    description:
      'A fictional sample request shown as cancelled. No customer or technician was contacted.',
  },
];
