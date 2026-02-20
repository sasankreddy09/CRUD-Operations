// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2'
// This function handles POST requests to add data to the Supabase database
// It expects a JSON body with a "name" field and inserts it into the "temporary" table
interface UserPayload {
  name: string;
}
Deno.serve(async (req) => {
  try {
    // Check if the request method is POST
    if(req.method!=="POST"){
      return new Response("Method Not Allowed", { status: 405 });
    }
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )
    // Parse the JSON body of the request
    const { name }: UserPayload = await req.json();

    if (!name || typeof name !== "string" || name.length > 100) {
      return new Response("Invalid input", { status: 400 });
    }
    // The below line is an example of how to use the Supabase client to insert data into a table.
    const { error } = await supabase.from('temporary').insert({name});

    if (error) {
      throw error
    }
    // Return a success message as a JSON response
    const data="The data is successfully added into the database"
    return new Response(JSON.stringify({ data }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err) {
    return new Response(JSON.stringify({ message: err?.message ?? err }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500 
    })
  }
})
/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/post' \
    --header 'Authorization: Bearer <your-supabase-auth-token>' \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
