import { router } from 'expo-router';
import MyServiceRequestsScreen from '../../../screens/MyServiceRequestsScreen';
import { useApp } from '../../../context/AppContext';

export default function CustomerRequestsRoute() {
  const { serviceRequests, session } = useApp();
  const customerId = session?.accountId ?? '';

  const customerRequests = serviceRequests.filter(
    (request) => request.customerId === customerId
  );

  return (
    <MyServiceRequestsScreen
      requests={customerRequests}
      customerId={customerId}
      onBack={() => router.replace('/customer')}
      onSelectRequest={(requestId) =>
        router.push({
          pathname: '/customer/requests/[id]',
          params: { id: requestId },
        })
      }
    />
  );
}
