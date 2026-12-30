-- AI Studio Tables
-- 存储用户生成的自定义智能体
CREATE TABLE IF NOT EXISTS public.custom_agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    instructions TEXT,
    icon TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 存储用户组建的 AI 团队
CREATE TABLE IF NOT EXISTS public.custom_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    mission TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 团队成员中间表
CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID REFERENCES public.custom_teams(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES public.custom_agents(id) ON DELETE CASCADE,
    task TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security)
ALTER TABLE public.custom_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- Policies for custom_agents
CREATE POLICY "Users can view their own agents" ON public.custom_agents
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own agents" ON public.custom_agents
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own agents" ON public.custom_agents
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own agents" ON public.custom_agents
    FOR DELETE USING (auth.uid() = user_id);

-- Policies for custom_teams
CREATE POLICY "Users can view their own teams" ON public.custom_teams
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own teams" ON public.custom_teams
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own teams" ON public.custom_teams
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own teams" ON public.custom_teams
    FOR DELETE USING (auth.uid() = user_id);

-- Policies for team_members (linked via team ownership)
CREATE POLICY "Users can view their team members" ON public.team_members
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.custom_teams
            WHERE id = team_members.team_id AND user_id = auth.uid()
        )
    );
CREATE POLICY "Users can insert team members" ON public.team_members
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.custom_teams
            WHERE id = team_members.team_id AND user_id = auth.uid()
        )
    );
CREATE POLICY "Users can update team members" ON public.team_members
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.custom_teams
            WHERE id = team_members.team_id AND user_id = auth.uid()
        )
    );
CREATE POLICY "Users can delete team members" ON public.team_members
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.custom_teams
            WHERE id = team_members.team_id AND user_id = auth.uid()
        )
    );
