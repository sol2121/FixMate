export type RepairCategory = {
  title: string;
  icon: string;
  subtitle: string;
  safetyNote: string;
  guideId: string;
};

export const repairCategories: RepairCategory[] = [
  {
    title: 'Electric stove-related problems',
    icon: '⚡',
    subtitle: 'General warning signs and safe next steps for a stove.',
    safetyNote:
      'Do not open the stove or touch wiring. Stop using it if you notice smoke, sparks, a burning smell, or visible damage, and contact a qualified technician.',
    guideId: 'electric-stove-problem',
  },
  {
    title: 'Light switch problems',
    icon: '💡',
    subtitle: 'Notice common switch issues and when to call an electrician.',
    safetyNote:
      'Do not remove the switch cover or touch wiring. A hot, sparking, buzzing, or damaged switch needs assessment by a qualified electrician.',
    guideId: 'light-switch-problem',
  },
  {
    title: 'Power adapter problems',
    icon: '🔌',
    subtitle: 'Identify adapter warning signs without opening it.',
    safetyNote:
      'Do not use or open an adapter that is hot, damaged, wet, sparking, or smells burnt. Contact a qualified technician if it appears unsafe.',
    guideId: 'power-adapter-problem',
  },
  {
    title: 'Basic plumbing and water-related problems',
    icon: '🚰',
    subtitle: 'Leaks, taps, and other basic water-related concerns.',
    safetyNote:
      'Keep away from water near electrical equipment. For a major leak or any gas smell, move away and contact a qualified professional or local emergency service.',
    guideId: 'basic-plumbing-water-problem',
  },
];
