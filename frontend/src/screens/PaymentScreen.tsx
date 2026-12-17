import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {
  DemoPaymentSubmission,
  DemoTransaction,
} from '../data/demoAdminData';
import { demoTechnicians } from '../data/demoTechnicians';
import type { DemoServiceRequest } from '../data/demoServiceRequests';

type PaymentScreenProps = {
  request: DemoServiceRequest | null;
  existingSuccessfulPayment: DemoTransaction | null;
  onBack: () => void;
  onCompletePayment: (
    requestId: string,
    submission: DemoPaymentSubmission,
  ) => boolean;
};

type PaymentMethodId = 'chapa' | 'bank_transfer' | 'cash';
type PaymentMethod = {
  id: PaymentMethodId;
  name: string;
  description: string;
  badge: string;
  icon: string;
};
type PaymentOutcome = 'success' | 'cancelled' | 'blocked';
type PaymentStep = 'method' | 'review' | 'result';

const servicePricesByCategory: Record<string, number> = {
  'Electric Stove': 1050,
  'Light Switch': 800,
  'Power Adapter': 600,
  'Basic Water and Plumbing': 650,
  Electrical: 800,
  Plumbing: 650,
  'Home Appliances': 1050,
  Electronics: 600,
  'Computer & IT': 750,
  Furniture: 550,
  Automotive: 1200,
  'Construction & Maintenance': 950,
};

const platformCommissionRate = 0.02;

const paymentMethods: PaymentMethod[] = [
  {
    id: 'chapa',
    name: 'Chapa',
    description: 'Planned integration Â· not connected',
    badge: 'PLANNED',
    icon: 'C',
  },
  {
    id: 'bank_transfer',
    name: 'Bank transfer',
    description: 'Demo only Â· no bank details requested',
    badge: 'DEMO ONLY',
    icon: 'â–¤',
  },
  {
    id: 'cash',
    name: 'Cash payment',
    description: 'Demo only Â· no payment collected',
    badge: 'DEMO ONLY',
    icon: 'ETB',
  },
];

function formatAmount(amount: number) {
  return `ETB ${amount.toFixed(2)}`;
}

