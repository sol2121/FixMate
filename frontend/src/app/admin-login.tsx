import { router } from 'expo-router';
import LoginScreen from '../screens/LoginScreen';
import { useApp } from '../context/AppContext';

export default function AdminLoginRoute() {
  const { signIn } = useApp();
  return (
    <LoginScreen
      accountType="admin"
      onLogin={() => {
        signIn('admin');
        router.replace('/admin');
      }}
      onRegister={() => router.replace('/')}
      onBack={() => router.replace('/')}
      onExplore={() => router.replace('/')}
    />
  );
}
