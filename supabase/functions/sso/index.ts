// Engangsnøkkel for søsterlenken Tidsdykk ⇄ Dypdykk. Den innloggede brukeren får en engangs innloggingsnøkkel (ingen e-post sendes),
// som det andre spillet løser inn med verifyOtp({token_hash, type:'magiclink'}). Gjester kan ikke overføres.
// Deployes med «Verify JWT» av: funksjonen sjekker selv brukerens token.
import { createClient } from 'npm:@supabase/supabase-js@2'

const OK = [/^https:\/\/(www\.)?(dypdykk|tidsdykk)\.no$/, /^https:\/\/fritz1975\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/]

// Nye prosjekter har sb_secret_-nøkler i SUPABASE_SECRET_KEYS; eldre har bare service role-nøkkelen
const KEY = (Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'))[0] as string) || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

Deno.serve(async (req) => {
  const o = req.headers.get('Origin') || ''
  const cors = { 'Access-Control-Allow-Origin': OK.some((r) => r.test(o)) ? o : 'https://dypdykk.no', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' }
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })
  if (req.method !== 'POST') return json({ error: 'POST' }, 405)
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, KEY, { auth: { persistSession: false } })
  const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
  const { data: { user } } = await admin.auth.getUser(jwt)
  if (!user || user.is_anonymous || !user.email) return json({ error: 'Ikke innlogget' }, 401)
  const { data, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email: user.email })
  if (error || !data?.properties?.hashed_token) return json({ error: 'Kunne ikke lage nøkkel' }, 500)
  return json({ h: data.properties.hashed_token, u: user.id })
})
