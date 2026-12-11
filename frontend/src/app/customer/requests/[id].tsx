import { router, useLocalSearchParams } from 'expo-router';
import RequestTrackingScreen from '../../../screens/RequestTrackingScreen';
import { useApp } from '../../../context/AppContext';

export default function CustomerRequestDetailsRoute() {
  const {
    serviceRequests,
    customerRatings,
    session,
    submitRating,
  } = useApp();

  const params = useLocalSearchParams<{ id: string }>();
  const requestId = Array.isArray(params.id) ? params.id[0] : params.id;
  const customerId = session?.accountId ?? '';

  const request =
    serviceRequests.find(
      (item) => item.id === requestId && item.customerId === customerId
    ) ?? null;

  const rating =
    customerRatings.find((item) => item.requestId === requestId) ?? null;

  return (
    <RequestTrackingScreen
      request={request}
      rating={rating}
      onBack={() => router.back()}
      onOpenPayment={() =>
        router.push({
          pathname: '/customer/payment',
          params: { requestId },
        })
      }
      onSubmitRating={submitRating}
    />
  );
}