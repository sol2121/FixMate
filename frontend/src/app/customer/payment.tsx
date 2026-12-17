import { router, useLocalSearchParams } from 'expo-router';
import PaymentScreen from '../../screens/PaymentScreen';
import { useApp } from '../../context/AppContext';

export default function CustomerPaymentRoute() {
  const { serviceRequests, transactions, session, recordPayment } = useApp();

  const params = useLocalSearchParams<{ requestId: string }>();
  const requestId = Array.isArray(params.requestId)
    ? params.requestId[0]
    : params.requestId;

  const customerId = session?.accountId ?? '';

  const request =
    serviceRequests.find(
      (item) => item.id === requestId && item.customerId === customerId
    ) ?? null;

  const existingSuccessfulPayment =
    transactions.find(
      (item) =>
        item.requestId === requestId &&
        item.customerId === customerId &&
        item.paymentStatus === 'Simulated success'
    ) ?? null;
  console.log('[FixMate payment debug]', {
    requestId,
    customerId,
    foundRequest: !!request,
    request: request
      ? {
          id: request.id,
          customerId: request.customerId,
          category: request.category,
          status: request.status,
          technicianId: request.technicianId,
        }
      : null,
  });

  return (
    <PaymentScreen
      request={request}
      existingSuccessfulPayment={existingSuccessfulPayment}
      onBack={() => router.back()}
      onCompletePayment={recordPayment}
    />
  );
}
