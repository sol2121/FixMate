import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import AccountTypeSelectionScreen from '../screens/AccountTypeSelectionScreen';
import RegisterScreen from '../screens/RegisterScreen';
import { useApp } from '../context/AppContext';
import { homeForRole } from '../navigation/routes';
import type { AccountRole, AccountType } from '../types/account';

export default function RegisterRoute() {
  const { role } = useLocalSearchParams<{ role?: string }>();
  const { signIn, setLastRegistration, setToast } = useApp();
  const [selected, setSelected] = useState<AccountRole | null>(
    role === 'technician' || role === 'customer' ? role : null,
  );
  const [step, setStep] = useState<'type' | 'form'>(
    role === 'technician' || role === 'customer' ? 'form' : 'type',
  );

  if (step === 'type') {
    return (
      <AccountTypeSelectionScreen
        selectedAccountType={selected}
        onSelectAccountType={setSelected}
        mode="register"
        onContinue={(accountType) => {
          if (accountType === 'admin') return;
          setSelected(accountType);
          setStep('form');
        }}
        onBack={() => router.replace('/')}
      />
    );
  }

  const accountType: AccountType =
    selected === 'technician' ? 'technician' : 'customer';

  return (
    <RegisterScreen
      accountType={accountType}
      onLogin={() =>
        router.push({ pathname: '/login', params: { role: accountType } })
      }
      onRegister={(registration) => {
        setLastRegistration(registration);
        setToast(
          'Account details stayed on this device. No backend account was created.',
        );
        signIn(accountType, registration.fullName);
        router.replace(homeForRole(accountType));
      }}
      onBack={() => setStep('type')}
    />
  );
}
