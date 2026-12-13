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
    id: 'electric-stove-problem',
    title: 'Electric stove problem',
    category: 'Electric stove-related problems',
    categoryIcon: '⚡',
    summary: 'Record what you notice and know when to stop using it.',
    problemDescription:
      'An electric stove may heat inconsistently, fail to respond to a control, or show a warning. These observations do not identify the cause.',
    symptoms: [
      'A burner or control does not behave as expected.',
      'The stove displays a warning or makes an unusual sound.',
      'You notice unusual heat, smoke, sparks, or a burning smell.',
    ],
    possibleCauses: [
      'A control setting or appliance condition may need checking.',
      'A component or electrical supply issue may need professional assessment.',
      'The appliance may have a fault that cannot be safely assessed by observation alone.',
    ],
    safeInitialActions: [
      'Stop using the stove if you notice smoke, sparks, a burning smell, or visible damage.',
      'From a safe distance, note which control is affected and any displayed warning.',
      'Do not open the appliance, touch wiring, or attempt electrical tests.',
    ],
    hazardWarning:
      'Electric stoves involve hazardous electrical components. Do not dismantle the appliance or attempt electrical repairs. If there is smoke or fire, move away and contact local emergency services; otherwise arrange a qualified technician.',
    whenToContactProfessional: [
      'The stove continues to malfunction or displays a warning.',
      'You notice sparks, smoke, a burning smell, unusual heat, or visible damage.',
      'The appliance would need to be opened, moved, or electrically tested.',
    ],
    relatedServices: [
      'Qualified stove assessment',
      'Electrical safety inspection',
      'Appliance service assessment',
    ],
  },
  {
    id: 'light-switch-problem',
    title: 'Light switch problem',
    category: 'Light switch problems',
    categoryIcon: '💡',
    summary: 'Notice switch warning signs without opening the switch.',
    problemDescription:
      'A light switch may fail to operate a light as expected, feel unusual, or make a sound. These signs need professional assessment rather than do-it-yourself electrical work.',
    symptoms: [
      'A light flickers or does not respond consistently.',
      'The switch feels unusually warm or makes a buzzing sound.',
      'You notice sparks, smoke, or visible damage.',
    ],
    possibleCauses: [
      'The bulb or light fitting may have an issue.',
      'The switch or its electrical connection may need professional assessment.',
      'Another electrical fault may be affecting the circuit.',
    ],
    safeInitialActions: [
      'Stop using the switch if it is hot, sparking, buzzing, or visibly damaged.',
      'Note when the problem occurs and which light is affected.',
      'Do not remove the switch cover, touch wiring, or attempt electrical tests.',
    ],
    hazardWarning:
      'Switches and wiring can cause electric shock or fire. Do not open the switch or attempt wiring repairs. If there is smoke or fire, move away and contact local emergency services; otherwise contact a qualified electrician.',
    whenToContactProfessional: [
      'The switch does not work reliably or the light continues to flicker.',
      'The switch feels warm, makes noise, sparks, or is damaged.',
      'Any inspection would require opening the switch or handling wiring.',
    ],
    relatedServices: [
      'Qualified electrician assessment',
      'Light switch inspection',
      'Electrical safety inspection',
    ],
  },
  {
    id: 'power-adapter-problem',
    title: 'Power adapter problem',
    category: 'Power adapter problems',
    categoryIcon: '🔌',
    summary: 'Identify warning signs without opening or repairing the adapter.',
    problemDescription:
      'A power adapter may fail to power a device, work intermittently, or show signs of damage. The cause cannot be confirmed safely by opening the adapter.',
    symptoms: [
      'A device does not charge or loses power intermittently.',
      'The adapter or cable is unusually hot or visibly damaged.',
      'You notice sparks, a burning smell, or a damaged plug.',
    ],
    possibleCauses: [
      'The adapter or cable may be damaged or incompatible.',
      'The device or its charging connection may need assessment.',
      'A fault in the power source or adapter may require professional attention.',
    ],
    safeInitialActions: [
      'Do not use an adapter that is hot, wet, damaged, sparking, or smells burnt.',
      'Note the device model and any visible adapter label information.',
      'Do not open, splice, or attempt to repair the adapter.',
    ],
    hazardWarning:
      'Adapters connect to mains electricity and may cause shock or fire. Never open or repair an adapter. If there is smoke or fire, move away and contact local emergency services; if it appears unsafe, arrange assessment by a qualified technician.',
    whenToContactProfessional: [
      'The problem continues with an undamaged, compatible adapter.',
      'The adapter or cable is hot, damaged, wet, sparking, or smells burnt.',
      'The device or adapter needs inspection or repair.',
    ],
    relatedServices: [
      'Qualified adapter assessment',
      'Device charging inspection',
      'Electrical safety inspection',
    ],
  },
  {
    id: 'basic-plumbing-water-problem',
    title: 'Basic plumbing and water-related problem',
    category: 'Basic plumbing and water-related problems',
    categoryIcon: '🚰',
    summary: 'Observe common water issues and keep the area safe.',
    problemDescription:
      'A dripping tap, slow flow, or small visible leak may need attention. General observations cannot confirm the source or severity of a plumbing issue.',
    symptoms: [
      'A tap continues to drip or water flow changes.',
      'You notice a small damp area around a fixture.',
      'A leak returns or becomes more noticeable.',
    ],
    possibleCauses: [
      'A fixture or connection may need assessment.',
      'Water pressure or an obstruction may be contributing.',
      'The source may be hidden and require a plumber to inspect.',
    ],
    safeInitialActions: [
      'Keep belongings away from the affected area if it is safe to do so.',
      'Observe the issue and take a photo from a dry, safe position.',
      'Do not touch electrical equipment or outlets near water.',
    ],
    hazardWarning:
      'If water is near electrical equipment, do not touch the water or equipment; move away and seek qualified help. For a major leak, gas smell, or immediate danger, move to safety and contact a qualified professional or local emergency service.',
    whenToContactProfessional: [
      'A leak is persistent, worsening, or affecting walls, floors, or cabinets.',
      'Water is near electrical equipment or the area cannot be kept safe.',
      'You suspect a gas-related issue or cannot identify the source safely.',
    ],
    relatedServices: [
      'Qualified plumbing assessment',
      'Leak inspection',
      'Tap and fixture assessment',
    ],
  },
];
