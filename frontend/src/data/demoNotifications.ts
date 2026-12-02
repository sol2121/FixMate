export type DemoNotificationType =
  | 'service_request'
  | 'technician_accepted'
  | 'status_change'
  | 'service_completed'
  | 'announcement';

export type DemoNotification = {
  id: string;
  title: string;
  message: string;
  type: DemoNotificationType;
  createdAt: string;
  isRead: boolean;
  relatedRequestId?: string;
};

// All notifications below are fictional examples and are not delivered to users.
export const demoNotifications: DemoNotification[] = [
  {
    id: 'demo-notification-01',
    title: 'Service request submitted',
    message:
      'Your sample request for “Kitchen tap keeps dripping” is shown as pending.',
    type: 'service_request',
    createdAt: '2026-12-01T09:30:00',
    isRead: false,
    relatedRequestId: 'FM-DEMO-1042',
  },
  {
    id: 'demo-notification-02',
    title: 'Technician accepted a request',
    message:
      'A fictional technician accepted the sample refrigerator assessment request.',
    type: 'technician_accepted',
    createdAt: '2026-11-30T10:15:00',
    isRead: false,
    relatedRequestId: 'FM-DEMO-1038',
  },
  {
    id: 'demo-notification-03',
    title: 'Request status changed',
    message:
      'The sample wall light assessment is shown as In Progress in the demo.',
    type: 'status_change',
    createdAt: '2026-11-29T13:00:00',
    isRead: true,
    relatedRequestId: 'FM-DEMO-1029',
  },
  {
    id: 'demo-notification-04',
    title: 'Technician completed a service',
    message:
      'The fictional computer support request has a Completed demo status.',
    type: 'service_completed',
    createdAt: '2026-11-20T15:30:00',
    isRead: true,
    relatedRequestId: 'FM-DEMO-1016',
  },
  {
    id: 'demo-notification-05',
    title: 'A FixMate demo update',
    message:
      'Explore sample repair guides and fictional local service profiles in this frontend preview.',
    type: 'announcement',
    createdAt: '2026-11-18T08:45:00',
    isRead: false,
  },
];
