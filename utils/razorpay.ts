import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export const RAZORPAY_KEY_ID = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID;

export interface PaymentOptions {
  amount: number;
  description: string;
  playerName: string;
  email?: string;
  gameMoneyAmount?: number;
}

type RedirectResult =
  | { type: 'success'; paymentId: string; gameMoneyAmount: number }
  | { type: 'failure'; reason: string };

const parsePaymentRedirect = (url: string): RedirectResult | null => {
  if (!url.startsWith('monopolybrain://')) {
    return null;
  }

  if (!url.includes('payment-success') && !url.includes('payment-failed')) {
    return null;
  }

  const parsedUrl = new URL(url);

  if (parsedUrl.pathname.includes('payment-success') || parsedUrl.host === 'payment-success') {
    return {
      type: 'success',
      paymentId: parsedUrl.searchParams.get('payment_id') || 'unknown',
      gameMoneyAmount: Number(parsedUrl.searchParams.get('game_money') || '0'),
    };
  }

  return {
    type: 'failure',
    reason: parsedUrl.searchParams.get('reason') || 'Payment failed',
  };
};

export const initiatePayment = async (
  options: PaymentOptions,
  onSuccess: (paymentId: string, gameMoneyAmount: number) => void,
  onError: (error: string) => void
): Promise<void> => {
  let subscription: { remove: () => void } | null = null;
  let handled = false;

  const finalize = async (url: string) => {
    if (handled) return;

    const redirectResult = parsePaymentRedirect(url);
    if (!redirectResult) return;

    handled = true;

    try {
      await WebBrowser.dismissBrowser();
    } catch {
    }

    if (redirectResult.type === 'success') {
      onSuccess(redirectResult.paymentId, redirectResult.gameMoneyAmount);
      return;
    }

    onError(
      redirectResult.reason === 'cancelled'
        ? 'Payment cancelled by user'
        : `Payment failed: ${redirectResult.reason}`
    );
  };

  try {
    const orderResponse = await fetch(`${BACKEND_URL}/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: options.amount,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      }),
    });

    if (!orderResponse.ok) {
      throw new Error('Failed to create order');
    }

    const order = await orderResponse.json();
    const paymentUrl = new URL(`${BACKEND_URL}/payment`);

    paymentUrl.searchParams.set('order_id', order.id);
    paymentUrl.searchParams.set('amount', String(order.amount));
    paymentUrl.searchParams.set('game_money', String(options.gameMoneyAmount || 0));
    paymentUrl.searchParams.set('name', options.playerName);
    paymentUrl.searchParams.set('description', options.description);
    paymentUrl.searchParams.set('email', options.email || '');

    subscription = Linking.addEventListener('url', (event) => {
      void finalize(event.url);
    });

    const redirectUrl = Linking.createURL('payment-success');
    const result = await WebBrowser.openAuthSessionAsync(paymentUrl.toString(), redirectUrl);

    if (result.type === 'success' && result.url) {
      await finalize(result.url);
      return;
    }

    if (!handled) {
      if (result.type === 'cancel') {
        onError('Payment cancelled by user');
      } else {
        onError('Payment closed unexpectedly');
      }
    }
  } catch (error) {
    onError(error instanceof Error ? error.message : 'Failed to initialize payment');
  } finally {
    subscription?.remove();
  }
};
