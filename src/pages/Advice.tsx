import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calculator, 
  Search, 
  Wrench, 
  ChevronDown, 
  ChevronUp, 
  RotateCcw, 
  Copy, 
  Check, 
  Thermometer, 
  Layers, 
  Settings, 
  Zap, 
  Info,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Droplets,
  Wind
} from "lucide-react";
import { showToast } from "@/lib/utils";

import { MATERIAL_PARAMS, TROUBLESHOOTING_DATA, type MaterialParam } from "../../shared/printing";
import { Link } from "react-router-dom";

export default function Advice() {
  // --- Cost Calculator State ---
  const [weight, setWeight] = useState<string>("100");
  const [pricePerKg, setPricePerKg] = useState<string>("60");
  const [printHours, setPrintHours] = useState<string>("5");
  const [powerWatts, setPowerWatts] = useState<string>("150");
  const [elecPrice, setElecPrice] = useState<string>("0.6");
  const [copied, setCopied] = useState(false);

  // --- Parameter Query State ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialParam | null>(null);

  // --- Troubleshooting State ---
  const [openIssue, setOpenIssue] = useState<string | null>(null);

  // --- Calculations ---
  const results = useMemo(() => {
    const w = parseFloat(weight) || 0;
    const pk = parseFloat(pricePerKg) || 0;
    const h = parseFloat(printHours) || 0;
    const p = parseFloat(powerWatts) || 0;
    const ep = parseFloat(elecPrice) || 0;

    const materialCost = (w / 1000) * pk;
    const energyCost = (p / 1000) * h * ep;
    const totalCost = materialCost + energyCost;

    return {
      material: materialCost.toFixed(2),
      energy: energyCost.toFixed(2),
      total: totalCost.toFixed(2)
    };
  }, [weight, pricePerKg, printHours, powerWatts, elecPrice]);

  const filteredMaterials = useMemo(() => {
    if (!searchQuery) return MATERIAL_PARAMS;
    return MATERIAL_PARAMS.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const handleCopyResults = () => {
    const text = `3D 打印成本计算结果：\n- 材料费：¥${results.material}\n- 电费：¥${results.energy}\n- 总计：¥${results.total}\n(参数：${weight}g, ¥${pricePerKg}/kg, ${printHours}h)`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast("success", "计算结果已复制到剪贴板");
    setTimeout(() => setCopied(false), 2000);
  };

  const resetCalculator = () => {
    setWeight("100");
    setPricePerKg("60");
    setPrintHours("5");
    setPowerWatts("150");
    setElecPrice("0.6");
    showToast("info", "计算器已重置");
  };

  return (
    <div className="min-h-screen pt-3 pb-20 bg-[#f5f5f7]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white text-[#86868b] text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Maker Toolbox
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight text-[#1d1d1f]">
            创客工具箱
          </h1>
          <p className="text-[#86868b] text-lg max-w-2xl mx-auto leading-relaxed">
            专为 3D 打印爱好者打造的实用工具。打印前算成本，打印时查参数，失败了找方案。
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Calculator (5 columns) */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-white shimmer-border h-full"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-[#1d1d1f] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center">
                    <Calculator className="w-5 h-5" />
                  </div>
                  成本计算器
                </h2>
                <button 
                  onClick={resetCalculator}
                  className="p-2 rounded-xl hover:bg-[#f5f5f7] text-[#86868b] transition-all"
                  title="重置"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1d1d1f]">耗材重量 (g)</label>
                    <input 
                      type="number" 
                      value={weight} 
                      onChange={(e) => setWeight(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1d1d1f]">单价 (¥/kg)</label>
                    <input 
                      type="number" 
                      value={pricePerKg} 
                      onChange={(e) => setPricePerKg(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1d1d1f]">打印时长 (h)</label>
                    <input 
                      type="number" 
                      value={printHours} 
                      onChange={(e) => setPrintHours(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[#1d1d1f]">电价 (¥/度)</label>
                    <input 
                      type="number" 
                      value={elecPrice} 
                      onChange={(e) => setElecPrice(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-semibold text-[#1d1d1f]">平均功率 (W)</label>
                    <span className="text-xs text-[#86868b]">通常在 100W - 300W</span>
                  </div>
                  <input 
                    type="range" 
                    min="50" 
                    max="500" 
                    step="10"
                    value={powerWatts} 
                    onChange={(e) => setPowerWatts(e.target.value)}
                    className="w-full h-2 bg-[#f5f5f7] rounded-lg appearance-none cursor-pointer accent-[#0071e3]"
                  />
                  <div className="flex justify-between text-xs font-mono text-[#86868b]">
                    <span>50W</span>
                    <span className="text-[#0071e3] font-bold">{powerWatts}W</span>
                    <span>500W</span>
                  </div>
                </div>

                {/* Result Card */}
                <div className="mt-10 p-8 rounded-[2rem] bg-gradient-to-br from-[#1d1d1f] to-[#3a3a3c] text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#0071e3]/20 blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-[#28cd41]/10 blur-2xl translate-y-1/2 -translate-x-1/2" />
                  
                  <div className="relative z-10">
                    <p className="text-xs font-bold text-white/50 uppercase tracking-[0.2em] mb-4">估算总成本</p>
                    <div className="flex items-baseline gap-2 mb-8">
                      <span className="text-2xl font-bold text-white/70">¥</span>
                      <span className="text-6xl font-black tracking-tighter">{results.total}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
                      <div>
                        <p className="text-[10px] font-bold text-white/40 uppercase mb-1">材料费</p>
                        <p className="text-lg font-bold">¥ {results.material}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white/40 uppercase mb-1">预估电费</p>
                        <p className="text-lg font-bold">¥ {results.energy}</p>
                      </div>
                    </div>

                    <button 
                      onClick={handleCopyResults}
                      className="w-full mt-8 py-4 rounded-2xl bg-white text-[#1d1d1f] font-bold flex items-center justify-center gap-2 hover:bg-[#f5f5f7] active:scale-95 transition-all"
                    >
                      {copied ? <Check className="w-5 h-5 text-[#28cd41]" /> : <Copy className="w-5 h-5" />}
                      {copied ? "已复制" : "复制计算结果"}
                    </button>
                    <Link className="mt-4 flex justify-center items-center gap-1.5 py-2 text-sm font-semibold text-blue-100 hover:text-white" to={"/ai?" + new URLSearchParams({task:"cost", grams:weight, price:pricePerKg, hours:printHours, watts:powerWatts, rate:elecPrice}).toString()}><Sparkles size={16} />用当前数据分析怎么省钱</Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Params & Troubleshooting (7 columns) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* 1. Parameter Query Section */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-white shimmer-border"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <h2 className="text-2xl font-bold text-[#1d1d1f] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#28cd41]/10 text-[#28cd41] flex items-center justify-center">
                    <Settings className="w-5 h-5" />
                  </div>
                  参数速查
                </h2>
                <div className="relative max-w-xs w-full">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868b]" />
                  <input 
                    type="text" 
                    placeholder="输入耗材名称 (如 PLA)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#f5f5f7] border-transparent focus:bg-white focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMaterials.map((m) => (
                  <button 
                    key={m.name}
                    onClick={() => setSelectedMaterial(m)}
                    className={`p-6 rounded-3xl text-left border transition-all group ${
                      selectedMaterial?.name === m.name 
                        ? "bg-[#1d1d1f] border-[#1d1d1f] shadow-lg" 
                        : "bg-[#f5f5f7] border-transparent hover:bg-white hover:border-[#d2d2d7] shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className={`text-lg font-bold ${selectedMaterial?.name === m.name ? "text-white" : "text-[#1d1d1f]"}`}>
                        {m.name}
                      </span>
                      <div className={`p-2 rounded-xl ${selectedMaterial?.name === m.name ? "bg-white/10" : "bg-white"}`}>
                        <ArrowRight className={`w-4 h-4 ${selectedMaterial?.name === m.name ? "text-white" : "text-[#86868b]"}`} />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Thermometer className={`w-3.5 h-3.5 ${selectedMaterial?.name === m.name ? "text-white/40" : "text-[#86868b]"}`} />
                        <span className={`text-xs ${selectedMaterial?.name === m.name ? "text-white/60" : "text-[#86868b]"}`}>
                          {m.nozzleTemp}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Zap className={`w-3.5 h-3.5 ${selectedMaterial?.name === m.name ? "text-white/40" : "text-[#86868b]"}`} />
                        <span className={`text-xs ${selectedMaterial?.name === m.name ? "text-white/60" : "text-[#86868b]"}`}>
                          热床: {m.bedTemp}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {selectedMaterial && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-8 pt-8 border-t border-[#f5f5f7] overflow-hidden"
                  >
                    <div className="bg-[#f5f5f7] rounded-[2rem] p-6 md:p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold flex items-center gap-2">
                          <Info className="w-5 h-5 text-[#0071e3]" />
                          {selectedMaterial.name} 打印建议
                        </h3>
                        <button onClick={() => setSelectedMaterial(null)} className="text-[#86868b] hover:text-[#1d1d1f]">
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-white p-4 rounded-2xl shadow-sm">
                          <p className="text-[10px] font-bold text-[#86868b] uppercase mb-1">打印速度</p>
                          <p className="text-sm font-bold text-[#1d1d1f]">{selectedMaterial.speed}</p>
                        </div>
                        <div className="bg-white p-4 rounded-2xl shadow-sm">
                          <p className="text-[10px] font-bold text-[#86868b] uppercase mb-1">冷却风扇</p>
                          <p className="text-sm font-bold text-[#1d1d1f]">{selectedMaterial.fan}</p>
                        </div>
                        <div className="bg-white p-4 rounded-2xl shadow-sm">
                          <p className="text-[10px] font-bold text-[#86868b] uppercase mb-1">封闭环境</p>
                          <p className="text-sm font-bold text-[#1d1d1f]">{selectedMaterial.enclosure}</p>
                        </div>
                        <div className="bg-white p-4 rounded-2xl shadow-sm">
                          <p className="text-[10px] font-bold text-[#86868b] uppercase mb-1">层间结合</p>
                          <p className="text-sm font-bold text-[#1d1d1f]">优异</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-xs font-bold text-[#86868b] uppercase tracking-wider">注意事项</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {selectedMaterial.tips.map((tip, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-sm text-[#555] bg-white/50 p-3 rounded-xl">
                              <Check className="w-4 h-4 text-[#28cd41] mt-0.5 shrink-0" />
                              {tip}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* 2. Troubleshooting Section */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-white shimmer-border"
            >
              <h2 className="text-2xl font-bold text-[#1d1d1f] mb-8 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                  <Wrench className="w-5 h-5" />
                </div>
                打印故障排查
              </h2>

              <div className="space-y-4">
                {TROUBLESHOOTING_DATA.map((issue) => (
                  <div 
                    key={issue.id}
                    className={`rounded-[2rem] border transition-all overflow-hidden ${
                      openIssue === issue.id 
                        ? "bg-[#fef2f2] border-rose-500/20" 
                        : "bg-[#f5f5f7] border-transparent hover:bg-white hover:border-[#d2d2d7]"
                    }`}
                  >
                    <button 
                      onClick={() => setOpenIssue(openIssue === issue.id ? null : issue.id)}
                      className="w-full px-6 py-5 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-xl ${openIssue === issue.id ? "bg-rose-500 text-white" : "bg-white text-[#86868b]"}`}>
                          {issue.id === 'clogging' && <Settings className="w-4 h-4" />}
                          {issue.id === 'warping' && <Layers className="w-4 h-4" />}
                          {issue.id === 'stringing' && <Droplets className="w-4 h-4" />}
                          {issue.id === 'layer-separation' && <Wind className="w-4 h-4" />}
                        </div>
                        <span className="font-bold text-[#1d1d1f]">{issue.title}</span>
                      </div>
                      {openIssue === issue.id ? <ChevronUp className="w-5 h-5 text-rose-500" /> : <ChevronDown className="w-5 h-5 text-[#86868b]" />}
                    </button>

                    <AnimatePresence>
                      {openIssue === issue.id && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-6 pb-6"
                        >
                          <div className="pt-4 border-t border-rose-500/10 space-y-6">
                            <div>
                              <p className="text-xs font-bold text-rose-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                                <AlertTriangle className="w-3 h-3" /> 典型症状
                              </p>
                              <p className="text-sm text-[#1d1d1f] leading-relaxed">
                                {issue.symptom}
                              </p>
                            </div>

                            <Link to={"/ai?" + new URLSearchParams({task:"fix", issue:issue.id, material:selectedMaterial?.name || "PLA"}).toString()} className="inline-flex items-center gap-2 text-sm text-blue-700 font-semibold"><Sparkles size={16} />结合我的耗材排查</Link>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-3">
                                <p className="text-[10px] font-bold text-[#86868b] uppercase tracking-widest">可能原因</p>
                                <ul className="space-y-2">
                                  {issue.causes.map((cause, idx) => (
                                    <li key={idx} className="flex items-center gap-2 text-xs text-[#555]">
                                      <div className="w-1 h-1 rounded-full bg-[#86868b]" />
                                      {cause}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="space-y-3">
                                <p className="text-[10px] font-bold text-rose-500/70 uppercase tracking-widest">解决方案</p>
                                <ul className="space-y-2">
                                  {issue.solutions.map((solution, idx) => (
                                    <li key={idx} className="flex items-center gap-2 text-xs text-rose-600 font-medium">
                                      <Check className="w-3 h-3" />
                                      {solution}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 p-8 md:p-12 rounded-[3rem] bg-white border border-[#d2d2d7]/50 shadow-sm text-center relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#E6F4FF] via-white to-[#F6FFED] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold mb-4 text-[#1d1d1f]">发现更有趣的创客工具？</h3>
            <p className="text-[#86868b] mb-8 leading-relaxed">
              我们正在不断完善创客工具箱。如果您有好的想法，或者希望我们开发特定的计算器或查阅工具，欢迎随时联系我们。
            </p>
            <div className="flex justify-center gap-4">
              <a 
                href="mailto:studio@post.rayzo.cn" 
                className="px-8 py-3 rounded-2xl bg-[#1d1d1f] text-white font-bold hover:bg-black transition-all flex items-center gap-2"
              >
                提供建议
              </a>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
