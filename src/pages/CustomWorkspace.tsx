import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, 
  Bot, 
  Users, 
  Sparkles, 
  ArrowLeft, 
  MessageSquare, 
  Layout, 
  CheckCircle2,
  Edit3,
  Save,
  ChevronRight,
  MoreVertical,
  X
} from "lucide-react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useUserStore } from "@/store/useUserStore";
import { showToast } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "agent";
  agentName?: string;
  content: string;
  timestamp: Date;
}

export default function CustomWorkspace() {
  const [params] = useSearchParams();
  const teamId = params.get("teamId");
  const navigate = useNavigate();
  const { user } = useUserStore();
  
  const [team, setTeam] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editTask, setEditTask] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!teamId) return;
    fetchTeamData();
  }, [teamId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchTeamData = async () => {
    try {
      const { data, error } = await supabase
        .from("custom_teams")
        .select("*, team_members(*, custom_agents(*))")
        .eq("id", teamId)
        .single();
      
      if (error) throw error;
      setTeam(data);
      
      // Initial greeting
      setMessages([
        {
          id: "welcome",
          role: "agent",
          agentName: "系统助手",
          content: `欢迎回到 ${data.name} 工作室。我是您的协调员。您的团队已就绪，准备好处理任务：${data.mission}`,
          timestamp: new Date()
        }
      ]);
    } catch (err) {
      showToast("error", "加载团队数据失败");
      navigate("/agent-home");
    }
  };

  const handleUpdateMember = async (memberId: string) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ task: editTask })
        .eq('id', memberId);
      
      if (error) throw error;
      
      setTeam({
        ...team,
        team_members: team.team_members.map((m: any) => 
          m.id === memberId ? { ...m, task: editTask } : m
        )
      });
      setEditingMemberId(null);
      showToast("success", "员工分工已更新");
    } catch (err) {
      showToast("error", "更新失败");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isProcessing) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsProcessing(true);

    // Simulate multi-agent collaboration
    setTimeout(() => {
      const teamMembers = team.team_members || [];
      const responses: ChatMessage[] = [];
      
      // 1. 架构师/领队响应
      responses.push({
        id: (Date.now() + 1).toString(),
        role: "agent",
        agentName: teamMembers[0]?.custom_agents?.name || "团队领队",
        content: `收到任务。我已将您的要求拆解并分配给相关成员。我们将立即开始执行。`,
        timestamp: new Date()
      });

      // 2. 核心成员响应
      setTimeout(() => {
        responses.push({
          id: (Date.now() + 2).toString(),
          role: "agent",
          agentName: teamMembers[1]?.custom_agents?.name || "执行专家",
          content: `正在根据要求生成初稿方案... 完成。请查看我提交的初步成果。`,
          timestamp: new Date()
        });
        setMessages(prev => [...prev, responses[1]]);
      }, 1500);

      // 3. 质检/反馈
      setTimeout(() => {
        responses.push({
          id: (Date.now() + 3).toString(),
          role: "agent",
          agentName: teamMembers[2]?.custom_agents?.name || "质量把控",
          content: `已对产出内容进行审核，符合最初设定的任务目标。您可以点击下方链接查看完整方案。`,
          timestamp: new Date()
        });
        setMessages(prev => [...prev, responses[2]]);
        setIsProcessing(false);
      }, 3000);

      setMessages(prev => [...prev, responses[0]]);
    }, 1000);
  };

  if (!team) return <div className="min-h-screen flex items-center justify-center">正在启动工作室...</div>;

  return (
    <div className="flex h-screen bg-[#f5f5f7] overflow-hidden">
      {/* Sidebar - Team Info */}
      <aside className="w-80 bg-white border-r border-gray-100 flex flex-col hidden lg:flex">
        <div className="p-6 border-b border-gray-100">
          <Link to="/agent-home" className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors mb-6">
            <ArrowLeft size={18} />
            <span>返回大厅</span>
          </Link>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white">
              <Users size={24} />
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">{team.name}</h2>
              <span className="text-xs text-green-500 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                在线协作中
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">核心目标</h3>
            <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100 italic">
              "{team.mission}"
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">团队成员 ({team.team_members?.length})</h3>
            <div className="space-y-3">
              {team.team_members?.map((m: any) => (
                <div key={m.id} className="p-4 rounded-xl bg-white border border-gray-100 hover:border-blue-100 transition-all shadow-sm group relative">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Bot size={16} />
                      </div>
                      <span className="font-bold text-sm">{m.custom_agents?.name}</span>
                    </div>
                    {editingMemberId === m.id ? (
                      <button onClick={() => handleUpdateMember(m.id)} className="text-green-500 hover:text-green-600">
                        <Save size={14} />
                      </button>
                    ) : (
                      <button 
                        onClick={() => {
                          setEditingMemberId(m.id);
                          setEditTask(m.task);
                        }}
                        className="text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Edit3 size={14} />
                      </button>
                    )}
                  </div>
                  {editingMemberId === m.id ? (
                    <textarea 
                      value={editTask}
                      onChange={(e) => setEditTask(e.target.value)}
                      className="w-full text-xs text-gray-600 bg-gray-50 p-2 rounded-lg border border-blue-200 outline-none h-20 resize-none"
                    />
                  ) : (
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{m.task}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100">
          <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-50 text-gray-500 font-bold hover:bg-gray-100 transition-all text-sm">
            <Layout size={18} />
            查看协作白板
          </button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <h2 className="font-bold">多人协同办公区</h2>
            <div className="flex -space-x-2">
              {team.team_members?.map((m: any) => (
                <div key={m.id} className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center">
                  <Bot size={14} className="text-blue-600" />
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest border border-blue-100 flex items-center gap-1.5">
              <Sparkles size={10} />
              DeepSeek-V3 增强模式
            </div>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <MoreVertical size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-2xl ${msg.role === "user" ? "bg-blue-600 text-white rounded-2xl rounded-tr-sm" : "bg-white border border-gray-100 rounded-2xl rounded-tl-sm shadow-sm"} p-4`}>
                  {msg.agentName && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-tighter text-blue-600">{msg.agentName}</span>
                      <Sparkles size={10} className="text-blue-400" />
                    </div>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  <div className={`text-[10px] mt-2 ${msg.role === "user" ? "text-blue-200" : "text-gray-400"}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 rounded-2xl p-4 flex gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <footer className="p-6 bg-gradient-to-t from-[#f5f5f7] to-transparent">
          <form 
            onSubmit={handleSendMessage}
            className="max-w-4xl mx-auto relative group"
          >
            <input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`给 ${team.name} 下达指令...`}
              className="w-full h-16 pl-6 pr-24 rounded-2xl bg-white shadow-2xl shadow-blue-900/5 border border-gray-200 focus:border-blue-400 outline-none transition-all text-lg"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button 
                type="button"
                className="p-3 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <Sparkles size={20} />
              </button>
              <button 
                type="submit"
                disabled={!inputValue.trim() || isProcessing}
                className="p-3 rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
              >
                <Send size={20} />
              </button>
            </div>
          </form>
          <div className="max-w-4xl mx-auto mt-3 flex items-center justify-center gap-6 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1"><CheckCircle2 size={10} /> 任务分工明确</span>
            <span className="flex items-center gap-1"><CheckCircle2 size={10} /> 指令深度解析</span>
            <span className="flex items-center gap-1"><CheckCircle2 size={10} /> 多智能体协同</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
