Supabase Edge Functions
=======================

This folder contains a `public-buildings` Edge Function ready to deploy.

Deploy
------

1) Log in and link project (replace with your project ref):

```
cd supabase
supabase login
supabase link --project-ref tltccyjfjslrrlsjjwvm
```

2) Set required secrets:

```
supabase secrets set SUPABASE_URL=https://tltccyjfjslrrlsjjwvm.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<your service role key>
```

3) Deploy the function:

```
supabase functions deploy public-buildings
```

Invoke URL
----------

```
https://tltccyjfjslrrlsjjwvm.supabase.co/functions/v1/public-buildings
```

Query params: `search`, `limit` (default 20, max 100)

Example:

```
curl "https://tltccyjfjslrrlsjjwvm.supabase.co/functions/v1/public-buildings?search=marina&limit=10"
```