function SummaryRow({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <View style={[styles.summaryRow, emphasized && styles.totalRow]}>
      <Text
        style={[
          styles.summaryLabel,
          emphasized && styles.totalLabel,
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.summaryValue,
          emphasized && styles.totalValue,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

export default function PaymentScreen({
  request,
  existingSuccessfulPayment,
  onBack,
  onCompletePayment,
}: PaymentScreenProps) {
  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethodId | null>(null);
  const [step, setStep] = useState<PaymentStep>('method');
  const [validationMessage, setValidationMessage] = useState('');
  const [outcome, setOutcome] = useState<PaymentOutcome | null>(null);
  const [demoReference, setDemoReference] = useState('');
  const nextReferenceNumber = useRef(1);
  const paymentSubmitted = useRef(false);

  const technician = request?.technicianId
    ? demoTechnicians.find(({ id }) => id === request.technicianId)
    : undefined;
  const isPaymentEligible =
    request?.status === 'Completed' && request.technicianId !== null;
  const servicePrice = request
    ? servicePricesByCategory[request.category]
    : undefined;
  const commission =
    servicePrice === undefined
      ? undefined
      : Math.round(servicePrice * platformCommissionRate * 100) / 100;
  const total = servicePrice === undefined ? undefined : servicePrice + (commission ?? 0);
  const chosenMethod = paymentMethods.find(
    ({ id }) => id === selectedMethod,
  );

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (step === 'review') {
          setStep('method');
          return true;
        }
        onBack();
        return true;
      },
    );

    return () => subscription.remove();
  }, [onBack, step]);

  const continueToReview = () => {
    if (!selectedMethod) {
      setValidationMessage('Select a demo payment method to continue.');
      return;
    }

    setValidationMessage('');
    setStep('review');
  };

  const finishDemoPayment = (paymentOutcome: PaymentOutcome) => {
    if (
      paymentOutcome === 'blocked' ||
      !request ||
      servicePrice === undefined ||
      !isPaymentEligible ||
      paymentSubmitted.current
    ) {
      return;
    }

    paymentSubmitted.current = true;
    const referencePrefix =
      paymentOutcome === 'success' ? 'FM-DEMO-TXN' : 'FM-DEMO-CANCEL';
    const reference = `${referencePrefix}-${Date.now().toString(36).toUpperCase()}-${nextReferenceNumber.current}`;
    nextReferenceNumber.current += 1;
    const recorded = onCompletePayment(request.id, {
      id: reference,
      serviceAmount: servicePrice,
      paymentStatus:
        paymentOutcome === 'success'
          ? 'Simulated success'
          : 'Simulated cancellation',
    });
    setDemoReference(recorded ? reference : '');
    setOutcome(recorded ? paymentOutcome : 'blocked');
    setStep('result');
  };

  const handleBack = () => {
    if (step === 'review') {
      setStep('method');
      return;
    }
    onBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              onPress={handleBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.backText}>
                {step === 'review' ? 'â† Edit payment' : 'â† Request tracking'}
              </Text>
            </Pressable>
            <Text style={styles.brand}>Fix-Mate</Text>
          </View>

          {!request ||
          !isPaymentEligible ||
          servicePrice === undefined ||
          total === undefined ? (
            <View style={styles.missingState}>
              <Text style={styles.missingTitle}>Payment summary unavailable</Text>
              <Text style={styles.missingMessage}>
                This demo request or its sample price could not be found.
                Return to request tracking to continue.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={onBack}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Back to request tracking
                </Text>
              </Pressable>
            </View>
          ) : existingSuccessfulPayment && step !== 'result' ? (
            <View style={styles.resultCard}>
              <View style={styles.resultIcon}>
                <Text style={styles.resultIconText}>âœ“</Text>
              </View>
              <Text style={styles.resultTitle}>
                Successful demo payment already recorded
              </Text>
              <Text style={styles.resultMessage}>
                This completed request already has a successful payment in the
                current app session. A second successful payment is not
                available.
              </Text>
              <View style={styles.referenceBox}>
                <Text style={styles.referenceLabel}>
                  Fictional transaction reference
                </Text>
                <Text selectable style={styles.referenceValue}>
                  {existingSuccessfulPayment.id}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={onBack}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Return to request tracking
                </Text>
              </Pressable>
            </View>
          ) : step === 'result' ? (
            <View style={styles.resultCard}>
              <View
                style={[
                  styles.resultIcon,
                  outcome === 'cancelled' && styles.resultIconCancelled,
                ]}
              >
                <Text
                  style={[
                    styles.resultIconText,
                    outcome === 'cancelled' && styles.resultIconTextCancelled,
                  ]}
                >
                  {outcome === 'success' ? 'âœ“' : 'Ã—'}
                </Text>
              </View>
              <Text style={styles.resultTitle}>
                {outcome === 'success'
                  ? 'Demo payment successful'
                  : outcome === 'cancelled'
                    ? 'Demo payment cancelled'
                    : 'Payment not recorded'}
              </Text>
              <Text style={styles.resultMessage}>
                {outcome === 'success'
                  ? 'This simulated payment result was added to the current app session.'
                  : outcome === 'cancelled'
                    ? 'The simulated payment was cancelled. No payment was made.'
                    : 'This request is no longer eligible or already has a successful demo payment.'}
              </Text>
              {demoReference !== '' && (
                <View style={styles.referenceBox}>
                  <Text style={styles.referenceLabel}>
                    Fictional{' '}
                    {outcome === 'success' ? 'transaction' : 'cancellation'}{' '}
                    reference
                  </Text>
                  <Text selectable style={styles.referenceValue}>
                    {demoReference}
                  </Text>
                </View>
              )}
              <View style={styles.noChargeNotice}>
                <Text style={styles.noChargeTitle}>No actual payment occurred</Text>
                <Text style={styles.noChargeText}>
                  No money was charged or transferred. The fictional payment
                  record and reference are kept in memory for this app session.
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={onBack}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Return to request tracking
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.eyebrow}>PAYMENT Â· DEMO ONLY</Text>
              <Text style={styles.title}>
                {step === 'review' ? 'Review payment' : 'Payment'}
              </Text>
              <Text style={styles.subtitle}>
                {step === 'review'
                  ? 'Review the sample amount and selected method.'
                  : 'Choose a method to preview a fictional payment.'}
              </Text>

              <View style={styles.disclaimer}>
                <Text style={styles.disclaimerTitle}>
                  No real money is involved
                </Text>
                <Text style={styles.disclaimerText}>
                  All prices are fictional examples. Chapa is not connected,
                  and no card numbers, bank credentials, PINs or passwords are
                  requested.
                </Text>
              </View>

              <View style={styles.serviceCard}>
                <Text style={styles.sectionEyebrow}>SELECTED SERVICE</Text>
                <Text style={styles.serviceTitle}>{request.problemTitle}</Text>
                <Text style={styles.serviceCategory}>{request.category}</Text>
                <View style={styles.serviceMeta}>
                  <Text style={styles.metaLabel}>Request ID</Text>
                  <Text style={styles.metaValue}>{request.id}</Text>
                </View>
                <View style={styles.serviceMeta}>
                  <Text style={styles.metaLabel}>Technician</Text>
                  <Text style={styles.metaValue}>
                    {technician?.fullName ?? 'Not assigned'}
                  </Text>
                </View>
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.sectionTitle}>Example price breakdown</Text>
                <SummaryRow
                  label="Fictional service price"
                  value={formatAmount(servicePrice)}
                />
                <SummaryRow
                  label="FixMate platform commission (2%)"
                  value={formatAmount(commission ?? 0)}
                />
                <SummaryRow
                  emphasized
                  label="Total example amount"
                  value={formatAmount(total)}
                />
                <Text style={styles.priceFootnote}>
                  Example amounts only Â· displayed in Ethiopian birr (ETB).
                </Text>
              </View>

              {step === 'method' ? (
                <>
                  <Text style={styles.sectionTitle}>Payment method</Text>
                  <View style={styles.methodList}>
                    {paymentMethods.map((method) => {
                      const isSelected = selectedMethod === method.id;
                      return (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          key={method.id}
                          onPress={() => {
                            setSelectedMethod(method.id);
                            setValidationMessage('');
                          }}
                          style={[
                            styles.methodCard,
                            isSelected && styles.methodCardSelected,
                          ]}
                        >
                          <View
                            style={[
                              styles.methodIcon,
                              isSelected && styles.methodIconSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.methodIconText,
                                isSelected && styles.methodIconTextSelected,
                              ]}
                            >
                              {method.icon}
                            </Text>
                          </View>
                          <View style={styles.methodCopy}>
                            <Text style={styles.methodName}>{method.name}</Text>
                            <Text style={styles.methodDescription}>
                              {method.description}
                            </Text>
                          </View>
                          <View style={styles.methodRight}>
                            <Text style={styles.methodBadge}>{method.badge}</Text>
                            <View
                              style={[
                                styles.radio,
                                isSelected && styles.radioSelected,
                              ]}
                            >
                              {isSelected && <View style={styles.radioDot} />}
                            </View>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                  {validationMessage !== '' && (
                    <Text
                      accessibilityLiveRegion="polite"
                      style={styles.validationMessage}
                    >
                      {validationMessage}
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    onPress={continueToReview}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>
                      Review demo payment
                    </Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <View style={styles.reviewCard}>
                    <Text style={styles.sectionTitle}>Payment review</Text>
                    <SummaryRow
                      label="Payment method"
                      value={chosenMethod?.name ?? 'Not selected'}
                    />
                    <SummaryRow
                      label="Service"
                      value={request.problemTitle}
                    />
                    <SummaryRow
                      label="Technician"
                      value={technician?.fullName ?? 'Not assigned'}
                    />
                    <SummaryRow
                      emphasized
                      label="Total example amount"
                      value={formatAmount(total)}
                    />
                  </View>
                  <View style={styles.noChargeNotice}>
                    <Text style={styles.noChargeTitle}>Demo confirmation only</Text>
                    <Text style={styles.noChargeText}>
                      Confirming below will not contact a payment provider or
                      charge money.
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => finishDemoPayment('success')}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>
                      Confirm demo payment
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => finishDemoPayment('cancelled')}
                    style={({ pressed }) => [
                      styles.cancelPaymentButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.cancelPaymentText}>
                      Cancel demo payment
                    </Text>
                  </Pressable>
                </>
              )}
              <Text style={styles.footer}>
                No API, bank, cash collection or payment gateway is connected.
              </Text>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const colors = {
  background: '#FAF8FF',
  navy: '#173B57',
  teal: '#007B67',
  white: '#FFFFFF',
  paleLavender: '#E8EAFE',
  paleTeal: '#E8F6F2',
  border: '#E2E8F0',
  slate100: '#F1F5F9',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  greenText: '#08785F',
  greenBackground: '#DCFCE7',
  redText: '#B42318',
  redBackground: '#FEF2F2',
} as const;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  container: {
    maxWidth: 720,
    paddingTop: 16,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  backButton: {
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  backText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  brand: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: colors.navy,
    fontSize: 27,
    fontWeight: '800',
    marginTop: 6,
  },
  subtitle: {
    color: colors.slate600,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  disclaimer: {
    backgroundColor: colors.paleLavender,
    borderRadius: 14,
    marginTop: 16,
    padding: 14,
  },
  disclaimerTitle: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  disclaimerText: {
    color: colors.slate600,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  serviceCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    padding: 15,
  },
  sectionEyebrow: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  serviceTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
    marginTop: 6,
  },
  serviceCategory: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  serviceMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  metaLabel: {
    color: colors.slate500,
    fontSize: 11,
    marginRight: 8,
  },
  metaValue: {
    color: colors.slate600,
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  summaryRow: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  summaryLabel: {
    color: colors.slate600,
    flex: 1,
    fontSize: 12,
    marginRight: 12,
  },
  summaryValue: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
  },
  totalRow: {
    borderBottomWidth: 0,
    paddingBottom: 14,
  },
  totalLabel: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  totalValue: {
    color: colors.teal,
    fontSize: 15,
    fontWeight: '800',
  },
  priceFootnote: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    paddingBottom: 13,
  },
  methodList: {
    gap: 10,
    marginTop: 2,
  },
  methodCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 76,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  methodCardSelected: {
    backgroundColor: colors.paleTeal,
    borderColor: colors.teal,
  },
  methodIcon: {
    alignItems: 'center',
    backgroundColor: colors.slate100,
    borderRadius: 11,
    height: 40,
    justifyContent: 'center',
    marginRight: 11,
    width: 40,
  },
  methodIconSelected: {
    backgroundColor: colors.white,
  },
  methodIconText: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '800',
  },
  methodIconTextSelected: {
    color: colors.teal,
  },
  methodCopy: {
    flex: 1,
  },
  methodName: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  methodDescription: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  methodRight: {
    alignItems: 'flex-end',
    marginLeft: 7,
  },
  methodBadge: {
    color: colors.teal,
    fontSize: 8,
    fontWeight: '800',
    marginBottom: 7,
  },
  radio: {
    alignItems: 'center',
    borderColor: colors.slate400,
    borderRadius: 9,
    borderWidth: 1.5,
    height: 18,
    justifyContent: 'center',
    width: 18,
  },
  radioSelected: {
    borderColor: colors.teal,
  },
  radioDot: {
    backgroundColor: colors.teal,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  validationMessage: {
    color: colors.redText,
    fontSize: 12,
    marginTop: 10,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.navy,
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 21,
    minHeight: 49,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  reviewCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  noChargeNotice: {
    backgroundColor: colors.paleTeal,
    borderColor: '#B8E1D6',
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 14,
    padding: 13,
  },
  noChargeTitle: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '800',
  },
  noChargeText: {
    color: colors.slate600,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
  cancelPaymentButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 42,
  },
  cancelPaymentText: {
    color: colors.slate600,
    fontSize: 12,
    fontWeight: '700',
  },
  resultCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 25,
    padding: 20,
  },
  resultIcon: {
    alignItems: 'center',
    backgroundColor: colors.greenBackground,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  resultIconCancelled: {
    backgroundColor: colors.redBackground,
  },
  resultIconText: {
    color: colors.greenText,
    fontSize: 26,
    fontWeight: '800',
  },
  resultIconTextCancelled: {
    color: colors.redText,
  },
  resultTitle: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 13,
    textAlign: 'center',
  },
  resultMessage: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
    textAlign: 'center',
  },
  referenceBox: {
    alignSelf: 'stretch',
    backgroundColor: colors.slate100,
    borderRadius: 12,
    marginTop: 17,
    padding: 13,
  },
  referenceLabel: {
    color: colors.slate500,
    fontSize: 10,
    fontWeight: '700',
  },
  referenceValue: {
    color: colors.navy,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 5,
  },
  missingState: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 24,
    padding: 22,
  },
  missingTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '800',
  },
  missingMessage: {
    color: colors.slate600,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
    textAlign: 'center',
  },
  footer: {
    color: colors.slate500,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 14,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
