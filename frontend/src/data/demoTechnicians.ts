export type DemoTechnicianReview = {
  reviewer: string;
  rating: number;
  comment: string;
};

export type DemoTechnicianApprovalStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected';

export type DemoTechnician = {
  id: string;
  fullName: string;
  specialty: string;
  specialties: string[];
  approvalStatus: DemoTechnicianApprovalStatus;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  location: string;
  description: string;
  availability: 'Available today' | 'Busy today' | 'Currently unavailable';
  initials: string;
  experienceYears: number;
  skills: string[];
  services: string[];
  reviews: DemoTechnicianReview[];
};

const categoriesBySpecialty: Record<string, string[]> = {
  'Electrical Repair': ['Light Switch', 'Electrical'],
  Plumbing: ['Basic Water and Plumbing', 'Plumbing'],
  'Appliance Repair': ['Electric Stove', 'Home Appliances'],
  'Electronics Repair': ['Power Adapter', 'Electronics'],
  'Computer & IT': ['Computer & IT'],
  'Furniture Repair': ['Furniture'],
};

export function getDemoTechnicianForCategory(
  category: string,
  technicians: readonly DemoTechnician[] = demoTechnicians,
) {
  const needle = category.toLocaleLowerCase();
  return technicians.find((technician) => {
    if (categoriesBySpecialty[technician.specialty]?.includes(category)) {
      return true;
    }
    return [technician.specialty, ...technician.specialties, ...technician.skills]
      .join(' ')
      .toLocaleLowerCase()
      .includes(needle);
  });
}

export function getDemoCategoryForTechnician(
  technicianId: string | null,
  technicians: readonly DemoTechnician[] = demoTechnicians,
) {
  const technician = technicians.find(({ id }) => id === technicianId);
  return technician ? categoriesBySpecialty[technician.specialty]?.[0] : undefined;
}

