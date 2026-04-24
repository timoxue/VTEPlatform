import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Network,
  ShoppingBag,
  BookOpen,
  Settings,
  Bell,
  Search,
  Activity,
  CheckCircle2,
  AlertCircle,
  Zap,
  ShieldCheck,
  ChevronRight,
  MoreVertical,
  Plus,
  BarChart3,
  Cpu,
  Globe,
  Lock,
  List,
  Trello,
  Clock,
  FileText,
  ExternalLink,
  Layers,
  Send,
  Loader2,
  Check,
  Copy,
  Layout,
  Home,
  Database,
  Cloud,
  ArrowRight,
  Box,
  CheckCircle,
  TrendingUp,
  ShieldAlert,
  Maximize2,
  Minimize2,
  HardDrive,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useQuery } from '@tanstack/react-query';
import {
  fetchAgents as apiFetchAgents,
  fetchTasks as apiFetchTasks,
  fetchPerformance,
  fetchValue,
  fetchAuditLogs,
  type AgentData,
  type TaskData,
} from './services/api';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const Counter = ({ value }: { value: number }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const interval = setInterval(() => {
      const fluctuation = Math.floor(Math.random() * 41) - 20; // -20 to +20
      setDisplayValue(value + fluctuation);
    }, 2000);
    return () => clearInterval(interval);
  }, [value]);

  return <span>{displayValue.toLocaleString()}</span>;
}

// --- Components ---

