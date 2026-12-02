export type RepairGuide = {
  id: string;
  title: string;
  category: string;
  categoryIcon: string;
  summary: string;
  problemDescription: string;
  symptoms: string[];
  possibleCauses: string[];
  safeInitialActions: string[];
  hazardWarning: string;
  whenToContactProfessional: string[];
  relatedServices: string[];
};

export const repairGuides: RepairGuide[] = [
  {
    id: 'refrigerator-not-cooling',
    title: 'Refrigerator not cooling',
    category: 'Home Appliances',
    categoryIcon: '🧺',
    summary: 'Understand common signs and safe next steps.',
    problemDescription:
      'A refrigerator may not be keeping food consistently cool or may show a temperature alert.',
    symptoms: [
      'Food feels warmer than usual.',
      'A temperature warning appears on the display.',
      'Cooling performance changes or the appliance makes an unusual sound.',
    ],
    possibleCauses: [
      'The door may not be closing fully.',
      'Airflow around the appliance may be restricted.',
      'A component may need professional assessment.',
    ],
    safeInitialActions: [
      'Move perishable food to safe cold storage.',
      'Write down the model number and any displayed warning code.',
      'Keep the surrounding area clear if this can be done without moving the appliance.',
    ],
    hazardWarning:
      'If you notice smoke, a burning smell, sparks, a hot cord or unusual heat, keep clear and contact a qualified appliance technician. Do not open panels or touch wiring.',
    whenToContactProfessional: [
      'Cooling does not return or the temperature continues to fluctuate.',
      'You notice a warning sign such as smoke, sparks, burning smell or unusual heat.',
      'The appliance needs to be moved, opened or assessed while under warranty.',
    ],
    relatedServices: [
      'Appliance diagnosis',
      'Refrigerator service',
      'Food-safe appliance assessment',
    ],
  },
  {
    id: 'computer-running-slowly',
    title: 'Computer running slowly',
    category: 'Computer & IT',
    categoryIcon: '💻',
    summary: 'Review common performance causes and low-risk checks.',
    problemDescription:
      'A computer may take longer than usual to start, open applications or complete everyday tasks.',
    symptoms: [
      'Applications respond slowly or stop responding.',
      'Startup takes longer than usual.',
      'The system displays repeated errors or freezes.',
    ],
    possibleCauses: [
      'Many applications may be running at the same time.',
      'The device may have limited free storage or pending software updates.',
      'A software or hardware issue may need further diagnosis.',
    ],
    safeInitialActions: [
      'Save open work and note when the slowdown began.',
      'If there are no signs of overheating or battery damage, restart using the normal system menu.',
      'Back up important files if the device is operating normally enough to do so.',
    ],
    hazardWarning:
      'If there is liquid damage, smoke, a burning smell, unusual heat or a swollen battery, stop using the computer and contact a qualified technician. Do not open the power supply or handle a damaged battery.',
    whenToContactProfessional: [
      'The computer repeatedly freezes, fails to start or shows recurring errors.',
      'Important files may be at risk or the device has physical damage.',
      'There are signs of overheating, liquid damage or battery swelling.',
    ],
    relatedServices: [
      'Computer diagnostics',
      'Software support',
      'Data recovery assessment',
    ],
  },
  {
    id: 'persistent-tap-leak',
    title: 'Persistent tap leak',
    category: 'Plumbing',
    categoryIcon: '🚰',
    summary: 'Learn what to observe and when a plumber should assess it.',
    problemDescription:
      'A tap that continues to drip or leak may waste water and can indicate a part or connection needs attention.',
    symptoms: [
      'Water continues to drip when the tap is off.',
      'Dampness appears around the tap or nearby surface.',
      'The leak returns or becomes more noticeable over time.',
    ],
    possibleCauses: [
      'An internal seal may be worn.',
      'A connection may need inspection.',
      'Water pressure or another plumbing issue may be contributing.',
    ],
    safeInitialActions: [
      'Note when the leak occurs and take a photo from a safe, dry position.',
      'Keep belongings away from the affected area if it is safe to do so.',
      'Avoid touching electrical devices or outlets near water.',
    ],
    hazardWarning:
      'For a major leak, water near electrical equipment, or any gas smell, move away and contact a qualified professional or local emergency service. Do not investigate gas lines or attempt hazardous repairs.',
    whenToContactProfessional: [
      'The leak is persistent, worsening or affecting walls, floors or cabinets.',
      'Water is near electrical equipment or the area cannot be kept safe.',
      'You suspect a gas-related issue or are unsure what is causing the problem.',
    ],
    relatedServices: [
      'Licensed plumbing assessment',
      'Leak inspection',
      'Fixture service',
    ],
  },
  {
    id: 'phone-wont-charge',
    title: 'Phone will not charge',
    category: 'Electronics',
    categoryIcon: '📱',
    summary: 'Identify useful observations without opening the device.',
    problemDescription:
      'A phone may not show a charging indicator or may charge inconsistently when connected to power.',
    symptoms: [
      'The battery level does not increase.',
      'Charging starts and stops unexpectedly.',
      'The phone displays a charging or accessory warning.',
    ],
    possibleCauses: [
      'The charger or cable may be incompatible or damaged.',
      'The charging port may need professional cleaning or assessment.',
      'The battery or another internal component may need service.',
    ],
    safeInitialActions: [
      'Check the exterior charger and cable for visible damage without using damaged equipment.',
      'Note any on-screen message and the phone model.',
      'Consult the manufacturer’s support information for your model.',
    ],
    hazardWarning:
      'If the phone is swollen, unusually hot, smoking, wet or has a burning smell, stop using it and contact a qualified technician. Do not charge, open or press on a damaged battery.',
    whenToContactProfessional: [
      'The issue continues with compatible, undamaged charging accessories.',
      'The port or device has visible damage or liquid exposure.',
      'The battery is swollen, unusually hot or otherwise appears unsafe.',
    ],
    relatedServices: [
      'Phone diagnostics',
      'Charging-port assessment',
      'Battery service assessment',
    ],
  },
];
