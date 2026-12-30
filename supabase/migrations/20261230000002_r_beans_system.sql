-- 增加 R 豆（R-beans）系统和免费额度追踪
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS r_beans INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS has_used_free_team BOOLEAN DEFAULT FALSE;

-- 创建 R 豆交易记录表
CREATE TABLE IF NOT EXISTS public.r_bean_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL, -- 正数为充值/奖励，负数为消耗
    reason TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS 策略
ALTER TABLE public.r_bean_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions" ON public.r_bean_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- 初始为每个现有用户发放一些 R 豆或设置初始状态
-- 这里假设新注册用户会有 0 R 豆，但可以免费组建一次
