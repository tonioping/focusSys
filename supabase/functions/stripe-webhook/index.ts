
declare const Deno: any;
import Stripe from 'https://esm.sh/stripe@14.10.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const rawKey = Deno.env.get('STRIPE_SECRET_KEY');
  const stripeKey = rawKey?.trim();
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')?.trim();
  
  if (!stripeKey || !signature || !webhookSecret) {
    return new Response('Configuration missing', { status: 400 });
  }

  if (!stripeKey.startsWith('sk_')) {
    return new Response('Invalid Stripe Key format', { status: 500 });
  }

  const stripe = new Stripe(stripeKey, {
    apiVersion: '2023-10-16',
    httpClient: Stripe.createFetchHttpClient(),
  });

  try {
    const body = await req.text();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.metadata?.supabase_user_id;
      if (userId) {
        await supabaseAdmin.from('profiles').upsert({
            id: userId,
            plan: 'PRO',
            stripe_customer_id: session.customer,
            stripe_subscription_id: session.subscription,
        });
      }
    }

    if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object;
      await supabaseAdmin
        .from('profiles')
        .update({ plan: 'FREE', stripe_subscription_id: null })
        .eq('stripe_subscription_id', subscription.id);
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err: any) {
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }
});
