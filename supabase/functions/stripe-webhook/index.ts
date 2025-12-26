// Declaration to fix "Cannot find name 'Deno'" in environments without Deno types
declare const Deno: any;
import Stripe from 'https://esm.sh/stripe@14.10.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
});

Deno.serve(async (req) => {
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  
  if (!signature || !webhookSecret) {
    return new Response('Webhook signature missing', { status: 400 });
  }

  try {
    const body = await req.text();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log(`🔔 Event received: ${event.type}`);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.metadata?.supabase_user_id;
      
      if (userId) {
        const { error } = await supabaseAdmin
          .from('profiles')
          .upsert({
            id: userId,
            plan: 'PRO',
            stripe_customer_id: session.customer,
            stripe_subscription_id: session.subscription,
          });
        
        if (error) throw error;
        console.log(`✅ User ${userId} upgraded to PRO`);
      }
    }

    if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object;
      const { error } = await supabaseAdmin
        .from('profiles')
        .update({ plan: 'FREE', stripe_subscription_id: null })
        .eq('stripe_subscription_id', subscription.id);
      
      if (error) throw error;
      console.log(`❌ Subscription ${subscription.id} cancelled`);
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err) {
    console.error(`❌ Webhook Error: ${err.message}`);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }
});