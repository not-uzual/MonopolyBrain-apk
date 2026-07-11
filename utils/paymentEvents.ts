export interface PaymentSuccessEvent {
  paymentId: string;
  amount: number;
  gameMoney: number;
  createdAt: number;
}

type PaymentSuccessListener = (event: PaymentSuccessEvent) => void;

const handledPaymentIds = new Set<string>();
const listeners = new Set<PaymentSuccessListener>();
let pendingSuccess: PaymentSuccessEvent | null = null;

export const publishPaymentSuccess = (event: PaymentSuccessEvent) => {
  if (handledPaymentIds.has(event.paymentId)) {
    return false;
  }

  pendingSuccess = event;
  listeners.forEach((listener) => listener(event));
  return true;
};

export const consumePaymentSuccess = () => {
  if (!pendingSuccess) {
    return null;
  }

  handledPaymentIds.add(pendingSuccess.paymentId);
  const event = pendingSuccess;
  pendingSuccess = null;
  return event;
};

export const acknowledgePaymentSuccess = (paymentId: string) => {
  handledPaymentIds.add(paymentId);
  if (pendingSuccess?.paymentId === paymentId) {
    pendingSuccess = null;
  }
};

export const subscribePaymentSuccess = (listener: PaymentSuccessListener) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};