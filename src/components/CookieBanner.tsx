import { useState } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";

export default function CookieBanner() {
  const [visible, setVisible] = useState(() => {
    try { return !localStorage.getItem("rayzo_cookie_consent"); }
    catch { return true; }
  });
  function choose(value: "true" | "declined") {
    try { localStorage.setItem("rayzo_cookie_consent", value); }
    catch { /* Keep the page usable when storage is blocked. */ }
    setVisible(false);
  }
  if (!visible) return null;
  return (
    <aside aria-label="Cookie 使用说明" className="mx-auto w-full max-w-6xl px-4 pb-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-600">
        <Cookie size={17} className="hidden sm:block text-blue-600" />
        <p className="min-w-48 flex-1 leading-relaxed">
          我们使用 Cookie 支持登录、改善体验和分析访问情况。
          <Link className="text-blue-700 underline underline-offset-2" to="/cookie-policy">了解详情</Link>
        </p>
        <div className="flex items-center gap-3">
          <button onClick={() => choose("declined")} className="min-h-10 px-2 font-medium hover:text-blue-700">拒绝非必要项</button>
          <button onClick={() => choose("true")} className="min-h-10 rounded-xl bg-blue-600 px-5 font-medium text-white hover:bg-blue-700">同意</button>
        </div>
      </div>
    </aside>
  );
}
