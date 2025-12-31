"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Menu, X, History, PanelRight, ArrowRight, Home } from "lucide-react";
import Link from "next/link";
import { AnswerCards, MOCK_SUGGESTIONS } from "@/components/answer";
import { SmartPanel } from "@/components/SmartPanel";
import Workspace from "@/components/Workspace";

interface Message {
  role: "user" | "assistant";
  content: string;
  intent?: string;
  selectedOption?: {
    title: string;
    description: string;
  };
}

type AppState = "initial" | "intent-select" | "input-intent" | "processing" | "showing-cards";
type ViewMode = "chat" | "mindmap";

const COLORS = {
  kleinBlue: "#4100F5",
  citric: "#CDF564",
  aquamarine: "#9BF0E1",
  fushia: "#F037A5",
  tangerine: "#FF4632",
  black: "#191414",
};

// SMART 详细状态
interface SmartDetails {
  subject: string | null;
  target: string | null;
  domain: string | null;
  outputFormat: string | null;
  feasibility: string | null;
  deadline: string | null;
  searchQuery: string | null;
}

// SMART 原则类型
interface SmartProgress {
  specific: boolean;
  measurable: boolean;
  achievable: boolean;
  relevant: boolean;
  timebound: boolean;
}

// 模拟 AskAgent 的追问问题
const ASK_QUESTIONS = [
  "请选择你的开发优先级：",
  "你更倾向于哪种技术方案？",
  "需要我重点关注哪些功能？",
];

// 历史记录数据
const HISTORY_ITEMS = [
  { title: "Pillow AI 对话助手", time: "今天" },
  { title: "智能任务管理系统", time: "昨天" },
  { title: "React 组件设计", time: "3天前" },
];

