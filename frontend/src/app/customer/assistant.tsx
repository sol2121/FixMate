import { router } from 'expo-router';
import AIAssistantScreen from '../../screens/AIAssistantScreen';

export default function CustomerAssistantRoute() {
  return (
    <AIAssistantScreen
      onBack={() => router.back()}
    />
  );
}