const DigitalEngineVisualization = ({ agents: agentsProp, stats }: { agents?: AgentData[]; stats?: { onlineAgents: number; activeTasks: number; completionRate: number; totalValueRmb: number } }) => {
  const agents = agentsProp ?? [];
  const [isFullScreen, setIsFullScreen] = useState(false);

  return (
    <div className={cn(
      "relative transition-all duration-500 ease-in-out overflow-hidden",
      isFullScreen 
        ? "fixed inset-0 z-[100] bg-slate-950 p-12" 
        : "p-8 bg-slate-950 border border-slate-800 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
    )}>
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 relative z-20">
        <div>
          <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
            <Activity className="w-7 h-7 text-brand-400 animate-pulse" />
            VTE 价值转化引擎 (Value Transformation Engine)
          </h3>
          <p className="text-sm text-slate-400 mt-1 font-medium">实时监控算力投入与业务价值的闭环转化</p>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-8 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
            <div className="text-center">
              <p className="text-[10px] font-black text-brand-400 uppercase tracking-widest mb-1">在线智能体</p>
              <p className="text-2xl font-black text-white">{stats?.onlineAgents ?? agents.length}</p>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">活跃任务</p>
              <p className="text-2xl font-black text-white">{stats?.activeTasks ?? '-'}</p>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">任务成功率</p>
              <p className="text-2xl font-black text-white">{stats ? `${stats.completionRate}%` : '-'}</p>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
            <div className="text-center">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">平均响应</p>
              <p className="text-2xl font-black text-white">1.2s</p>
            </div>
          </div>
          
          <button 
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-xl border border-white/20 transition-all shadow-lg group"
          >
            {isFullScreen ? <Minimize2 className="w-5 h-5 text-white" /> : <Maximize2 className="w-5 h-5 text-white group-hover:scale-110" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 relative">
        {/* Background Glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[500px] bg-brand-500/10 blur-[150px] rounded-full pointer-events-none" />
        
        {/* Column 1: Inputs */}
        <div className="space-y-6 relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.8)]" />
            <span className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">算力投入 (Compute Inputs)</span>
          </div>
          
          <motion.div 
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.08)' }}
            className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-inner"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-500/30 rounded-xl shadow-lg">
                <HardDrive className="w-6 h-6 text-blue-300" />
              </div>
              <div>
                <h4 className="text-base font-black text-white">本地私有模型 (Local LLMs)</h4>
                <p className="text-xs text-slate-400 font-bold">vLLM / Qwen-2.5-72B / Llama-3.3</p>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div className="text-3xl font-black text-white">45.2 <span className="text-xs font-bold text-slate-400">TFLOPS</span></div>
              <div className="text-xs text-emerald-400 font-black flex items-center gap-1 bg-emerald-400/10 px-2 py-1 rounded">
                <TrendingUp className="w-3 h-3" /> 12%
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.08)' }}
            className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-inner relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-2">
              <div className="px-3 py-1 bg-brand-500/20 border border-brand-500/40 rounded-lg text-[10px] font-black text-brand-400 uppercase shadow-[0_0_15px_rgba(14,145,233,0.3)]">AI 网关已激活</div>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-purple-500/30 rounded-xl shadow-lg">
                <Network className="w-6 h-6 text-purple-300" />
              </div>
              <div>
                <h4 className="text-base font-black text-white">云端商业模型 (Cloud APIs)</h4>
                <div className="flex gap-2 mt-1">
                  <span className="text-[9px] px-1.5 py-0.5 bg-white/5 rounded text-slate-400 border border-white/5">GPT-4o</span>
                  <span className="text-[9px] px-1.5 py-0.5 bg-white/5 rounded text-slate-400 border border-white/5">Claude 3.5</span>
                  <span className="text-[9px] px-1.5 py-0.5 bg-white/5 rounded text-slate-400 border border-white/5">Gemini</span>
                </div>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">综合成本 (Total Cost)</p>
                <div className="text-3xl font-black text-white">$12.4 <span className="text-xs font-bold text-slate-400">/ 小时</span></div>
              </div>
              <div className="text-xs text-amber-400 font-black flex items-center gap-1 bg-amber-400/10 px-2 py-1 rounded">
                <Activity className="w-3 h-3" /> 负载均衡
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.08)' }}
            className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-inner"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-emerald-500/30 rounded-xl shadow-lg">
                <ShieldCheck className="w-6 h-6 text-emerald-300" />
              </div>
              <div>
                <h4 className="text-base font-black text-white">安全防护 (Security)</h4>
                <p className="text-xs text-slate-400 font-bold">数据脱敏 / 合规审计 / 访问控制</p>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div className="text-3xl font-black text-white">100% <span className="text-xs font-bold text-slate-400">合规率</span></div>
              <div className="text-xs text-emerald-400 font-black flex items-center gap-1 bg-emerald-400/10 px-2 py-1 rounded">
                <CheckCircle className="w-3 h-3" /> 已加密
              </div>
            </div>
          </motion.div>
        </div>

        {/* Column 2: Transformation Engine */}
        <div className="flex flex-col items-center justify-center relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* Flow Particles */}
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 bg-brand-400 rounded-full shadow-[0_0_8px_rgba(14,145,233,0.8)]"
                initial={{ x: -180, y: (i - 6) * 15, opacity: 0 }}
                animate={{ 
                  x: 180, 
                  opacity: [0, 1, 1, 0],
                  scale: [1, 2, 1]
                }}
                transition={{
                  duration: 1.5 + Math.random(),
                  repeat: Infinity,
                  delay: Math.random() * 2,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>

          <div className="relative w-56 h-56 flex items-center justify-center">
            {/* Rotating Outer Ring */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border-2 border-dashed border-brand-400/40"
            />
            
            {/* Rotating Inner Glow */}
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              className="absolute w-48 h-48 rounded-full border border-brand-400/60 bg-brand-400/10 shadow-[0_0_80px_rgba(14,145,233,0.3)]"
            />

            {/* Static Central Content */}
            <div className="relative w-48 h-48 rounded-full border-4 border-brand-400/50 flex items-center justify-center bg-slate-900/95 flex-col z-10 shadow-[inset_0_0_30px_rgba(14,145,233,0.3),0_0_50px_rgba(14,145,233,0.2)]">
              <p className="text-xs font-black text-brand-400 uppercase tracking-[0.3em] mb-3 drop-shadow-[0_0_8px_rgba(14,145,233,0.5)]">累计交付价值</p>
              <div className="flex flex-col items-center">
                <p className="text-4xl font-black text-amber-400 leading-none tracking-tighter drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]">{stats?.totalValueRmb?.toFixed(1) ?? '-'}</p>
                <p className="text-sm font-black text-brand-300 mt-3 uppercase tracking-[0.2em]">万元 (RMB)</p>
              </div>
              <Cpu className="w-12 h-12 text-brand-400 animate-pulse mt-5 opacity-80" />
            </div>
            
            {/* Floating Agent Icons */}
            {agents.slice(0, 4).map((agent, i) => (
              <motion.div
                key={agent.id}
                animate={{
                  y: [0, -15, 0],
                  x: [0, 8, 0]
                }}
                transition={{
                  duration: 2.5 + i,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.4
                }}
                className="absolute w-12 h-12 bg-slate-800 border border-white/20 rounded-2xl flex items-center justify-center shadow-2xl z-20"
                style={{
                  top: i === 0 ? '-30px' : i === 1 ? '50px' : i === 2 ? '160px' : '200px',
                  left: i === 0 ? '50px' : i === 1 ? '-50px' : i === 2 ? '-40px' : '140px',
                }}
              >
                <div className="text-brand-400 scale-110">
                  <Cpu className="w-5 h-5" />
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-12 text-center relative">
            <div className="text-sm font-black text-brand-400 uppercase tracking-[0.4em] mb-4 drop-shadow-[0_0_8px_rgba(14,145,233,0.5)]">
              价值转化引擎 VTE
            </div>
            <div className="inline-flex flex-col items-center px-8 py-4 bg-brand-500/5 border border-brand-500/20 rounded-2xl backdrop-blur-sm shadow-[0_0_30px_rgba(14,145,233,0.1)] relative overflow-hidden group">
              {/* Scanning line effect */}
              <motion.div 
                animate={{ top: ['-100%', '200%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute inset-x-0 h-1/2 bg-gradient-to-b from-transparent via-brand-500/10 to-transparent pointer-events-none"
              />
              
              <div className="flex items-center gap-4 justify-center relative z-10">
                <div className="relative">
                  <div className="w-3 h-3 rounded-full bg-brand-500 animate-ping absolute inset-0" />
                  <div className="w-3 h-3 rounded-full bg-brand-500 relative shadow-[0_0_15px_rgba(14,145,233,0.8)]" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">实时吞吐量 (Real-time Throughput)</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-white tabular-nums tracking-tighter">
                      <Counter value={1240} />
                    </span>
                    <span className="text-lg font-black text-brand-400/90 uppercase">请求 / 分钟</span>
                  </div>
                </div>
              </div>
              
              {/* Decorative corner accents */}
              <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-brand-500/40" />
              <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-brand-500/40" />
              <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-brand-500/40" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-brand-500/40" />
            </div>
          </div>
        </div>

        {/* Column 3: Outputs */}
        <div className="space-y-6 relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.8)]" />
            <span className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">业务产出 (Business Value)</span>
          </div>

          <div className="h-[320px] overflow-hidden relative">
            <motion.div 
              animate={{ y: [0, -400] }}
              transition={{ 
                duration: 20, 
                repeat: Infinity, 
                ease: "linear" 
              }}
              className="space-y-4"
            >
              {[
                { title: "制剂工艺优化报告", type: "Report", time: "2m ago", icon: FileText, color: "text-blue-300" },
                { title: "车间安全隐患识别", type: "Detection", time: "5m ago", icon: ShieldCheck, color: "text-red-300" },
                { title: "Q2 财务审计初稿", type: "Audit", time: "12m ago", icon: CheckCircle, color: "text-emerald-300" },
                { title: "竞品动态分析看板", type: "Analysis", time: "18m ago", icon: BarChart3, color: "text-purple-300" },
                { title: "供应链风险评估", type: "Risk", time: "25m ago", icon: Activity, color: "text-amber-300" },
                { title: "客户满意度分析", type: "Insight", time: "30m ago", icon: Users, color: "text-indigo-300" },
                // Duplicate for seamless scroll
                { title: "制剂工艺优化报告", type: "Report", time: "2m ago", icon: FileText, color: "text-blue-300" },
                { title: "车间安全隐患识别", type: "Detection", time: "5m ago", icon: ShieldCheck, color: "text-red-300" },
                { title: "Q2 财务审计初稿", type: "Audit", time: "12m ago", icon: CheckCircle, color: "text-emerald-300" },
                { title: "竞品动态分析看板", type: "Analysis", time: "18m ago", icon: BarChart3, color: "text-purple-300" },
              ].map((output, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ x: -5, backgroundColor: 'rgba(255,255,255,0.08)' }}
                  className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center gap-4 transition-all cursor-pointer shadow-md"
                >
                  <div className={cn("p-2.5 bg-white/10 rounded-lg shadow-inner", output.color)}>
                    <output.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-sm font-black text-white truncate">{output.title}</h5>
                    <p className="text-[10px] text-slate-400 font-bold">{output.type} · {output.time}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                </motion.div>
              ))}
            </motion.div>
            {/* Fade Overlays */}
            <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-slate-950 to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950 to-transparent z-10 pointer-events-none" />
          </div>

          <div className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">效率提升</span>
                  <span className="text-xs font-bold text-emerald-400">+34%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '78%' }}
                    className="h-full bg-brand-500 shadow-[0_0_10px_rgba(14,145,233,0.5)]"
                  />
                </div>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">投资回报 (ROI)</span>
                  <span className="text-xs font-bold text-amber-400">245%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '65%' }}
                    className="h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">人力节省 (Human Labor Saved)</p>
                <p className="text-lg font-black text-white mt-1">4,200 <span className="text-xs font-bold text-slate-400">小时/月</span></p>
              </div>
              <TrendingUp className="w-8 h-8 text-emerald-500/30" />
            </div>
            <p className="text-[10px] text-slate-500">基于全平台 10 个部门的生产力综合评估。</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-6 py-3 text-sm font-bold transition-all border-r-4",
      active 
        ? "bg-brand-50 text-brand-600 border-brand-600" 
        : "text-slate-500 border-transparent hover:bg-slate-50 hover:text-slate-700"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-brand-600" : "text-slate-400")} />
    {label}
  </button>
);

const StatCard = ({ title, value, subValue, icon: Icon, color }: { title: string, value: string, subValue: string, icon: any, color: string }) => (
  <div className="glass-card p-6 flex items-center gap-4">
    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg", color)}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <div className="flex items-baseline gap-2">
        <h4 className="text-2xl font-black text-slate-900">{value}</h4>
        <span className="text-[10px] font-bold text-slate-400">{subValue}</span>
      </div>
    </div>
  </div>
);

// --- Types ---
type View = 'dashboard' | 'workforce' | 'tasks' | 'gateway' | 'marketplace' | 'cases' | 'timeline' | 'value-matrix';

interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  subStatus?: string;
  initiator: string;
  agent: string;
  priority: 'low' | 'medium' | 'high';
  updatedAt: string;
}

interface TimelineEvent {
  id: string;
  type: 'create' | 'status_change' | 'review' | 'evidence' | 'capability_call' | 'system';
  title: string;
  description: string;
  user: string;
  time: string;
  evidenceUrl?: string;
  taskId?: string;
  agentId?: string;
  details?: string;
  status?: 'success' | 'warning' | 'error' | 'processing';
}

interface Agent {
  id: string;
  name: string;
  role: string;
  status: 'online' | 'busy' | 'offline';
  tasks: number;
  efficiency: string;
  description: string;
  platform: string;
  icon: React.ReactNode;
  hot?: boolean;
  skills?: string[];
  databases?: string[];
  scope?: string;
  securityLevel?: string;
}

interface Case {
  id: number;
  title: string;
  category: string;
  description: string;
  tags: string[];
  date: string;
  painPoints: string[];
  solution: string;
  value: string;
  skills: string[];
  recommendedModel: string;
  openClawConfig: string; // JSON string for quick apply
}

// --- Mock Data (fallback only — rendered via apiAgents when API data exists) ---
const AGENTS = [
  { 
    id: 101, 
    name: "解决方案编写员", 
    role: "ERP / 方案中心", 
    status: "online", 
    tasks: 15, 
    efficiency: "99%", 
    description: "融合医疗行业知识库与企业历史方案，快速生成技术与业务解决方案，覆盖需求分析、方案设计到交付全链条，逻辑缜密，方案价值大大提升，缩短编写机制。", 
    platform: 'OpenClaw', 
    icon: <BookOpen className="w-5 h-5" />, 
    hot: true,
    skills: ["需求分析", "方案设计", "医疗知识库检索", "自动化文档生成"],
    databases: ["ERP 核心库", "历史方案知识库", "行业标准数据库"],
    scope: "全集团方案中心、各事业部售前团队",
    securityLevel: "S3"
  },
  { 
    id: 102, 
    name: "绘图专员", 
    role: "Design / 视觉中心", 
    status: "online", 
    tasks: 8, 
    efficiency: "96%", 
    description: "根据文字描述快速生成高质量架构图、流程图及业务插图，支持多种风格定制。", 
    platform: 'OpenClaw', 
    icon: <Layout className="w-5 h-5" />, 
    hot: true,
    skills: ["架构图绘制", "流程图自动生成", "多模态图像理解", "风格迁移"],
    databases: ["设计素材库", "企业视觉规范库"],
    scope: "研发中心、市场部、各项目组",
    securityLevel: "S2"
  },
  { 
    id: 103, 
    name: "PPT 制作员", 
    role: "Office / 汇报助手", 
    status: "online", 
    tasks: 12, 
    efficiency: "97%", 
    description: "一键生成专业演示文稿，自动排版对齐，内置丰富行业模板，大幅提升汇报效率。", 
    platform: 'OpenClaw', 
    icon: <Trello className="w-5 h-5" />, 
    hot: true,
    skills: ["大纲自动提取", "智能排版", "图表自动生成", "模板匹配"],
    databases: ["企业 PPT 模板库", "行业案例库"],
    scope: "全员通用、管理层汇报支持",
    securityLevel: "S2"
  },
  { 
    id: 104, 
    name: "合同评审员", 
    role: "Legal / 法务系统", 
    status: "online", 
    tasks: 6, 
    efficiency: "98%", 
    description: "智能识别合同风险项，对比历史条款，提供合规性建议，确保法务流程严谨高效。", 
    platform: 'Hermes', 
    icon: <ShieldCheck className="w-5 h-5" />, 
    hot: true,
    skills: ["风险项识别", "条款比对", "合规性审查", "法律法规检索"],
    databases: ["法务合同库", "国家法律法规库", "企业合规准则"],
    scope: "法务部、采购部、销售管理部",
    securityLevel: "S3"
  },
  { 
    id: 105, 
    name: "计划管理员", 
    role: "Project / 计划系统", 
    status: "online", 
    tasks: 9, 
    efficiency: "95%", 
    description: "自动化项目计划排期，实时监控进度偏差，智能预警风险点，优化资源配置。", 
    platform: 'Hermes', 
    icon: <Clock className="w-5 h-5" />, 
    hot: true,
    skills: ["自动排期", "进度预警", "资源负载分析", "甘特图生成"],
    databases: ["项目管理系统 (PMS)", "资源池数据库"],
    scope: "项目管理办公室 (PMO)、各项目经理",
    securityLevel: "S3"
  },
  { id: 1, name: "研发工艺优化助手", role: "R&D / 研发系统", status: "online", tasks: 12, efficiency: "98%", description: "基于工艺知识库与 DeepSeek 模型，实现制剂研发工艺智能问答与参数优化。", platform: 'OpenClaw', icon: <Cpu className="w-5 h-5" />, skills: ["工艺参数优化", "研发问答"], databases: ["研发工艺库"], scope: "研发中心", securityLevel: "S3" },
  { id: 2, name: "质量审计助手", role: "QA / 质量系统", status: "busy", tasks: 5, efficiency: "95%", description: "协助审计与偏差变更过程中的方案报告生成，增强合规性。", platform: 'Hermes', icon: <ShieldCheck className="w-5 h-5" />, skills: ["审计报告生成", "合规检查"], databases: ["质量管理系统"], scope: "质量部", securityLevel: "S3" },
  { id: 3, name: "EHS 安全助手", role: "EHS / 安全系统", status: "online", tasks: 8, efficiency: "92%", description: "快速辨识危险源并提供处置建议，实现隐患库的知识沉淀。", platform: 'OpenClaw', icon: <AlertCircle className="w-5 h-5" />, skills: ["危险源识别", "安全建议"], databases: ["EHS 隐患库"], scope: "生产车间、安全部", securityLevel: "S2" },
  { id: 4, name: "财务报账助手", role: "Finance / 财务系统", status: "offline", tasks: 0, efficiency: "99%", description: "对话式引导完成报账填报，实时预审合规性与制度咨询。", platform: 'Hermes', icon: <FileText className="w-5 h-5" />, skills: ["报账引导", "合规预审"], databases: ["财务系统", "费用标准库"], scope: "全员通用", securityLevel: "S2" },
  { id: 5, name: "设备知识助手", role: "EAM / 设备系统", status: "online", tasks: 3, efficiency: "96%", description: "辅助员工系统性学习设备知识，提供多维度的知识检索与总结。", platform: 'OpenClaw', icon: <BookOpen className="w-5 h-5" />, skills: ["知识检索", "内容总结"], databases: ["设备手册库"], scope: "设备部、生产一线", securityLevel: "S1" },
  { id: 6, name: "精益案例助手", role: "Lean / 精益系统", status: "online", tasks: 5, efficiency: "94%", description: "自动审核案例格式与完整性，智能分类并进行个性化推送。", platform: 'OpenClaw', icon: <CheckCircle2 className="w-5 h-5" />, skills: ["案例审核", "智能分类"], databases: ["精益案例库"], scope: "全员通用", securityLevel: "S1" },
  { id: 7, name: "EAM 排障助手", role: "EAM / 设备系统", status: "online", tasks: 4, efficiency: "97%", description: "协助一线进行设备排障，并提供智慧填单功能，提高维保效率。", platform: 'OpenClaw', icon: <Settings className="w-5 h-5" />, skills: ["故障诊断", "自动填单"], databases: ["设备维修库"], scope: "设备部、维修班组", securityLevel: "S2" },
  { id: 8, name: "医疗辅助助手", role: "Medical / 医疗系统", status: "busy", tasks: 6, efficiency: "93%", description: "根据患者信息辅助开方，并对客户开户材料进行初审。", platform: 'Hermes', icon: <Activity className="w-5 h-5" />, skills: ["辅助开方", "材料初审"], databases: ["医疗知识库", "客户档案库"], scope: "医疗事业部", securityLevel: "S3" },
  { id: 9, name: "IT 运维助手", role: "ITSM / 运维系统", status: "online", tasks: 10, efficiency: "91%", description: "优化用户提单体验，构建智能诊断推荐能力，提升处理效率。", platform: 'OpenClaw', icon: <Network className="w-5 h-5" />, skills: ["智能诊断", "运维问答"], databases: ["IT 知识库", "工单系统"], scope: "全员通用", securityLevel: "S2" },
  { id: 10, name: "营销分析助手", role: "Marketing / 营销系统", status: "online", tasks: 7, efficiency: "95%", description: "实时监控社交媒体与行业新闻，自动分析竞品动态与市场舆情。", platform: 'OpenClaw', icon: <BarChart3 className="w-5 h-5" />, skills: ["舆情监控", "竞品分析"], databases: ["外部舆情库", "市场调研库"], scope: "市场部、销售部", securityLevel: "S2" },
];

const TASKS: Task[] = [
  { id: 'T-101', title: 'Q2 财务报表自动审计', status: 'in-progress', initiator: 'D. Xue', agent: '质量审计助手', priority: 'high', updatedAt: '10:30', subStatus: '正在执行合规性扫描' },
  { id: 'T-102', title: '新员工入职流程图绘制', status: 'todo', initiator: 'Zhang San', agent: '研发工艺优化助手', priority: 'medium', updatedAt: '09:15', subStatus: '等待排队中' },
  { id: 'T-103', title: '确认 PPT 制作需求 (待补充主题)', status: 'review', initiator: '陈帅良', agent: '营销分析助手', priority: 'high', updatedAt: '11:15', subStatus: '等待负责人评审' },
  { id: 'T-104', title: '制作《使用AI心得》PPT', status: 'in-progress', initiator: '陈帅良', agent: '营销分析助手', priority: 'medium', updatedAt: '10:45', subStatus: '正在生成大纲' },
  { id: 'T-105', title: '制作《万能通应用 Codex+AI 协同全流程开发》单页 PPT', status: 'done', initiator: '高增伟', agent: '营销分析助手', priority: 'high', updatedAt: '昨天', subStatus: '已归档' },
  { id: 'T-106', title: '制作《企业级员工管理演讲》PPT', status: 'done', initiator: '陈帅良', agent: '营销分析助手', priority: 'medium', updatedAt: '昨天', subStatus: '已归档' },
  { id: 'T-107', title: '制作给老板的 AI 产品周报 PPT', status: 'review', initiator: '陈帅良', agent: '营销分析助手', priority: 'high', updatedAt: '12:00', subStatus: '等待负责人评审' },
  { id: 'T-108', title: 'CRM 客户数据清洗', status: 'todo', initiator: 'Li Si', agent: '精益案例助手', priority: 'low', updatedAt: '08:30', subStatus: '等待授权' },
  { id: 'T-109', title: '供应商风险评估报告', status: 'in-progress', initiator: 'D. Xue', agent: '研发工艺优化助手', priority: 'high', updatedAt: '09:45', subStatus: '正在抓取外部数据' },
  { id: 'T-110', title: '年度安全生产总结', status: 'todo', initiator: 'Li Si', agent: 'EHS 安全助手', priority: 'medium', updatedAt: '10:00', subStatus: '等待分配' },
];

const TIMELINE: TimelineEvent[] = [
  { 
    id: 'E-1', 
    type: 'create', 
    title: '任务创建', 
    description: '创建了“Q2 财务报表自动审计”任务', 
    user: 'D. Xue', 
    time: '10:00',
    taskId: 'T-101',
    status: 'success'
  },
  { 
    id: 'E-2', 
    type: 'status_change', 
    title: '状态变更', 
    description: '任务“新员工入职流程图绘制”进入队列', 
    user: 'Zhang San', 
    time: '09:15',
    taskId: 'T-102',
    status: 'success'
  },
  { 
    id: 'E-3', 
    type: 'evidence', 
    title: '处理证据', 
    description: '上传了审计合规性校验截图', 
    user: '质量审计助手', 
    time: '11:45', 
    evidenceUrl: '#',
    taskId: 'T-101',
    status: 'success'
  },
  { 
    id: 'E-4', 
    type: 'status_change', 
    title: '状态变更', 
    description: '任务“年度战略发布会 PPT”进入评审阶段', 
    user: '营销分析助手', 
    time: '11:15',
    taskId: 'T-103',
    agentId: '3',
    status: 'success'
  },
  { 
    id: 'E-5', 
    type: 'review', 
    title: '评审记录', 
    description: '通过了“供应链风险评估报告”的初审', 
    user: 'Li Si', 
    time: '12:10',
    taskId: 'T-104',
    status: 'success'
  },
  { 
    id: 'E-6', 
    type: 'capability_call', 
    title: '能力编排', 
    description: '编排“知识库”与“DeepSeek”优化工艺参数', 
    user: '研发工艺优化助手', 
    time: '13:00',
    taskId: 'T-111',
    agentId: '1',
    details: 'Step 1: 提取需求关键词\nStep 2: 检索历史工艺模板\nStep 3: 运行参数模拟仿真',
    status: 'success'
  },
  { 
    id: 'E-7', 
    type: 'system', 
    title: '系统预警', 
    description: '网关 ClawX 检测到异常 API 调用频率', 
    user: '系统', 
    time: '13:20',
    status: 'warning'
  },
];

const CASES: Case[] = [
  { 
    id: 1, 
    title: "研发-工艺优化智能助手", 
    category: "研发 (R&D)", 
    description: "基于工艺知识库深度蒸馏与 DeepSeek 模型微调，实现制剂研发工艺智能问答与设备调试指导。", 
    tags: ["DeepSeek", "RAG", "微调"], 
    date: "2026-04-12",
    painPoints: ["参数空间复杂，难以系统探索", "缺乏高效的知识传承与经验迁移机制"],
    solution: "构建专属 RAG 知识库，结合 DeepSeek-R1 模型进行领域微调，提供精准的工艺参数推荐。",
    value: "研发周期缩短 40%，专家经验固化率提升 85%。",
    skills: ["RAG 检索增强", "模型领域微调", "工艺参数建模"],
    recommendedModel: "DeepSeek-R1 / Claude 3.5 Sonnet",
    openClawConfig: JSON.stringify({
      name: "R&D Process Optimizer",
      type: "expert",
      capabilities: ["rag", "parameter_tuning"],
      knowledge_base: "rd_process_v2",
      prompt: "你是一个专业的制剂研发专家，请根据提供的实验记录分析最优参数..."
    }, null, 2)
  },
  { 
    id: 2, 
    title: "质量 AI 助手 (质量审计与偏差变更)", 
    category: "生产 (Production)", 
    description: "利用大模型协助审计与偏差变更过程中的方案报告生成，增强合规，提升管理效能。", 
    tags: ["合规", "审计", "报告生成"], 
    date: "2026-04-11",
    painPoints: ["审计人员不足，专业能力差异大", "偏差变更耗时长，标准不统一"],
    solution: "集成企业质量标准库，通过 AI 自动初审偏差报告，并生成根因分析建议。",
    value: "报告编写效率提升 60%，合规性风险降低 30%。",
    skills: ["语义合规检查", "结构化报告生成", "多文档比对"],
    recommendedModel: "GPT-4o / Claude 3.5 Sonnet",
    openClawConfig: JSON.stringify({
      name: "Quality Audit Assistant",
      type: "compliance",
      capabilities: ["document_review", "root_cause_analysis"],
      knowledge_base: "gmp_standards_2026",
      prompt: "你是一个资深的质量审计员，请根据 GMP 规范审核以下偏差报告..."
    }, null, 2)
  },
  { 
    id: 3, 
    title: "EHS 安全隐患排查助手", 
    category: "协同管理 (Management)", 
    description: "通过数智化手段共享隐患库，实现对危险源的快速辨识和处置建议，降低对人员专业性的依赖。", 
    tags: ["安全生产", "危险源辨识"], 
    date: "2026-04-10",
    painPoints: ["EHS 危险源辨识效率低", "人员专业性参差不齐"],
    solution: "利用大模型和 RAG 方案，快速辨识危险源并提供处置建议，实现隐患库的知识沉淀与价值挖掘。",
    value: "危险源辨识效率提升 70%，隐患漏检率降低 40%。",
    skills: ["多模态识别", "安全知识库 RAG", "实时预警"],
    recommendedModel: "GPT-4o-mini / Gemini 1.5 Flash",
    openClawConfig: JSON.stringify({
      name: "EHS Safety Assistant",
      type: "safety",
      capabilities: ["hazard_detection", "rag"],
      knowledge_base: "ehs_hazard_db_2026",
      prompt: "分析现场上传的图片或描述，识别潜在安全隐患并给出整改建议..."
    }, null, 2)
  },
  { 
    id: 4, 
    title: "财务助手-智能报账与制度咨询", 
    category: "协同管理 (Management)", 
    description: "7×24小时精准解答制度问题，对话式引导完成报账填报，实时预审合规性。", 
    tags: ["RPA", "知识图谱", "财务"], 
    date: "2026-04-09",
    painPoints: ["制度咨询效率低", "报账流程繁琐，退单率高"],
    solution: "构建财务制度知识图谱，结合 RPA 自动校验发票真伪及报销额度。",
    value: "释放财务人力 50%，退单率降低 45%。",
    skills: ["知识图谱问答", "OCR 票据识别", "RPA 流程自动化"],
    recommendedModel: "Claude 3.5 Sonnet / Gemini 1.5 Pro",
    openClawConfig: JSON.stringify({
      name: "Finance Assistant",
      type: "service",
      capabilities: ["knowledge_graph", "rpa_integration"],
      knowledge_base: "finance_policy_2026",
      prompt: "你是一个财务助手，请引导用户完成差旅费报销，并实时检查合规性..."
    }, null, 2)
  },
  { 
    id: 5, 
    title: "设备空间知识助手", 
    category: "生产 (Production)", 
    description: "基于 487 篇专业文稿，辅助员工系统性学习设备知识，提升思维逻辑与系统化知识管理。", 
    tags: ["知识库", "OCR", "设备管理"], 
    date: "2026-04-08",
    painPoints: ["文稿专业性强，学习难度大", "知识分散，难以系统性掌握"],
    solution: "通过 OCR 技术结构化处理历史刊物，结合 RAG 提供多维度的知识检索与总结。",
    value: "员工学习效率提升 50%，资本性支出项目管理质量显著提高。",
    skills: ["OCR 结构化", "长文本摘要", "语义搜索"],
    recommendedModel: "Claude 3.5 Sonnet / GPT-4o",
    openClawConfig: JSON.stringify({
      name: "Equipment Knowledge Base",
      type: "educator",
      capabilities: ["rag", "ocr_processing"],
      knowledge_base: "equipment_space_v1",
      prompt: "你是一个设备管理专家，请根据设备空间文稿库回答用户的专业问题..."
    }, null, 2)
  },
  { 
    id: 6, 
    title: "精益助手-案例审核与推送", 
    category: "生产 (Production)", 
    description: "自动审核案例格式与完整性，智能分类案例主题，并根据员工偏好进行个性化推送。", 
    tags: ["分类算法", "推荐系统"], 
    date: "2026-04-07",
    painPoints: ["人工审核低效", "知识复用困难，参与度不足"],
    solution: "使用专用分类模型对案例进行多维度标注，结合推荐算法实现精准分发。",
    value: "案例审核效率提升 80%，案例复用率提升 35%。",
    skills: ["文本分类", "推荐算法", "NLP 实体提取"],
    recommendedModel: "DeepSeek-V3 / GLM-4",
    openClawConfig: JSON.stringify({
      name: "Lean Assistant",
      type: "moderator",
      capabilities: ["classification", "recommendation"],
      knowledge_base: "lean_cases_db",
      prompt: "审核提交的精益案例，检查其完整性并自动归类到生产优化或成本节约..."
    }, null, 2)
  },
  { 
    id: 7, 
    title: "EAM 场景助手-排障与填单", 
    category: "生产 (Production)", 
    description: "协助一线操作人员进行设备排障，并提供智慧填单功能，减少记录时间，提高维保效率。", 
    tags: ["故障诊断", "自动化填单"], 
    date: "2026-04-06",
    painPoints: ["排障依赖经验", "填单耗时，记录不规范"],
    solution: "集成设备维修手册，通过对话式引导完成故障诊断，并自动生成标准工单描述。",
    value: "维保效率提升 40%，工单规范率达到 98%。",
    skills: ["对话式诊断", "结构化数据生成", "EAM 系统集成"],
    recommendedModel: "Claude 3.5 Sonnet / GPT-4o-mini",
    openClawConfig: JSON.stringify({
      name: "EAM Field Assistant",
      type: "technician",
      capabilities: ["troubleshooting", "form_filling"],
      knowledge_base: "maintenance_manuals",
      prompt: "根据用户描述的设备现象，匹配维修手册中的故障模式并引导排障..."
    }, null, 2)
  },
  { 
    id: 8, 
    title: "润智医平台-辅助开方与审核", 
    category: "营销 (Sales)", 
    description: "根据患者信息辅助医生开方，并对客户开户材料进行初审，提高医疗效率与服务质量。", 
    tags: ["医疗 AI", "材料初审"], 
    date: "2026-04-05",
    painPoints: ["医生工作量大", "开户材料审核效率低"],
    solution: "利用视觉理解模型审核证照材料，结合医学知识库提供开方建议。",
    value: "审核效率提升 300%，医生开方时间缩短 25%。",
    skills: ["视觉 OCR", "医学知识图谱", "合规初审"],
    recommendedModel: "GPT-4o / Gemini 1.5 Pro",
    openClawConfig: JSON.stringify({
      name: "RunZhiYi Medical Assistant",
      type: "medical",
      capabilities: ["vision_ocr", "medical_rag"],
      knowledge_base: "medical_guidelines_2026",
      prompt: "审核上传的开户证照是否合规，并根据患者症状提供初步开方建议..."
    }, null, 2)
  },
  { 
    id: 9, 
    title: "IT 用户服务与知识库", 
    category: "协同管理 (Management)", 
    description: "优化用户提单与反馈体验，构建智能诊断推荐能力，提升问题定位与处理效率。", 
    tags: ["ITSM", "智能诊断"], 
    date: "2026-04-04",
    painPoints: ["运维效率低", "通用知识未有效利用"],
    solution: "构建 IT 运维专属知识库，通过 AI 自动分类工单并推荐初步解决方案。",
    value: "自助解决率提升 30%，平均处理时长降低 20%。",
    skills: ["工单自动分类", "智能诊断推荐", "IT 知识库 RAG"],
    recommendedModel: "Claude 3.5 Sonnet / DeepSeek-V3",
    openClawConfig: JSON.stringify({
      name: "IT Service Assistant",
      type: "it_support",
      capabilities: ["ticket_classification", "diagnostic_rag"],
      knowledge_base: "it_ops_kb",
      prompt: "分析用户提交的 IT 问题，从知识库中匹配最佳解决方案并自动分类工单..."
    }, null, 2)
  },
  { 
    id: 10, 
    title: "营销-竞品分析与舆情监控", 
    category: "营销 (Sales)", 
    description: "实时监控社交媒体与行业新闻，自动分析竞品动态与市场舆情，为营销决策提供数据支持。", 
    tags: ["舆情监控", "竞品分析", "文本挖掘"], 
    date: "2026-04-03",
    painPoints: ["信息碎片化，难以实时掌握", "竞品动态分析滞后"],
    solution: "构建全网舆情监控系统，利用 NLP 技术自动提取关键信息并生成竞品分析报告。",
    value: "信息获取效率提升 500%，决策响应速度提升 60%。",
    skills: ["全网舆情监控", "竞品动态分析", "NLP 情感分析"],
    recommendedModel: "GPT-4o / Claude 3.5 Sonnet",
    openClawConfig: JSON.stringify({
      name: "Marketing Intelligence Assistant",
      type: "analyst",
      capabilities: ["web_monitoring", "competitor_analysis"],
      knowledge_base: "marketing_intelligence_db",
      prompt: "监控指定关键词的社交媒体动态，分析竞品发布的新产品或营销活动..."
    }, null, 2)
  },
];

const CASE_IMAGES: Record<number, string> = {
  1: "https://picsum.photos/seed/rd/800/450",
  2: "https://picsum.photos/seed/quality/800/450",
  3: "https://picsum.photos/seed/ehs/800/450",
  4: "https://picsum.photos/seed/finance/800/450",
  5: "https://picsum.photos/seed/equipment/800/450",
  6: "https://picsum.photos/seed/lean/800/450",
  7: "https://picsum.photos/seed/eam/800/450",
  8: "https://picsum.photos/seed/medical/800/450",
  9: "https://picsum.photos/seed/it/800/450",
  10: "https://picsum.photos/seed/marketing/800/450",
};

const CHART_DATA = [
  { name: '04-01', requests: 400, efficiency: 85 },
  { name: '04-03', requests: 600, efficiency: 88 },
  { name: '04-05', requests: 500, efficiency: 90 },
  { name: '04-07', requests: 800, efficiency: 92 },
  { name: '04-09', requests: 1000, efficiency: 94 },
  { name: '04-11', requests: 1200, efficiency: 95 },
  { name: '04-12', requests: 1100, efficiency: 96 },
];

const CaseDetailModal = ({ caseData, onClose }: { caseData: Case, onClose: () => void }) => {
  const [copied, setCopied] = useState(false);
  const [deployState, setDeployState] = useState<'idle' | 'deploying' | 'success'>('idle');
  const [progress, setProgress] = useState(0);

  const handleCopy = () => {
    navigator.clipboard.writeText(caseData.openClawConfig);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAutoDeploy = () => {
    setDeployState('deploying');
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setDeployState('success');
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-brand-100 text-brand-700 text-[10px] font-bold rounded uppercase tracking-wider">{caseData.category}</span>
              <span className="text-xs text-slate-400">{caseData.date}</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">{caseData.title}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <Plus className="w-6 h-6 rotate-45 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  业务痛点
                </h4>
                <ul className="space-y-3">
                  {caseData.painPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600 leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-brand-500" />
                  解决方案
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed bg-brand-50/50 p-4 rounded-2xl border border-brand-100">
                  {caseData.solution}
                </p>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  业务价值
                </h4>
                <p className="text-sm font-bold text-emerald-700 bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                  {caseData.value}
                </p>
              </section>
            </div>

            <div className="space-y-8">
              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">核心技能</h4>
                <div className="flex flex-wrap gap-2">
                  {caseData.skills.map((skill, i) => (
                    <span key={i} className="px-3 py-1.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg border border-slate-200">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">推荐模型</h4>
                <div className="p-4 bg-slate-900 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                      <Cpu className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-bold text-white">{caseData.recommendedModel}</span>
                  </div>
                  <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Best Performance</span>
                </div>
              </section>

              <section>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">OpenClaw 配置</h4>
                  <button 
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-brand-600 hover:underline"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? '已复制' : '复制 JSON'}
                  </button>
                </div>
                <div className="relative group">
                  <pre className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-[10px] font-mono text-slate-600 overflow-x-auto max-h-48">
                    {caseData.openClawConfig}
                  </pre>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-50/80 to-transparent pointer-events-none group-hover:opacity-0 transition-opacity" />
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex-1 max-w-xs">
            {deployState !== 'idle' && (
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className={deployState === 'success' ? 'text-emerald-600' : 'text-brand-600 animate-pulse'}>
                    {deployState === 'deploying' ? '正在部署智能体...' : '部署成功'}
                  </span>
                  <span className="text-slate-400">{progress}%</span>
                </div>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={cn("h-full", deployState === 'success' ? 'bg-emerald-500' : 'bg-brand-600')}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-6 py-3 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-all"
            >
              取消
            </button>
            <button 
              onClick={handleAutoDeploy}
              disabled={deployState !== 'idle'}
              className={cn(
                "px-8 py-3 text-sm font-bold rounded-xl transition-all shadow-lg shadow-brand-200",
                deployState === 'success' ? "bg-emerald-500 text-white" : "bg-brand-600 text-white hover:bg-brand-700"
              )}
            >
              {deployState === 'idle' ? '一键部署到我的工作台' : deployState === 'deploying' ? '部署中...' : '已部署'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const AGENT_DEMOS: Record<string, { userMsg: string, agentMsg: string, output?: React.ReactNode }> = {
  '1': {
    userMsg: '请分析一下 A 产品的制剂工艺参数，看看有没有优化空间？',
    agentMsg: '正在检索 A 产品历史实验数据与工艺知识库... 发现当前混合速度（300rpm）在环境湿度较高时会导致颗粒度不均。建议：将混合速度降至 260rpm，并延长混合时间 5 分钟。',
    output: (
      <div className="mt-4 p-4 bg-brand-600/10 rounded-2xl border border-brand-600/20">
        <h6 className="text-xs font-bold text-brand-400 uppercase mb-2">优化建议报告</h6>
        <div className="space-y-2">
          <div className="flex justify-between text-[10px]">
            <span className="text-slate-400">当前参数</span>
            <span className="text-white">300 rpm / 15 min</span>
          </div>
          <div className="flex justify-between text-[10px]">
            <span className="text-brand-400 font-bold">建议参数</span>
            <span className="text-emerald-400 font-bold">260 rpm / 20 min</span>
          </div>
          <div className="mt-2 pt-2 border-t border-white/5 text-[10px] text-slate-300">
            预期效果：颗粒均匀度提升 12%，压片硬度波动降低 5%。
          </div>
        </div>
      </div>
    )
  },
  '2': {
    userMsg: '帮我起草一份关于“批记录填写不规范”的偏差调查报告。',
    agentMsg: '好的。已调取偏差管理标准 SOP。正在根据您提供的现场描述生成初稿... 报告已生成，包含：偏差描述、风险评估（中低风险）、根因分析建议（人员培训不足）。请审核。'
  },
  '3': {
    userMsg: '上传一张车间现场照片，帮我排查一下安全隐患。',
    agentMsg: '照片已接收。正在进行多模态视觉识别... 识别到 1 处安全隐患：2 号反应釜旁边的灭火器被杂物遮挡，违反了《安全生产规范》第 15 条。建议立即清理。',
    output: (
      <div className="mt-4 rounded-xl overflow-hidden border border-red-500/20 bg-red-500/5 p-2">
        <img 
          src="https://picsum.photos/seed/safety-check/800/450" 
          alt="Safety Hazard Detection" 
          className="w-full h-auto rounded-lg"
          referrerPolicy="no-referrer"
        />
        <div className="mt-2 px-2 py-1 flex items-center gap-2">
          <AlertCircle className="w-3 h-3 text-red-500" />
          <span className="text-[10px] text-red-400 font-bold">检测到隐患：消防器材遮挡</span>
        </div>
      </div>
    )
  },
  '4': {
    userMsg: '我想报销上周去上海出差的费用，一共 2500 元。',
    agentMsg: '好的，请问这 2500 元包含哪些类别的费用？（如：交通、住宿、餐饮）。另外，请上传您的发票照片，我将为您自动识别并填报。'
  },
  '5': {
    userMsg: '我想了解一下 3 号离心机的维护保养周期。',
    agentMsg: '正在检索设备空间知识库... 根据《3 号离心机操作手册》，该设备的日常保养周期为每 24 小时一次，二级维护周期为每运行 500 小时。最近一次二级维护是在 2026-03-15。'
  },
  '6': {
    userMsg: '提交一份关于“减少包装线换线时间”的精益案例。',
    agentMsg: '案例已接收。正在审核完整性... 缺少“改进后效果”的数据支撑。建议补充换线时间减少的具体分钟数，以便通过审核并获得积分奖励。'
  },
  '7': {
    userMsg: '1 号包装机报错 E-045，怎么处理？',
    agentMsg: '错误代码 E-045 对应：切刀电机过载。排障步骤：1. 检查切刀处是否有异物卡住 2. 检查电机驱动器散热风扇是否运转。如无法解决，点击下方按钮一键报修。',
    output: (
      <button className="mt-4 w-full py-2 bg-brand-600 text-white text-xs font-bold rounded-lg hover:bg-brand-700">
        一键报修 (同步至 EAM 系统)
      </button>
    )
  },
  '8': {
    userMsg: '患者张三，男，45岁，主诉头痛三天，血压 150/95。',
    agentMsg: '正在匹配医学指南... 建议：1. 建议进行 24 小时动态血压监测 2. 考虑开具苯磺酸氨氯地平片。注意：请核实患者是否有药物过敏史。'
  },
  '9': {
    userMsg: '我的电脑连不上公司内网了，一直提示认证失败。',
    agentMsg: '正在诊断... 发现您的域账号密码已过期。建议：1. 尝试使用旧密码登录自助重置平台 2. 如无法重置，请拨打 IT 服务热线 8888。'
  },
  '10': {
    userMsg: '帮我分析一下竞品 B 公司最近在社交媒体上的动向。',
    agentMsg: '正在抓取全网舆情数据... B 公司过去 24 小时内发布了 3 条关于“AI 智能工厂”的动态，市场反馈正面。建议：我们的营销团队可以针对“隐私安全”进行差异化宣传。',
    output: (
      <div className="mt-4 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={[
            { name: 'Mon', sentiment: 60 },
            { name: 'Tue', sentiment: 65 },
            { name: 'Wed', sentiment: 40 },
            { name: 'Thu', sentiment: 80 },
            { name: 'Fri', sentiment: 75 },
          ]}>
            <Line type="monotone" dataKey="sentiment" stroke="#0e91e9" strokeWidth={2} dot={false} />
            <Tooltip />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-[10px] text-center text-slate-500 mt-2">竞品 B 品牌情感指数趋势</p>
      </div>
    )
  }
};

const AgentDemoModal = ({ agent, onClose }: { agent: Agent, onClose: () => void }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const demo = AGENT_DEMOS[agent.id] || {
    userMsg: '你好，请帮我处理一下当前的任务。',
    agentMsg: '你好！我是您的专属数字化分身助理。有什么我可以帮助你的吗？'
  };

  useEffect(() => {
    // Initial sequence
    const timer1 = setTimeout(() => {
      setMessages([{ role: 'user', content: demo.userMsg, time: '00:33' }]);
    }, 500);

    const timer2 = setTimeout(() => {
      setIsTyping(true);
    }, 1500);

    const timer3 = setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { 
        role: 'agent', 
        content: demo.agentMsg, 
        output: demo.output,
        time: '00:34' 
      }]);
    }, 3500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [agent.id]);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    
    const userMsg = inputValue;
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { 
        role: 'agent', 
        content: `已收到您的指令："${userMsg}"。正在为您处理中...`, 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      }]);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="bg-[#1a1a1a] rounded-3xl shadow-2xl w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col border border-white/10"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-[#222] to-[#1a1a1a]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-900/20">
              {agent.icon}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                {agent.name}
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded uppercase tracking-wider">
                  {agent.status}
                </span>
              </h3>
              <p className="text-sm text-slate-400">{agent.role} · {agent.platform} 驱动</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <Plus className="w-6 h-6 rotate-45 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Left: Info & Capability */}
          <div className="w-1/3 border-r border-white/5 p-8 overflow-y-auto bg-[#1e1e1e]/50">
            <section className="mb-8">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">角色描述</h4>
              <p className="text-sm text-slate-300 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/5">
                {agent.description}
              </p>
            </section>

            <section className="mb-8">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">核心能力编排</h4>
              <div className="space-y-3">
                {['语义理解与解析', '企业知识库 RAG', '自动化流程触发', '多模态数据处理'].map((cap, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="w-2 h-2 rounded-full bg-brand-500" />
                    <span className="text-xs text-slate-300 font-medium">{cap}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">运行指标</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-brand-600/10 rounded-2xl border border-brand-600/20">
                  <p className="text-[10px] text-brand-400 font-bold uppercase mb-1">平均耗时</p>
                  <p className="text-xl font-black text-white">33.8s</p>
                </div>
                <div className="p-4 bg-emerald-600/10 rounded-2xl border border-emerald-600/20">
                  <p className="text-[10px] text-emerald-400 font-bold uppercase mb-1">准确率</p>
                  <p className="text-xl font-black text-white">{agent.efficiency}</p>
                </div>
              </div>
            </section>
          </div>

          {/* Right: Simulated Chat & Preview */}
          <div className="flex-1 flex flex-col bg-[#0f0f0f]">
            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex justify-center">
              <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] text-slate-500 font-bold uppercase tracking-widest">今天 00:33</span>
            </div>

              {messages.map((msg, i) => (
                <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "justify-end" : "")}>
                  {msg.role === 'agent' && (
                    <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center shrink-0 shadow-lg shadow-brand-900/20">
                      {agent.icon}
                    </div>
                  )}
                  <div className={cn("flex flex-col gap-2 max-w-md", msg.role === 'user' ? "items-end" : "")}>
                    <div className={cn(
                      "px-6 py-3 rounded-2xl text-sm shadow-xl border border-white/5",
                      msg.role === 'user' ? "bg-brand-600 text-white rounded-tr-none" : "bg-[#262626] text-slate-200 rounded-tl-none"
                    )}>
                      {msg.role === 'agent' && <p className="text-[10px] text-slate-500 mb-3 font-bold">薛笃 Timothy: {msg.content.length > 10 ? msg.content.substring(0, 10) + '...' : msg.content}</p>}
                      <p className="leading-relaxed">{msg.content}</p>
                      {msg.output}
                      {msg.role === 'agent' && (
                        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                          <span className="text-[10px] text-slate-500 font-medium">已完成 · {msg.time}</span>
                          <div className="flex gap-2">
                            <button className="p-1 hover:bg-white/5 rounded text-slate-500"><Plus className="w-3 h-3" /></button>
                            <button className="p-1 hover:bg-white/5 rounded text-slate-500"><MoreVertical className="w-4 h-4" /></button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 text-slate-400" />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center shrink-0 shadow-lg shadow-brand-900/20">
                    {agent.icon}
                  </div>
                  <div className="bg-[#262626] px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                    <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
                    <span className="text-xs text-slate-400">正在思考...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-6 bg-[#1a1a1a] border-t border-white/5">
              <div className="relative">
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={`发送给 ${agent.name}...`}
                  className="w-full bg-[#262626] border border-white/5 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-600 pr-32"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-3 text-slate-500">
                  <Plus className="w-5 h-5 cursor-pointer hover:text-white" />
                  <Activity className="w-5 h-5 cursor-pointer hover:text-white" />
                  <button onClick={handleSend} className="p-2 bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition-colors">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const AgentMarketplaceModal = ({ agent, onClose, onDeploy }: { agent: Agent, onClose: () => void, onDeploy: (agent: Agent) => void }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-900/20 text-white">
              {agent.icon}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                {agent.name}
                <span className="px-2 py-0.5 bg-brand-100 text-brand-700 text-[10px] font-bold rounded uppercase tracking-wider">
                  {agent.platform}
                </span>
              </h3>
              <p className="text-sm text-slate-500">{agent.role}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <Plus className="w-6 h-6 rotate-45 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand-500" />
                  智能体描述
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  {agent.description}
                </p>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  相关技能 (Skills)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {agent.skills?.map((skill, i) => (
                    <span key={i} className="px-3 py-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-100">
                      {skill}
                    </span>
                  )) || <span className="text-xs text-slate-400 italic">暂未定义核心技能</span>}
                </div>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-500" />
                  连接数据库 (Databases)
                </h4>
                <div className="space-y-2">
                  {agent.databases?.map((db, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-xs text-blue-700 font-medium">{db}</span>
                    </div>
                  )) || <span className="text-xs text-slate-400 italic">暂未连接企业数据库</span>}
                </div>
              </section>
            </div>

            <div className="space-y-8">
              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-500" />
                  适用范围 (Scope)
                </h4>
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="text-sm text-emerald-700 font-medium leading-relaxed">
                    {agent.scope || "全集团通用"}
                  </p>
                </div>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-red-500" />
                  安全级别 (Security Level)
                </h4>
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "px-6 py-4 rounded-2xl border flex flex-col items-center justify-center min-w-[100px]",
                    agent.securityLevel === 'S3' ? "bg-red-50 border-red-100 text-red-700" :
                    agent.securityLevel === 'S2' ? "bg-amber-50 border-amber-100 text-amber-700" :
                    "bg-emerald-50 border-emerald-100 text-emerald-700"
                  )}>
                    <span className="text-2xl font-black">{agent.securityLevel || "S1"}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Level</span>
                  </div>
                  <div className="text-xs text-slate-500 leading-relaxed">
                    {agent.securityLevel === 'S3' ? "最高安全等级：涉及企业核心机密数据，需多重身份验证及物理隔离。" :
                     agent.securityLevel === 'S2' ? "中级安全等级：涉及部门敏感数据，受企业隐私路由保护。" :
                     "基础安全等级：通用业务数据，遵循标准脱敏规则。"}
                  </div>
                </div>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">运行效率</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">平均准确率</p>
                    <p className="text-xl font-black text-slate-900">{agent.efficiency}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">活跃任务</p>
                    <p className="text-xl font-black text-slate-900">{agent.tasks}</p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
            关闭
          </button>
          <button 
            onClick={() => {
              onClose();
              onDeploy(agent);
            }}
            className="px-8 py-2.5 bg-brand-600 text-white text-sm font-bold rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-200 transition-all"
          >
            立即申请部署
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const DeploySuccessModal = ({ agent, onClose }: { agent: Agent, onClose: () => void }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center border border-slate-100"
      >
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h3 className="text-2xl font-black text-slate-900 mb-2">部署申请已提交</h3>
        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
          智能体 <span className="font-bold text-brand-600">“{agent.name}”</span> 的相关技能将分发到您的个人 Agent，并为您开通相关数据访问权限。<br/>
          <span className="text-[10px] text-amber-600 font-bold mt-2 block">提示：部分敏感数据访问需等待相关业务部门二次审批。</span>
        </p>
        <button 
          onClick={onClose}
          className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
        >
          我知道了
        </button>
      </motion.div>
    </div>
  );
};

const ValueMatrix = () => {
  const handleExport = () => {
    const data = [
      ['维度', '指标', '数值', '单位'],
      ['人力节省价值', '平均人工耗时', '16', '小时/任务'],
      ['人力节省价值', 'AI 辅助后耗时', '2', '小时/任务'],
      ['人力节省价值', '岗位全加载时薪', '200', 'RMB/小时'],
      ['人力节省价值', '单次任务价值贡献', '2800', 'RMB'],
      ['业务增效价值', 'KPI 提升目标', '0.5', '%'],
      ['业务增效价值', '单位指标经济价值', '10000', 'RMB/0.1%'],
      ['业务增效价值', '业务覆盖规模', '10000000', 'RMB'],
      ['业务增效价值', '单次优化价值贡献', '50000', 'RMB'],
      ['风险规避价值', '风险事件发生概率', '10', '%'],
      ['风险规避价值', '预期单次损失', '500000', 'RMB'],
      ['风险规避价值', 'AI 拦截贡献权重', '50', '%'],
      ['风险规避价值', '单次拦截价值贡献', '25000', 'RMB'],
      ['成本分析', '云端 API 调用成本', '90000', 'RMB'],
      ['成本分析', '本地 GPU 集群折旧', '150000', 'RMB'],
      ['成本分析', '平台研发与运维分摊', '120800', 'RMB'],
      ['成本分析', '总计成本 (TCO)', '360800', 'RMB'],
      ['综合评估', '累计交付价值', '1245000', 'RMB'],
      ['综合评估', '平台 ROI', '245', '%'],
    ];

    const csvContent = "\uFEFF" + data.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `VTE_Value_Matrix_Benchmark_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">价值基准配置 (Value Matrix)</h2>
          <p className="text-sm text-slate-500 mt-1">基于三维价值折算模型，由业务部门定义 AI 产出的经济价值基准</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            导出基准表
          </button>
          <button className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 shadow-lg shadow-brand-200">保存配置</button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Dimension 1: Labor Saving */}
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">维度一：人力节省价值</h3>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Labor Saving Value (V-Labor)</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">平均人工耗时 (小时/任务)</label>
              <input type="number" defaultValue={16} className="w-full bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">AI 辅助后耗时 (小时/任务)</label>
              <input type="number" defaultValue={2} className="w-full bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">岗位全加载时薪 (RMB/小时)</label>
              <input type="number" defaultValue={200} className="w-full bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
            </div>
          </div>

          <div className="pt-4 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
            <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">单次任务价值贡献</p>
            <p className="text-2xl font-black text-blue-700">¥2,800</p>
          </div>
        </div>

        {/* Dimension 2: Business Efficiency */}
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">维度二：业务增效价值</h3>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Business Efficiency (V-Biz)</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">KPI 提升目标 (如损耗率下降)</label>
              <div className="flex items-center gap-2">
                <input type="number" defaultValue={0.5} className="flex-1 bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
                <span className="text-sm font-bold text-slate-400">%</span>
              </div>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">单位指标经济价值 (RMB/0.1%)</label>
              <input type="number" defaultValue={10000} className="w-full bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">业务覆盖规模 (RMB)</label>
              <input type="number" defaultValue={10000000} className="w-full bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
            </div>
          </div>

          <div className="pt-4 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
            <p className="text-[10px] font-bold text-emerald-600 uppercase mb-1">单次优化价值贡献</p>
            <p className="text-2xl font-black text-emerald-700">¥50,000</p>
          </div>
        </div>

        {/* Dimension 3: Risk Avoidance */}
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">维度三：风险规避价值</h3>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Risk Avoidance (V-Risk)</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">风险事件发生概率 (P)</label>
              <div className="flex items-center gap-2">
                <input type="number" defaultValue={10} className="flex-1 bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
                <span className="text-sm font-bold text-slate-400">%</span>
              </div>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">预期单次损失 (L-Potential)</label>
              <input type="number" defaultValue={500000} className="w-full bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">AI 拦截贡献权重 (E-AI)</label>
              <div className="flex items-center gap-2">
                <input type="number" defaultValue={50} className="flex-1 bg-transparent text-lg font-black text-slate-900 focus:outline-none" />
                <span className="text-sm font-bold text-slate-400">%</span>
              </div>
            </div>
          </div>

          <div className="pt-4 bg-amber-50/50 p-4 rounded-xl border border-amber-100">
            <p className="text-[10px] font-bold text-amber-600 uppercase mb-1">单次拦截价值贡献</p>
            <p className="text-2xl font-black text-amber-700">¥25,000</p>
          </div>
        </div>
      </div>

      {/* ROI & TCO Analysis */}
      <div className="glass-card p-8">
        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-brand-600" />
          ROI 闭环分析与 TCO 成本拆解
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 bg-slate-900 rounded-3xl text-white relative overflow-hidden">
              <div className="relative z-10">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">当前平台 ROI</p>
                <p className="text-5xl font-black text-brand-400">245%</p>
                <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
                  计算公式：(累计交付价值 - TCO) / TCO × 100%<br />
                  当前交付价值：¥1,245,000 | 总拥有成本：¥360,800
                </p>
              </div>
              <div className="absolute right-[-20px] bottom-[-20px] opacity-10">
                <Zap className="w-48 h-48" />
              </div>
            </div>
            
            <div className="p-6 bg-brand-50 border border-brand-100 rounded-3xl">
              <h4 className="text-sm font-bold text-brand-900 mb-4">价值自证逻辑</h4>
              <p className="text-xs text-brand-700 leading-relaxed">
                VTE 平台不产生“虚假价值”。每一笔价值跳动都必须关联到具体的 Agent 任务执行记录。
                业务部门通过此配置表定义的基准，确保了交付价值的合规性与真实性，可作为年度数字化转型审计的直接证据。
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-sm font-bold text-slate-900">TCO 成本构成明细 (本季度)</h4>
            <div className="space-y-4">
              {[
                { label: '云端 API 调用成本 (Gemini/DeepSeek)', value: '¥90,000', percent: 25, color: 'bg-blue-500' },
                { label: '本地 GPU 集群折旧与电费 (A800 x 2)', value: '¥150,000', percent: 42, color: 'bg-indigo-500' },
                { label: '平台研发与运维分摊', value: '¥120,800', percent: 33, color: 'bg-slate-500' },
              ].map((item, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-600">{item.label}</span>
                    <span className="font-black text-slate-900">{item.value}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      className={cn("h-full", item.color)}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
              <span className="text-sm font-bold text-slate-900">总计成本 (TCO)</span>
              <span className="text-xl font-black text-slate-900">¥360,800</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [taskView, setTaskView] = useState<'board' | 'list'>('board');
  const [agentFilter, setAgentFilter] = useState<string>('全部');
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedMarketplaceAgent, setSelectedMarketplaceAgent] = useState<Agent | null>(null);
  const [deployingAgent, setDeployingAgent] = useState<Agent | null>(null);
  const [caseFilter, setCaseFilter] = useState<string>('全部');
  const [isLoaded, setIsLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // ── Data fetching ─────────────────────────────────────────────────────────
  const { data: agentsData = [], isLoading: agentsLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => apiFetchAgents(),
  });

  const { data: tasksResult } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => apiFetchTasks({ pageSize: 100 }),
  });

  const { data: performanceData } = useQuery({
    queryKey: ['performance'],
    queryFn: () => fetchPerformance(30),
  });

  const { data: valueData } = useQuery({
    queryKey: ['value'],
    queryFn: fetchValue,
  });

  const { data: auditData = [] } = useQuery({
    queryKey: ['auditLogs'],
    queryFn: () => fetchAuditLogs({ limit: 20 }),
    enabled: activeView === 'timeline' || activeView === 'dashboard',
  });

  // Derived dashboard stats from API data
  const dashboardStats = {
    onlineAgents: agentsData.filter((a: AgentData) => a.status === 'online').length,
    activeTasks: performanceData?.summary?.completedTasks ?? 0,
    completionRate: performanceData?.summary?.completionRate ?? 0,
    totalValueRmb: valueData?.totalValueRmb ?? 0,
  };

  // Map API agents to local Agent interface for views that still expect it
  const apiAgents: Agent[] = agentsData.map((a: AgentData, i: number) => ({
    id: a.id,
    name: a.name,
    role: a.role,
    status: a.status,
    tasks: a.taskCount,
    efficiency: a.status === 'online' ? '95%' : a.status === 'busy' ? '80%' : '0%',
    description: a.description,
    platform: (a.platform as any) ?? 'Custom',
    icon: <Cpu className="w-5 h-5" />,
    hot: a.hot,
    skills: a.skills,
    databases: a.databases,
    scope: a.scope,
    securityLevel: (a.securityLevel as any) ?? 'S2',
  }));

  // Map API tasks to local Task interface
  const apiTasks: Task[] = (tasksResult?.data ?? []).map((t: TaskData) => ({
    id: t.id,
    title: t.title,
    status: t.status as Task['status'],
    subStatus: t.subStatus,
    initiator: t.initiator?.name ?? '-',
    agent: t.agent?.name ?? '-',
    priority: t.priority,
    updatedAt: t.updatedAt ? new Date(t.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '-',
  }));
  const allTasks = apiTasks.length > 0 ? apiTasks : TASKS;

  // Map API audit logs to TimelineEvent format for dashboard
  const apiTimeline: TimelineEvent[] = auditData.map((log) => {
    const actionTypeMap: Record<string, TimelineEvent['type']> = {
      'task.created': 'create',
      'status_change': 'status_change',
      'task.execute': 'capability_call',
      'task.cancelled': 'system',
    };
    const details = log.details ? JSON.parse(log.details) : {};
    return {
      id: log.id,
      type: actionTypeMap[log.action] ?? 'system',
      title: log.action === 'task.created' ? '任务创建' :
             log.action === 'status_change' ? '状态变更' :
             log.action === 'task.execute' ? '任务执行' : '系统事件',
      description: log.task?.title ?? log.resource,
      user: log.user?.name ?? '系统',
      time: new Date(log.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      status: log.complianceOk ? 'success' as const : 'warning' as const,
      taskId: log.task?.id,
    };
  });
  const timelineEvents = apiTimeline.length > 0 ? apiTimeline : TIMELINE;

  const filteredCases = CASES.filter(c => 
    caseFilter === '全部' || c.category.includes(caseFilter)
  );

  const categories = ['全部', '研发', '生产', '营销', '协同管理'];

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <DigitalEngineVisualization agents={agentsData} stats={dashboardStats} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="glass-card p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-slate-900">实时任务轨迹</h3>
                    <button 
                      onClick={() => setActiveView('timeline')}
                      className="text-xs font-bold text-brand-600 hover:underline"
                    >
                      查看全部
                    </button>
                  </div>
                  <div className="space-y-6">
                    {timelineEvents.slice(0, 4).map((event, idx) => (
                      <div key={event.id} className="relative flex gap-4">
                        {idx !== 3 && (
                          <div className="absolute left-4 top-8 bottom-0 w-[1px] bg-slate-100" />
                        )}
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10",
                          event.type === 'create' ? 'bg-blue-50 text-blue-600' :
                          event.type === 'status_change' ? 'bg-amber-50 text-amber-600' :
                          event.type === 'capability_call' ? 'bg-indigo-50 text-indigo-600' :
                          event.type === 'evidence' ? 'bg-emerald-50 text-emerald-600' : 
                          event.type === 'system' ? 'bg-red-50 text-red-600' : 'bg-purple-50 text-purple-600'
                        )}>
                          {event.type === 'create' ? <Plus className="w-4 h-4" /> :
                           event.type === 'status_change' ? <Activity className="w-4 h-4" /> :
                           event.type === 'capability_call' ? <Cpu className="w-4 h-4" /> :
                           event.type === 'evidence' ? <FileText className="w-4 h-4" /> : 
                           event.type === 'system' ? <Settings className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                        </div>
                        <div className="flex-1 pb-6 border-b border-slate-50 last:border-0">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-sm font-bold text-slate-900">{event.title}</h4>
                            <span className="text-[10px] text-slate-400 font-medium">{event.time}</span>
                          </div>
                          <p className="text-xs text-slate-600 mb-2">{event.description}</p>
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500">
                              {event.user.charAt(0)}
                            </div>
                            <span className="text-[10px] text-slate-400">{event.user}</span>
                            {event.evidenceUrl && (
                              <button className="ml-auto flex items-center gap-1 text-[10px] font-bold text-brand-600 hover:underline">
                                <ExternalLink className="w-3 h-3" />
                                查看证据
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-slate-900">性能趋势</h3>
                    <div className="flex gap-2">
                      <button className="px-3 py-1 text-xs font-medium bg-brand-50 text-brand-600 rounded-full">请求量</button>
                      <button className="px-3 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 rounded-full">效率</button>
                    </div>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={CHART_DATA}>
                        <defs>
                          <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0e91e9" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#0e91e9" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Area type="monotone" dataKey="requests" stroke="#0e91e9" strokeWidth={2} fillOpacity={1} fill="url(#colorRequests)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-6">网关健康</h3>
                  <div className="space-y-4">
                    {[
                      { label: '网关状态', value: '运行中', status: 'success' },
                      { label: '已配置网关', value: '4', status: 'info' },
                      { label: '已连接网关', value: '4', status: 'success' },
                      { label: '平均延迟', value: '45ms', status: 'success' },
                      { label: '今日拦截', value: '12', status: 'warning' },
                    ].map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                        <span className="text-sm text-slate-500">{item.label}</span>
                        <span className={cn(
                          "text-sm font-semibold",
                          item.status === 'error' ? 'text-red-500' : 
                          item.status === 'warning' ? 'text-amber-500' : 
                          item.status === 'success' ? 'text-emerald-500' : 'text-slate-900'
                        )}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                  <button className="w-full mt-6 py-2 text-sm font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 transition-colors">
                    查看详细报告
                  </button>
                </div>

                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">平台分布</h3>
                  <div className="space-y-3">
                    {[
                      { name: 'OpenClaw', count: 2, color: 'bg-blue-500' },
                      { name: 'Hermes', count: 1, color: 'bg-purple-500' },
                      { name: 'Dify', count: 1, color: 'bg-emerald-500' },
                      { name: 'Feishu', count: 1, color: 'bg-cyan-500' },
                      { name: '其他', count: 1, color: 'bg-slate-500' },
                    ].map((p, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn("w-2 h-2 rounded-full", p.color)} />
                          <span className="text-xs font-medium text-slate-600">{p.name}</span>
                        </div>
                        <span className="text-xs font-bold text-slate-900">{p.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 'tasks':
        const taskAgents = ['全部', ...Array.from(new Set(apiAgents.map(a => a.name)))];
        const filteredTasks = allTasks.filter(t => agentFilter === '全部' || t.agent === agentFilter);

        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">办公室全景</h2>
                <p className="text-xs text-slate-500 mt-1">实时监控数字员工的工位动态与协作流。</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <button 
                    onClick={() => setTaskView('board')}
                    className={cn("p-1.5 rounded-md transition-all", taskView === 'board' ? "bg-white shadow-sm text-brand-600" : "text-slate-500")}
                  >
                    <Layout className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setTaskView('list')}
                    className={cn("p-1.5 rounded-md transition-all", taskView === 'list' ? "bg-white shadow-sm text-brand-600" : "text-slate-500")}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors">
                  <Plus className="w-4 h-4" />
                  发起协作
                </button>
              </div>
            </div>

            {/* Station Overview / Filter Bar */}
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-800">工位概览</h3>
                <span className="text-[10px] text-slate-400 font-normal ml-2">点击工位查看特定员工的当前任务。</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {taskAgents.map(agentName => {
                  const count = agentName === '全部'
                    ? allTasks.length
                    : allTasks.filter(t => t.agent === agentName).length;
                  return (
                    <button
                      key={agentName}
                      onClick={() => setAgentFilter(agentName)}
                      className={cn(
                        "px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 border",
                        agentFilter === agentName 
                          ? "bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-100" 
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      {agentName}
                      <span className={cn(
                        "px-1.5 py-0.5 rounded text-[10px]",
                        agentFilter === agentName ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-400"
                      )}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {taskView === 'board' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 h-[calc(100vh-320px)]">
                {[
                  { id: 'todo', label: '待办区', color: 'border-slate-200', dot: 'bg-slate-400' },
                  { id: 'in-progress', label: '执行区', color: 'border-blue-200', dot: 'bg-blue-500' },
                  { id: 'review', label: '审核区', color: 'border-amber-200', dot: 'bg-amber-500' },
                  { id: 'done', label: '归档区', color: 'border-emerald-200', dot: 'bg-emerald-500' },
                ].map(column => (
                  <div key={column.id} className="flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", column.dot)} />
                        <span className="text-sm font-bold text-slate-700">{column.label}</span>
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] font-bold rounded-full">
                          {filteredTasks.filter(t => t.status === column.id).length}
                        </span>
                      </div>
                    </div>
                    <div className={cn("flex-1 rounded-xl p-3 space-y-3 overflow-y-auto bg-slate-50/50 border-t-2", column.color)}>
                      {filteredTasks.filter(t => t.status === column.id).map(task => (
                        <div key={task.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 hover:border-brand-300 transition-all cursor-pointer group relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-12 h-12 -mr-6 -mt-6 bg-slate-50 rounded-full group-hover:bg-brand-50 transition-colors" />
                          <h5 className="text-sm font-bold text-slate-900 mb-3 group-hover:text-brand-600 leading-snug relative z-10">{task.title}</h5>
                          
                          {task.subStatus && (
                            <div className="flex items-center gap-1.5 mb-4 relative z-10">
                              <div className={cn("w-1.5 h-1.5 rounded-full", 
                                task.status === 'todo' ? 'bg-slate-300' :
                                task.status === 'in-progress' ? 'bg-blue-400 animate-pulse' :
                                task.status === 'review' ? 'bg-amber-400' : 'bg-emerald-400'
                              )} />
                              <span className="text-[10px] font-medium text-slate-500">{task.subStatus}</span>
                            </div>
                          )}

                          <div className="space-y-2 pt-3 border-t border-slate-50 relative z-10">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-400">发起人 · {task.initiator}</span>
                              <span className={cn(
                                "px-1.5 py-0.5 text-[8px] font-bold rounded uppercase",
                                task.priority === 'high' ? 'bg-red-50 text-red-600' :
                                task.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                              )}>
                                {task.priority}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center">
                                <Cpu className="w-3 h-3 text-slate-400" />
                              </div>
                              <span className="text-[10px] font-bold text-slate-600">{task.agent}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {filteredTasks.filter(t => t.status === column.id).length === 0 && (
                        <div className="flex flex-col items-center justify-center py-12 opacity-20">
                          <Home className="w-8 h-8 text-slate-400" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">任务 ID</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">标题</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">状态</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">执行 Agent</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">发起人</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">优先级</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">更新时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTasks.map(task => (
                      <tr key={task.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer">
                        <td className="px-6 py-4 text-sm font-medium text-slate-400">{task.id}</td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-900">{task.title}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className={cn(
                              "px-2 py-1 text-[10px] font-bold rounded-full w-fit",
                              task.status === 'todo' ? 'bg-slate-100 text-slate-600' :
                              task.status === 'in-progress' ? 'bg-blue-100 text-blue-600' :
                              task.status === 'review' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                            )}>
                              {task.status === 'todo' ? '待处理' :
                               task.status === 'in-progress' ? '进行中' :
                               task.status === 'review' ? '评审中' : '已完成'}
                            </span>
                            {task.subStatus && <span className="text-[9px] text-slate-400 mt-1">{task.subStatus}</span>}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{task.agent}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{task.initiator}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-2 py-1 text-[10px] font-bold rounded",
                            task.priority === 'high' ? 'bg-red-50 text-red-600' :
                            task.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                          )}>
                            {task.priority.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400">{task.updatedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        );
      case 'workforce':
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">数字员工管理</h2>
              <button className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors">
                <Plus className="w-4 h-4" />
                雇佣新员工
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {apiAgents.map(agent => (
                <div key={agent.id} className="glass-card overflow-hidden group hover:border-brand-300 transition-all">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-brand-50 text-brand-600 rounded-xl relative">
                          {agent.icon}
                          {agent.hot && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className={cn(
                            "px-2 py-0.5 text-[10px] font-black rounded border uppercase w-fit",
                            agent.platform === 'OpenClaw' ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-indigo-50 text-indigo-600 border-indigo-100"
                          )}>
                            {agent.platform}
                          </div>
                          {agent.hot && (
                            <div className="px-2 py-0.5 bg-red-50 text-red-600 text-[10px] font-black rounded border border-red-100 uppercase w-fit flex items-center gap-1">
                              <Zap className="w-2.5 h-2.5 fill-current" />
                              HOT
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={cn(
                        "px-2 py-1 text-[10px] uppercase font-bold rounded-full",
                        agent.status === 'online' ? 'bg-emerald-100 text-emerald-700' :
                        agent.status === 'busy' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      )}>
                        {agent.status}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-slate-900">{agent.name}</h4>
                    <p className="text-xs text-slate-500 mb-4">{agent.role}</p>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-6">{agent.description}</p>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">进行中任务</p>
                        <p className="text-lg font-bold text-slate-900">{agent.tasks}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">工作效率</p>
                        <p className="text-lg font-bold text-slate-900">{agent.efficiency}</p>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-3 bg-slate-50 flex justify-between items-center">
                    <button 
                      onClick={() => setSelectedAgent(agent)}
                      className="text-xs font-bold text-brand-600 hover:underline"
                    >
                      查看详情
                    </button>
                    <button className="p-1 text-slate-400 hover:text-slate-600"><MoreVertical className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        );
      case 'gateway':
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">AI 智能网关 (ClawX)</h2>
              <div className="flex gap-3">
                <button className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">导出配置</button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">保存并生效</button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-brand-600" />
                    三级隐私路由策略
                  </h3>
                  <div className="space-y-4">
                    {[
                      { level: 'S1 - 安全', desc: '公开/通用数据，直接转发云端模型', color: 'bg-emerald-500' },
                      { level: 'S2 - 敏感', desc: '含 PII / 内部信息，自动脱敏后转发', color: 'bg-amber-500' },
                      { level: 'S3 - 私密', desc: '高危机密数据，物理隔离仅本地处理', color: 'bg-red-500' },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className={cn("w-3 h-3 rounded-full shrink-0", item.color)} />
                        <div className="flex-1">
                          <p className="text-sm font-bold text-slate-900">{item.level}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-400">已启用</span>
                          <div className="w-8 h-4 bg-brand-600 rounded-full relative">
                            <div className="absolute right-1 top-1 w-2 h-2 bg-white rounded-full" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-500" />
                    性价比感知路由 (Cost-Aware)
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-brand-50 border border-brand-100 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Cpu className="w-5 h-5 text-brand-600" />
                        <div>
                          <p className="text-sm font-bold text-brand-900">智能分流引擎</p>
                          <p className="text-xs text-brand-700">实测节省 58% 成本，响应质量提升 6.3%</p>
                        </div>
                      </div>
                      <button className="text-xs font-bold text-brand-600">配置规则</button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">简单任务 (SIMPLE)</p>
                        <p className="text-sm font-bold text-slate-900">GLM-4.5-Air</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">复杂任务 (COMPLEX)</p>
                        <p className="text-sm font-bold text-slate-900">DeepSeek-V3</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">上游 Provider</h3>
                  <div className="space-y-3">
                    {['Anthropic Claude', 'OpenAI', 'DeepSeek', 'Google Gemini'].map((p, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-slate-400" />
                          <span className="text-sm font-medium text-slate-700">{p}</span>
                        </div>
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      </div>
                    ))}
                  </div>
                  <button className="w-full mt-4 py-2 text-xs font-bold text-slate-500 border border-dashed border-slate-300 rounded-lg hover:bg-slate-50">
                    + 添加新 Provider
                  </button>
                </div>

                <div className="glass-card p-6 bg-brand-900 text-white">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Lock className="w-5 h-5" />
                    安全合规
                  </h3>
                  <p className="text-xs text-brand-200 mb-4 leading-relaxed">
                    所有请求均经过三级隐私路由拦截，S3 级数据物理隔离，确保企业核心资产不出内网。
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-brand-300">敏感词库</span>
                      <span>12,400+</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-brand-300">脱敏规则</span>
                      <span>85 条</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 'timeline':
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">实时动态</h2>
                <p className="text-xs text-slate-500 mt-1">运行可视 · 过程可追 · 任务可管理 · 能力可编排</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-50">导出日志</button>
                <button className="px-4 py-2 bg-brand-600 text-white text-xs font-bold rounded-lg hover:bg-brand-700">配置监控</button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3 space-y-4">
                {timelineEvents.map((event, idx) => (
                  <div key={event.id} className="relative pl-8 pb-8 last:pb-0">
                    {/* Timeline Line */}
                    {idx !== timelineEvents.length - 1 && (
                      <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-slate-100" />
                    )}
                    
                    {/* Timeline Dot/Icon */}
                    <div className={cn(
                      "absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center z-10 shadow-sm",
                      event.status === 'error' ? 'bg-red-500 text-white' :
                      event.status === 'warning' ? 'bg-amber-500 text-white' :
                      event.status === 'processing' ? 'bg-brand-500 text-white animate-pulse' : 'bg-brand-600 text-white'
                    )}>
                      {event.type === 'create' && <Plus className="w-3 h-3" />}
                      {event.type === 'status_change' && <Activity className="w-3 h-3" />}
                      {event.type === 'capability_call' && <Cpu className="w-3 h-3" />}
                      {event.type === 'evidence' && <FileText className="w-3 h-3" />}
                      {event.type === 'review' && <ShieldCheck className="w-3 h-3" />}
                      {event.type === 'system' && <Settings className="w-3 h-3" />}
                    </div>

                    <div className="glass-card p-5 hover:border-brand-300 transition-all group">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <h4 className="text-sm font-bold text-slate-900">{event.title}</h4>
                          <span className={cn(
                            "px-2 py-0.5 text-[10px] font-bold rounded uppercase",
                            event.status === 'success' ? 'bg-emerald-50 text-emerald-600' :
                            event.status === 'warning' ? 'bg-amber-50 text-amber-600' :
                            event.status === 'processing' ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-500'
                          )}>
                            {event.status || 'info'}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 font-medium">{event.time}</span>
                      </div>
                      
                      <p className="text-sm text-slate-600 mb-4">{event.description}</p>

                      {event.details && (
                        <div className="mb-4 p-3 bg-slate-900 rounded-lg border border-slate-800">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">执行轨迹 (Traceability Log)</span>
                          </div>
                          <pre className="text-[11px] text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
                            {event.details}
                          </pre>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500">
                              {event.user.charAt(0)}
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">{event.user}</span>
                          </div>
                          {event.taskId && (
                            <div className="flex items-center gap-1 text-[10px] text-brand-600 font-bold bg-brand-50 px-2 py-0.5 rounded">
                              <Layers className="w-3 h-3" />
                              {event.taskId}
                            </div>
                          )}
                        </div>
                        
                        {event.evidenceUrl && (
                          <button className="flex items-center gap-1 text-[10px] font-bold text-brand-600 hover:underline">
                            <ExternalLink className="w-3 h-3" />
                            查看处理证据
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-6">
                <div className="glass-card p-5">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">运行状态可视</h3>
                  <div className="space-y-4">
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-emerald-700">网关负载</span>
                        <span className="text-xs font-bold text-emerald-600">正常</span>
                      </div>
                      <div className="w-full h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                        <div className="w-[35%] h-full bg-emerald-500" />
                      </div>
                    </div>
                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-blue-700">并发 Agent</span>
                        <span className="text-xs font-bold text-blue-600">12 / 50</span>
                      </div>
                      <div className="w-full h-1.5 bg-blue-200 rounded-full overflow-hidden">
                        <div className="w-[24%] h-full bg-blue-500" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-card p-5">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">能力编排热度</h3>
                  <div className="space-y-3">
                    {[
                      { name: 'RAG 检索增强', usage: 85, color: 'bg-brand-500' },
                      { name: '语义合规检查', usage: 64, color: 'bg-purple-500' },
                      { name: '多模态识别', usage: 42, color: 'bg-amber-500' },
                      { name: 'RPA 流程自动化', usage: 38, color: 'bg-emerald-500' },
                    ].map((skill, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between text-[10px]">
                          <span className="font-bold text-slate-600">{skill.name}</span>
                          <span className="text-slate-400">{skill.usage}%</span>
                        </div>
                        <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className={cn("h-full", skill.color)} style={{ width: `${skill.usage}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card p-5 bg-slate-900 text-white">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-brand-500" />
                    实时脉冲
                  </h3>
                  <div className="h-20 flex items-end gap-1">
                    {[40, 70, 45, 90, 65, 80, 30, 55, 75, 50, 85, 60, 95, 40].map((h, i) => (
                      <motion.div 
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ delay: i * 0.05, duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
                        className="flex-1 bg-brand-500/40 rounded-t-sm"
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-3 text-center">系统正在实时处理 1,240+ 请求/分钟</p>
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 'marketplace':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">智能体推广中心</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索智能体..." 
                  className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 w-64"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {apiAgents.map(agent => (
                <div 
                  key={agent.id} 
                  onClick={() => setSelectedMarketplaceAgent(agent)}
                  className="glass-card p-6 flex flex-col gap-4 hover:shadow-lg transition-shadow cursor-pointer group"
                >
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                      {agent.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">{agent.name}</h4>
                      <p className="text-xs text-slate-500">{agent.role}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 flex-1 line-clamp-3">{agent.description}</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setDeployingAgent(agent);
                      }}
                      className="flex-1 py-2 bg-brand-600 text-white text-xs font-bold rounded-lg hover:bg-brand-700"
                    >
                      立即部署
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setSelectedMarketplaceAgent(agent); }}
                      className="px-3 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-200"
                    >
                      详情
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        );
      case 'cases':
        return (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-900">案例分享库</h2>
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCaseFilter(cat)}
                    className={cn(
                      "px-4 py-1.5 text-xs font-bold rounded-full transition-all",
                      caseFilter === cat 
                        ? "bg-brand-600 text-white shadow-md shadow-brand-200" 
                        : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredCases.map(c => (
                <div 
                  key={c.id} 
                  onClick={() => setSelectedCase(c)}
                  className="glass-card p-6 flex flex-col md:flex-row gap-6 hover:border-brand-300 transition-all cursor-pointer group"
                >
                  <div className="w-full md:w-48 h-32 bg-slate-100 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                    <img 
                      src={CASE_IMAGES[c.id]} 
                      alt={c.title} 
                      className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="px-2 py-0.5 bg-brand-50 text-brand-600 text-[10px] font-bold rounded uppercase">{c.category}</span>
                        <span className="text-xs text-slate-400">{c.date}</span>
                      </div>
                      <h4 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-brand-600 transition-colors">{c.title}</h4>
                      <p className="text-sm text-slate-600 line-clamp-2">{c.description}</p>
                    </div>
                    <div className="flex gap-2 mt-4">
                      {c.tags.map((tag, i) => (
                        <span key={i} className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">#{tag}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-brand-600 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              ))}
              {filteredCases.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Search className="w-12 h-12 mb-3 opacity-20" />
                  <p>暂无该分类下的案例</p>
                </div>
              )}
            </div>
          </motion.div>
        );
      case 'value-matrix':
        return <ValueMatrix />;
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="flex h-screen bg-slate-100/80 overflow-hidden font-sans relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
        style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }} 
      />
      {selectedCase && <CaseDetailModal caseData={selectedCase} onClose={() => setSelectedCase(null)} />}
      {selectedAgent && <AgentDemoModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} />}
      {selectedMarketplaceAgent && (
        <AgentMarketplaceModal 
          agent={selectedMarketplaceAgent} 
          onClose={() => setSelectedMarketplaceAgent(null)} 
          onDeploy={(agent) => setDeployingAgent(agent)}
        />
      )}
      {deployingAgent && <DeploySuccessModal agent={deployingAgent} onClose={() => setDeployingAgent(null)} />}
      
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarOpen ? 256 : 0, opacity: sidebarOpen ? 1 : 0 }}
        className="bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden"
      >
        <div className="p-6 flex flex-col gap-1 min-w-[256px]">
          <div className="flex flex-col gap-5 mb-8">
            <div className="relative h-16 w-full bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-500" />
              <img 
                src="https://logo.clearbit.com/999.com.cn?size=256" 
                alt="华润三九" 
                className="h-full w-auto object-contain"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "https://www.999.com.cn/images/logo.png";
                }}
              />
              <div className="ml-3 flex flex-col justify-center">
                <span className="text-[12px] font-black text-slate-900 leading-none">华润三九</span>
                <span className="text-[8px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">CR SANJIU</span>
              </div>
            </div>
            <div className="flex flex-col gap-1 px-1">
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-tight">VTE 价值转化平台</h1>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                <p className="text-[10px] font-bold text-slate-500 tracking-wide uppercase">企业级 AI 资产管理中心</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 min-w-[256px] overflow-y-auto custom-scrollbar">
          <div className="px-4 mb-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">概览</p>
          </div>
          <SidebarItem icon={LayoutDashboard} label="仪表盘" active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} />
          <SidebarItem icon={Activity} label="实时动态" active={activeView === 'timeline'} onClick={() => setActiveView('timeline')} />
          
          <div className="px-4 mt-6 mb-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">管理</p>
          </div>
          <SidebarItem icon={Users} label="数字员工" active={activeView === 'workforce'} onClick={() => setActiveView('workforce')} />
          <SidebarItem icon={Layers} label="虚拟办公区" active={activeView === 'tasks'} onClick={() => setActiveView('tasks')} />
          <SidebarItem icon={BarChart3} label="价值矩阵" active={activeView === 'value-matrix'} onClick={() => setActiveView('value-matrix')} />
          <SidebarItem icon={Network} label="AI 网关" active={activeView === 'gateway'} onClick={() => setActiveView('gateway')} />
          
          <div className="px-4 mt-6 mb-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">生态</p>
          </div>
          <SidebarItem icon={ShoppingBag} label="智能体推广" active={activeView === 'marketplace'} onClick={() => setActiveView('marketplace')} />
          <SidebarItem icon={BookOpen} label="案例分享" active={activeView === 'cases'} onClick={() => setActiveView('cases')} />
        </nav>

        <div className="p-4 border-t border-slate-100 min-w-[256px]">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold">
              DX
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">D. Xue</p>
              <p className="text-xs text-slate-500 truncate">管理员</p>
            </div>
            <Settings className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" />
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-slate-900">
              {activeView === 'dashboard' ? '总览' : 
               activeView === 'timeline' ? '实时动态' :
               activeView === 'workforce' ? '数字员工' :
               activeView === 'tasks' ? '虚拟办公区' :
               activeView === 'value-matrix' ? '价值矩阵' :
               activeView === 'gateway' ? 'AI 网关' :
               activeView === 'marketplace' ? '智能体推广' : '案例分享'}
            </h2>
            <div className="h-4 w-[1px] bg-slate-200" />
            <p className="text-sm text-slate-500">
              {activeView === 'tasks' ? '查看数字员工的实时工位与协作状态' : 
               activeView === 'value-matrix' ? '定义 AI 产出的经济价值折算基准' :
               '统一查看全部机器人任务和状态'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bell className="w-5 h-5 text-slate-400 cursor-pointer hover:text-slate-600" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </div>
            <button className="px-4 py-2 bg-brand-600 text-white text-sm font-bold rounded-lg hover:bg-brand-700 transition-all shadow-sm shadow-brand-200">
              快速部署
            </button>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
