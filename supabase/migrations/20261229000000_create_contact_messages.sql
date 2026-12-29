-- Create contact_messages table
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, processed
    created_at TIMESTAMPTZ DEFAULT now(),
    user_id UUID REFERENCES auth.users(id) -- Optional: link to registered user
);

-- Enable RLS
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public submission)
CREATE POLICY "Allow public to insert contact messages" ON public.contact_messages
    FOR INSERT WITH CHECK (true);

-- Allow admins to read/update
CREATE POLICY "Allow admins to manage contact messages" ON public.contact_messages
    USING (auth.uid() IN (
        SELECT id FROM public.profiles WHERE role = 'admin'
    ));
