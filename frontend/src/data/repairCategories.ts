export type RepairCategory = {
  title: string;
  icon: string;
  subtitle: string;
  safetyNote?: string;
};

export const repairCategories: RepairCategory[] = [
  {
    title: 'Electric Stove',
    icon: '🍳',
    subtitle: 'Safe checks for a household electric cooker.',
    safetyNote:
      'Do not remove stove panels or touch wiring. Stop using it if you notice smoke, sparks, a burning smell, or repeated breaker trips.',
  },
  {
    title: 'Light Switch',
    icon: '💡',
    subtitle: 'Basic checks for a household wall light switch.',
    safetyNote:
      'Never remove the switch cover or touch wiring. If the switch is hot, buzzing, cracked, or sparking, keep clear and contact an electrician.',
  },
  {
    title: 'Power Adapter',
    icon: '🔌',
    subtitle: 'Check a household device adapter and its connection.',
    safetyNote:
      'Do not open an adapter or use damaged, hot, wet, or sparking equipment. Unplug it by gripping the plug, not the cable.',
  },
  {
    title: 'Basic Water and Plumbing',
    icon: '🚰',
    subtitle: 'Low-risk checks for a small tap or water leak.',
    safetyNote:
      'Keep away from water near electrical equipment. For a major leak or water you cannot safely contain, move away and contact a plumber.',
  },
];
