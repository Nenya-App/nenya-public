// Stripe's payment form on /voice. Its script is added only here, only when someone asks to pay, with Stripe's extra fraud signals off.
const SCRIPT = 'https://js.stripe.com/endive/stripe.js?advancedFraudSignals=false';

export interface PaymentForm { mount: (at: HTMLElement) => void; destroy: () => void }
type StripeJs = (key: string) => { createEmbeddedCheckoutPage: (o: { fetchClientSecret: () => Promise<string> }) => Promise<PaymentForm> };

let loading: Promise<StripeJs> | null = null;
function loadStripeJs(): Promise<StripeJs> {
  loading ??= new Promise<StripeJs>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    const failed = () => { loading = null; script.remove(); reject(new Error('script')); };
    script.onload = () => { const stripe = (window as unknown as { Stripe?: StripeJs }).Stripe; if (stripe) resolve(stripe); else failed(); };
    script.onerror = failed;
    document.head.appendChild(script);
  });
  return loading;
}

/** Loads Stripe first, so no checkout is started for a browser that cannot show it. */
export async function paymentForm(key: string, clientSecret: () => Promise<string>): Promise<PaymentForm> {
  const stripe = (await loadStripeJs())(key);
  const secret = await clientSecret();
  return stripe.createEmbeddedCheckoutPage({ fetchClientSecret: async () => secret });
}
