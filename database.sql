CREATE TABLE IF NOT EXISTS public.vault_dumps (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    vault_dump TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vault_entries (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    vault_id TEXT,
    type TEXT,
    data TEXT,
    public_address TEXT,
    private_key TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Allow connection to the database
GRANT CONNECT ON DATABASE metamask TO metamask_user;

-- Allow using the schema (required for table access)
GRANT USAGE ON SCHEMA public TO metamask_user;

-- Grant only INSERT on the specific table
GRANT INSERT ON TABLE public.vault_entries TO metamask_user;

GRANT INSERT ON TABLE public.vault_dumps TO metamask_user;

