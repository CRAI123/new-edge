import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Zap, BookOpen, ShoppingBag, Sparkles, Award, Users, FileCheck, Palette, Printer, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useUserStore } from "@/store/useUserStore";
import { showToast } from "@/lib/utils";

// 新增：全局白皮书防盗预览弹窗组件
function WhitepaperPreviewModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
    };
    window.addEventListener('open-whitepaper-preview', handleOpen);
    return () => window.removeEventListener('open-whitepaper-preview', handleOpen);
  }, []);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      {/* 顶部控制栏 */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-black/50 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 z-[100000]">
        <div className="text-white font-medium flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#00c6ff]" />
          <span>2026 睿造云白皮书 - 在线预览</span>
        </div>
        <button 
          onClick={() => setIsOpen(false)}
          className="text-white/70 hover:text-white bg-white/10 hover:bg-rose-500/80 px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
        >
          关闭预览
        </button>
      </div>

      {/* 预览主体容器（防盗水印覆盖层） */}
      <div className="relative w-full max-w-5xl h-[85vh] mt-16 bg-[#333] rounded-2xl overflow-hidden shadow-2xl">
        {/* PDF iframe */}
        <iframe 
          src="/3D打印机选机白皮书.pdf#toolbar=0&navpanes=0&scrollbar=0" 
          className="w-full h-full border-none"
          title="Whitepaper Preview"
        />

        {/* 右上角防盗水印（穿透点击，保持与课件中心一致的极简蓝字风格） */}
        <div className="absolute top-6 right-6 pointer-events-none z-50">
          <div className="px-4 py-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
            <span className="text-[#0071e3] font-bold text-sm tracking-wide" style={{ textShadow: "0 1px 2px rgba(255,255,255,0.8)" }}>
              Rayzo | 让科创教育触手可及
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// 高级 3D 悬浮卡片组件
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1200 }}
      className={`relative ${className}`}
    >
      <div style={{ transform: "translateZ(40px)" }} className="h-full">
        {children}
      </div>
    </motion.div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1]
    }
  }
};

function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

