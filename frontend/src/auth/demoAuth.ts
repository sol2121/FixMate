import type { AccountRole } from '../types/accountRole';

export type DemoRegistration = {
  role: 'customer' | 'technician';
  fullName: string;
  username: string;
  phone: string;
  email: string;
  password: string;
  specialty?: string;
  experienceYears?: number;
  serviceArea?: string;
  qualifications?: string;
};

type DemoAccount = {
  username: string;
  email: string;
  phone: string;
  password: string;
  role: AccountRole;
  fullName?: string;
  specialty?: string;
  experienceYears?: number;
  serviceArea?: string;
  qualifications?: string;
};

export type DemoAuthResult =
  | { success: true; role: AccountRole }
  | { success: false; message: string };

const demoAccounts: DemoAccount[] = [
  {
    username: 'customer',
    email: 'customer@.demo',
    phone: '0912345678',
    password: 'CustomerDemo',
    role: 'customer',
  },
  {
    username: 'technician',
    email: 'technician@.demo',
    phone: '0912345679',
    password: 'TechnicianDemo',
    role: 'technician',
  },
  {
    username: 'admin',
    email: 'admin@.demo',
    phone: '0912345680',
    password: 'AdminDemo',
    role: 'admin',
  },
];

export function authenticateDemoUser(
  identifier: string,
  password: string,
): DemoAuthResult {
  const normalizedIdentifier = identifier.trim().toLocaleLowerCase();
  const account = demoAccounts.find(
    (candidate) =>
      (candidate.username.toLocaleLowerCase() === normalizedIdentifier ||
        candidate.email.toLocaleLowerCase() === normalizedIdentifier ||
        candidate.phone === identifier.trim()) &&
      candidate.password === password,
  );

  return account
    ? { success: true, role: account.role }
    : {
        success: false,
        message: 'Username/email or password is incorrect.',
      };
}

export function registerDemoUser(
  registration: DemoRegistration,
): DemoAuthResult {
  const username = registration.username.trim();
  const email = registration.email.trim().toLocaleLowerCase();
  const phone = registration.phone.replace(/\s/g, '');
  const registrationIdentifiers = [
    username.toLocaleLowerCase(),
    email,
    phone,
  ];
  const isDuplicate = demoAccounts.some((account) => {
    const accountIdentifiers = [
      account.username.toLocaleLowerCase(),
      account.email.toLocaleLowerCase(),
      account.phone,
    ];
    return registrationIdentifiers.some((identifier) =>
      accountIdentifiers.includes(identifier),
    );
  });

  if (isDuplicate) {
    return {
      success: false,
      message: 'An account already uses this username, email, or phone number.',
    };
  }

  demoAccounts.push({
    username,
    email,
    phone,
    password: registration.password,
    role: registration.role,
    fullName: registration.fullName,
    specialty: registration.specialty,
    experienceYears: registration.experienceYears,
    serviceArea: registration.serviceArea,
    qualifications: registration.qualifications,
  });

  return { success: true, role: registration.role };
}
