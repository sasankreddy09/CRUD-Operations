// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import { createClient } from "npm:@supabase/supabase-js@2.27.0";

Deno.serve(async (req: Request) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: 'Only POST allowed' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
    }

    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false }
    });

    const payload = await req.json().catch(() => null);
    if (!payload || !payload.id) {
      return new Response(JSON.stringify({ error: 'Request body must be JSON and include an "id" field' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    const { id, ...updates } = payload;
    if (Object.keys(updates).length === 0) {
      return new Response(JSON.stringify({ error: 'No fields to update provided' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    // The below line is an example of how to use the Supabase client to update data in a table.
    const { data, error } = await supabase.from('temporary').update(updates).eq('id', id).select().single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ data }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
});
``
/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/update' \
    --header 'Authorization: Bearer \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
