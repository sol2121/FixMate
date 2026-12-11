import { Redirect, Slot } from 'expo-router';
import AppShell from '../../components/AppShell';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useApp } from '../../context/AppContext';

export default function AdminLayout() {
  const { session } = useApp();
  if (!session || session.role !== 'admin') {
    return <Redirect href="/admin-login" />;
  }
  return (
    <AppShell role="admin" headerRight={<LanguageToggle />}>
      <Slot />
    </AppShell>
  );
}