// Fictional sample profiles for the frontend demo; none represent real or verified people.
export const demoTechnicians: DemoTechnician[] = [
  {
    id: 'demo-abel',
    fullName: 'Abel Tadesse',
    specialty: 'Electrical Repair',
    specialties: ['Household lighting', 'Light switches', 'Safe electrical checks'],
    approvalStatus: 'Approved',
    rating: 4.9,
    reviewCount: 38,
    completedJobs: 128,
    location: 'Fictional demo location · Dilla Central',
    description:
      'Sample profile focused on household lighting and general electrical assessments.',
    availability: 'Available today',
    initials: 'AT',
    experienceYears: 7,
    skills: ['Lighting assessments', 'Fault identification', 'Safety checks'],
    services: ['Lighting assessment', 'Electrical inspection', 'Fixture advice'],
    reviews: [
      {
        reviewer: 'Liya M.',
        rating: 5,
        comment: 'Clear explanations and a careful, professional approach.',
      },
      {
        reviewer: 'Samuel K.',
        rating: 5,
        comment: 'Helpful assessment and thoughtful safety guidance.',
      },
    ],
  },
  {
    id: 'demo-sara',
    fullName: 'Sara Bekele',
    specialty: 'Plumbing',
    specialties: ['Household plumbing', 'Tap leaks', 'Water flow checks'],
    approvalStatus: 'Approved',
    rating: 4.8,
    reviewCount: 31,
    completedJobs: 96,
    location: 'Fictional demo location · Dilla University area',
    description:
      'Sample profile for tap, fixture and household water-flow service requests.',
    availability: 'Busy today',
    initials: 'SB',
    experienceYears: 6,
    skills: ['Tap and fixture assessment', 'Leak identification', 'Water flow'],
    services: ['Leak assessment', 'Tap inspection', 'Fixture service'],
    reviews: [
      {
        reviewer: 'Mimi T.',
        rating: 5,
        comment: 'Friendly and thorough when explaining the issue.',
      },
      {
        reviewer: 'Bereket A.',
        rating: 4,
        comment: 'Arrived prepared and gave clear next-step options.',
      },
    ],
  },
  {
    id: 'demo-dawit',
    fullName: 'Dawit Girma',
    specialty: 'Appliance Repair',
    specialties: ['Electric cookers', 'Household appliances'],
    approvalStatus: 'Pending',
    rating: 4.7,
    reviewCount: 27,
    completedJobs: 84,
    location: 'Fictional demo location · Dilla Market area',
    description:
      'Sample appliance specialist profile for general household equipment.',
    availability: 'Available today',
    initials: 'DG',
    experienceYears: 5,
    skills: ['Appliance assessment', 'Fault reporting', 'Care guidance'],
    services: ['Appliance inspection', 'Refrigerator assessment', 'Care advice'],
    reviews: [
      {
        reviewer: 'Hana D.',
        rating: 5,
        comment: 'Patient, professional, and easy to understand.',
      },
      {
        reviewer: 'Abel W.',
        rating: 4,
        comment: 'Provided a useful overview of possible service options.',
      },
    ],
  },
  {
    id: 'demo-hana',
    fullName: 'Hana Alemu',
    specialty: 'Electronics Repair',
    specialties: ['Power adapters', 'Consumer electronics'],
    approvalStatus: 'Pending',
    rating: 4.9,
    reviewCount: 24,
    completedJobs: 73,
    location: 'Fictional demo location · Dilla South',
    description:
      'Sample profile for consumer electronics checks and repair assessments.',
    availability: 'Currently unavailable',
    initials: 'HA',
    experienceYears: 5,
    skills: ['Device diagnostics', 'Consumer electronics', 'Care guidance'],
    services: ['Device assessment', 'Electronics inspection', 'Repair advice'],
    reviews: [
      {
        reviewer: 'Saba G.',
        rating: 5,
        comment: 'Gave a clear and reassuring explanation of the options.',
      },
      {
        reviewer: 'Mekdes B.',
        rating: 5,
        comment: 'Very considerate and professional throughout.',
      },
    ],
  },
  {
    id: 'demo-mekdes',
    fullName: 'Mekdes Worku',
    specialty: 'Computer & IT',
    specialties: ['Computer setup', 'Everyday IT support'],
    approvalStatus: 'Pending',
    rating: 4.6,
    reviewCount: 19,
    completedJobs: 61,
    location: 'Fictional demo location · Dilla East',
    description:
      'Sample profile offering computer setup and everyday IT support.',
    availability: 'Available today',
    initials: 'MW',
    experienceYears: 4,
    skills: ['Computer setup', 'Software support', 'Connectivity'],
    services: ['Computer assessment', 'Setup support', 'IT guidance'],
    reviews: [
      {
        reviewer: 'Dawit N.',
        rating: 5,
        comment: 'Explained the computer setup in a simple way.',
      },
      {
        reviewer: 'Rahel S.',
        rating: 4,
        comment: 'Helpful support and good communication.',
      },
    ],
  },
  {
    id: 'demo-natnael',
    fullName: 'Natnael Tesfaye',
    specialty: 'Furniture Repair',
    specialties: ['Furniture assembly', 'Household furniture repair'],
    approvalStatus: 'Pending',
    rating: 4.5,
    reviewCount: 15,
    completedJobs: 48,
    location: 'Fictional demo location · Dilla West',
    description:
      'Sample profile for furniture assembly, adjustments and repair assessments.',
    availability: 'Busy today',
    initials: 'NT',
    experienceYears: 4,
    skills: ['Furniture assembly', 'Hardware adjustment', 'Condition checks'],
    services: ['Furniture assessment', 'Assembly support', 'Adjustment advice'],
    reviews: [
      {
        reviewer: 'Tigist A.',
        rating: 5,
        comment: 'Careful work and helpful suggestions.',
      },
      {
        reviewer: 'Yonas F.',
        rating: 4,
        comment: 'Polite and clear about the work needed.',
      },
    ],
  },
];
