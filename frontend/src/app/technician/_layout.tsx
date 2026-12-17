import { Redirect, Slot } from 'expo-router';
import AppShell from '../../components/AppShell';
import { LanguageToggle } from '../../components/LanguageToggle';
import { useApp } from '../../context/AppContext';

export default function TechnicianLayout() {
  const { session } = useApp();
  if (!session || session.role !== 'technician') {
    return <Redirect href={{ pathname: '/login', params: { role: 'technician' } }} />;
  }
  return (
    <AppShell role="technician" headerRight={<LanguageToggle />}>
      <Slot />
    </AppShell>
  );
}
