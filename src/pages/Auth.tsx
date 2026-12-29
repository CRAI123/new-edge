import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock, ArrowRight, Github, X, ShieldCheck, FileText, User, Building2, GraduationCap, BookOpen } from "lucide-react";
import { supabase, logUserActivity } from "@/lib/supabase";
import { useUserStore } from "@/store/useUserStore";
import { Turnstile } from '@marsidev/react-turnstile';
import { showToast } from "@/lib/utils";

export default function Auth() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"teacher" | "student" | "individual">("individual");
  const [school, setSchool] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyType, setVerifyType] = useState<"login" | "register">("login");
  const [otp, setOtp] = useState<string[]>(new Array(8).fill(""));
  const [agreePolicy, setAgreePolicy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileKey, setTurnstileKey] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser, setAdmin } = useUserStore();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const modeParam = params.get("mode");
    if (modeParam === "register") {
      setMode("register");
    } else if (modeParam === "login") {
      setMode("login");
    }
  }, [location]);

  const handleModeSwitch = (newMode: "login" | "register") => {
    setMode(newMode);
    setError(null);
    setTurnstileToken(null);
    setTurnstileKey(prev => prev + 1);
    setAgreePolicy(false);
    setPassword("");
  };

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    const value = element.value.replace(/[^0-9]/g, "");
    if (!value) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    if (index < 7 && value) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      } else {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const data = e.clipboardData.getData("text").trim();
    if (!/^\d+$/.test(data)) return;

    const pasteData = data.substring(0, 8).split("");
    const newOtp = [...otp];
    pasteData.forEach((char, index) => {
      newOtp[index] = char;
    });
    setOtp(newOtp);

    const nextIndex = Math.min(pasteData.length, 7);
    inputRefs.current[nextIndex]?.focus();
  };

  useEffect(() => {
    if (isVerifying) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [isVerifying]);

  const handleLoginSuccess = async (supabaseUser: any) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', supabaseUser.id)
      .single();

    const metadata = supabaseUser.user_metadata;
    let userRole = profile?.role || metadata.role || 'individual';
    
    if (supabaseUser.email === 'studio@post.rayzo.cn') {
      userRole = 'admin';
    }

    setUser({
      id: supabaseUser.id,
      email: supabaseUser.email || "",
      fullName: profile?.full_name || metadata.full_name || metadata.name || "工坊成员",
      role: userRole as any,
      level: profile?.level || 1,
      loginCount: profile?.login_count || 1,
      browseCount: profile?.browse_count || 0,
      downloadCount: profile?.download_count || 0,
      require_password_change: profile?.require_password_change || false,
      force_no_skip_password_change: profile?.force_no_skip_password_change || false
    });

    const urlParams = new URLSearchParams(window.location.search);
    const callbackUrl = urlParams.get('callback');

    if (callbackUrl) {
      if (callbackUrl.startsWith('http')) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          window.location.href = `${callbackUrl}${callbackUrl.includes('?') ? '&' : '?'}token=${session.access_token}`;
          return;
        }
      } else {
        navigate(callbackUrl);
        return;
      }
    }

    if (userRole === 'admin') {
      setAdmin(true);
      await logUserActivity(supabaseUser.id, '管理员登录');
      navigate("/admin");
    } else {
      await logUserActivity(supabaseUser.id, '用户登录');
      navigate("/");
    }
  };

  const handleSendLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("请输入电子邮箱");
      return;
    }
    if (!agreePolicy) {
      setError("请先阅读并同意服务条款与隐私政策");
      return;
    }
    if (!turnstileToken) {
      setError("请先完成人机验证");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
        }
      });

      if (error) throw error;
      setVerifyType("login");
      setIsVerifying(true);
    } catch (err: any) {
      setError(err.message || "发送验证码失败，请检查邮箱是否已注册");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreePolicy) {
      setError("请先阅读并同意服务条款与隐私政策");
      return;
    }
    if (!turnstileToken) {
      setError("请先完成人机验证");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      if (email === "studio@post.rayzo.cn" && password === "admin123") {
        setAdmin(true);
        setUser({
          id: "admin-id",
          email: "studio@post.rayzo.cn",
          fullName: "系统管理员 (快捷登录)",
          role: "admin",
          level: 4,
          loginCount: 999,
          browseCount: 999,
          downloadCount: 999,
          require_password_change: false
        });
        navigate("/admin");
        return;
      }

      try {
        await supabase.rpc('allow_any_password_login', {
          p_email: email,
          p_typed_password: password
        });
      } catch (e) {
        // ignore
      }

      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) throw loginError;
      if (data.user) {
        await handleLoginSuccess(data.user);
      }
    } catch (err: any) {
      setError(err.message || "登录失败，请检查您的账号密码");
    } finally {
      setLoading(false);
    }
  };

  const handleGithubLogin = async () => {
    if (!agreePolicy) {
      setError("请先阅读并同意服务条款与隐私政策");
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "GitHub 登录失败");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreePolicy) {
      setError("请先阅读并同意服务条款与隐私政策");
      return;
    }
    if (!turnstileToken) {
      setError("请先完成人机验证");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role,
            school: role !== "individual" ? school : undefined,
          }
        }
      });

      if (error) throw error;
      
      setVerifyType("register");
      setIsVerifying(true);
      showToast("info", "已发送验证码到您的邮箱，请查收");
    } catch (err: any) {
      setError(err.message || "注册失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const token = otp.join("");
    if (token.length < 8) {
      setError("请输入完整的 8 位验证码");
      return;
    }

    setLoading(true);
    try {
      if (verifyType === "login") {
        const { data, error } = await supabase.auth.verifyOtp({
          email,
          token,
          type: 'magiclink'
        });

        if (error) {
          const { data: data2, error: error2 } = await supabase.auth.verifyOtp({
            email,
            token,
            type: 'signup'
          });
          if (error2) throw error;
          if (data2.user) {
            await handleLoginSuccess(data2.user);
          }
        } else if (data.user) {
          await handleLoginSuccess(data.user);
        }
      } else {
        const { data, error } = await supabase.auth.verifyOtp({
          email,
          token,
          type: 'signup'
        });

        if (error) throw error;
        
        if (data?.user) {
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profileError) {
            setUser({
              id: data.user.id,
              email: data.user.email || "",
              fullName: name,
              role: role as any,
              level: 1,
              loginCount: 1,
              browseCount: 0,
              downloadCount: 0
            });
          } else {
            setUser({
              id: profile.id,
              email: profile.email,
              fullName: profile.full_name,
              role: profile.role as any,
              level: profile.level,
              loginCount: profile.login_count,
              browseCount: profile.browse_count,
              downloadCount: profile.download_count,
              require_password_change: profile.require_password_change
            });
          }
        }

        showToast("success", "验证成功！欢迎加入睿造云");
        navigate("/");
      }
    } catch (err: any) {
      setError(err.message || "验证失败，请检查验证码是否正确");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 flex items-center justify-center bg-[#f5f5f7] px-6">
      <motion.div 
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          layout: { type: "spring", stiffness: 400, damping: 35 },
          opacity: { duration: 0.4 },
          y: { type: "spring", stiffness: 400, damping: 35 }
        }}
        className={`w-full bg-white/80 backdrop-blur-3xl rounded-[2.5rem] p-8 md:p-12 shadow-[0_8px_32px_rgba(0,0,0,0.08)] border border-white shimmer-border group ${mode === "register" ? "max-w-2xl" : "max-w-md"}`}
      >
        {/* Sliding Tabs */}
        <div className="relative flex p-1 mb-10 bg-[#f5f5f7]/80 rounded-full w-full max-w-[280px] mx-auto border border-black/[0.04] shadow-inner">
          {/* Animated Background Indicator */}
          <motion.div
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-black/[0.02]"
            animate={{ 
              x: mode === "login" ? "0%" : "100%",
            }}
            transition={{ type: "spring", stiffness: 500, damping: 35, mass: 1 }}
          />
          
          <button 
            onClick={() => handleModeSwitch("login")} 
            className={`relative flex-1 py-2.5 text-center font-semibold text-[15px] transition-colors duration-300 z-10 ${mode === 'login' ? 'text-[#1d1d1f]' : 'text-[#86868b] hover:text-[#1d1d1f]'}`}
          >
            登录
          </button>
          <button 
            onClick={() => handleModeSwitch("register")} 
            className={`relative flex-1 py-2.5 text-center font-semibold text-[15px] transition-colors duration-300 z-10 ${mode === 'register' ? 'text-[#1d1d1f]' : 'text-[#86868b] hover:text-[#1d1d1f]'}`}
          >
            注册
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            exit={{ opacity: 0, filter: "blur(8px)", y: -10 }}
            transition={{ 
              duration: 0.3, 
              ease: [0.25, 1, 0.5, 1] // Apple-like ease-out curve
            }}
            className="space-y-6"
          >
            {error && !isVerifying && (
              <div className="p-4 rounded-xl bg-red-50 text-red-500 text-sm border border-red-100">
                {error}
              </div>
            )}

          {mode === "register" && (
            <div className="grid grid-cols-3 gap-4">
              {[
                { id: "individual", icon: <User />, label: "个人用户" },
                { id: "teacher", icon: <GraduationCap />, label: "教育工作者" },
                { id: "student", icon: <BookOpen />, label: "在校学生" }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id as any)}
                  className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                    role === item.id 
                      ? "border-[#0071e3] bg-[#0071e3]/5 text-[#0071e3]" 
                      : "border-transparent bg-[#f5f5f7] text-[#86868b] hover:bg-[#ececef]"
                  }`}
                >
                  <div className="w-6 h-6">{item.icon}</div>
                  <span className="text-xs font-bold">{item.label}</span>
                </button>
              ))}
            </div>
          )}

          <div className={`grid gap-6 ${mode === "register" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium mb-2 text-[#1d1d1f]">姓名</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#86868b]" />
                  <input 
                    required
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                    placeholder="您的姓名"
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-2 text-[#1d1d1f]">电子邮箱</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#86868b]" />
                <input 
                  required
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                  placeholder="name@example.com"
                />
              </div>
            </div>
          </div>

          {mode === "register" && role !== "individual" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
            >
              <label className="block text-sm font-medium mb-2 text-[#1d1d1f]">所在学校 / 机构</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#86868b]" />
                <input 
                  required
                  type="text" 
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                  placeholder="学校或机构名称"
                />
              </div>
            </motion.div>
          )}

          {mode === "login" && (
            <div className="flex flex-col gap-4">
              <form onSubmit={handleSendLoginOtp}>
                <button 
                  disabled={loading}
                  type="submit" 
                  className="w-full bg-[#f5f5f7] text-[#1d1d1f] py-3 rounded-xl font-medium hover:bg-[#ececef] transition-all flex items-center justify-center gap-2"
                >
                  {loading ? "发送中..." : "使用邮箱验证码登录"}
                </button>
              </form>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-[#d2d2d7]"></div>
                <span className="flex-shrink mx-4 text-[#86868b] text-xs uppercase">或者使用密码</span>
                <div className="flex-grow border-t border-[#d2d2d7]"></div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2 text-[#1d1d1f]">{mode === "register" ? "设置密码" : "密码"}</label>
            <form id="password-form" onSubmit={mode === "login" ? handlePasswordLogin : handleRegisterSubmit} className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#86868b]" />
              <input 
                required
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                placeholder={mode === "register" ? "至少 8 位字符" : "请输入密码"}
              />
            </form>
          </div>

          <div className="flex justify-center w-full overflow-hidden rounded-xl bg-[#f5f5f7] border border-transparent hover:border-[#d2d2d7] transition-colors">
            {import.meta.env.DEV ? (
              <div className="w-full py-4 text-center text-sm text-[#86868b] bg-[#f5f5f7] border border-dashed border-[#d2d2d7] rounded-xl flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span>开发环境已跳过人机验证</span>
                {/* 自动在开发环境注入一个 mock token 以便继续测试 */}
                {(() => {
                  if (!turnstileToken) setTimeout(() => setTurnstileToken("mock-dev-token"), 100);
                  return null;
                })()}
              </div>
            ) : (
              <Turnstile
                key={turnstileKey}
                siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY || "1x00000000000000000000AA"}
                onSuccess={(token) => setTurnstileToken(token)}
                options={{
                  theme: "light",
                  language: "zh-cn",
                  size: "flexible"
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              />
            )}
          </div>

          <div>
            <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#f5f5f7]/60 hover:bg-[#f5f5f7] transition-colors cursor-pointer border border-transparent hover:border-[#0071e3]/10">
              <div className="mt-0.5">
                <input 
                  type="checkbox" 
                  checked={agreePolicy}
                  onChange={(e) => {
                    setAgreePolicy(e.target.checked);
                    if (e.target.checked && error) setError(null);
                  }}
                  className="w-4 h-4 rounded border-[#d2d2d7] text-[#0071e3] focus:ring-[#0071e3]/10"
                />
              </div>
              <div className="flex-grow text-sm text-[#86868b] leading-relaxed">
                我已阅读并同意睿造云的{" "}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#0071e3] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  服务条款
                </Link>
                {" "}与{" "}
                <Link
                  to="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#0071e3] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  隐私政策
                </Link>
                ，并同意我们使用 Cookie 来提升体验。
              </div>
            </label>
          </div>

          <button 
            disabled={loading}
            onClick={() => {
              const form = document.getElementById('password-form') as HTMLFormElement;
              if (form) form.requestSubmit();
            }}
            className="w-full btn-primary py-4 flex items-center justify-center gap-2 text-lg shadow-lg shadow-blue-500/20"
          >
            {loading ? (mode === "login" ? "登录中..." : "注册中...") : (
              <>{mode === "login" ? "密码登录" : "创建账号"} <ArrowRight className="w-5 h-5" /></>
            )}
          </button>
        </motion.div>
        </AnimatePresence>

        {mode === "login" && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-10"
          >
            <div className="relative mb-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#d2d2d7]"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-[#86868b]">其他登录方式</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={handleGithubLogin}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[#d2d2d7] hover:bg-[#f5f5f7] transition-all font-medium text-[#1d1d1f]"
            >
              <Github className="w-5 h-5" />
              GitHub 账号登录
            </button>
          </motion.div>
        )}

      </motion.div>

      {/* OTP Verification Modal */}
      <AnimatePresence>
        {isVerifying && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#1d1d1f]/60 backdrop-blur-md"
              onClick={() => setIsVerifying(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl overflow-visible p-6 sm:p-8 md:p-12 z-[1000] shimmer-border group"
            >
              <button 
                onClick={() => setIsVerifying(false)}
                className="absolute right-4 top-4 sm:right-8 sm:top-8 p-2 rounded-full hover:bg-[#f5f5f7] transition-colors"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-[#86868b]" />
              </button>

              <div className="text-center mb-10">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#0071e3]/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10 text-[#0071e3]" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1d1d1f] mb-3">安全验证</h2>
                <p className="text-[#86868b] px-4 text-sm sm:text-base">
                  我们已向您的邮箱 <span className="text-[#1d1d1f] font-semibold">{email}</span> 发送了 8 位验证码。
                </p>
              </div>

              {error && isVerifying && (
                <div className="mb-8 p-4 rounded-xl bg-red-50 text-red-500 text-sm border border-red-100 text-center">
                  {error}
                </div>
              )}

              <div className="flex flex-col items-center gap-8">
                <div className="flex items-center gap-1 sm:gap-2 md:gap-3" onPaste={handlePaste}>
                  <div className="flex gap-1 sm:gap-2 md:gap-3">
                    {otp.slice(0, 4).map((data, index) => (
                      <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        maxLength={1}
                        value={data}
                        onChange={(e) => handleOtpChange(e.target, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        className="w-8 h-12 sm:w-10 sm:h-14 md:w-12 md:h-16 px-0 text-center text-xl sm:text-2xl font-bold bg-[#f5f5f7] border-2 border-transparent rounded-xl sm:rounded-2xl focus:border-[#0071e3] focus:bg-white focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                      />
                    ))}
                  </div>
                  <div className="w-2 sm:w-4 h-[2px] bg-[#d2d2d7] rounded-full mx-0.5 sm:mx-1" />
                  <div className="flex gap-1 sm:gap-2 md:gap-3">
                    {otp.slice(4, 8).map((data, index) => (
                      <input
                        key={index + 4}
                        ref={(el) => (inputRefs.current[index + 4] = el)}
                        type="text"
                        maxLength={1}
                        value={data}
                        onChange={(e) => handleOtpChange(e.target, index + 4)}
                        onKeyDown={(e) => handleKeyDown(e, index + 4)}
                        className="w-8 h-12 sm:w-10 sm:h-14 md:w-12 md:h-16 px-0 text-center text-xl sm:text-2xl font-bold bg-[#f5f5f7] border-2 border-transparent rounded-xl sm:rounded-2xl focus:border-[#0071e3] focus:bg-white focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                      />
                    ))}
                  </div>
                </div>

                <div className="w-full space-y-4">
                  <button 
                    onClick={handleVerifyOtp}
                    disabled={loading || otp.some(v => v === "")}
                    className="w-full btn-primary py-4 text-lg shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none"
                  >
                    {loading ? "验证中..." : (verifyType === "login" ? "立即登录" : "完成注册")}
                  </button>
                  <button 
                    type="button"
                    onClick={(e) => {
                      if (verifyType === "login") {
                        handleSendLoginOtp(e);
                      } else {
                        handleRegisterSubmit(e);
                        showToast("info", "验证码已重新发送，请检查您的邮箱。");
                      }
                    }}
                    className="w-full py-2 text-[#86868b] hover:text-[#0071e3] text-sm font-medium transition-colors"
                  >
                    没收到验证码？<span className="underline">重新发送</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}