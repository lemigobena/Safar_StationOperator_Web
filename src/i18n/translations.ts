import type { Language } from '../types';

export interface Translations {
  portalTitle: string;
  stationName: string;
  roleLabel: string;
  signOut: string;
  nav: {
    dashboard: string;
    trips: string;
    ticketing: string;
    queue: string;
    drivers: string;
    settlements: string;
  };
  gateStatusTitle: string;
  gateStatusValue: string;
  login: {
    heroTitle: string;
    heroSubtitle: string;
    activeCorridors: string;
    stationCode: string;
    accessLabel: string;
    heading: string;
    subtitle: string;
    emailLabel: string;
    passwordLabel: string;
    signIn: string;
    staffOnly: string;
    version: string;
    footerLeft: string;
    footerRight: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    shiftLabel: string;
    departures: string;
    scheduledToday: string;
    pendingApprovals: string;
    awaitingApr: string;
    todaysRevenue: string;
    walkInSettled: string;
    tableTitle: string;
    tableSubtitle: string;
    aprCheck: string;
    walkIn: string;
  };
  trips: {
    title: string;
    subtitle: string;
    allTrips: string;
    pendingApr: string;
    approved: string;
    flagged: string;
    departed: string;
    allRoutes: string;
    searchPlaceholder: string;
    queueTitle: string;
    runApr: string;
    viewSlip: string;
    inspectIssue: string;
  };
  ticketing: {
    title: string;
    subtitle: string;
    activeTrip: string;
    free: string;
    locked: string;
    occupied: string;
    selected: string;
    frontCabin: string;
    aisle: string;
    checkoutTitle: string;
    checkoutSubtitle: string;
    passengerName: string;
    phoneNumber: string;
    selectedSeats: string;
    officialFare: string;
    paymentMethod: string;
    walkInCash: string;
    totalDue: string;
    confirmIssue: string;
  };
  drivers: {
    title: string;
    subtitle: string;
    formTitle: string;
    formSubtitle: string;
    verifyRegister: string;
    cannotSelfRegister: string;
    tableTitle: string;
    searchPlaceholder: string;
  };
  settlements: {
    title: string;
    subtitle: string;
    grossFares: string;
    commission: string;
    netPayouts: string;
    queueTitle: string;
    voucherTitle: string;
    printReceipt: string;
    settleNext: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  EN: {
    portalTitle: 'SAFAR • Station Operator — Mercato',
    stationName: 'Mercato Station',
    roleLabel: 'Mercato Lead',
    signOut: 'Sign out',
    nav: {
      dashboard: 'Dashboard',
      trips: 'Trips & APR',
      ticketing: 'Walk-in Seats',
      queue: 'Seat Queue',
      drivers: 'Driver NID',
      settlements: 'Settlements',
    },
    gateStatusTitle: 'Station Gate Status',
    gateStatusValue: 'Bay 1–12 Operational',
    login: {
      heroTitle: 'Intercity Dispatch & Departure Control',
      heroSubtitle:
        'Coordinate vehicle capability checks, walk-in ticketing, and driver fare settlements from one desk.',
      activeCorridors: 'Active Corridors',
      stationCode: 'Station Code',
      accessLabel: 'OPERATOR ACCESS',
      heading: 'Sign in to SAFAR',
      subtitle: 'Use your terminal-issued phone number or operator email.',
      emailLabel: 'Phone or Operator Email',
      passwordLabel: 'Password',
      signIn: 'Sign In',
      staffOnly: 'Authorized Terminal Staff Only',
      version: 'v2.4 Dispatch',
      footerLeft: 'Ethiopian Intercity Transport Coordination Network',
      footerRight: 'ሰፈር • የመናኸሪያ አስተዳደር',
    },
    dashboard: {
      title: 'Terminal Dashboard',
      subtitle: 'Mercato Station • Saturday, 12 Dec 2026 • Active Dispatch Queue',
      shiftLabel: 'SHIFT: 06:00 – 18:00 EAT',
      departures: 'DEPARTURES',
      scheduledToday: 'Scheduled today',
      pendingApprovals: 'PENDING APPROVALS',
      awaitingApr: 'Awaiting APR check',
      todaysRevenue: "TODAY'S REVENUE",
      walkInSettled: 'Walk-in & settled',
      tableTitle: 'Active Intercity Departures',
      tableSubtitle: 'Inspect vehicle capability (APR) or issue walk-in cash seats per departure.',
      aprCheck: 'APR Check',
      walkIn: 'Walk-in',
    },
    trips: {
      title: 'Trips & Capability Approvals',
      subtitle: 'Verify vehicle roadworthiness, driver credentials, and issue APR clearance codes prior to boarding.',
      allTrips: 'All Trips',
      pendingApr: 'Pending APR',
      approved: 'Approved',
      flagged: 'Flagged',
      departed: 'Departed',
      allRoutes: 'All Routes',
      searchPlaceholder: 'Plate, FAN, or APR code',
      queueTitle: 'Departure Inspection Queue',
      runApr: 'Run APR Check',
      viewSlip: 'View Slip',
      inspectIssue: 'Inspect Issue',
    },
    ticketing: {
      title: 'Walk-in Seat Selection & Cash Checkout',
      subtitle: 'Search available departures, pick seats, and issue an instant cash ticket at the terminal counter.',
      activeTrip: 'Select Available Trip & Vehicle',
      free: 'Free',
      locked: 'Locked (10m TTL)',
      occupied: 'Occupied / Paid',
      selected: 'Selected',
      frontCabin: 'FRONT / DRIVER CABIN',
      aisle: 'AISLE',
      checkoutTitle: 'Cash Checkout',
      checkoutSubtitle: 'Walk-in counter ticket issuance',
      passengerName: 'Passenger Name',
      phoneNumber: 'Phone Number',
      selectedSeats: 'Selected Seats',
      officialFare: 'Official Fare',
      paymentMethod: 'Payment Method',
      walkInCash: 'Operator Cash (Walk-in)',
      totalDue: 'Total Due',
      confirmIssue: 'Confirm & Issue Ticket',
    },
    drivers: {
      title: 'Operator / Driver NID Registry',
      subtitle: 'Verify National ID (FAN) credentials and register intercity drivers and coaches at Mercato Station.',
      formTitle: 'Register Driver & Vehicle (Operator Only)',
      formSubtitle: 'All fields are verified against terminal records.',
      verifyRegister: 'Verify NID & Register Driver',
      cannotSelfRegister: 'Drivers cannot self-register.',
      tableTitle: 'Registered Drivers & Vehicles',
      searchPlaceholder: 'Search name, FAN, or plate...',
    },
    settlements: {
      title: 'Operator / Driver Money Settlement',
      subtitle: 'Reconcile app-booked and walk-in cash fares, deduct terminal commission, and issue ETB payouts to verified drivers.',
      grossFares: 'GROSS TRIP FARES',
      commission: 'TERMINAL COMMISSION',
      netPayouts: 'NET DRIVER PAYOUTS',
      queueTitle: 'Trip Settlement Queue',
      voucherTitle: 'SETTLEMENT VOUCHER',
      printReceipt: 'Print Receipt',
      settleNext: 'Settle Next Trip',
    },
  },
  AM: {
    portalTitle: 'ሰፈር • የመናኸሪያ ኦፕሬተር — መርካቶ',
    stationName: 'መርካቶ መናኸሪያ',
    roleLabel: 'የመርካቶ መሪ',
    signOut: 'ውጣ',
    nav: {
      dashboard: 'ዳሽቦርድ',
      trips: 'ጉዞዎች እና APR',
      ticketing: 'የወክ-ኢን ወንበሮች',
      queue: 'የወንበር ወረፋ',
      drivers: 'የሹፌር NID',
      settlements: 'ሂሳብ ማወራረጃ',
    },
    gateStatusTitle: 'የመናኸሪያ በር ሁኔታ',
    gateStatusValue: 'በር 1–12 በስራ ላይ',
    login: {
      heroTitle: 'የክፍለ ሀገር ጉዞ እና መውጫ ቁጥጥር',
      heroSubtitle: 'የተሽከርካሪ ብቃት ፍተሻ፣ የወክ-ኢን ቲኬት እና የሹፌር ክፍያ ማወራረጃን በአንድ ቦታ ያስተዳድሩ።',
      activeCorridors: 'ንቁ መስመሮች',
      stationCode: 'የመናኸሪያ ኮድ',
      accessLabel: 'የኦፕሬተር መግቢያ',
      heading: 'ወደ ሰፈር ይግቡ',
      subtitle: 'በመናኸሪያው የተሰጠዎትን ስልክ ወይም ኢሜይል ይጠቀሙ።',
      emailLabel: 'ስልክ ወይም ኢሜይል',
      passwordLabel: 'የይለፍ ቃል',
      signIn: 'ግባ',
      staffOnly: 'ለተፈቀደላቸው ሰራተኞች ብቻ',
      version: 'v2.4 ዲስፓች',
      footerLeft: 'የኢትዮጵያ ክፍለ ሀገር ትራንስፖርት ማስተባበሪያ መረብ',
      footerRight: 'ሰፈር • የመናኸሪያ አስተዳደር',
    },
    dashboard: {
      title: 'የመናኸሪያ ዳሽቦርድ',
      subtitle: 'መርካቶ መናኸሪያ • ቅዳሜ ታህሳስ 3 2019 • ንቁ የጉዞ ወረፋ',
      shiftLabel: 'ፈረቃ፡ 06:00 – 18:00 EAT',
      departures: 'ጉዞዎች',
      scheduledToday: 'ዛሬ የታቀዱ',
      pendingApprovals: 'በመጠባበቅ ላይ ያሉ ፍቃዶች',
      awaitingApr: 'APR ፍተሻ የሚጠብቁ',
      todaysRevenue: 'የዛሬ ገቢ',
      walkInSettled: 'ወክ-ኢን እና የተወራረደ',
      tableTitle: 'ንቁ የክፍለ ሀገር ጉዞዎች',
      tableSubtitle: 'የተሽከርካሪ ብቃት (APR) ይፈትሹ ወይም የወክ-ኢን ቲኬት ይስጡ።',
      aprCheck: 'APR ፍተሻ',
      walkIn: 'ወክ-ኢን',
    },
    trips: {
      title: 'ጉዞዎች እና የብቃት ፍቃዶች',
      subtitle: 'ከመሳፈር በፊት የተሽከርካሪ ብቃትና የሹፌር መረጃን ያረጋግጡ።',
      allTrips: 'ሁሉም ጉዞዎች',
      pendingApr: 'በመጠባበቅ ላይ',
      approved: 'የጸደቁ',
      flagged: 'ችግር ያለባቸው',
      departed: 'የተነሱ',
      allRoutes: 'ሁሉም መስመሮች',
      searchPlaceholder: 'ታርጋ፣ FAN ወይም APR ኮድ',
      queueTitle: 'የጉዞ ፍተሻ ወረፋ',
      runApr: 'APR ፍተሻ',
      viewSlip: 'ስሊፕ እይ',
      inspectIssue: 'ችግሩን እይ',
    },
    ticketing: {
      title: 'ወክ-ኢን ወንበር እና የጥሬ ገንዘብ ክፍያ',
      subtitle: 'ክፍት ጉዞዎችን ይፈልጉ፣ ወንበሮችን ይምረጡ እና ፈጣን ቲኬት ይስጡ።',
      activeTrip: 'ክፍት ጉዞ እና ተሽከርካሪ ይምረጡ',
      free: 'ክፍት',
      locked: 'የተያዘ (10 ደቂቃ)',
      occupied: 'የተሸጠ',
      selected: 'የተመረጠ',
      frontCabin: 'ፊት / የሹፌር ክፍል',
      aisle: 'መተላለፊያ',
      checkoutTitle: 'የጥሬ ገንዘብ ክፍያ',
      checkoutSubtitle: 'የወክ-ኢን ቲኬት መስጫ',
      passengerName: 'የተሳፋሪ ስም',
      phoneNumber: 'ስልክ ቁጥር',
      selectedSeats: 'የተመረጡ ወንበሮች',
      officialFare: 'መደበኛ ዋጋ',
      paymentMethod: 'የክፍያ ዘዴ',
      walkInCash: 'ጥሬ ገንዘብ (ወክ-ኢን)',
      totalDue: 'ጠቅላላ ክፍያ',
      confirmIssue: 'አረጋግጥ እና ቲኬት ስጥ',
    },
    drivers: {
      title: 'የሹፌር NID መዝገብ',
      subtitle: 'ብሄራዊ መታወቂያ (FAN) ያረጋግጡ እና ሹፌሮችን ይመዝግቡ።',
      formTitle: 'ሹፌር እና ተሽከርካሪ መዝግብ',
      formSubtitle: 'ሁሉም መስኮች ከመናኸሪያ መዝገብ ጋር ይረጋገጣሉ።',
      verifyRegister: 'NID አረጋግጥ እና መዝግብ',
      cannotSelfRegister: 'ሹፌሮች በራሳቸው መመዝገብ አይችሉም።',
      tableTitle: 'የተመዘገቡ ሹፌሮች እና ተሽከርካሪዎች',
      searchPlaceholder: 'ስም፣ FAN ወይም ታርጋ...',
    },
    settlements: {
      title: 'የሹፌር ገንዘብ ማወራረጃ',
      subtitle: 'የመተግበሪያ እና ወክ-ኢን ክፍያዎችን ያወራርዱ እና ለሹፌሮች ይክፈሉ።',
      grossFares: 'ጠቅላላ የጉዞ ገቢ',
      commission: 'የመናኸሪያ ኮሚሽን',
      netPayouts: 'የተጣራ የሹፌር ክፍያ',
      queueTitle: 'የሂሳብ ማወራረጃ ወረፋ',
      voucherTitle: 'የማወራረጃ ሰነድ',
      printReceipt: 'ደረሰኝ አትም',
      settleNext: 'ቀጣዩን ጉዞ አወራርድ',
    },
  },
  AO: {
    portalTitle: 'SAFAR • Ogeessa Buufataa — Markaa',
    stationName: 'Buufata Markaa',
    roleLabel: 'Hogganaa Markaa',
    signOut: 'Bahi',
    nav: {
      dashboard: 'Daashboordii',
      trips: 'Imala & APR',
      ticketing: 'Teessoo Walk-in',
      queue: 'Tarree Teessoo',
      drivers: 'NID Konkolaachisaa',
      settlements: 'Kaffaltii',
    },
    gateStatusTitle: 'Haala Karra Buufataa',
    gateStatusValue: 'Karra 1–12 Hojii Irra',
    login: {
      heroTitle: 'To’annoo Imala & Ba’iinsa Magaalota Gidduu',
      heroSubtitle:
        'Qorannoo gahumsa konkolaataa, tikkeettii walk-in fi kaffaltii konkolaachisaa bakka tokkootti hoogganaa.',
      activeCorridors: 'Sararaalee Hojii Irra',
      stationCode: 'Koodii Buufataa',
      accessLabel: 'SEENSA OGEESSAA',
      heading: 'SAFAR seenaa',
      subtitle: 'Lakkoofsa bilbilaa ykn imeelii buufataa fayyadamaa.',
      emailLabel: 'Bilbila ykn Imeelii Ogeessaa',
      passwordLabel: 'Jecha Darbii',
      signIn: 'Seeni',
      staffOnly: 'Hojjettoota Hayyamamoo Qofa',
      version: 'v2.4 Dispatch',
      footerLeft: 'Networkii Qindoomina Geejjiba Magaalota Gidduu Itoophiyaa',
      footerRight: 'ሰፈር • የመናኸሪያ አስተዳደር',
    },
    dashboard: {
      title: 'Daashboordii Buufataa',
      subtitle: 'Buufata Markaa • Sanbata, 12 Dec 2026 • Tarree Imalaa',
      shiftLabel: 'SHIIFTII: 06:00 – 18:00 EAT',
      departures: 'IMALOOTA',
      scheduledToday: 'Har’a karoorfame',
      pendingApprovals: 'HAYYAMA EEGU',
      awaitingApr: 'Qorannoo APR eegu',
      todaysRevenue: 'GALII HAR’AA',
      walkInSettled: 'Walk-in & qulqulleeffame',
      tableTitle: 'Imaloota Magaalota Gidduu Hojii Irra',
      tableSubtitle: 'Gahumsa konkolaataa (APR) qoradhaa ykn tikkeettii walk-in kennaa.',
      aprCheck: 'Qorannoo APR',
      walkIn: 'Walk-in',
    },
    trips: {
      title: 'Imaloota & Hayyama Gahumsaa',
      subtitle: 'Oso hin yaabbatin dura gahumsa konkolaataa fi ragaa konkolaachisaa mirkaneessaa.',
      allTrips: 'Hunda',
      pendingApr: 'APR Eegu',
      approved: 'Kan Hayyamame',
      flagged: 'Rakkoo Qabu',
      departed: 'Kan Ka’e',
      allRoutes: 'Sararaalee Hunda',
      searchPlaceholder: 'Gabatee, FAN, ykn koodii APR',
      queueTitle: 'Tarree Qorannoo Imalaa',
      runApr: 'Qorannoo APR',
      viewSlip: 'Slip Ilaali',
      inspectIssue: 'Rakkoo Ilaali',
    },
    ticketing: {
      title: 'Teessoo Walk-in & Kaffaltii Callaa',
      subtitle: 'Imaloota jiran barbaadaa, teessoo filadhaa fi tikkeettii callaa hatattamaa kennaa.',
      activeTrip: 'Imala & Konkolaataa Filadhaa',
      free: 'Duwwaa',
      locked: 'Qabame (10m)',
      occupied: 'Kaffalame',
      selected: 'Filatame',
      frontCabin: 'FUULDURA / KONKOLAACHISAA',
      aisle: 'KARA',
      checkoutTitle: 'Kaffaltii Callaa',
      checkoutSubtitle: 'Tikkeettii walk-in kennuu',
      passengerName: 'Maqaa Imalaa',
      phoneNumber: 'Lakkoofsa Bilbilaa',
      selectedSeats: 'Teessoo Filatame',
      officialFare: 'Gatii Seeraa',
      paymentMethod: 'Mala Kaffaltii',
      walkInCash: 'Callaa (Walk-in)',
      totalDue: 'Waliigala',
      confirmIssue: 'Mirkaneessi & Tikkeettii Kenni',
    },
    drivers: {
      title: 'Galmee NID Konkolaachisaa',
      subtitle: 'Waraqaa eenyummaa biyyoolessaa (FAN) mirkaneessaa fi konkolaachisoota galmeessaa.',
      formTitle: 'Konkolaachisaa & Konkolaataa Galmeessi',
      formSubtitle: 'Oduun hundi galmee buufataan mirkanaa’a.',
      verifyRegister: 'NID Mirkaneessi & Galmeessi',
      cannotSelfRegister: 'Konkolaachistoonni ofiin galmaa’uu hin danda’an.',
      tableTitle: 'Konkolaachisoota & Konkolaatota Galmaa’an',
      searchPlaceholder: 'Maqaa, FAN, ykn gabatee...',
    },
    settlements: {
      title: 'Herrega Kaffaltii Konkolaachisaa',
      subtitle: 'Kaffaltii app fi walk-in walitti araarsaa, komishinii hir’isaa fi kaffaltii kennaa.',
      grossFares: 'GALII WALIIGALAA',
      commission: 'KOMISHINII BUUFATAA',
      netPayouts: 'KAFFALTII QULQULLUU',
      queueTitle: 'Tarree Herregaa',
      voucherTitle: 'VAWUCHARA HERREGAA',
      printReceipt: 'Nagahee Maxxansi',
      settleNext: 'Imala Itti Aanu Qulqulleessi',
    },
  },
};
