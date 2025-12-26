
// Configuration pour désactiver la vérification JWT automatique de la passerelle
export const config = {
  verify_jwt: false
};

// Declaration for Deno environment
declare const Deno: any;
import Stripe from 'https://esm.sh/stripe@14.10.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  // 1. Gestion du CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    const apiKey = req.headers.get('apikey');

    if (!authHeader) {
      console.error("ERREUR : Header Authorization manquant");
      return new Response(JSON.stringify({ error: 'Authorization header required' }), { status: 401, headers: corsHeaders });
    }

    // Création du client admin pour vérifier l'utilisateur si besoin ou client normal avec le JWT
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    // 2. Vérification de l'utilisateur
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    
    if (authError || !user) {
      console.error("ERREUR AUTH INTERNE :", authError?.message);
      return new Response(JSON.stringify({ error: 'Invalid or expired token', details: authError?.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      });
    }

    // 3. Récupération des paramètres
    const { priceId } = await req.json();
    if (!priceId) throw new Error('priceId is required');

    console.log(`✅ Création session Stripe pour : ${user.email}`);

    // 4. Création de la session Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${req.headers.get('origin')}/?success=true`,
      cancel_url: `${req.headers.get('origin')}/`,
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
    console.error(`❌ EXCEPTION : ${error.message}`);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
