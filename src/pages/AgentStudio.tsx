import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Sparkles, 
  Users, 
  Trash2, 
  Edit3, 
  Save, 
  ArrowRight, 
  Bot, 
  Target, 
  Rocket,
  ChevronRight,
  CheckCircle2,
  Share2,
  UserPlus,
  Coins,
  Info
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useUserStore } from "@/store/useUserStore";
import { showToast } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import "./agentSquare.css";

const TEAM_BUILD_COST = 50; // 定价：50 R豆/次

interface Agent {
  id?: string;
  name: string;
  role: string;
  instructions: string;
  icon: string;
}

interface TeamMember {
  agent: Agent;
  task: string;
}

export default function AgentStudio() {
  const navigate = useNavigate();
  const { user } = useUserStore();
  const [mission, setMission] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [step, setStep] = useState<1 | 2>(1); // 1: Define Mission, 2: Orchestrate Team
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const [selectedModel, setSelectedModel] = useState("DeepSeek-V3");

  const models = [
    { id: "DeepSeek-V3", name: "DeepSeek V3", desc: "高性价比，擅长中文逻辑与创意", color: "text-blue-500" },
    { id: "DeepSeek-R1", name: "DeepSeek R1", desc: "深度推理模型，适合复杂流程拆解", color: "text-purple-500" },
    { id: "GPT-4o", name: "GPT-4o / DALL-E 3", desc: "全能生图与视觉模型，支持多模态交互", color: "text-green-500" },
    { id: "Flux-Pro", name: "Flux.1 Pro", desc: "专业级艺术生图，细节与写实之王", color: "text-orange-500" }
  ];

  const handleGenerateTeam = async () => {
    if (!mission.trim()) {
      showToast("error", "请先输入您的团队目标或任务描述");
      return;
    }

    setIsGenerating(true);
    
    // 模拟更真实的 AI 生成逻辑，根据关键词生成不同团队
    setTimeout(() => {
      let mockAgents: TeamMember[] = [];
      const m = mission.toLowerCase();
      
      // 根据选择的模型微调生成风格
      const modelSuffix = selectedModel === "GPT-4o" ? " (Vision 增强)" : selectedModel === "Flux-Pro" ? " (视觉大师)" : "";

      if (m.includes("生图") || m.includes("图片") || m.includes("设计") || m.includes("海报")) {
        mockAgents = [
          {
            agent: { name: "创意总监", role: "视觉风格定义", instructions: "负责把握项目整体视觉调性，产出高质量提示词。", icon: "Sparkles" },
            task: "设计项目的核心视觉语言与配色方案"
          },
          {
            agent: { name: "AI 视觉专家", role: "多模态创作", instructions: `利用 ${selectedModel} 进行高质量图像生成与后期微调。`, icon: "Target" },
            task: "产出全套活动海报与插画素材"
          },
          {
            agent: { name: "视觉审校", role: "品质把控", instructions: "审核 AI 生成图像的合规性与审美标准。", icon: "Bot" },
            task: "对所有生成图片进行最后质检"
          }
        ];
      } else if (m.includes("比赛") || m.includes("活动")) {
        mockAgents = [
          {
            agent: { name: "方案策划专家", role: "活动全案策划", instructions: "负责活动方案的整体设计、流程安排和预算预估。", icon: "Target" },
            task: "制定详细的活动策划书与时间进度表"
          },
          {
            agent: { name: "视觉传达师", role: "UI/UX 与海报设计", instructions: "负责所有视觉物料，包括海报、社交媒体图图和奖状设计。", icon: "Sparkles" },
            task: "设计全套活动宣传主视觉与物料清单"
          },
          {
            agent: { name: "社群运营官", role: "推广与用户增长", instructions: "负责活动在社群、小红书等平台的宣发及参与者答疑。", icon: "Users" },
            task: "编写社群推广文案并制定裂变传播方案"
          }
        ];
      } else if (m.includes("代码") || m.includes("开发") || m.includes("程序")) {
        mockAgents = [
          {
            agent: { name: "全栈架构师", role: "技术选型与系统设计", instructions: "负责系统架构设计，核心代码编写及代码审查。", icon: "Rocket" },
            task: "输出系统架构图与核心模块开发规范"
          },
          {
            agent: { name: "后端开发者", role: "API 开发与数据库设计", instructions: "负责数据库建模，高性能 API 编写及业务逻辑实现。", icon: "Bot" },
            task: "完成数据库 Schema 设计与 API 文档"
          },
          {
            agent: { name: "测试与安全官", role: "质量保障与安全防御", instructions: "负责编写测试用例，执行渗透测试，确保系统稳健性。", icon: "Target" },
            task: "提交测试报告与安全漏洞加固方案"
          }
        ];
      } else {
        // 通用创意团队
        mockAgents = [
          {
            agent: { name: "战略架构师", role: "架构与流程设计", instructions: "负责拆解复杂任务，制定执行计划。", icon: "Target" },
            task: "拆解任务目标并分配各岗位职责"
          },
          {
            agent: { name: "内容创意官", role: "文案与创意生成", instructions: "根据战略计划，产出高质量的文本和创意内容。", icon: "Edit3" },
            task: "编写核心传播文案与活动脚本"
          },
          {
            agent: { name: "执行督导", role: "进度与质量把控", instructions: "监督各环节产出，确保符合最初目标。", icon: "Bot" },
            task: "汇总产出并进行最终审核"
          }
        ];
      }
      
      setTeamName(mission.slice(0, 15).trim() + " 协作团队");
      setMembers(mockAgents);
      setStep(2);
      setIsGenerating(false);
      showToast("success", "AI 已根据您的需求为您组建了专属团队！");
    }, 2000);
  };

  const handleHireTeam = async () => {
    if (!user) {
      showToast("info", "请先登录以保存您的 AI 团队");
      navigate("/auth?mode=login&callback=" + encodeURIComponent(window.location.pathname));
      return;
    }

    const isFree = !user.has_used_free_team;
    const cost = isFree ? 0 : TEAM_BUILD_COST;

    if (!isFree && (user.r_beans || 0) < cost) {
      showToast("error", `您的 R 豆余额不足（当前: ${user.r_beans || 0}，需要: ${cost}）`);
      return;
    }

    setIsGenerating(true);
    try {
      // 1. 扣除费用 (如果不是免费)
      if (cost > 0) {
        const { error: beanError } = await supabase
          .from('profiles')
          .update({ r_beans: (user.r_beans || 0) - cost })
          .eq('id', user.id);
        
        if (beanError) throw beanError;

        // 记录交易
        await supabase.from('r_bean_transactions').insert([{
          user_id: user.id,
          amount: -cost,
          reason: `组建团队: ${teamName}`
        }]);
      }

      // 2. 更新免费额度状态
      if (isFree) {
        await supabase
          .from('profiles')
          .update({ has_used_free_team: true })
          .eq('id', user.id);
      }

      // 3. 创建团队
      const { data: teamData, error: teamError } = await supabase
        .from('custom_teams')
        .insert([{ 
          user_id: user.id, 
          name: teamName, 
          mission: mission,
          is_public: isPublic,
          author_name: user.fullName || user.email
        }])
        .select()
        .single();

      if (teamError) throw teamError;

      // 4. 创建并关联智能体
      for (const member of members) {
        const { data: agentData, error: agentError } = await supabase
          .from('custom_agents')
          .insert([{
            user_id: user.id,
            name: member.agent.name,
            role: member.agent.role,
            instructions: member.agent.instructions,
            icon: member.agent.icon,
            provider: selectedModel
          }])
          .select()
          .single();

        if (agentError) throw agentError;

        const { error: memberError } = await supabase
          .from('team_members')
          .insert([{
            team_id: teamData.id,
            agent_id: agentData.id,
            task: member.task
          }]);

        if (memberError) throw memberError;
      }

      // 5. 更新本地 store 状态 (这在 App.tsx 监听中也会发生，但手动触发更即时)
      useUserStore.getState().setUser({
        ...user,
        r_beans: (user.r_beans || 0) - cost,
        has_used_free_team: true
      });

      showToast("success", isFree ? "恭喜！首次组建免费，团队已成功入驻！" : `支付成功，扣除 ${cost} R 豆。团队已入驻！`);
      navigate("/agent-home");
    } catch (err) {
      console.error(err);
      showToast("error", "操作失败，请重试");
    } finally {
      setIsGenerating(false);
    }
  };

  const removeMember = (index: number) => {
    const newMembers = [...members];
    newMembers.splice(index, 1);
    setMembers(newMembers);
  };

  const updateMember = (index: number, updated: Partial<TeamMember>) => {
    const newMembers = [...members];
    newMembers[index] = { ...newMembers[index], ...updated };
    setMembers(newMembers);
  };

  return (
    <div className="rz-page agent-studio min-h-screen bg-[#f5f5f7] pt-20">
      <div className="rz-wrap max-w-5xl mx-auto px-6 pb-24">
        
        {/* Header */}
        <header className="mb-12 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 text-[#0071e3] text-sm font-bold mb-4"
          >
            <Sparkles size={16} />
            AI 团队工作坊
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-black text-[#1d1d1f] mb-4">
            {step === 1 ? "你想组建什么样的 AI 团队？" : "您的专属 AI 工作室"}
          </h1>
          <p className="text-[#86868b] text-lg max-w-2xl mx-auto">
            {step === 1 
              ? "只需一句话描述你的任务，AI 将为你匹配最合适的数字员工。不预设、不设限，按需搭建。" 
              : "AI 已为您精准匹配了岗位和分工，您可以根据实际需求微调每一位员工的职责。"}
          </p>
        </header>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white/70 backdrop-blur-2xl rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-blue-900/5 border border-white/40 relative overflow-hidden"
            >
              {/* 背景装饰光效 */}
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-100/50 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
              
              <div className="relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 space-y-8">
                    <div>
                      <label className="flex items-center gap-2 text-sm font-black text-[#1d1d1f] mb-4 ml-1 uppercase tracking-widest opacity-60">
                        <Target size={14} />
                        项目目标与愿景
                      </label>
                      <textarea
                        value={mission}
                        onChange={(e) => setMission(e.target.value)}
                        placeholder="例如：组建一支能帮我从零开发一个类似 Trae CN 的 AI 编程助手官网的团队，包含视觉设计、前端开发和 AI 交互引擎优化..."
                        className="w-full h-56 p-8 rounded-[2rem] bg-[#f5f5f7]/50 border-2 border-transparent focus:border-[#0071e3] focus:bg-white outline-none transition-all text-xl leading-relaxed resize-none shadow-inner"
                      />
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-4">
                      <div className="flex items-center gap-4 text-[#86868b]">
                        <div className="flex -space-x-3">
                          {[1, 2, 3, 4].map(i => (
                            <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 border-2 border-white flex items-center justify-center shadow-sm">
                              <Bot size={18} className="text-white" />
                            </div>
                          ))}
                        </div>
                        <div className="text-sm">
                          <p className="font-bold text-[#1d1d1f]">DeepSeek 强力驱动</p>
                          <p>已有 2,500+ 个专家团队在此诞生</p>
                        </div>
                      </div>
                      
                      <button
                        onClick={handleGenerateTeam}
                        disabled={isGenerating}
                        className="btn-primary group w-full md:w-auto px-12 py-5 rounded-2xl flex items-center justify-center gap-3 text-xl shadow-xl shadow-blue-600/20 relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover:scale-110 transition-transform duration-500"></div>
                        <div className="relative z-10 flex items-center gap-3">
                          {isGenerating ? (
                            <>
                              <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>引擎启动中...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles size={22} className="animate-pulse" />
                              <span>开始组建团队</span>
                            </>
                          )}
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <label className="flex items-center gap-2 text-sm font-black text-[#1d1d1f] mb-2 ml-1 uppercase tracking-widest opacity-60">
                      <Rocket size={14} />
                      选择动力引擎
                    </label>
                    <div className="space-y-3">
                      {models.map(model => (
                        <button
                          key={model.id}
                          onClick={() => setSelectedModel(model.id)}
                          className={`w-full p-5 rounded-2xl text-left border-2 transition-all ${
                            selectedModel === model.id 
                              ? "bg-white border-blue-500 shadow-lg shadow-blue-500/10 scale-[1.02]" 
                              : "bg-[#f5f5f7]/50 border-transparent hover:bg-white hover:border-gray-200"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-bold ${model.color}`}>{model.name}</span>
                            {selectedModel === model.id && <CheckCircle2 size={16} className="text-blue-500" />}
                          </div>
                          <p className="text-xs text-gray-500 leading-normal">{model.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {/* Team Name Card */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white/70 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/50 shadow-xl shadow-blue-900/5">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                    <Users size={32} />
                  </div>
                  <div>
                    <input 
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="text-3xl font-black text-[#1d1d1f] bg-transparent border-b-2 border-transparent focus:border-blue-200 outline-none w-full mb-1"
                    />
                    <div className="flex items-center gap-4">
                      <p className="text-[#86868b] text-sm flex items-center gap-1.5 font-bold">
                        <Bot size={14} className="text-blue-500" />
                        由 {selectedModel} 驱动 · {members.length} 位专家已就绪
                      </p>
                      <button 
                        onClick={() => setIsPublic(!isPublic)}
                        className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                          isPublic ? "bg-green-50 text-green-600 border border-green-100" : "bg-gray-100 text-gray-400 border border-gray-200"
                        }`}
                      >
                        <Share2 size={10} />
                        {isPublic ? "公开共享至广场" : "私有团队"}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {user && (
                    <div className="flex flex-col items-end mr-4">
                      <div className="flex items-center gap-1.5 text-amber-500 font-black text-sm">
                        <Coins size={16} />
                        {user.r_beans || 0} R 豆
                      </div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                        {user.has_used_free_team ? `本次消耗: ${TEAM_BUILD_COST}` : "首次组建: 免费"}
                      </div>
                    </div>
                  )}
                  <button onClick={() => setStep(1)} className="px-6 py-3 rounded-xl bg-gray-100 text-[#1d1d1f] font-bold text-sm hover:bg-gray-200 transition-all">重置需求</button>
                  <button 
                    onClick={handleHireTeam} 
                    className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/20 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Rocket size={18} /> 确认并保存
                  </button>
                </div>
              </div>

              {/* Members Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {members.map((member, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="rz-card p-6 bg-white border border-gray-100 hover:border-blue-200 transition-all group relative"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Bot size={24} />
                      </div>
                      <button 
                        onClick={() => removeMember(idx)}
                        className="p-2 text-gray-400 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    {editingIndex === idx ? (
                      <div className="space-y-4">
                        <input 
                          value={member.agent.name}
                          onChange={(e) => updateMember(idx, { agent: { ...member.agent, name: e.target.value } })}
                          className="w-full font-bold text-lg bg-[#f5f5f7] p-2 rounded-lg"
                        />
                        <input 
                          value={member.agent.role}
                          onChange={(e) => updateMember(idx, { agent: { ...member.agent, role: e.target.value } })}
                          className="w-full text-sm font-semibold text-blue-600 bg-[#f5f5f7] p-2 rounded-lg"
                        />
                        <textarea 
                          value={member.agent.instructions}
                          onChange={(e) => updateMember(idx, { agent: { ...member.agent, instructions: e.target.value } })}
                          className="w-full text-xs text-gray-500 bg-[#f5f5f7] p-3 rounded-lg h-24 border border-transparent focus:border-blue-200 outline-none"
                          placeholder="核心指令 (System Instructions)"
                        />
                        <div className="pt-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block ml-1">当前具体任务</label>
                          <textarea 
                            value={member.task}
                            onChange={(e) => updateMember(idx, { task: e.target.value })}
                            className="w-full text-xs text-[#1d1d1f] bg-blue-50/50 p-3 rounded-lg h-16 border border-blue-100 focus:border-blue-300 outline-none"
                            placeholder="在该团队中的具体工作..."
                          />
                        </div>
                        <button 
                          onClick={() => setEditingIndex(null)}
                          className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-bold shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                        >
                          保存修改
                        </button>
                      </div>
                    ) : (
                      <>
                        <h3 className="text-xl font-bold mb-1">{member.agent.name}</h3>
                        <p className="text-sm font-semibold text-blue-600 mb-3">{member.agent.role}</p>
                        
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 mb-4">
                          <p className="text-xs font-bold text-gray-400 uppercase mb-2">当前分工</p>
                          <p className="text-sm text-[#1d1d1f] leading-relaxed">{member.task}</p>
                        </div>

                        <button 
                          onClick={() => setEditingIndex(idx)}
                          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-gray-100 text-xs font-bold text-gray-500 hover:bg-gray-50 transition-all uppercase tracking-widest"
                        >
                          <Edit3 size={14} /> 调优指令
                        </button>
                      </>
                    )}
                  </motion.div>
                ))}

                {/* Add Member Button */}
                <button 
                  onClick={() => {
                    const newMember: TeamMember = {
                      agent: { name: "新成员", role: "待定岗位", instructions: "请输入岗位指令...", icon: "UserPlus" },
                      task: "请输入具体分工任务..."
                    };
                    setMembers([...members, newMember]);
                    setEditingIndex(members.length);
                  }}
                  className="border-2 border-dashed border-gray-200 rounded-[2rem] p-6 flex flex-col items-center justify-center gap-3 text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-all group min-h-[300px]"
                >
                  <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-blue-50 transition-all">
                    <UserPlus size={24} />
                  </div>
                  <span className="font-bold">新增数字员工</span>
                </button>
              </div>

              {/* Action Bar Footer */}
              <div className="flex justify-center pt-8">
                <button 
                  onClick={handleHireTeam}
                  className="btn-primary px-12 py-5 rounded-full flex items-center gap-3 text-xl shadow-2xl shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all"
                >
                  <Rocket size={24} />
                  <span>立即启动团队协作</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
