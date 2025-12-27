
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
    const rawKey = Deno.env.get('STRIPE_SECRET_KEY');
    const stripeKey = rawKey?.trim();
    
    if (!stripeKey) {
      throw new Error("Clé STRIPE_SECRET_KEY manquante dans Supabase > Edge Functions > Secrets.");
    }

    // DIAGNOSTIC DE LONGUEUR
    // Une clé Stripe sk_live fait généralement moins de 110 caractères.
    // Une clé Supabase (JWT) fait généralement plus de 150 caractères.
    if (stripeKey.length > 130) {
      throw new Error(`La clé fournie est trop longue (${stripeKey.length} chars). Vous avez probablement copié une clé Supabase (Anon/Service Role) au lieu de la clé Stripe Secret Key.`);
    }
    
    if (stripeKey.startsWith('mk_')) {
      throw new Error("Clé invalide détectée (mk_...). Utilisez une 'Secret Key' Stripe (sk_test_ ou sk_live_).");
    }

    if (!stripeKey.startsWith('sk_')) {
      throw new Error(`Format de clé invalide. La clé commence par '${stripeKey.substring(0, 7)}...' au lieu de 'sk_'.`);
    }

    console.log(`Initialisation Stripe avec clé finissant par ...${stripeKey.slice(-4)} (Longueur: ${stripeKey.length})`);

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
    
    if (!priceId) throw new Error('PriceId manquant.');

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${req.headers.get('origin')}/?success=true`,
      cancel_url: `${req.headers.get('origin')}/SETTINGS`,
      metadata: { supabase_user_id: user.id },
      customer_email: user.email,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    console.error(`❌ [Stripe Configuration Error]: ${error.message}`);
    
    // Retourne l'erreur précise au frontend
    return new Response(JSON.stringify({ 
      error: error.message,
      suggestion: "Vérifiez vos secrets Supabase. Assurez-vous que STRIPE_SECRET_KEY contient bien la 'Secret Key' de votre Dashboard Stripe (sk_live_...) et non une clé Supabase."
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
