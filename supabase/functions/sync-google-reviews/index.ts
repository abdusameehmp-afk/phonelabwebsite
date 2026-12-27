// Optional Supabase Edge Function: Fetch live Google Maps Reviews via Places API (v1)
// Deploy with:
//   supabase secrets set GOOGLE_PLACES_API_KEY="YOUR_RESTRICTED_KEY"
//   supabase functions deploy sync-google-reviews
//
// Only authenticated admins listed in public.admin_users may invoke this endpoint.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return Response.json({ error: 'Missing Authorization header' }, { status: 401, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const placesApiKey = Deno.env.get('GOOGLE_PLACES_API_KEY') ?? '';

    if (!placesApiKey) {
      return Response.json(
        { error: 'GOOGLE_PLACES_API_KEY secret is not configured in Supabase Edge Function secrets.' },
        { status: 500, headers: corsHeaders }
      );
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders });
    }

    const { data: adminRow } = await userClient
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userData.user.id)
      .maybeSingle();

    if (!adminRow) {
      return Response.json({ error: 'Admin access required' }, { status: 403, headers: corsHeaders });
    }

    const body = await req.json().catch(() => ({}));
    const placeId = String(body?.placeId || '').trim();
    if (!/^[A-Za-z0-9_-]{10,200}$/.test(placeId)) {
      return Response.json({ error: 'Invalid Google Place ID.' }, { status: 400, headers: corsHeaders });
    }

    const googleRes = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          'X-Goog-Api-Key': placesApiKey,
          'X-Goog-FieldMask': 'displayName,rating,userRatingCount,googleMapsUri,reviews',
        },
      }
    );

    if (!googleRes.ok) {
      const errText = await googleRes.text();
      return Response.json(
        { error: `Google Places API error (${googleRes.status}): ${errText}` },
        { status: 502, headers: corsHeaders }
      );
    }

    const place = await googleRes.json();
    const reviews = Array.isArray(place.reviews)
      ? place.reviews.map((r: any, idx: number) => ({
          id: `gmaps-${placeId.slice(-6)}-${idx}-${Date.now()}`,
          author: r.authorAttribution?.displayName || 'Google Reviewer',
          rating: Number(r.rating) || 5,
          text: r.text?.text || r.originalText?.text || '',
          date: r.relativePublishTimeDescription || '',
          source: 'Google Maps',
          branchId: String(body?.branchId || ''),
          ownerReply: '',
          isVisible: true,
        })).filter((r: any) => r.text)
      : [];

    return Response.json(
      {
        name: place.displayName?.text || '',
        averageRating: place.rating ?? null,
        totalReviews: place.userRatingCount ?? reviews.length,
        googleReviewUrl: place.googleMapsUri || '',
        reviews,
      },
      { headers: corsHeaders }
    );
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500, headers: corsHeaders });
  }
});
