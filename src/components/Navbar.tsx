import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, GraduationCap, Printer, ShoppingBag, Wrench, Sparkles, User, LogIn, LayoutDashboard, LogOut, Settings, ChevronDown, Menu, X, ShieldAlert, Coins } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";
import MemberBadge from "./Badge/MemberBadge";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

const educationLinks = [
  { to: "/education", label: "教育首页", icon: GraduationCap },
  { to: "/ai", label: "AI 创客助手", icon: Sparkles },
  { to: "/resources", label: "课件资源", icon: BookOpen },
  { to: "/advice", label: "创客工具箱", icon: Wrench },
  { to: "/printers", label: "设备方案", icon: Printer },
  { to: "/products", label: "原创周边", icon: ShoppingBag },
];

export default function Navbar() {
  const { user, isAdmin, setUser } = useUserStore();
  const [openMenu, setOpenMenu] = useState<"education" | "account" | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isDropdownOpen = openMenu === "account";
  const educationOpen = openMenu === "education";
  const educationActive = educationLinks.some(link => link.to === location.pathname);

  function closeMenus() {
    setOpenMenu(null);
    setIsMobileMenuOpen(false);
  }

  useEffect(() => { closeMenus(); }, [location.key]);

  useEffect(() => {
    if (!openMenu && !isMobileMenuOpen) return;
    const outside = (event: Event) => {
      if (!navRef.current?.contains(event.target as Node)) closeMenus();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const name = openMenu || "mobile";
      navRef.current?.querySelector<HTMLButtonElement>(
        '[aria-controls="' + (isMobileMenuOpen && educationOpen ? "mobile-education" : name) + '"]'
      )?.focus();
      if (openMenu) setOpenMenu(null);
      else setIsMobileMenuOpen(false);
    };
    const breakpoint = window.matchMedia("(min-width: 1024px)");
    breakpoint.addEventListener("change", closeMenus);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      breakpoint.removeEventListener("change", closeMenus);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [openMenu, isMobileMenuOpen, educationOpen]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate("/auth");
  };

  const toggleMobileMenu = () => {
    setOpenMenu(null);
    setIsMobileMenuOpen(current => !current);
  };

  const goHome = () => {
    closeMenus();
    window.scrollTo({ top: 0 });
  };

  const primaryLinks = (mobile: boolean) => {
    const item = mobile
      ? "flex items-center gap-2 w-full px-4 py-3.5 rounded-2xl bg-[#f5f5f7]/60 hover:bg-[#f5f5f7] text-base font-semibold"
      : "inline-flex items-center gap-1.5 py-2 hover:text-[#0071e3] transition-colors nav-link-scan";
    const panelId = mobile ? "mobile-education" : "education";
    return <>
      <Link to="/" onClick={goHome} className={item}>首页</Link>
      <Link to="/agents" onClick={closeMenus} aria-current={location.pathname === "/agents" ? "page" : undefined}
        className={item + (["/agents", "/teams"].includes(location.pathname) ? " text-[#0071e3]" : "")}>智能体广场</Link>
      <Link to="/?studio=team" onClick={closeMenus} className={item + " text-[#0865ce] font-semibold"}>
        <Sparkles size={16} />工作台
      </Link>
      <div className="relative" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget) && educationOpen) setOpenMenu(null);
      }}>
        <button type="button" aria-expanded={educationOpen} aria-controls={panelId}
          className={item + (educationActive || educationOpen ? " text-[#0071e3]" : "")}
          onClick={() => setOpenMenu(educationOpen ? null : "education")}>
          创客教育
          <ChevronDown size={15} className={"ml-auto transition-transform " + (educationOpen ? "rotate-180" : "")} />
        </button>
        {educationOpen && (mobile === isMobileMenuOpen) && (
          <div id={panelId} className={mobile
            ? "mt-2 grid grid-cols-2 gap-1 rounded-2xl bg-[#f5f5f7] p-2"
            : "absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[340px] grid grid-cols-2 gap-1 p-3 rounded-3xl bg-white shadow-[0_12px_42px_-10px_rgba(0,0,0,0.18)] border border-black/5"}>
            {educationLinks.map(({to, label, icon: Icon}) => (
              <Link key={to} to={to} onClick={closeMenus} aria-current={location.pathname === to ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl px-2 sm:px-3 py-3 text-[13px] sm:text-sm whitespace-nowrap transition-colors hover:bg-blue-50 hover:text-[#0071e3] aria-[current=page]:text-[#0071e3]">
                <Icon size={17} className="text-[#0071e3] shrink-0" />{label}
              </Link>
            ))}
          </div>
        )}
      </div>
      <Link to="/community" onClick={closeMenus} className={item}>社区</Link>
    </>;
  };

  const levelNames = {
    1: "龙蛋会员",
    2: "幼龙会员",
    3: "鳞铸会员",
    4: "古龙典藏会员"
  };

  return (
    <div className="relative z-[100] pt-3 md:pt-5 px-4 md:px-8 pb-3 pointer-events-none">
    <nav ref={navRef} aria-label="主导航" className="mx-auto max-w-7xl h-16 md:h-20 px-4 xl:px-8 flex items-center justify-between rounded-2xl md:rounded-[2rem] bg-white/75 backdrop-blur-2xl border border-white/80 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.1)] pointer-events-auto transition-all relative">
      <Link to="/" onClick={goHome} className="flex items-center gap-3 group shrink-0">
        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden bg-white shadow-sm transition-all duration-500 group-hover:scale-105 group-hover:shadow-[0_10px_24px_-6px_rgba(0,113,227,0.35)] shimmer-border">
          <img 
            src="/logo.png" 
            alt="睿造云" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col">
          <span className="text-lg md:text-xl font-bold tracking-tight text-[#1d1d1f] leading-none transition-colors group-hover:text-[#0071e3]">睿造云</span>
          <span className="text-[10px] md:text-[12px] text-[#86868b] font-medium mt-1">Rayzo Cloud</span>
        </div>
      </Link>
      
      <div className="hidden lg:flex items-center gap-8 xl:gap-11 whitespace-nowrap text-[15px] font-medium text-[#1d1d1f]">
        {primaryLinks(false)}
      </div>

      {/* User Auth / Mobile Menu Button */}
      <div className="flex items-center gap-4">
        <div className="hidden lg:flex">
          {user ? (
            <div 
              className="relative"
              onMouseEnter={() => setOpenMenu("account")}
              onMouseLeave={() => setOpenMenu(null)}
              onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null); }}
            >
              <button type="button" aria-label="账号菜单" aria-expanded={isDropdownOpen} aria-controls="account"
                onClick={() => setOpenMenu("account")} className="flex items-center gap-3 cursor-pointer p-1 rounded-full hover:bg-[#f5f5f7] transition-all">
                <MemberBadge level={user.level} size="sm" />
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center border border-[#d2d2d7] shadow-sm overflow-hidden">
                  <User className="w-5 h-5 text-[#86868b]" />
                </div>
                <ChevronDown className={`w-4 h-4 text-[#86868b] transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    id="account" className="absolute right-0 top-full w-72 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-[#d2d2d7] overflow-hidden origin-top-right"
                  >
                    <div className="p-5 border-b border-[#f5f5f7]">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-[#f5f5f7] flex items-center justify-center border border-[#d2d2d7]">
                          <User className="w-6 h-6 text-[#86868b]" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[17px] font-semibold text-[#1d1d1f] truncate w-40">{user.fullName || "工坊成员"}</span>
                          <span className="text-[13px] text-[#86868b] truncate w-40">{user.email}</span>
                        </div>
                      </div>
                      
                      <div className="bg-[#f5f5f7] rounded-xl p-3 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[11px] text-[#86868b] uppercase font-bold tracking-wider">当前等级</span>
                            <span className="text-[14px] font-bold text-[#1d1d1f]">{levelNames[user.level]}</span>
                          </div>
                          <MemberBadge level={user.level} size="sm" />
                        </div>
                        <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
                          <span className="text-[11px] text-[#86868b] uppercase font-bold tracking-wider">我的 R 豆</span>
                          <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                            <Coins size={14} />
                            {user.r_beans || 0}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-2">
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#f5f5f7] transition-colors text-[15px] text-[#1d1d1f]">
                        <User className="w-4 h-4 text-[#86868b]" />
                        个人中心
                      </Link>
                      <Link to="/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#f5f5f7] transition-colors text-[15px] text-[#1d1d1f]">
                        <Settings className="w-4 h-4 text-[#86868b]" />
                        账号设置
                      </Link>
                      {(user?.role === 'reviewer' || isAdmin) && (
                        <Link to="/admin/moderation" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-orange-50 transition-colors text-[15px] text-orange-500 font-medium">
                          <ShieldAlert className="w-4 h-4" />
                          内容审核
                        </Link>
                      )}
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#f5f5f7] transition-colors text-[15px] text-[#0071e3] font-medium">
                          <LayoutDashboard className="w-4 h-4" />
                          后台管理
                        </Link>
                      )}
                    </div>

                    <div className="p-2 border-t border-[#f5f5f7]">
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-50 transition-colors text-[15px] text-red-600 font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        退出登录
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/auth" className="btn-primary text-sm flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                登录 / 注册
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="lg:hidden">
          <button aria-controls="mobile" aria-expanded={isMobileMenuOpen} aria-label={isMobileMenuOpen ? "关闭导航" : "展开导航"} onClick={toggleMobileMenu} className="p-2 rounded-full hover:bg-[#f5f5f7] transition-all">
            {isMobileMenuOpen ? <X className="w-6 h-6 text-[#1d1d1f]" /> : <Menu className="w-6 h-6 text-[#1d1d1f]" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            id="mobile" className="absolute top-[calc(100%+0.5rem)] left-0 w-full bg-white/95 backdrop-blur-2xl border border-white/80 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)] rounded-2xl lg:hidden overflow-hidden z-[90]"
          >
            <div className="flex flex-col p-4 gap-2 max-h-[calc(100vh-8rem)] overflow-y-auto">
              <div className="flex flex-col gap-2">
                {primaryLinks(true)}
                {(user?.role === 'reviewer' || isAdmin) && (
                  <Link to="/admin/moderation" onClick={toggleMobileMenu} className="flex items-center justify-between p-4 rounded-2xl bg-[#f5f5f7]/50 hover:bg-[#f5f5f7] active:bg-[#e5e5ea] transition-all text-[17px] font-semibold text-orange-500">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5" />
                      内容审核
                    </div>
                    <ChevronDown className="w-5 h-5 -rotate-90 text-orange-500" />
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" onClick={toggleMobileMenu} className="flex items-center justify-between p-4 rounded-2xl bg-[#f5f5f7]/50 hover:bg-[#f5f5f7] active:bg-[#e5e5ea] transition-all text-[17px] font-semibold text-[#0071e3]">
                    <div className="flex items-center gap-2">
                      <LayoutDashboard className="w-5 h-5" />
                      后台管理
                    </div>
                    <ChevronDown className="w-5 h-5 -rotate-90 text-[#0071e3]" />
                  </Link>
                )}
              </div>

              {/* User Auth Section for Mobile */}
              <div className="border-t border-[#d2d2d7] pt-6 mt-4">
                {user ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4 p-4 bg-[#f5f5f7] rounded-2xl">
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center border border-[#d2d2d7] shadow-sm">
                        <User className="w-6 h-6 text-[#86868b]" />
                      </div>
                      <div className="flex flex-col flex-1">
                        <span className="text-lg font-semibold text-[#1d1d1f] truncate">{user.fullName || "工坊成员"}</span>
                        <span className="text-sm text-[#86868b] truncate">{user.email}</span>
                      </div>
                    </div>
                    <div className="bg-[#f5f5f7] rounded-2xl p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs text-[#86868b] uppercase font-bold tracking-wider mb-1">当前等级</span>
                          <span className="text-base font-bold text-[#1d1d1f]">{levelNames[user.level]}</span>
                        </div>
                        <MemberBadge level={user.level} size="md" />
                      </div>
                      <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                        <span className="text-xs text-[#86868b] uppercase font-bold tracking-wider">我的 R 豆</span>
                        <div className="flex items-center gap-1.5 text-amber-500 font-bold">
                          <Coins size={16} />
                          {user.r_beans || 0}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2 mt-2">
                      <Link to="/profile" onClick={toggleMobileMenu} className="flex items-center justify-between p-4 rounded-2xl hover:bg-[#f5f5f7] active:bg-[#e5e5ea] transition-colors text-[16px] font-medium text-[#1d1d1f]">
                        <div className="flex items-center gap-3">
                          <User className="w-5 h-5 text-[#86868b]" />
                          个人中心
                        </div>
                        <ChevronDown className="w-5 h-5 -rotate-90 text-[#86868b]" />
                      </Link>
                      <Link to="/settings" onClick={toggleMobileMenu} className="flex items-center justify-between p-4 rounded-2xl hover:bg-[#f5f5f7] active:bg-[#e5e5ea] transition-colors text-[16px] font-medium text-[#1d1d1f]">
                        <div className="flex items-center gap-3">
                          <Settings className="w-5 h-5 text-[#86868b]" />
                          账号设置
                        </div>
                        <ChevronDown className="w-5 h-5 -rotate-90 text-[#86868b]" />
                      </Link>
                      <button 
                        onClick={() => { handleLogout(); toggleMobileMenu(); }}
                        className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-red-50 active:bg-red-100 transition-colors text-[16px] font-medium text-red-600"
                      >
                        <div className="flex items-center gap-3">
                          <LogOut className="w-5 h-5" />
                          退出登录
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Link to="/auth" onClick={toggleMobileMenu} className="btn-primary w-full text-lg flex items-center justify-center gap-2 py-4 rounded-2xl">
                      <LogIn className="w-5 h-5" />
                      登录 / 注册
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </nav>
    </div>
  );
}