export default function HomeChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [appState, setAppState] = useState<AppState>("initial");
  const [intentInput, setIntentInput] = useState("");
  const [typingText, setTypingText] = useState("");
  const [hasIntentAnchor, setHasIntentAnchor] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSmartPanelOpen, setIsSmartPanelOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("chat");
  const bottomRef = useRef<HTMLDivElement>(null);

  // SMART 详细数据
  const [smartDetails, setSmartDetails] = useState<SmartDetails>({
    subject: null,
    target: null,
    domain: null,
    outputFormat: null,
    feasibility: null,
    deadline: null,
    searchQuery: null,
  });

  // SMART 原则达成状态
  const [smartProgress, setSmartProgress] = useState<SmartProgress>({
    specific: false,
    measurable: false,
    achievable: false,
    relevant: false,
    timebound: false,
  });

  // 更新 SMART 状态
  const updateSmartProgress = (updates: Partial<SmartProgress>) => {
    setSmartProgress((prev) => ({ ...prev, ...updates }));
  };

  // 更新 SMART 详情
  const updateSmartDetails = (updates: Partial<SmartDetails>) => {
    setSmartDetails((prev) => ({ ...prev, ...updates }));
  };

  const typingWords = [
    "正在思考你的想法...",
    "构建意图锚定...",
    "生成执行路径...",
    "即将完成...",
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, appState]);

  useEffect(() => {
    if (appState === "processing") {
      let currentWordIndex = 0;
      let currentText = "";
      let charIndex = 0;
      let isDeleting = false;

      const typeWriter = () => {
        const word = typingWords[currentWordIndex];
        if (!isDeleting) {
          currentText = word.substring(0, charIndex + 1);
          charIndex++;
          if (charIndex === word.length) {
            isDeleting = true;
            setTimeout(typeWriter, 1200);
            return;
          }
        } else {
          currentText = word.substring(0, charIndex - 1);
          charIndex--;
          if (charIndex === 0) {
            isDeleting = false;
            currentWordIndex = (currentWordIndex + 1) % typingWords.length;
          }
        }
        setTypingText(currentText);
        setTimeout(typeWriter, isDeleting ? 30 : 50);
      };

      typeWriter();
    }
  }, [appState]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const isShowingCards = appState === "showing-cards";
    const userMessage = input.trim();
    setInput("");

    if (!hasIntentAnchor) {
      setHasIntentAnchor(true);
      setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
      setAppState("intent-select");
      // 用户输入了具体想法，S - Specific 已达成
      updateSmartProgress({ specific: true });
      // 更新 Subject
      updateSmartDetails({ subject: userMessage });
    } else {
      setMessages((prev) => [
        ...prev,
        { role: "user", content: userMessage },
      ]);

      if (isShowingCards) {
        setAppState("processing");
        setTimeout(() => {
          const nextQuestion = ASK_QUESTIONS[questionIndex % ASK_QUESTIONS.length];
          setQuestionIndex((prev) => prev + 1);
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: nextQuestion },
          ]);
          setAppState("showing-cards");
          setTypingText("");
        }, 1500);
      } else {
        setAppState("processing");
        setTimeout(() => {
          const nextQuestion = ASK_QUESTIONS[questionIndex % ASK_QUESTIONS.length];
          setQuestionIndex((prev) => prev + 1);
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: nextQuestion },
          ]);
          setAppState("showing-cards");
          setTypingText("");
        }, 2000);
      }
    }
  };

  const handleIntentSelect = (intent: string) => {
    if (intent === "请输入") {
      setAppState("input-intent");
    } else {
      completeIntent(intent);
    }
  };

  const handleIntentInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intentInput.trim()) return;
    completeIntent(intentInput.trim());
  };

  const completeIntent = (intent: string) => {
    setMessages((prev) => [
      ...prev.slice(0, -1),
      {
        role: "user",
        content: prev[prev.length - 1]?.content || "",
        intent,
      },
    ]);
    setIntentInput("");
    setAppState("processing");

    // 选择了具体目标，T - Timebound 有时限 已达成
    updateSmartProgress({ timebound: true });
    // 更新 Target
    updateSmartDetails({ target: intent, deadline: "待定" });

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "好的，明确了！请选择你的开发优先级：" },
      ]);
      setAppState("showing-cards");
      setTypingText("");
    }, 3000);
  };

  const handleCardSelect = (index: number, editedTitle?: string, editedDesc?: string) => {
    const selectedOption = {
      title: editedTitle || MOCK_SUGGESTIONS[index].title,
      description: editedDesc || MOCK_SUGGESTIONS[index].description,
    };

    setMessages((prev) => [
      ...prev,
      { role: "user", content: selectedOption.title, selectedOption },
    ]);

    setAppState("processing");

    // 选择了具体方案，M - Measurable 可衡量 已达成
    updateSmartProgress({ measurable: true, achievable: true, relevant: true });
    // 更新产出格式和可行性评估
    updateSmartDetails({
      outputFormat: selectedOption.title,
      domain: "技术开发",
      feasibility: "资源充足",
    });

    setTimeout(() => {
      const nextQuestion = ASK_QUESTIONS[questionIndex % ASK_QUESTIONS.length];
      setQuestionIndex((prev) => prev + 1);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: nextQuestion },
      ]);
      setAppState("showing-cards");
      setTypingText("");
    }, 1500);
  };

  return (
    <div
      className="flex h-screen w-full overflow-hidden relative"
      style={{ backgroundColor: COLORS.black }}
    >
      {/* 左侧边栏 - 历史记录 + 导航 */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-72 z-20 overflow-hidden"
            style={{
              borderRight: `1px solid ${COLORS.kleinBlue}30`,
              backgroundColor: "#0a0a0aee",
            }}
          >
            <div className="h-full flex flex-col">
              {/* 侧边栏头部 */}
              <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: `${COLORS.kleinBlue}30` }}>
                <div className="flex items-center gap-2" style={{ color: COLORS.citric }}>
                  <History className="w-4 h-4" />
                  <span className="text-sm font-medium">导航</span>
                </div>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1 rounded hover:bg-white/10"
                  style={{ color: COLORS.aquamarine }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 导航菜单 */}
              <div className="p-3 space-y-2">
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                  style={{ color: COLORS.aquamarine }}
                >
                  <Menu className="w-4 h-4" />
                  <span className="text-sm">返回对话</span>
                </button>

                <Link
                  href="/"
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors block"
                  style={{ color: COLORS.aquamarine }}
                >
                  <Home className="w-4 h-4" />
                  <span className="text-sm">首页</span>
                </Link>

                {/* 进入工作区按钮 */}
                {hasIntentAnchor && (
                  <Link
                    href="/workspace"
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors block"
                    style={{ color: COLORS.aquamarine }}
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span className="text-sm">进入工作区</span>
                  </Link>
                )}
              </div>

              {/* 历史记录标题 */}
              <div className="px-4 py-3 border-t" style={{ borderColor: `${COLORS.kleinBlue}30` }}>
                <span className="text-xs uppercase tracking-wider" style={{ color: COLORS.aquamarine }}>
                  历史记录
                </span>
              </div>

              {/* 历史记录列表 */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {HISTORY_ITEMS.map((item, i) => (
                  <button
                    key={i}
                    className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    <p className="text-sm text-white/90 truncate">{item.title}</p>
                    <p className="text-xs mt-1" style={{ color: COLORS.aquamarine }}>
                      {item.time}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 右侧 SMART 面板 */}
      <AnimatePresence>
        {isSmartPanelOpen && (
          <motion.aside
            initial={{ x: 320 }}
            animate={{ x: 0 }}
            exit={{ x: 320 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-80 z-20 overflow-hidden"
            style={{
              borderLeft: `1px solid ${COLORS.kleinBlue}30`,
              backgroundColor: "#0a0a0aee",
            }}
          >
            <SmartPanel
              smartProgress={smartProgress}
              smartDetails={smartDetails}
              onLock={() => {
                setIsSmartPanelOpen(false);
                setViewMode("mindmap");
              }}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 主内容区域 - 根据 viewMode 渲染 */}
      {viewMode === "mindmap" ? (
        <Workspace
          subject={smartDetails.subject || "项目"}
          target={smartDetails.target || "完成目标"}
          onBack={() => setViewMode("chat")}
        />
      ) : (
        <main
          className={`flex-1 flex flex-col h-full transition-all duration-300 relative ${
            isSidebarOpen ? "ml-72" : ""
          } ${isSmartPanelOpen ? "mr-80" : ""}`}
        >
        {/* 浮动导航按钮 - 仅在边栏关闭时显示 */}
        {!isSidebarOpen && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setIsSidebarOpen(true)}
            className="fixed top-4 left-4 z-10 p-2 rounded-lg hover:bg-white/10 transition-colors"
            style={{ color: COLORS.aquamarine, backgroundColor: "#19141490" }}
            title="打开导航"
          >
            <Menu className="w-5 h-5" />
          </motion.button>
        )}

        {/* 浮动 SMART 面板按钮 */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setIsSmartPanelOpen(!isSmartPanelOpen)}
          className={`fixed top-4 right-4 z-10 p-2 rounded-lg transition-colors ${
            hasIntentAnchor ? "hover:bg-white/10" : "opacity-50 cursor-not-allowed"
          }`}
          style={{
            color: COLORS.aquamarine,
            backgroundColor: isSmartPanelOpen ? `${COLORS.kleinBlue}40` : "#19141490"
          }}
          disabled={!hasIntentAnchor}
          title="SMART 进度"
        >
          <PanelRight className="w-5 h-5" />
        </motion.button>

        {/* 对话区域 */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 py-6">
              {messages.length === 0 ? (
                // 初始空状态 - 垂直居中的输入框
                <div className="h-full min-h-[60vh] flex flex-col items-center justify-center">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-xl text-center"
                  >
                    <h2 className="text-2xl font-semibold mb-3" style={{ color: COLORS.citric }}>
                      Pillow
                    </h2>
                    <p className="text-lg mb-8" style={{ color: COLORS.aquamarine }}>
                      写下这一刻的灵感
                    </p>
                    <motion.form
                      key="main-input"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      onSubmit={handleSubmit}
                      className="relative"
                    >
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="写下这一刻的灵感..."
                        className="w-full h-14 rounded-2xl px-6 pr-14 text-base outline-none"
                        style={{
                          backgroundColor: "#2a2a2a",
                          color: "#ffffff",
                          border: "none",
                        }}
                      />
                      <style jsx>{`
                        input::placeholder {
                          color: #ffffff66;
                        }
                        input:focus {
                          box-shadow: 0 0 0 2px ${COLORS.aquamarine}40;
                        }
                      `}</style>
                      <button
                        type="submit"
                        disabled={!input.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-3 h-10 w-10 rounded-xl transition-all flex items-center justify-center hover:scale-105 active:scale-95"
                        style={{
                          backgroundColor: COLORS.tangerine,
                          opacity: input.trim() ? 1 : 0.5,
                        }}
                      >
                        <Send className="w-5 h-5 text-white" />
                      </button>
                    </motion.form>
                  </motion.div>
                </div>
              ) : (
                // 消息列表
                <div className="space-y-6 pb-6">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className="max-w-[85%] rounded-2xl"
                        style={{
                          backgroundColor:
                            msg.role === "user" ? COLORS.kleinBlue : "transparent",
                        }}
                      >
                        {msg.role === "user" && !msg.intent && (
                          <div className="px-5 py-4">
                            {msg.selectedOption ? (
                              <div className="space-y-2">
                                <p className="text-sm font-semibold" style={{ color: COLORS.citric }}>
                                  {msg.selectedOption.title}
                                </p>
                                <p className="text-sm" style={{ color: COLORS.aquamarine }}>
                                  {msg.selectedOption.description}
                                </p>
                              </div>
                            ) : (
                              <p className="text-white">{msg.content}</p>
                            )}
                          </div>
                        )}
                        {msg.role === "user" && msg.intent && (
                          <div className="px-5 py-4 space-y-2">
                            <p className="text-white/70 text-sm">想法</p>
                            <p className="text-white">{msg.content}</p>
                            <div
                              className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm"
                              style={{ backgroundColor: COLORS.fushia }}
                            >
                              <Sparkles className="w-3.5 h-3.5 text-white" />
                              <span className="text-white font-medium">
                                {msg.intent}
                              </span>
                            </div>
                          </div>
                        )}
                        {msg.role === "assistant" && (
                          <div className="px-5 py-4">
                            <p style={{ color: COLORS.aquamarine }}>{msg.content}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}

                  {/* AI 追问时显示卡片 */}
                  {appState === "showing-cards" && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full"
                    >
                      <AnswerCards
                        suggestions={MOCK_SUGGESTIONS}
                        onSelect={handleCardSelect}
                      />
                    </motion.div>
                  )}

                  {/* Claude Code 风格等待动画 */}
                  {appState === "processing" && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-3"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: COLORS.kleinBlue }}
                      >
                        <Sparkles className="w-4 h-4 text-white animate-pulse" />
                      </div>
                      <div
                        className="px-4 py-2 rounded-full text-sm"
                        style={{ backgroundColor: "#ffffff10", color: COLORS.citric }}
                      >
                        {typingText}
                        <span className="animate-pulse ml-1">|</span>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* 底部输入区域 */}
          <div
            className="border-t shrink-0"
            style={{
              borderColor: `${COLORS.kleinBlue}30`,
              backgroundColor: `${COLORS.black}95`,
            }}
          >
            <div className="max-w-3xl mx-auto px-4 py-4">
              <AnimatePresence mode="wait">
                {/* 对话中状态：普通输入框 */}
                {(appState === "processing" || appState === "showing-cards") && (
                  <motion.form
                    key="chat-input"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    onSubmit={handleSubmit}
                    className="relative"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="继续描述你的想法..."
                      className="w-full h-12 rounded-full px-5 pr-12 text-sm outline-none"
                      style={{
                        backgroundColor: "#2a2a2a",
                        color: "white",
                        border: "none",
                      }}
                    />
                    <style jsx>{`
                      input::placeholder {
                        color: #ffffff66;
                      }
                      input:focus {
                        box-shadow: 0 0 0 2px ${COLORS.aquamarine}40;
                      }
                    `}</style>
                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 h-9 w-9 rounded-full transition-all flex items-center justify-center hover:scale-105 active:scale-95"
                      style={{
                        backgroundColor: COLORS.tangerine,
                        opacity: input.trim() ? 1 : 0.3,
                      }}
                    >
                      <Send className="w-4 h-4 text-white" />
                    </button>
                  </motion.form>
                )}

                {/* 意图选择状态 - 三个胶囊按钮 */}
                {(appState === "intent-select" || appState === "input-intent") && (
                  <motion.div
                    key="intent-select"
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 50, scale: 0.9 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 25,
                    }}
                    className="space-y-3"
                  >
                    {/* 三个胶囊按钮 */}
                    <motion.button
                      type="button"
                      onClick={() => handleIntentSelect("写个 app")}
                      className="w-full h-12 rounded-full text-sm font-medium"
                      style={{
                        backgroundColor: COLORS.aquamarine,
                        color: COLORS.black,
                      }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      写个 app
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={() => handleIntentSelect("写个 ppt")}
                      className="w-full h-12 rounded-full text-sm font-medium"
                      style={{
                        backgroundColor: COLORS.aquamarine,
                        color: COLORS.black,
                      }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      写个 ppt
                    </motion.button>

                    {/* "请输入" 是一个输入框 */}
                    <AnimatePresence mode="wait">
                      {appState === "input-intent" ? (
                        <motion.form
                          key="intent-input"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 56 }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={handleIntentInputSubmit}
                          className="relative overflow-hidden rounded-full"
                          transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 25,
                          }}
                        >
                          <input
                            type="text"
                            value={intentInput}
                            onChange={(e) => setIntentInput(e.target.value)}
                            placeholder="输入你的意图..."
                            className="w-full h-14 px-6 pr-14 text-base outline-none"
                            style={{
                              backgroundColor: "#2a2a2a",
                              color: "#ffffff",
                              border: "none",
                            }}
                            autoFocus
                          />
                          <style jsx>{`
                            input::placeholder {
                              color: #ffffff66;
                            }
                            input:focus {
                              box-shadow: 0 0 0 2px ${COLORS.aquamarine}40;
                            }
                          `}</style>
                          <button
                            type="submit"
                            disabled={!intentInput.trim()}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-3 h-10 w-10 rounded-full transition-all flex items-center justify-center hover:scale-105 active:scale-95"
                            style={{
                              backgroundColor: COLORS.tangerine,
                              opacity: intentInput.trim() ? 1 : 0.5,
                            }}
                          >
                            <Send className="w-5 h-5 text-white" />
                          </button>
                        </motion.form>
                      ) : (
                        <motion.button
                          type="button"
                          key="intent-btn"
                          onClick={() => handleIntentSelect("请输入")}
                          className="w-full h-12 rounded-full text-sm font-medium"
                          style={{
                            backgroundColor: COLORS.aquamarine,
                            color: COLORS.black,
                          }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          请输入
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        </main>
      )}
    </div>
  );
}
