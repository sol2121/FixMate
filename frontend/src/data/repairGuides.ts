export type RepairGuideStep = {
  title: string;
  instruction: string;
};

export type RepairGuideApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

export type AmharicRepairGuide = {
  category: string;
  title: string;
  summary: string;
  problemDescription: string;
  toolsPreparation: string[];
  steps: RepairGuideStep[];
  videoTitle: string;
  videoDescription: string;
  amharicVideoSearchUrl: string;
  englishVideoSearchUrl: string;
  hazardWarning: string;
  whenToContactProfessional: string[];
};

export type RepairGuide = {
  id: string;
  approvalStatus: RepairGuideApprovalStatus;
  title: string;
  category: string;
  categoryIcon: string;
  summary: string;
  problemDescription: string;
  searchKeywords: string[];
  heroPhotoUri: string;
  heroPhotoAltText: string;
  photoCredit: string;
  photoSourceUrl: string;
  toolsPreparation: string[];
  steps: RepairGuideStep[];
  videoTitle: string;
  videoDescription: string;
  amharicVideoSearchUrl: string;
  englishVideoSearchUrl: string;
  amharic: AmharicRepairGuide;
  hazardWarning: string;
  whenToContactProfessional: string[];
};

export const repairGuides: RepairGuide[] = [
  {
    id: 'electric-stove-basic-checks',
    approvalStatus: 'Approved',
    title: 'Electric stove: safe first checks',
    category: 'Electric Stove',
    categoryIcon: '🍳',
    summary: 'Check the controls and surrounding area without opening the stove.',
    problemDescription:
      'Use these non-invasive checks if an electric stove is not heating as expected. They do not diagnose or repair internal electrical faults.',
    searchKeywords: [
      'stove',
      'electric cooker',
      'range',
      'burner',
      'hotplate',
      'not heating',
      'oven',
      'cooker',
    ],
    heroPhotoUri:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Electric_stove.jpg/960px-Electric_stove.jpg',
    heroPhotoAltText: 'An electric stove viewed from above',
    photoCredit: 'Photo: Kristofer2, CC BY-SA 3.0, via Wikimedia Commons',
    photoSourceUrl:
      'https://commons.wikimedia.org/wiki/File:Electric_stove.jpg',
    toolsPreparation: [
      'No tools are needed. Keep the appliance manual and model information nearby.',
      'Wait until the stove and cookware are completely cool before checking anything.',
    ],
    steps: [
      {
        title: 'Turn the controls off',
        instruction:
          'Set every burner and oven control to Off. If there is smoke, sparks, an unexpected flame, or a burning smell, do not approach or touch the stove; move away and get emergency help.',
      },
      {
        title: 'Check the display and manual',
        instruction:
          'From a safe distance, note any error code or indicator light. Look up that exact message in the appliance manual. Do not pull the stove out, remove a panel, or touch its cord.',
      },
      {
        title: 'Check for a wider power interruption',
        instruction:
          'If the stove display is dark, use normal switches to see whether nearby lights also have power. If several appliances or lights are off, treat it as a household supply issue and contact a qualified electrician. Do not open the stove or reset breakers as part of this guide.',
      },
    ],
    videoTitle: 'Electric stove: safe external checks',
    videoDescription:
      'Search YouTube for general checks and safety guidance. Search results are not reviewed or verified by Fix-Mate.',
    amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('የኤሌክትሪክ ምድጃ አይሞቅም ደህንነቱን የጠበቀ ምርመራ')}`,
    englishVideoSearchUrl:
      'https://www.youtube.com/results?search_query=electric+stove+safe+external+checks',
    amharic: {
      category: 'የኤሌክትሪክ ምድጃ',
      title: 'የኤሌክትሪክ ምድጃ፦ ደህንነቱን የጠበቁ የመጀመሪያ ምርመራዎች',
      summary: 'ምድጃውን ሳይከፍቱ መቆጣጠሪያዎቹንና አካባቢውን ይመርምሩ።',
      problemDescription:
        'የኤሌክትሪክ ምድጃ እንደሚጠበቀው ካልሞቀ እነዚህን ከውጭ ብቻ የሚደረጉ ምርመራዎች ይጠቀሙ። የውስጥ የኤሌክትሪክ ችግርን አይመረምሩም ወይም አያስተካክሉም።',
      toolsPreparation: [
        'መሣሪያ አያስፈልግም። የመሣሪያውን መመሪያና የሞዴል መረጃ ያዘጋጁ።',
        'ምንም ነገር ከመፈተሽዎ በፊት ምድጃውና ድስቶቹ ሙሉ በሙሉ እስኪቀዘቅዙ ይጠብቁ።',
      ],
      steps: [
        {
          title: 'መቆጣጠሪያዎቹን ያጥፉ',
          instruction:
            'ሁሉንም የማብሰያ ክፍሎችና የምድጃ መቆጣጠሪያዎችን ወደ ጠፍቷል (Off) ያድርጉ። ጭስ፣ ብልጭታ፣ ያልተጠበቀ እሳት ወይም የተቃጠለ ሽታ ካለ ወደ ምድጃው አይቅረቡ ወይም አይንኩት፤ ይራቁና የአደጋ ጊዜ እርዳታ ያግኙ።',
        },
        {
          title: 'ማሳያውንና መመሪያውን ይመልከቱ',
          instruction:
            'ከደህንነት ርቀት ላይ የስህተት ኮድ ወይም የማሳያ መብራት ካለ ይመዝግቡ። ያንን መልዕክት በመሣሪያው መመሪያ ውስጥ ይፈልጉ። ምድጃውን ከቦታው አያንቀሳቅሱ፣ ሽፋን አያንሱ ወይም ገመዱን አይንኩ።',
        },
        {
          title: 'ሌላ የኃይል መቋረጥ እንዳለ ይመልከቱ',
          instruction:
            'የምድጃው ማሳያ ካልበራ፣ በመደበኛ የመብራት ማብሪያዎች አቅራቢያ ያሉ መብራቶችም ኃይል እንዳላቸው ይመልከቱ። ብዙ መሣሪያዎች ወይም መብራቶች ካልሠሩ፣ የቤቱ የኃይል ችግር እንደሆነ በመቁጠር ብቁ የኤሌክትሪክ ባለሙያ ያግኙ። ምድጃውን አይክፈቱ ወይም ብሬከሩን አይንኩ።',
        },
      ],
      videoTitle: 'የማይሞቅ የኤሌክትሪክ ምድጃ ደህንነት በአማርኛ የቪዲዮ ፍለጋ',
      videoDescription:
        'በመጀመሪያ በአማርኛ የተደረጉ የYouTube ፍለጋ ውጤቶችን ይመልከቱ። ውጤቶቹ በFix-Mate አልተገመገሙም፤ የደህንነት መመሪያዎቹን ይከተሉ።',
      amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('የኤሌክትሪክ ምድጃ አይሞቅም ደህንነቱን የጠበቀ ምርመራ')}`,
      englishVideoSearchUrl:
        'https://www.youtube.com/results?search_query=electric+stove+safe+external+checks',
      hazardWarning:
        'ምድጃውን አይክፈቱ፣ ከቦታው አያንቀሳቅሱት፣ የማብሰያ ክፍል አያንሱ ወይም ሽቦ አይንኩ። የተቃጠለ ሽታ፣ ጭስ፣ ብልጭታ፣ ያልተለመደ ሙቀት፣ የተበላሸ ገመድ ወይም ተደጋጋሚ የኃይል መቋረጥ ካለ አጠቃቀሙን ያቁሙና ብቁ የመሣሪያ ጠጋኝ ወይም የኤሌክትሪክ ባለሙያ ያግኙ።',
      whenToContactProfessional: [
        'ከእነዚህ ከውጭ ምርመራዎች በኋላም ምድጃው ካልሠራ።',
        'የኤሌክትሪክ ኃይል ደግሞ ከተቋረጠ ወይም ጭስ፣ ብልጭታ፣ የተቃጠለ ሽታ ወይም ያልተለመደ ሙቀት ካስተዋሉ።',
        'ምድጃውን ለማንቀሳቀስ፣ ሽፋን ለማንሳት ወይም ሽቦ ለመንካት ካስፈለገ።',
      ],
    },
    hazardWarning:
      'Do not open the stove, pull it out, remove a burner, or handle wiring. If you notice a burning smell, smoke, sparks, unusual heat, a damaged cord, or a breaker that trips repeatedly, stop using it and contact a qualified appliance technician or electrician.',
    whenToContactProfessional: [
      'The stove still does not work after these external checks.',
      'A breaker trips again, or you notice smoke, sparks, burning smells, or unusual heat.',
      'Any repair would require moving the stove, opening a cover, or touching wiring.',
    ],
  },
  {
    id: 'light-switch-basic-checks',
    approvalStatus: 'Approved',
    title: 'Light switch: safe first checks',
    category: 'Light Switch',
    categoryIcon: '💡',
    summary: 'Narrow down a light issue without removing the switch plate.',
    problemDescription:
      'A light that does not turn on may have a bulb issue or a supply interruption. These checks stay outside the switch and fixture.',
    searchKeywords: [
      'switch',
      'light',
      'lamp',
      'bulb',
      'wall switch',
      'lighting',
      'flickering',
      'no power',
    ],
    heroPhotoUri:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Rocker_light_switch.jpg/960px-Rocker_light_switch.jpg',
    heroPhotoAltText: 'A rocker-style household light switch',
    photoCredit: 'Photo: DemonDays64, CC BY-SA 4.0, via Wikimedia Commons',
    photoSourceUrl:
      'https://commons.wikimedia.org/wiki/File:Rocker_light_switch.jpg',
    toolsPreparation: [
      'If a bulb needs changing, use only a compatible replacement bulb.',
      'Do not bring tools to the switch or remove its cover.',
    ],
    steps: [
      {
        title: 'Look for warning signs',
        instruction:
          'Look at the switch and faceplate only; do not press a switch that feels loose. If it is hot, cracked, buzzing, loose, or sparking, do not touch it or keep testing it—move away and contact an electrician.',
      },
      {
        title: 'See whether other lights are affected',
        instruction:
          'Use another light’s normal switch to see whether it also fails. If several lights are out, or you notice a burning smell or repeated breaker trip, stop checking and contact an electrician.',
      },
      {
        title: 'Check the bulb only if it is safe',
        instruction:
          'Turn the light off and let the bulb cool fully. Only if you can reach it while standing securely on the floor and the fitting is undamaged, replace it with a bulb of the type and rating specified by the fixture maker. Do not touch the socket or wiring.',
      },
    ],
    videoTitle: 'Light switch: safe external checks',
    videoDescription:
      'Search YouTube for basic light checks and electrical safety guidance. Search results are not reviewed or verified by Fix-Mate.',
    amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('የመብራት ማብሪያ አይሰራም አምፖል በደህና መቀየር')}`,
    englishVideoSearchUrl:
      'https://www.youtube.com/results?search_query=light+switch+safe+external+checks+electrician',
    amharic: {
      category: 'የመብራት ማብሪያ',
      title: 'የመብራት ማብሪያ፦ ደህንነቱን የጠበቁ የመጀመሪያ ምርመራዎች',
      summary: 'የማብሪያውን ሽፋን ሳያነሱ የመብራት ችግርን ይመርምሩ።',
      problemDescription:
        'የማይበራ መብራት የአምፖል ወይም የኃይል አቅርቦት ችግር ሊኖረው ይችላል። እነዚህ ምርመራዎች ከማብሪያውና ከመብራት መያዣው ውጭ ብቻ ይደረጋሉ።',
      toolsPreparation: [
        'አምፖል መቀየር ካስፈለገ ተስማሚ የሆነ አዲስ አምፖል ብቻ ይጠቀሙ።',
        'ወደ ማብሪያው መሣሪያ አያቅርቡ፤ ሽፋኑንም አያንሱ።',
      ],
      steps: [
        {
          title: 'የአደጋ ምልክቶችን ይመልከቱ',
          instruction:
            'ማብሪያውንና ሽፋኑን ከውጭ ብቻ ይመልከቱ፤ የተላላ የሚመስል ማብሪያ አይጫኑ። ሞቃት፣ የተሰነጠቀ፣ የሚጮህ፣ የሚንቀሳቀስ ወይም ብልጭታ ያለው ከሆነ አይንኩት ወይም መሞከርዎን አይቀጥሉ፤ ይራቁና የኤሌክትሪክ ባለሙያ ያግኙ።',
        },
        {
          title: 'ሌሎች መብራቶችም ተጎድተው እንደሆነ ይመልከቱ',
          instruction:
            'በቤቱ ውስጥ ያለ ሌላ መብራት በመደበኛ ማብሪያው ይሞክሩ። ብዙ መብራቶች ካልበሩ፣ የተቃጠለ ሽታ ካለ ወይም የኤሌክትሪክ ማቋረጫ ተደጋግሞ ከተቋረጠ ምርመራውን ያቁሙና ባለሙያ ያግኙ።',
        },
        {
          title: 'ደህንነቱ ከተጠበቀ አምፖሉን ይመልከቱ',
          instruction:
            'መብራቱን ያጥፉና አምፖሉ ሙሉ በሙሉ እስኪቀዘቅዝ ይጠብቁ። በደህና ወለሉ ላይ ቆመው መድረስ ከቻሉና መያዣው ያልተበላሸ ከሆነ ብቻ፣ በመብራቱ አምራች መመሪያ የተገለጸውን ዓይነትና ኃይል ያለው አምፖል ይተኩ። ሶኬቱን ወይም ሽቦውን አይንኩ።',
        },
      ],
      videoTitle: 'ስለማይሠራ የመብራት ማብሪያና አምፖል ደህንነት በአማርኛ የቪዲዮ ፍለጋ',
      videoDescription:
        'በመጀመሪያ በአማርኛ የተደረጉ የYouTube ፍለጋ ውጤቶችን ይመልከቱ። ውጤቶቹ በFix-Mate አልተገመገሙም፤ የማብሪያውን ሽፋን ማንሳት የሚያሳይ ማንኛውንም መመሪያ አይከተሉ።',
      amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('የመብራት ማብሪያ አይሰራም አምፖል በደህና መቀየር')}`,
      englishVideoSearchUrl:
        'https://www.youtube.com/results?search_query=light+switch+safe+external+checks+electrician',
      hazardWarning:
        'የማብሪያውን ሽፋን አያንሱ፣ ሽቦዎችን አይንኩ፣ ወይም ማብሪያውን ለመቀየር አይሞክሩ። ሙቀት፣ ድምፅ፣ የተቃጠለ ሽታ፣ ብልጭታ ወይም ተደጋጋሚ የኃይል መቋረጥ ካለ ይራቁና ብቁ የኤሌክትሪክ ባለሙያ ያግኙ።',
      whenToContactProfessional: [
        'አምፖሉን በደህና ከቀየሩ በኋላም መብራቱ ካልበራ።',
        'ማብሪያው ወይም መያዣው ከተበላሸ፣ ከሞቀ፣ ድምፅ ካለው ወይም ብልጭታ ካሳየ።',
        'ለመቀጠል ማብሪያውን፣ መያዣውን ወይም የኤሌክትሪክ ሰሌዳውን መክፈት ካስፈለገ።',
      ],
    },
    hazardWarning:
      'Never remove the faceplate, touch wires, or attempt to replace the switch. If there is heat, buzzing, a burning smell, sparks, or a repeated breaker trip, stop and contact a qualified electrician.',
    whenToContactProfessional: [
      'A safe bulb change does not restore the light.',
      'The switch or fixture is damaged, hot, buzzing, or sparking.',
      'You would need to open the switch, fixture, or breaker panel to continue.',
    ],
  },
  {
    id: 'power-adapter-basic-checks',
    approvalStatus: 'Approved',
    title: 'Power adapter: safe first checks',
    category: 'Power Adapter',
    categoryIcon: '🔌',
    summary: 'Check the outlet and adapter condition without opening anything.',
    problemDescription:
      'A device that will not power or charge may have an outlet, cable, or adapter issue. These steps do not test or repair internal electronics.',
    searchKeywords: [
      'adapter',
      'power supply',
      'charger',
      'plug',
      'charging',
      'not charging',
      'cable',
      'socket',
    ],
    heroPhotoUri:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/LG_FAST_CHARGER_%28AC_ADAPTER%29_LP90DGC20H-WW.jpg/960px-LG_FAST_CHARGER_%28AC_ADAPTER%29_LP90DGC20H-WW.jpg',
    heroPhotoAltText: 'A power adapter viewed from the outside',
    photoCredit: 'Photo: Dinkun Chen, CC BY-SA 4.0, via Wikimedia Commons',
    photoSourceUrl:
      'https://commons.wikimedia.org/wiki/File:LG_FAST_CHARGER_(AC_ADAPTER)_LP90DGC20H-WW.jpg',
    toolsPreparation: [
      'Have the device manual or adapter label available to check compatibility.',
      'Use a known-good spare adapter only if it is explicitly compatible with the device.',
    ],
    steps: [
      {
        title: 'Disconnect and inspect from the outside',
        instruction:
          'Switch off the device if safe. If the adapter, plug, or outlet is hot, wet, cracked, smoking, or sparking, do not touch or unplug it; move away and get qualified help. Otherwise, unplug by holding the plug body, not the cable, then look for visible damage.',
      },
      {
        title: 'Check the outlet safely',
        instruction:
          'If the outlet is dry and undamaged, check whether another ordinary device works there. Do not test an outlet that is loose, hot, wet, or sparking.',
      },
      {
        title: 'Confirm the adapter is the right type',
        instruction:
          'Compare the adapter label with the device maker’s instructions. Use only the original or a replacement explicitly specified as compatible by the manufacturer. Never force a connector or use an adapter with a different rating.',
      },
    ],
    videoTitle: 'Power adapter: safe external checks',
    videoDescription:
      'Search YouTube for safe checks of a power adapter and its connection. Search results are not reviewed or verified by Fix-Mate.',
    amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('የኃይል አስማሚ መሣሪያ አይሞላም የቻርጀር ደህንነት ምርመራ')}`,
    englishVideoSearchUrl:
      'https://www.youtube.com/results?search_query=power+adapter+charger+safe+external+checks',
    amharic: {
      category: 'የኃይል አስማሚ',
      title: 'የኃይል አስማሚ፦ ደህንነቱን የጠበቁ የመጀመሪያ ምርመራዎች',
      summary: 'አስማሚውን ሳይከፍቱ ሶኬቱንና የአስማሚውን ሁኔታ ይመልከቱ።',
      problemDescription:
        'መሣሪያ ኃይል ካልተቀበለ ወይም ካልሞላ፣ የሶኬት፣ የገመድ ወይም የአስማሚ ችግር ሊሆን ይችላል። እነዚህ ደረጃዎች የውስጥ ኤሌክትሮኒክስን አይፈትሹም ወይም አያስተካክሉም።',
      toolsPreparation: [
        'ተስማሚነቱን ለማረጋገጥ የመሣሪያውን መመሪያ ወይም የአስማሚውን መለያ ያዘጋጁ።',
        'በግልጽ ሁኔታ ከመሣሪያው ጋር ተስማሚ መሆኑ የተረጋገጠ ከሆነ ብቻ የማይበላሽ ተተኪ አስማሚ ይጠቀሙ።',
      ],
      steps: [
        {
          title: 'ከኃይል ነቅለው ከውጭ ይመርምሩ',
          instruction:
            'ደህንነቱ ከተጠበቀ መሣሪያውን ያጥፉ። አስማሚው፣ መሰኪያው ወይም ሶኬቱ ሞቃት፣ እርጥብ፣ የተሰነጠቀ፣ ጭስ የሚያወጣ ወይም ብልጭታ ያለው ከሆነ አይንኩት ወይም አይንቀሉት፤ ይራቁና ብቁ እርዳታ ያግኙ። አደጋ ከሌለ መሰኪያውን በራሱ ይዘው ይንቀሉት፣ ገመዱን አይጎትቱ፤ ከዚያም ውጫዊ ጉዳት እንዳለ ይመልከቱ።',
        },
        {
          title: 'ሶኬቱን በደህና ይመልከቱ',
          instruction:
            'ሶኬቱ ደረቅና ያልተበላሸ ከሆነ፣ ሌላ መደበኛ መሣሪያ በዚያ እንደሚሠራ ይፈትሹ። የተላላ፣ ሞቃት፣ እርጥብ ወይም ብልጭታ ያለውን ሶኬት አይፈትሹ።',
        },
        {
          title: 'አስማሚው ተስማሚ መሆኑን ያረጋግጡ',
          instruction:
            'የአስማሚውን መለያ ከመሣሪያው አምራች መመሪያ ጋር ያነጻጽሩ። አምራቹ በግልጽ የፈቀደውን ኦሪጅናል ወይም ተተኪ ብቻ ይጠቀሙ። ማገናኛን በግድ አያስገቡ ወይም የተለየ መጠን ያለው አስማሚ አይጠቀሙ።',
        },
      ],
      videoTitle: 'የማይሞላ መሣሪያና የኃይል አስማሚ ደህንነት በአማርኛ የቪዲዮ ፍለጋ',
      videoDescription:
        'በመጀመሪያ በአማርኛ የተደረጉ የYouTube ፍለጋ ውጤቶችን ይመልከቱ። ውጤቶቹ በFix-Mate አልተገመገሙም፤ አስማሚውን ለመክፈት የሚመክር መመሪያ አይከተሉ።',
      amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('የኃይል አስማሚ መሣሪያ አይሞላም የቻርጀር ደህንነት ምርመራ')}`,
      englishVideoSearchUrl:
        'https://www.youtube.com/results?search_query=power+adapter+charger+safe+external+checks',
      hazardWarning:
        'አስማሚውን አይክፈቱ ወይም ለመጠገን አይሞክሩ። ከተበላሸ፣ ከሞቀ፣ ከተረጠበ፣ ድምፅ ካለው፣ ጭስ ካወጣ ወይም ብልጭታ ካሳየ ወዲያውኑ አጠቃቀሙን ያቁሙ። እጆችዎ እርጥብ ሲሆኑ መሰኪያ ወይም ሶኬት አይንኩ።',
      whenToContactProfessional: [
        'ተስማሚና ያልተበላሸ አስማሚ ከተጠቀሙ በኋላም መሣሪያው ኃይል ካልተቀበለ።',
        'አስማሚው፣ ገመዱ፣ መሰኪያው ወይም ሶኬቱ ከተበላሸ ወይም ከሞቀ።',
        'የመሣሪያው ባትሪ ካበጠ፣ ፈሳሽ ካፈሰሰ ወይም ያልተለመደ ሙቀት ካሳየ።',
      ],
    },
    hazardWarning:
      'Do not open or repair an adapter. Stop using it immediately if it is damaged, unusually hot, wet, buzzing, smoking, or sparking. Do not touch a plug or outlet with wet hands.',
    whenToContactProfessional: [
      'The device still does not power with a compatible, undamaged adapter.',
      'The adapter, cable, plug, or outlet is damaged or unusually hot.',
      'A device battery is swollen, leaking, or producing unusual heat.',
    ],
  },
  {
    id: 'basic-water-plumbing-checks',
    approvalStatus: 'Approved',
    title: 'Basic water and plumbing: small leak checks',
    category: 'Basic Water and Plumbing',
    categoryIcon: '🚰',
    summary: 'Observe a small leak and limit water safely while you get help.',
    problemDescription:
      'A slow drip or small visible leak can be documented and contained temporarily, but hidden or worsening leaks need professional assessment.',
    searchKeywords: [
      'water',
      'plumbing',
      'tap',
      'faucet',
      'leak',
      'drip',
      'pipe',
      'drain',
      'sink',
    ],
    heroPhotoUri:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Toilet_hand_wash_porcelain_basin_sink_and_faucet_tap_in_a_bathroom_in_a_small_hotel_in_Tysnes%2C_Hordaland%2C_Norway_2018-03-18_F.jpg/960px-Toilet_hand_wash_porcelain_basin_sink_and_faucet_tap_in_a_bathroom_in_a_small_hotel_in_Tysnes%2C_Hordaland%2C_Norway_2018-03-18_F.jpg',
    heroPhotoAltText: 'A bathroom basin, sink, and faucet tap',
    photoCredit: 'Photo: Wolfmann, CC BY-SA 4.0, via Wikimedia Commons',
    photoSourceUrl:
      'https://commons.wikimedia.org/wiki/File:Toilet_hand_wash_porcelain_basin_sink_and_faucet_tap_in_a_bathroom_in_a_small_hotel_in_Tysnes,_Hordaland,_Norway_2018-03-18_F.jpg',
    toolsPreparation: [
      'Keep a towel and small bucket nearby for a minor drip.',
      'Use your phone to note the leak location or take a photo from a dry, safe spot.',
    ],
    steps: [
      {
        title: 'Check the area before approaching',
        instruction:
          'Look for water near outlets, appliances, or electrical cords before approaching. If water is near electricity, do not enter the wet area or touch the water or equipment; keep others away and call for qualified help.',
      },
      {
        title: 'Document where and when it leaks',
        instruction:
          'From a dry position, note where the water first appears and whether the drip happens when the tap is running or off. Take a photo only if you can do so without reaching through water or moving appliances or stored items.',
      },
      {
        title: 'Contain only a small, accessible drip',
        instruction:
          'Place a towel or bucket under a minor drip if the floor is dry and safe. If you already know the nearby shutoff valve and can reach it safely, close it gently; do not force a stuck valve.',
      },
    ],
    videoTitle: 'Small plumbing leak: safe first steps',
    videoDescription:
      'Search YouTube for first steps for a small tap leak. Search results are not reviewed or verified by Fix-Mate.',
    amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('ቧንቧ ትንሽ የውሃ ፍሳሽ በደህና መመርመር የመዝጊያ ቫልቭ')}`,
    englishVideoSearchUrl:
      'https://www.youtube.com/results?search_query=small+tap+leak+safe+first+steps+plumber',
    amharic: {
      category: 'መሠረታዊ የውሃና ቧንቧ ሥራ',
      title: 'መሠረታዊ የውሃና ቧንቧ ሥራ፦ ትንሽ ፍሳሽን በደህና መመርመር',
      summary: 'ትንሽ ፍሳሽን ይመልከቱና እርዳታ እስኪያገኙ ድረስ ውሃውን በደህና ይገድቡ።',
      problemDescription:
        'ዝግ ብሎ የሚንጠባጠብ ወይም በግልጽ የሚታይ ትንሽ ፍሳሽ ሊመዘገብና ለጊዜው ሊገደብ ይችላል። የተደበቀ ወይም እየባሰ የሚሄድ ፍሳሽ ግን ባለሙያ ማየት አለበት።',
      toolsPreparation: [
        'ለትንሽ ጠብታ ፎጣና ትንሽ ባልዲ ያዘጋጁ።',
        'ከደረቅና ደህንነቱ ከተጠበቀ ቦታ የፍሳሹን ቦታ ይመዝግቡ ወይም ፎቶ ያንሱ።',
      ],
      steps: [
        {
          title: 'ወደ ቦታው ከመቅረብዎ በፊት ይመልከቱ',
          instruction:
            'ከመቅረብዎ በፊት ውሃው ከሶኬት፣ ከመሣሪያ ወይም ከኤሌክትሪክ ገመድ አጠገብ እንዳለ ይመልከቱ። ውሃ ከኤሌክትሪክ አጠገብ ከሆነ ወደ እርጥብ ቦታው አይግቡ፣ ውሃውንም ሆነ መሣሪያውን አይንኩ፤ ሌሎችን ያርቁና ብቁ እርዳታ ያግኙ።',
        },
        {
          title: 'የሚፈስበትን ቦታና ጊዜ ይመዝግቡ',
          instruction:
            'ከደረቅ ቦታ ሆነው ውሃው መጀመሪያ የታየበትን ቦታና ቧንቧው ሲከፈት ወይም ሲዘጋ መፍሰሱን ይመዝግቡ። በውሃ ውስጥ ሳይደርሱ፣ መሣሪያዎችን ወይም የተቀመጡ ነገሮችን ሳያንቀሳቅሱ ማድረግ ከቻሉ ብቻ ፎቶ ያንሱ።',
        },
        {
          title: 'ትንሽና በቀላሉ የሚደረስ ጠብታን ብቻ ይገድቡ',
          instruction:
            'ወለሉ ደረቅና ደህንነቱ የተጠበቀ ከሆነ ከትንሽ ጠብታ በታች ፎጣ ወይም ባልዲ ያስቀምጡ። የቅርቡን የውሃ መዝጊያ ቫልቭ ቀድሞ ካወቁትና በደህና መድረስ ከቻሉ ቀስ ብለው ይዝጉት፤ የተጣበቀ ቫልቭ በግድ አያዙሩ።',
        },
      ],
      videoTitle: 'ስለ ትንሽ የቧንቧ ውሃ ፍሳሽና መዝጊያ ቫልቭ በአማርኛ የቪዲዮ ፍለጋ',
      videoDescription:
        'በመጀመሪያ በአማርኛ የተደረጉ የYouTube ፍለጋ ውጤቶችን ይመልከቱ። ውጤቶቹ በFix-Mate አልተገመገሙም፤ ውሃ ከኤሌክትሪክ አጠገብ ካለ ወደ ቦታው አይቅረቡ።',
      amharicVideoSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent('ቧንቧ ትንሽ የውሃ ፍሳሽ በደህና መመርመር የመዝጊያ ቫልቭ')}`,
      englishVideoSearchUrl:
        'https://www.youtube.com/results?search_query=small+tap+leak+safe+first+steps+plumber',
      hazardWarning:
        'ቧንቧዎች ላይ አትሥሩ፣ ጠንካራ የፍሳሽ ማጽጃ ኬሚካሎችን አትጠቀሙ፣ ወይም በኤሌክትሪክ አጠገብ ያለ ውሃ አትቅረቡ። ትልቅ ፍሳሽ፣ በፍጥነት የሚስፋፋ ውሃ፣ የቆሻሻ ውሃ ወይም የጋዝ ሽታ ካለ ይራቁና ብቁ ባለሙያ ወይም የአደጋ ጊዜ እርዳታ ያግኙ።',
      whenToContactProfessional: [
        'ፍሳሹ ከቀጠለ፣ ከባሰ ወይም ከግድግዳ፣ ከወለል በታች ወይም ከካቢኔ ውስጥ ከታየ።',
        'የውሃ መዝጊያውን በደህና መድረስ ወይም ውሃውን መገደብ ካልቻሉ።',
        'ውሃ ከኤሌክትሪክ መሣሪያ አጠገብ ከሆነ ወይም ጋዝ/ቆሻሻ ውሃ እንዳለ ከጠረጠሩ።',
      ],
    },
    hazardWarning:
      'Do not work on pipes, use harsh drain chemicals, or approach water near electricity. For a major leak, water spreading quickly, sewage, or a gas smell, move away and contact a qualified professional or local emergency service.',
    whenToContactProfessional: [
      'The leak continues, worsens, or appears behind a wall, under a floor, or inside a cabinet.',
      'You cannot safely reach a shutoff valve or contain the water.',
      'Water is near electrical equipment, or you suspect gas or sewage.',
    ],
  },
];

export function getApprovedRepairGuides(
  guides: readonly RepairGuide[],
): RepairGuide[] {
  return guides.filter((guide) => guide.approvalStatus === 'Approved');
}