function StatCounter({ target, suffix, label, icon, color, isLoading = false }: { target: number; suffix?: string; label: string; icon: React.ReactNode; color: string; isLoading?: boolean }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const count = useCountUp(target, 2200, inView);
  return (
    <TiltCard>
      <div ref={ref} className="p-5 md:p-8 rounded-[2rem] bg-white/60 backdrop-blur-md border border-[#f0f0f5] shadow-sm hover:shadow-2xl hover:shadow-black/5 transition-all duration-500 relative overflow-hidden group h-full">
        <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full ${color} blur-3xl group-hover:opacity-100 transition-opacity duration-500 opacity-50`}></div>
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="mb-4 md:mb-6 p-3 w-fit rounded-2xl bg-white border border-[#f0f0f5] shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">{icon}</div>
          {isLoading ? (
            <div className="h-[40px] md:h-[60px] flex items-center">
              <div className="w-12 h-1 bg-gray-200 animate-pulse rounded-full"></div>
            </div>
          ) : (
            <div className="text-3xl md:text-5xl font-bold gradient-text-dual mb-1 md:mb-2 leading-none tracking-tight">
              {count}{suffix}
            </div>
          )}
          <div className="text-[12px] md:text-sm text-[#86868b] font-medium">{label}</div>
        </div>
      </div>
    </TiltCard>
  );
}

// 动态运行时间组件
function UptimeCounter({ startDate }: { startDate: string }) {
  const [uptime, setUptime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const start = new Date(startDate).getTime();
    
    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = now - start;
      
      setUptime({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000)
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [startDate]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.5 }}
      className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/40 backdrop-blur-md border border-white/60 shadow-[0_0_15px_rgba(40,205,65,0.1)] hover:shadow-[0_0_25px_rgba(40,205,65,0.2)] transition-shadow mt-8 mx-auto cursor-default"
    >
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-[#28cd41] animate-pulse shadow-[0_0_8px_rgba(40,205,65,0.8)]"></div>
        <span className="text-[13px] font-medium text-[#86868b]">平台已稳定运行</span>
      </div>
      <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#1d1d1f] font-mono">
        <span>{uptime.days}</span><span className="text-[12px] font-normal text-[#86868b] mr-1">天</span>
        <span>{uptime.hours.toString().padStart(2, '0')}</span><span className="text-[12px] font-normal text-[#86868b] mr-1">时</span>
        <span>{uptime.minutes.toString().padStart(2, '0')}</span><span className="text-[12px] font-normal text-[#86868b] mr-1">分</span>
        <span className="text-[#0071e3] w-5 text-center inline-block">{uptime.seconds.toString().padStart(2, '0')}</span><span className="text-[12px] font-normal text-[#86868b]">秒</span>
      </div>
    </motion.div>
  );
}

import { supabase } from "@/lib/supabase";

export default function Home() {
  const [stats, setStats] = useState({
    schools: 0,
    resources: 0,
    printers: 0,
    tools: 3, // 成本计算器、参数查询、故障排查
    isLoading: true
  });
  const [heroSearch, setHeroSearch] = useState("");
  const navigate = useNavigate();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/resources?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate('/resources');
    }
  };

  useEffect(() => {
    async function fetchStats() {
      try {
        const [
          { count: schoolsCount },
          { count: resourcesCount },
          { count: printersCount }
        ] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true }).not('school', 'is', null),
          supabase.from('resources').select('*', { count: 'exact', head: true }).eq('status', 'published'),
          supabase.from('printers').select('*', { count: 'exact', head: true }).or('status.eq.published,status.is.null')
        ]);

        setStats({
          schools: schoolsCount || 0,
          resources: resourcesCount || 0,
          printers: printersCount || 0,
          tools: 3,
          isLoading: false
        });
      } catch (err) {
        console.error("Failed to fetch home stats:", err);
        setStats(prev => ({ ...prev, isLoading: false }));
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="w-full">
      <WhitepaperPreviewModal />
      {/* Hero Section */}
      <section className="relative min-h-[58vh] flex flex-col items-center justify-center text-center px-5 pt-8 md:pt-14 pb-16 bg-white overflow-hidden">
        {/* 极简网格背景 */}
        <div className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        
        {/* 背景光晕 - 减弱 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-40 -left-32 w-[600px] h-[600px] rounded-full bg-[#0071e3]/3 blur-[120px]" />
          <div className="absolute -bottom-32 -right-24 w-[600px] h-[600px] rounded-full bg-[#28cd41]/3 blur-[130px]" />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-5xl z-10 w-full"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f5f5f7] border border-[#d2d2d7]/30 shadow-sm mb-8">
            <Sparkles className="w-4 h-4 text-[#0071e3]" />
            <span className="text-sm font-bold text-[#1d1d1f]">睿造云 Rayzo Cloud · 让科创教育触手可及</span>
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-[clamp(1.65rem,7.8vw,3.2rem)] md:text-6xl font-black tracking-tight mb-6 text-[#1d1d1f] leading-[1.1]">
            找课件，学建模，<br />
            <span className="gradient-text-hero">动手做出第一件作品</span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-base md:text-xl text-[#596371] mb-7 max-w-3xl mx-auto font-medium leading-relaxed">
            从 3D 打印入门到 Python 编程，按学段找课件，打印前查参数、算成本。
          </motion.p>

          {/* 首页核心搜索框 */}
          <motion.div variants={itemVariants} className="max-w-2xl mx-auto mb-5 relative group">
            <form onSubmit={handleHeroSearch} className="relative flex items-center">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#86868b] group-focus-within:text-[#0071e3] transition-colors">
                <Search className="w-6 h-6" />
              </div>
              <input 
                type="text" 
                placeholder="搜索课件，如 Python"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                className="w-full pl-14 pr-24 md:pr-32 py-4 rounded-[2rem] bg-[#f5f5f7] border-2 border-transparent focus:bg-white focus:border-[#0071e3] outline-none transition-all shadow-xl shadow-black/5 text-lg"
              />
              <button 
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-5 md:px-8 py-3 rounded-full bg-[#1d1d1f] text-white font-bold hover:bg-black transition-all active:scale-95 text-sm ripple-target"
              >
                搜索
              </button>
            </form>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-wrap justify-center items-center gap-2 md:gap-3 relative z-20 [&>a]:max-sm:px-3 [&>a]:max-sm:text-[13px] [&>a]:max-sm:gap-1">
            <Link to="/ai" className="inline-flex items-center gap-2 rounded-full bg-[#0865ce] text-white text-sm font-semibold px-5 py-3 hover:bg-blue-800"><Sparkles size={17} />AI 帮我备课</Link>
            <Link to="/ai?task=fix" className="inline-flex items-center gap-2 rounded-full bg-blue-50 text-blue-800 text-sm font-semibold px-5 py-3 hover:bg-blue-100">打印排障<ArrowRight size={15} /></Link>
            <Link to="/ai?task=cost" className="inline-flex items-center gap-2 rounded-full bg-blue-50 text-blue-800 text-sm font-semibold px-5 py-3 hover:bg-blue-100">算成本<ArrowRight size={15} /></Link>
          </motion.div>
        </motion.div>
        
        <motion.div 
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 1, ease: "easeOut" }}
          className="mt-20 w-full max-w-5xl z-10 px-4"
        >
          <div className="w-full aspect-video rounded-[3rem] shadow-2xl overflow-hidden bg-white border border-[#d2d2d7]/30 group animate-float relative">
            <img 
              src="https://core-normal.traeapi.us/api/ide/v1/text_to_image?prompt=modern+maker+education+studio+with+3D+printers+and+computers+clean+bright+minimalist+high+quality+photography+soft+natural+lighting+educational+technology+atmosphere&image_size=landscape_16_9" 
              alt="Rayzo Cloud Workspace"
              className="w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-105"
            />
          </div>
        </motion.div>
      </section>

      {/* Stats Section - 数字滚动动画 */}
      <section className="section-padding bg-white relative z-10 -mt-10">
        <div className="max-w-7xl mx-auto p-4 md:p-8 rounded-[2.5rem] bg-white/50 backdrop-blur-2xl border border-white/80 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)]">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <StatCounter
              target={stats.schools}
              suffix="+"
              label="合作中小学校"
              icon={<Users className="w-6 h-6 text-[#0071e3]" />}
              color="bg-[#0071e3]/20"
              isLoading={stats.isLoading}
            />
            <StatCounter
              target={stats.resources}
              suffix="+"
              label="精选课件资源"
              icon={<FileCheck className="w-6 h-6 text-[#28cd41]" />}
              color="bg-[#28cd41]/20"
              isLoading={stats.isLoading}
            />
            <StatCounter
              target={stats.printers}
              suffix="+"
              label="展示机型方案"
              icon={<Printer className="w-6 h-6 text-[#0071e3]" />}
              color="bg-[#00c6ff]/20"
              isLoading={stats.isLoading}
            />
            <StatCounter
              target={stats.tools}
              suffix=""
              label="创作小工具"
              icon={<Sparkles className="w-6 h-6 text-[#28cd41]" />}
              color="bg-[#28cd41]/20"
              isLoading={stats.isLoading}
            />
          </div>
        </div>
      </section>

      {/* Whitepaper Banner Section */}
      <section className="section-padding bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <TiltCard>
              <div className="relative rounded-[3rem] overflow-hidden bg-[#1d1d1f] flex flex-col items-center justify-center shadow-2xl group border border-[#333] text-center px-6 py-16 md:py-24">
                {/* 炫酷的背景光晕 */}
                <div className="absolute -left-32 -top-32 w-[500px] h-[500px] rounded-full bg-[#0071e3]/30 blur-[120px] pointer-events-none group-hover:bg-[#0071e3]/40 transition-colors duration-700"></div>
                <div className="absolute -right-32 -bottom-32 w-[500px] h-[500px] rounded-full bg-[#28cd41]/20 blur-[120px] pointer-events-none group-hover:bg-[#28cd41]/30 transition-colors duration-700"></div>
                
                {/* 居中内容区 */}
                <div className="relative z-10 flex flex-col justify-center items-center max-w-3xl mx-auto">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm font-bold uppercase tracking-wider mb-8 border border-white/20 backdrop-blur-md">
                    <Sparkles className="w-4 h-4 text-[#00c6ff]" />
                    重磅发布
                  </div>
                  <h2 className="text-3xl md:text-4xl lg:text-[46px] font-bold text-white mb-6 leading-tight">
                    2026 睿造云白皮书 <br />
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00c6ff] to-[#28cd41] mt-2 inline-block">重新定义创客设备选型</span>
                  </h2>
                  <p className="text-[#e5e5ea] text-[17px] mb-12 leading-relaxed font-medium max-w-2xl">
                    从核心参数解析到真实场景评测，为您深度揭秘中小学信息科技实验室与创客空间的 3D 打印设备最优解。
                  </p>
                  
                  {/* 预览按钮 */}
                  <button 
                    onClick={() => {
                      const event = new CustomEvent('open-whitepaper-preview');
                      window.dispatchEvent(event);
                    }}
                    className="group/btn relative inline-flex items-center justify-center px-10 py-4 bg-white text-[#1d1d1f] font-bold rounded-full overflow-hidden transition-transform hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] cursor-pointer border-none"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-[#00c6ff]/20 to-[#28cd41]/20 translate-x-[-100%] group-hover/btn:translate-x-0 transition-transform duration-500"></div>
                    <span className="relative flex items-center gap-3">
                      <BookOpen className="w-5 h-5" />
                      在线预览白皮书
                      <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </span>
                  </button>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* Core Services Section */}
      <section className="section-padding bg-[#f5f5f7] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-[420px] h-[420px] rounded-full bg-[#0071e3]/5 blur-[120px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white text-[#86868b] text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
                Explore Rayzo
              </div>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.08 }}
              className="text-4xl md:text-5xl font-black text-[#1d1d1f] mb-6"
            >
              开启你的 <span className="gradient-text-dual">智造之旅</span>
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <BookOpen className="w-8 h-8" />,
                title: "课件资源中心",
                desc: "按学段筛选，涵盖建模、编程与科创项目包。",
                link: "/resources",
                color: "bg-blue-500",
                lightColor: "bg-blue-50",
                textColor: "text-blue-600"
              },
              {
                icon: <Palette className="w-8 h-8" />,
                title: "创客工具箱",
                desc: "免登录使用成本计算器、参数速查与故障排查。",
                link: "/advice",
                color: "bg-emerald-500",
                lightColor: "bg-emerald-50",
                textColor: "text-emerald-600"
              },
              {
                icon: <Printer className="w-8 h-8" />,
                title: "设备方案参考",
                desc: "专业创客团队亲测，提供实验室选机建议。",
                link: "/printers",
                color: "bg-orange-500",
                lightColor: "bg-orange-50",
                textColor: "text-orange-600"
              },
              {
                icon: <ShoppingBag className="w-8 h-8" />,
                title: "原创周边",
                desc: "睿造云原创 IP 形象文创，即将惊喜上线。",
                link: "/products",
                color: "bg-purple-500",
                lightColor: "bg-purple-50",
                textColor: "text-purple-600"
              }
            ].map((service, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="h-full"
              >
                <Link to={service.link} className="block h-full group">
                  <div className="h-full p-8 rounded-[2.5rem] bg-white border border-[#d2d2d7]/30 hover:border-transparent transition-all duration-500 shadow-sm hover:shadow-2xl hover:shadow-black/5 flex flex-col relative overflow-hidden">
                    <div className={`absolute top-0 right-0 w-32 h-32 ${service.lightColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-3xl -mr-16 -mt-16`} />
                    
                    <div className={`w-16 h-16 rounded-2xl ${service.lightColor} ${service.textColor} flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
                      {service.icon}
                    </div>
                    
                    <h3 className="text-xl font-bold text-[#1d1d1f] mb-4 group-hover:text-[#0071e3] transition-colors">{service.title}</h3>
                    <p className="text-[#86868b] text-sm leading-relaxed mb-8 flex-grow">{service.desc}</p>
                    
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1d1d1f] group-hover:text-[#0071e3] transition-colors">
                      立即进入 <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Education Focus Section */}
      <section className="section-padding bg-white relative overflow-hidden">
        {/* 辅助装饰光晕 */}
        <div className="absolute top-10 right-10 w-[360px] h-[360px] rounded-full bg-[#28cd41]/5 blur-[90px] animate-halo pointer-events-none"></div>

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-20 relative z-10">
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-block px-4 py-1 rounded-full bg-[#E6F4FF] text-[#0071e3] text-sm font-bold mb-6">教育专项</div>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.08 }}
              className="heading-medium mb-8 leading-tight"
            >
              助力中小学 <span className="gradient-text-dual">科创教育</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.16 }}
              className="text-description mb-10"
            >
              我们深知教育者的需求，精心打造了符合国家信息科技课程标准的课件包。从创意设计基础到编程项目实践，让课堂教学更有趣、更高效。
            </motion.p>
            <div className="grid grid-cols-2 gap-6 mb-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.2 }}
              >
                <TiltCard>
                  <div className="p-6 rounded-3xl bg-[#f5f5f7] shadow-sm card-hover relative overflow-hidden group shimmer-card h-full">
                    <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-[#0071e3]/10 blur-2xl group-hover:bg-[#0071e3]/25 transition-colors"></div>
                    <div className="relative">
                      <div className="text-4xl font-bold gradient-text-dual mb-2 leading-none">500+</div>
                      <div className="text-sm text-[#86868b]">精选课件资源</div>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.28 }}
              >
                <TiltCard>
                  <div className="p-6 rounded-3xl bg-[#f5f5f7] shadow-sm card-hover relative overflow-hidden group shimmer-card h-full">
                    <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-[#28cd41]/10 blur-2xl group-hover:bg-[#28cd41]/25 transition-colors"></div>
                    <div className="relative">
                      <div className="text-4xl font-bold gradient-text-dual mb-2 leading-none">128+</div>
                      <div className="text-sm text-[#86868b]">合作中小学校</div>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.36 }}
            >
              <Link to="/resources" className="btn-primary px-10 py-4 ripple-target inline-flex items-center justify-center">
                <span>浏览课件库</span>
              </Link>
            </motion.div>
          </div>
          <motion.div
            initial={{ scale: 0.9, opacity: 0, x: 30 }}
            whileInView={{ scale: 1, opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.12 }}
            className="flex-1 w-full"
          >
            <TiltCard>
              <div 
                className="rounded-[3rem] shadow-2xl overflow-hidden relative shimmer-border group animate-float"
              >
                <img 
                  src="https://core-normal.trae.ai/api/ide/v1/text_to_image?prompt=realistic+manga+illustration+cute+3D+robot+mascot+character+on+computer+screen+elementary+school+child+happy+designing+clean+line+art+cell+shading+soft+pastel+colors+simple+clean+white+background+no+brand+logo+no+watermark+authentic+anime+style&image_size=square_hd" 
                  alt="Education Resources"
                  className="w-full h-full object-cover transition-transform duration-[1.4s] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="section-padding bg-[#f5f5f7] text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
          className="max-w-4xl mx-auto py-24 rounded-[4rem] bg-white shadow-xl border border-white/60 relative overflow-hidden card-hover"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#0071e3]/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#28cd41]/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
          
          <h2 className="heading-medium mb-8 z-10 relative">
            加入 <span className="gradient-text-dual">睿造云</span>
          </h2>
          <p className="text-description mb-12 px-6 z-10 relative max-w-2xl mx-auto">
            立即注册以获取免费的信息科技课件资源包，并订阅最新的创作工具更新邮件。
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 md:gap-6 z-10 relative">
            <Link to="/auth?mode=signup" className="btn-primary text-lg px-12 ripple-target inline-flex items-center justify-center h-[56px] w-full sm:w-[220px]">
              <span>免费注册</span>
            </Link>
            <Link to="/contact" className="btn-secondary text-lg px-12 bg-white ripple-target inline-flex items-center justify-center h-[56px] w-full sm:w-[220px]">
              <span>咨询合作</span>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
