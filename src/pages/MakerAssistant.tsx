import { motion } from "framer-motion";
import { Sparkles, MessageSquare, Wand2, ArrowLeft } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function MakerAssistant() {
  const [searchParams] = useSearchParams();
  const task = searchParams.get("task");
  const topic = searchParams.get("topic");
  const grade = searchParams.get("grade");

  const [displayText, setDisplayText] = useState("");
  const fullText = topic 
    ? `正在为您准备关于《${topic}》的${grade || ""}科创备课方案...`
    : "正在启动睿造云 AI 创客助手...";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayText(fullText.slice(0, i));
      i++;
      if (i > fullText.length) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, [fullText]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl w-full p-12 rounded-[3rem] bg-white shadow-2xl border border-[#0071e3]/10 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#0071e3] via-[#28cd41] to-[#0071e3] animate-shimmer"></div>
        
        <div className="w-20 h-20 bg-[#0071e3]/5 rounded-3xl flex items-center justify-center mx-auto mb-8 relative">
          <Sparkles className="w-10 h-10 text-[#0071e3] animate-pulse" />
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#28cd41] rounded-full border-4 border-white flex items-center justify-center">
            <Wand2 className="w-3 h-3 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[#1d1d1f] mb-4">AI 创客助手</h1>
        
        <div className="bg-[#f5f5f7] p-8 rounded-2xl mb-8 min-h-[120px] flex items-center justify-center">
          <p className="text-xl font-medium text-[#1d1d1f] leading-relaxed">
            {displayText}<span className="inline-block w-1 h-6 bg-[#0071e3] ml-1 animate-pulse"></span>
          </p>
        </div>

        <div className="space-y-6">
          <p className="text-[#86868b]">
            AI 备课与项目生成功能正在内测中。我们正在整合最新的大模型，为您提供符合新课标的教案生成、3D 建模指令指导及创意项目包。
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/resources" className="btn-secondary flex items-center justify-center gap-2 px-8 py-4 ripple-target">
              <ArrowLeft className="w-5 h-5" />
              <span>返回资源中心</span>
            </Link>
            <button className="btn-primary flex items-center justify-center gap-2 px-8 py-4 ripple-target opacity-50 cursor-not-allowed">
              <MessageSquare className="w-5 h-5" />
              <span>申请内测资格</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
