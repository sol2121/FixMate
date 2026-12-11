import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import LoginScreen from '../screens/LoginScreen';
import { useApp } from '../context/AppContext';
import { homeForRole } from '../navigation/routes';
import type { AccountRole } from '../types/account';

export default function LoginRoute() {
  const { role } = useLocalSearchParams<{ role?: string }>();
  const { signIn } = useApp();
  const [accountType, setAccountType] = useState<AccountRole>(
    role === 'technician' || role === 'admin' ? role : 'customer',
  );

  return (
    <LoginScreen
      accountType={accountType}
      onChangeAccountType={setAccountType}
      onForgotPassword={() => router.push('/forgot-password')}
      onLogin={() => {
        signIn(accountType);
        router.replace(homeForRole(accountType));
      }}
      onRegister={() => {
        if (accountType === 'admin') {
          return;
        }
        router.push({ pathname: '/register', params: { role: accountType } });
      }}
      onBack={() => router.replace('/')}
      onExplore={() => {
        signIn('customer');
        router.replace('/customer');
      }}
    />
  );
}
