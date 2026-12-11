export type ComplaintStatus =
  | 'Pending'
  | 'Under Review'
  | 'Resolved'
  | 'Rejected';

export type BilingualText = {
  en: string;
  am: string;
};

export type DemoComplaint = {
  id: string;
  customerId: string;
  requestId: string;
  submittedAt: string;
  status: ComplaintStatus;
  subject: BilingualText;
  details: BilingualText;
  adminResponse: BilingualText;
};

export type DemoComplaintUpdate = Partial<
  Pick<DemoComplaint, 'status' | 'adminResponse'>
>;

export const demoComplaints: DemoComplaint[] = [
  {
    id: 'FM-DEMO-CMP-001',
    customerId: 'demo-customer-01',
    requestId: 'FM-DEMO-1042',
    submittedAt: '2026-12-01',
    status: 'Pending',
    subject: {
      en: 'Sample concern about an appointment update',
      am: 'ስለ ቀጠሮ ማሻሻያ የማሳያ ጥያቄ',
    },
    details: {
      en: 'Fictional complaint scenario: the customer wants clarification about the sample request schedule. No message was sent.',
      am: 'ልብ ወለድ የቅሬታ ማሳያ፦ ደንበኛው ስለ ማሳያው የጥያቄ መርሃ ግብር ማብራሪያ ይፈልጋል። ምንም መልዕክት አልተላከም።',
    },
    adminResponse: { en: '', am: '' },
  },
  {
    id: 'FM-DEMO-CMP-002',
    customerId: 'demo-customer-02',
    requestId: 'FM-DEMO-1038',
    submittedAt: '2026-11-30',
    status: 'Under Review',
    subject: {
      en: 'Sample request for a service-status explanation',
      am: 'ስለ አገልግሎት ሁኔታ ማብራሪያ የማሳያ ጥያቄ',
    },
    details: {
      en: 'Fictional complaint scenario asking what the sample request status means. No service or technician contact occurred.',
      am: 'ልብ ወለድ የቅሬታ ማሳያ፦ የማሳያው የጥያቄ ሁኔታ ምን ማለት እንደሆነ ይጠይቃል። አገልግሎት ወይም የቴክኒሻን ግንኙነት አልተፈጠረም።',
    },
    adminResponse: { en: '', am: '' },
  },
  {
    id: 'FM-DEMO-CMP-003',
    customerId: 'demo-customer-03',
    requestId: 'FM-DEMO-1016',
    submittedAt: '2026-11-21',
    status: 'Resolved',
    subject: {
      en: 'Resolved sample request for clearer completion notes',
      am: 'ስለ መጠናቀቅ ማብራሪያ የተፈታ የማሳያ ጥያቄ',
    },
    details: {
      en: 'Fictional complaint scenario asking for clearer notes on a completed sample request.',
      am: 'ልብ ወለድ የቅሬታ ማሳያ፦ በተጠናቀቀ የማሳያ ጥያቄ ላይ ግልጽ ማስታወሻ ይጠይቃል።',
    },
    adminResponse: {
      en: 'Demo response: the sample request notes have been clarified for this screen only.',
      am: 'የማሳያ ምላሽ፦ ለዚህ ስክሪን ብቻ የማሳያው የጥያቄ ማስታወሻ ተብራርቷል።',
    },
  },
  {
    id: 'FM-DEMO-CMP-004',
    customerId: 'demo-customer-04',
    requestId: 'FM-DEMO-1007',
    submittedAt: '2026-11-15',
    status: 'Rejected',
    subject: {
      en: 'Rejected sample complaint about a cancelled request',
      am: 'ስለ ተሰረዘ ጥያቄ የቀረበ ውድቅ የማሳያ ቅሬታ',
    },
    details: {
      en: 'Fictional complaint scenario that is outside the sample service-request review scope. No customer was contacted.',
      am: 'ልብ ወለድ የቅሬታ ማሳያ፦ ከማሳያው የአገልግሎት ጥያቄ ግምገማ ወሰን ውጭ ነው። ምንም ደንበኛ አልተገናኘም።',
    },
    adminResponse: {
      en: 'Demo response: this sample concern is not eligible for further review in this example.',
      am: 'የማሳያ ምላሽ፦ ይህ የማሳያ ጥያቄ በዚህ ምሳሌ ውስጥ ለተጨማሪ ግምገማ ብቁ አይደለም።',
    },
  },
];
