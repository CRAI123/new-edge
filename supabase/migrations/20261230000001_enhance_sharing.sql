-- AI Studio Tables Enhancement
-- 1. 为 custom_teams 增加共享字段
ALTER TABLE public.custom_teams ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE;
ALTER TABLE public.custom_teams ADD COLUMN IF NOT EXISTS share_count INTEGER DEFAULT 0;
ALTER TABLE public.custom_teams ADD COLUMN IF NOT EXISTS author_name TEXT;

-- 2. 为 custom_agents 增加描述和元数据
ALTER TABLE public.custom_agents ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.custom_agents ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'DeepSeek'; -- 默认模型源

-- 3. 增强 RLS 策略，支持公开查看
-- 允许所有人查看标记为 is_public 的团队
CREATE POLICY "Anyone can view public teams" ON public.custom_teams
    FOR SELECT USING (is_public = TRUE OR auth.uid() = user_id);

-- 关联的成员也需要能被公开查看
CREATE POLICY "Anyone can view public team members" ON public.team_members
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.custom_teams
            WHERE id = team_members.team_id AND (is_public = TRUE OR user_id = auth.uid())
        )
    );

-- 关联的智能体也需要能被公开查看
CREATE POLICY "Anyone can view agents in public teams" ON public.custom_agents
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.team_members tm
            JOIN public.custom_teams ct ON tm.team_id = ct.id
            WHERE tm.agent_id = custom_agents.id AND (ct.is_public = TRUE OR ct.user_id = auth.uid())
        )
        OR auth.uid() = user_id
    );
