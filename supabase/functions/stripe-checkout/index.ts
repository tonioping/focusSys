
declare const Deno: any;
import Stripe from 'https://esm.sh/stripe@14.10.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    
    // VALIDATION DU FORMAT DE LA CLÉ
    if (!stripeKey) {
      throw new Error("STRIPE_SECRET_KEY manquante. Configurez-la dans Supabase > Edge Functions > Secrets.");
    }

    if (stripeKey.startsWith('mk_')) {
      throw new Error("Erreur de configuration : Vous avez utilisé une clé commençant par 'mk_'. Les clés Stripe valides commencent par 'sk_test_' ou 'sk_live_'.");
    }

    if (!stripeKey.startsWith('sk_')) {
      throw new Error("Clé Stripe invalide. Elle doit commencer par 'sk_'. Vérifiez vos secrets Supabase.");
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Authentification requise.');

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) throw new Error('Session utilisateur invalide.');

    const body = await req.json();
    const { priceId } = body;
    
    if (!priceId) throw new Error('PriceId manquant dans la requête.');

    console.log(`🛒 Checkout pour ${user.email} avec la clé: ${stripeKey.substring(0, 7)}...`);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${req.headers.get('origin')}/?success=true`,
      cancel_url: `${req.headers.get('origin')}/SETTINGS`,
      metadata: {
        supabase_user_id: user.id,
      },
      customer_email: user.email,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    console.error(`❌ [Checkout Config Error]: ${error.message}`);
    return new Response(JSON.stringify({ 
      error: error.message,
      suggestion: "Vérifiez que STRIPE_SECRET_KEY dans Supabase Secrets commence par sk_test_ ou sk_live_."
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
