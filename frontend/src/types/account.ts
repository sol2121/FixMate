export type AccountType = 'customer' | 'technician';
export type AccountRole = AccountType | 'admin';

export type DemoAccountRegistration = {
  accountType: AccountType;
  fullName: string;
  phone: string;
  email: string;
  technicianProfile?: {
    specialties: string[];
    serviceLocation: string;
    profilePictureUri: string;
  };
};
