export type RepairCategory = {
  title: string;
  icon: string;
  subtitle: string;
  safetyNote?: string;
};

export const repairCategories: RepairCategory[] = [
  {
    title: 'Electrical',
    icon: '⚡',
    subtitle: 'Wiring, lighting and electrical concerns.',
    safetyNote:
      'Electrical work can be dangerous. Contact a qualified electrician; this demo does not provide repair instructions.',
  },
  {
    title: 'Plumbing',
    icon: '🚰',
    subtitle: 'Leaks, taps, drains and water-flow concerns.',
    safetyNote:
      'For gas lines, major leaks or other hazards, contact a qualified technician. Do not attempt hazardous repairs.',
  },
  {
    title: 'Home Appliances',
    icon: '🧺',
    subtitle: 'Help with common household appliance issues.',
    safetyNote:
      'For gas-powered, high-voltage or otherwise unsafe appliances, contact a qualified technician.',
  },
  {
    title: 'Electronics',
    icon: '📱',
    subtitle: 'Phones, televisions and everyday electronic devices.',
  },
  {
    title: 'Computer & IT',
    icon: '💻',
    subtitle: 'Computer setup, software and connectivity concerns.',
  },
  {
    title: 'Furniture',
    icon: '🪑',
    subtitle: 'Furniture assembly, adjustment and repair needs.',
  },
  {
    title: 'Automotive',
    icon: '🚗',
    subtitle: 'Vehicle maintenance and repair concerns.',
    safetyNote:
      'Vehicle repairs can affect safety. Contact a qualified mechanic, especially for brakes, steering, fuel or electrical systems.',
  },
  {
    title: 'Construction & Maintenance',
    icon: '🏗️',
    subtitle: 'General property maintenance and construction concerns.',
    safetyNote:
      'For structural damage, gas hazards or work requiring permits, contact a qualified professional.',
  },
];
