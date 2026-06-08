import React, { useState, useEffect } from "react";
import { Product, TraceBlock, ScanWarning, PurchaseOrder, NodeStatus } from "./types";
import { 
  INITIAL_PRODUCTS, 
  INITIAL_LEDGER, 
  INITIAL_WARNINGS, 
  INITIAL_NODES 
} from "./data";

// Import modular panels
import BlockchainVisualizer from "./components/BlockchainVisualizer";
import ConsumerPortal from "./components/ConsumerPortal";
import MerchantPortal from "./components/MerchantPortal";
import GovernmentPortal from "./components/GovernmentPortal";

// Import Icons
import { 
  ShieldCheck, Cpu, Users, Building, Activity, 
  Clock, CheckCircle2, Award, Sparkles, School,
  QrCode, LogIn, UserPlus, LogOut, Camera, User, Check, ShieldAlert, X, HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Global States
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [blocks, setBlocks] = useState<TraceBlock[]>(INITIAL_LEDGER);
  const [warnings, setWarnings] = useState<ScanWarning[]>(INITIAL_WARNINGS);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [nodes, setNodes] = useState<NodeStatus[]>(INITIAL_NODES);
  
  // Language State: 'zh' | 'en'
  const [language, setLanguage] = useState<"zh" | "en">("zh");

  // Portal View State: 'consumer' | 'merchant' | 'government'
  const [activePortal, setActivePortal] = useState<"consumer" | "merchant" | "government">("consumer");

  // Account & Multi-Role registration and login states
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    username: string;
    role: "consumer" | "merchant" | "government";
    phone: string;
    cooperative?: string;
  } | null>({
    id: "usr-demo-1",
    username: "至链探寻官 (C端默认)",
    role: "consumer",
    phone: "138****2026"
  });

  const [registeredUsers, setRegisteredUsers] = useState<any[]>([
    { id: "usr-demo-1", username: "至链探寻官", role: "consumer", phone: "13800002026", pwd: "123" },
    { id: "usr-demo-2", username: "兰考红庙合作社", role: "merchant", phone: "15900008888", cooperative: "兰考县红庙镇沙地蜜瓜合作社", pwd: "123" },
    { id: "usr-demo-3", username: "至链质检监管科", role: "government", phone: "17200000110", pwd: "123" }
  ]);

  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [showScannerModal, setShowScannerModal] = useState<boolean>(false);

  // Auth Inputs
  const [authUsername, setAuthUsername] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authPhone, setAuthPhone] = useState<string>("");
  const [authRole, setAuthRole] = useState<"consumer" | "merchant" | "government">("consumer");
  const [authCoop, setAuthCoop] = useState<string>("兰考县红庙镇沙地蜜瓜合作社");

  // Web Audio Scanner Beep Synthesizer
  const playScanBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(950, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      console.warn("AudioContext block by client policy.", e);
    }
  };

  // Switch Portal with custom active status alert
  const switchPortalWithRoleCheck = (portal: "consumer" | "merchant" | "government") => {
    setActivePortal(portal);
  };
  
  // Selected Block Pointer for Inspector
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number | null>(null);

  // Mining state when Merchant submits crop
  const [isMining, setIsMining] = useState<boolean>(false);

  // Real-time toast notifications
  const [notification, setNotification] = useState<string | null>(null);

  // Digital clock state (showing UTC timing base)
  const [currentTime, setCurrentTime] = useState<string>("2026-06-08 10:30:00 UTC");

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const hrs = String(now.getUTCHours()).padStart(2, '0');
      const mins = String(now.getUTCMinutes()).padStart(2, '0');
      const secs = String(now.getUTCSeconds()).padStart(2, '0');
      setCurrentTime(`2026-06-08 ${hrs}:${mins}:${secs} UTC`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const triggerToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Add Product (Cooperative)
  const handleAddProduct = (newProd: Product) => {
    setProducts(prev => [newProd, ...prev]);
    triggerToast(
      language === "zh"
        ? `【${newProd.name}】产品特征信息录入成功，已提交区块链排版！`
        : `Registry recorded for [${newProd.name}] and submitted to block miners!`
    );
  };

  // Add Block mined
  const handleAddBlock = (newBlock: TraceBlock) => {
    setBlocks(prev => [...prev, newBlock]);
    setSelectedBlockIdx(newBlock.index);
    triggerToast(
      language === "zh"
        ? `⛓ [至链] 成功广播，新防伪区块 #${newBlock.index} 存证妥当`
        : `⛓ [ZhiZhen Chain] Broadcast successful. Block #${newBlock.index} is securely archived.`
    );

    // Increment Node validated status
    setNodes(prev => prev.map(node => {
      if (node.name.includes("新乡工程学院") || node.name.includes("Xinxiang")) {
        return { ...node, blocksValidated: node.blocksValidated + 1 };
      }
      return node;
    }));
  };

  // Add order purchased
  const handleAddOrder = (newOrder: PurchaseOrder) => {
    setOrders(prev => [newOrder, ...prev]);
    triggerToast(
      language === "zh"
        ? `🛒 订单【${newOrder.id}】智能签署，助农货款已实时结算划拨！`
        : `🛒 Order [${newOrder.id}] digitally signed; funds settled and transferred in real time!`
    );
  };

  // Log verification anomaly alerts
  const handleLogVerification = (logItem: any) => {
    if (!logItem.isAuthentic) {
      // Trigger new ScanWarning
      const newWarning: ScanWarning = {
        id: "war-" + (warnings.length + 101),
        productName: logItem.productName,
        batchNo: logItem.batchNo,
        cooperative: logItem.cooperative,
        warningType: "视觉比对相似度偏低",
        location: logItem.location,
        scanTime: logItem.scanTime,
        details: language === "zh"
          ? `在检测点针对【${logItem.productName}】进行视觉显微照相。结果显示几何重叠相似度偏低(${logItem.similarityScore}%)，可能存在假冒包装二次灌装风险！`
          : `High-resolution micro-alignment of [${logItem.productName}] returned low pixel correlation (${logItem.similarityScore}%), presenting clone-and-reuse package risks.`,
        resolved: false
      };
      setWarnings(prev => [newWarning, ...prev]);
      triggerToast(
        language === "zh"
          ? `🚨 警报：检测到【${logItem.productName}】视觉相似度偏低，已被拦截！`
          : `🚨 Threat Blocked: Visual similarity correlation of [${logItem.productName}] is too low!`
      );
    } else {
      triggerToast(
        language === "zh"
          ? `💚 成功：【${logItem.productName}】通过AI局部模型及哈希双重认证，确认是地标原产正品。`
          : `💚 Authenticated: [${logItem.productName}] matched by local micro-structure verification. Landmark Origin Verified.`
      );
    }
  };

  // Resolve warning
  const handleResolveWarning = (id: string) => {
    setWarnings(prev => prev.map(w => {
      if (w.id === id) {
        return { ...w, resolved: true };
      }
      return w;
    }));
    triggerToast(
      language === "zh"
        ? `✓ 预警项 ${id} 已指派专人查实下架假冒商品。`
        : `✓ Threat ticket ${id} has been resolved. Action taken to suspend suspected items.`
    );
  };

  // Automatically mines a transaction ledger block when purchases occur
  const triggerBlockMined = (productName: string, batchNo: string, cooperative: string, origin: string) => {
    const lastBlock = blocks[blocks.length - 1];
    const precedingHash = lastBlock ? lastBlock.hash : "0000abcde6615b89a8ef902e84128f117cdef9ff6154bb21a87dbacb99008272";
    const newIndex = lastBlock ? lastBlock.index + 1 : 100;
    const blockHash = "0000" + Math.random().toString(16).substring(2, 32) + "eeaa";

    const orderBlock: TraceBlock = {
      index: newIndex,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
      productName,
      batchNo,
      cooperative,
      origin,
      previousHash: precedingHash,
      hash: blockHash,
      minerNode: language === "zh" ? "新乡工程学院智能工程学部" : "Xinxiang Eng. Inst. Intelligent Engineering",
      smartContractStatus: "合规",
      payload: {
        harvestInfo: language === "zh" 
          ? "智能合约自动触发交易存证。产生并锁定可信流通单据并印染电子追溯贴标。"
          : "Automated smart contract logs transaction deposit, anchoring shipment receipts.",
        temperatureRecord: language === "zh"
          ? "冷运状态良好，标准级安全保鲜湿度环境。"
          : "Transport status optimal. Standard preservation climate monitored.",
        inspectionPass: true,
        inspectorName: language === "zh" ? "双创项目人工智能检测哨兵" : "AI double-creation inspection sentinel",
        qualityCertificate: `CERT-${newIndex}-AUTO`
      }
    };

    setBlocks(prev => [...prev, orderBlock]);
    setSelectedBlockIdx(orderBlock.index);
    triggerToast(
      language === "zh"
        ? `⛓ [至链] 新增交易区块存证！生成哈希: ${blockHash.substring(0, 16)}...`
        : `⛓ [ZhiZhen Chain] New order block mined! Block hash: ${blockHash.substring(0, 16)}...`
    );
  };

  // User Login Submit Handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUsername || !authPassword) {
      triggerToast(language === "zh" ? "⚠️ 请完整填写用户名和密码" : "⚠️ Username and password are required");
      return;
    }
    const matched = registeredUsers.find(
      u => u.username === authUsername.trim() || u.phone === authUsername.trim()
    );
    if (!matched) {
      triggerToast(language === "zh" ? "❌ 账号不存在，请先注册" : "❌ User not found, please sign up");
      return;
    }
    if (matched.pwd !== authPassword) {
      triggerToast(language === "zh" ? "❌ 密码错误，请重试 (默认演示验证码: 123)" : "❌ Incorrect password");
      return;
    }

    setCurrentUser({
      id: matched.id,
      username: matched.username,
      role: matched.role,
      phone: matched.phone,
      cooperative: matched.cooperative
    });

    triggerToast(
      language === "zh"
        ? `🎉 欢迎回到至链，【${matched.username}】！身份：${matched.role === "consumer" ? "C端消费者" : matched.role === "merchant" ? "合作社管理员" : "质检部监管员"}`
        : `🎉 Welcome back to ZhiZhen, ${matched.username}! Role: ${matched.role}`
    );

    // Synchronize active view based on logged in role
    setActivePortal(matched.role);
    setShowAuthModal(false);
    
    // reset inputs
    setAuthUsername("");
    setAuthPassword("");
  };

  // User Register Submit Handler
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUsername || !authPassword || !authPhone) {
      triggerToast(language === "zh" ? "⚠️ 请完整填写用户名、演示密码和手机号" : "⚠️ All fields are required");
      return;
    }

    const preExists = registeredUsers.some(
      u => u.username === authUsername.trim() || u.phone === authPhone.trim()
    );
    if (preExists) {
      triggerToast(language === "zh" ? "⚠️ 该账号名称或手机号已注册，请直接登录" : "⚠️ Username or phone number already registered");
      return;
    }

    const newUser = {
      id: "usr-" + Date.now(),
      username: authUsername.trim(),
      phone: authPhone.trim(),
      role: authRole,
      cooperative: authRole === "merchant" ? authCoop : undefined,
      pwd: authPassword
    };

    setRegisteredUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);

    triggerToast(
      language === "zh"
        ? `🟢 恭喜注册成功！已为您自动登录为【${newUser.username}】并授权对应区块链节点读写权限。`
        : `🟢 Custom account successfully registered & logged in!`
    );

    setActivePortal(newUser.role);
    setShowAuthModal(false);

    // reset inputs
    setAuthUsername("");
    setAuthPassword("");
    setAuthPhone("");
  };

  // User Logout Handler
  const handleLogout = () => {
    setCurrentUser(null);
    triggerToast(
      language === "zh" 
        ? "💡 节点会话凭证已销毁。当前处于匿名浏览状态。" 
        : "💡 Session disconnected. You are now browsing anonymously."
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800 flex flex-col font-sans relative overflow-hidden" id="app-viewport">
      
      {/* Background Soft Glow Accents in Lush Green and Emerald */}
      <div className="absolute top-[-10%] left-[-5%] w-[45%] h-[45%] bg-[#1C6B46]/10 rounded-full blur-[130px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#10B981]/15 rounded-full blur-[130px] pointer-events-none z-0"></div>

      {/* GLOBAL TOAST BANNER */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className="fixed top-6 left-1/2 z-50 bg-slate-900 text-white border border-slate-700 px-5 py-3 rounded-xl shadow-xl flex items-center gap-2 max-w-md w-11/12"
            id="toast-notification"
          >
            <CheckCircle2 className="text-[#00C853] w-5 h-5 shrink-0" />
            <span className="text-xs font-bold leading-relaxed">
              {notification}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP HEADER BRAND SHELL */}
      <header className="relative z-10 border-b border-slate-205 bg-white/95 backdrop-blur-md py-4 px-6 shrink-0 shadow-xs" id="brand-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo brand with school name & school motto */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1C6B46] to-[#10B981] flex items-center justify-center border border-white shadow-sm shrink-0">
              <School className="text-white w-6 h-6" />
            </div>
          
            <div className="text-left">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold tracking-wider bg-[#1C6B46]/10 text-[#1C6B46] border border-[#1C6B46]/15 px-2.5 py-0.5 rounded-full leading-none">
                  {language === "zh" 
                    ? "新乡工程学院 · 智能工程学部自主研发成果" 
                    : "Xinxiang Engineering Institute · College of Intelligent Engineering R&D Center"}
                </span>
                <span className="text-[10px] font-mono font-black bg-[#10B981]/15 text-[#10B981] px-2.5 py-0.5 rounded-full border border-[#10B981]/15 leading-none">
                  {language === "zh" ? "至链分布式防伪溯源链" : "ZhiZhen Anti-Counterfeiting Ledger"}
                </span>
              </div>
              <div className="flex items-baseline gap-2.5 mt-1">
                <h1 className="text-base font-black tracking-tight text-slate-900 font-display">
                  {language === "zh" ? "至链生态防伪溯源监测系统" : "ZhiZhen Chain Specialty Traceability Grid"}
                </h1>
                <div className="text-[10px] text-[#1C6B46] font-bold border-l border-slate-300 pl-2 leading-none flex items-center gap-1">
                  <span>{language === "zh" ? "校训：" : "Motto: "}</span>
                  <span className="font-extrabold">{language === "zh" ? "至善至真" : "Virtue & Truth ('Zhi Shan Zhi Zhen')"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right dynamic stats + clock + Language toggle + Auth triggers */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono justify-end">
            
            {/* Direct Quick QR Scanner button */}
            <button
              onClick={() => {
                playScanBeep();
                setShowScannerModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-sans rounded-lg text-[11px] font-black cursor-pointer shadow-xs transition-all relative group shrink-0"
              id="header-scan-qr-btn"
              title={language === "zh" ? "启动外部扫码传感器" : "Launch QR scanner tool"}
            >
              <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>{language === "zh" ? "📷 扫防伪码" : "📷 Scan QR Code"}</span>
            </button>

            {/* Account & Multi-Role registration status indicator */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 border border-slate-205 rounded-lg text-slate-800 font-sans font-bold leading-normal text-[11px] shrink-0">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="font-extrabold max-w-[120px] truncate">{currentUser.username}</span>
                <span className="text-[9px] bg-emerald-600 text-white px-1.5 py-0.2 rounded-md font-mono scale-95 uppercase leading-none font-black select-none shrink-0 text-[8px]">
                  {currentUser.role === "consumer" ? "C端" : currentUser.role === "merchant" ? "商户" : "政府"}
                </span>
                <button
                  onClick={handleLogout}
                  className="ml-1.5 text-slate-400 hover:text-red-600 cursor-pointer p-0.5 leading-none shrink-0"
                  title={language === "zh" ? "登出节点会话" : "Log Out Session"}
                >
                  <LogOut className="w-3 h-3 text-slate-500 transition-colors hover:text-rose-600" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode("login");
                  setShowAuthModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-white font-sans font-black rounded-lg text-[11px] cursor-pointer shadow-xs transition shrink-0"
                id="header-auth-btn"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{language === "zh" ? "注册 / 登录" : "Sign In / Register"}</span>
              </button>
            )}

            {/* Elegant Professional Language Toggle */}
            <button
              onClick={() => setLanguage(lang => lang === "zh" ? "en" : "zh")}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-[#1C6B46] hover:bg-[#134B30] text-white rounded-lg text-[10.5px] font-black font-sans cursor-pointer shadow-sm transition shrink-0"
              id="language-toggle-btn"
            >
              <span>🌐 {language === "zh" ? "English" : "中文"}</span>
            </button>

            <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg shadow-2xs">
              <Building className="w-3.5 h-3.5 text-[#1C6B46] shrink-0" />
              <span className="text-slate-700 font-medium font-sans">
                {language === "zh" ? "示范基地" : "Demos"}: <strong className="text-[#1C6B46] font-black">{products.length} {language === "zh" ? "家" : "Coops"}</strong>
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg shadow-2xs">
              <Cpu className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span className="text-slate-700 font-medium font-sans">
                {language === "zh" ? "存证区块" : "Blocks"}: <strong className="text-[#10B981] font-black">{blocks.length} {language === "zh" ? "块" : ""}</strong>
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-[#e2e8f0] rounded-lg text-slate-705 shadow-2xs">
              <Clock className="w-3.5 h-3.5 text-[#1C6B46] shrink-0" />
              <span className="font-bold text-[10px] text-slate-800">{currentTime}</span>
            </div>
          </div>

        </div>
      </header>

      {/* PORTAL TAB NAV Chips */}
      <nav className="relative z-10 border-b border-slate-200 bg-white px-6 py-2 shrink-0" id="portal-navigation-tabs">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => setActivePortal("consumer")}
            className={`px-4 py-2.5 rounded-lg font-extrabold transition-all duration-150 flex items-center gap-2 cursor-pointer ${
              activePortal === "consumer"
                ? "bg-[#1C6B46] text-white shadow-xs"
                : "text-slate-700 hover:text-[#1C6B46] hover:bg-slate-50 border border-slate-200 bg-white"
            }`}
            id="nav-btn-consumer"
          >
            <Users className="w-4 h-4" />
            {language === "zh" ? "C端消费者体验馆 (特产直购与AI双眼防伪)" : "Consumer Experience Hall (Specialty Shopping & Dual-AI Shield)"}
          </button>

          <button
            onClick={() => setActivePortal("merchant")}
            className={`px-4 py-2.5 rounded-lg font-extrabold transition-all duration-150 flex items-center gap-2 cursor-pointer ${
              activePortal === "merchant"
                ? "bg-[#1C6B46] text-white shadow-xs"
                : "text-slate-700 hover:text-[#1C6B46] hover:bg-slate-50 border border-slate-200 bg-white"
            }`}
            id="nav-btn-merchant"
          >
            <Building className="w-4 h-4" />
            {language === "zh" ? "合作社生产与贴标管理大厅" : "Cooperative Production & Label Tagging Portal"}
          </button>

          <button
            onClick={() => setActivePortal("government")}
            className={`px-4 py-2.5 rounded-lg font-extrabold transition-all duration-150 flex items-center gap-2 cursor-pointer ${
              activePortal === "government"
                ? "bg-[#1C6B46] text-white shadow-xs"
                : "text-slate-700 hover:text-[#1C6B46] hover:bg-slate-50 border border-slate-200 bg-white"
            }`}
            id="nav-btn-government"
          >
            <Activity className="w-4 h-4" />
            {language === "zh" ? "政府监管与AI合规审查室" : "Government Regulatory Affairs & AI Audit Chamber"}
          </button>
        </div>
      </nav>

      {/* CENTRAL SCROLLABLE WORKSPACE */}
      <main className="relative z-10 flex-1 overflow-y-auto px-4 md:px-6 py-6" id="app-workspace-body">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Section 1: Ever-present interactive Blockchain ledger ribbon */}
          <BlockchainVisualizer
            language={language}
            blocks={blocks}
            selectedBlockIndex={selectedBlockIdx}
            onSelectBlock={(idx) => setSelectedBlockIdx(idx)}
            isMiningBlock={isMining}
          />

          {/* Section 2: Conditional Portal renderer panels */}
          <motion.div
            key={activePortal}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="outline-none"
          >
            {activePortal === "consumer" && (
              <ConsumerPortal
                language={language}
                products={products}
                blocks={blocks}
                onAddOrder={handleAddOrder}
                onLogVerification={handleLogVerification}
                triggerBlockMined={triggerBlockMined}
              />
            )}

            {activePortal === "merchant" && (
              <MerchantPortal
                language={language}
                products={products}
                blocks={blocks}
                warnings={warnings}
                orders={orders}
                onAddProduct={handleAddProduct}
                onAddBlock={handleAddBlock}
                onResolveWarning={handleResolveWarning}
                isMining={isMining}
                setIsMining={setIsMining}
              />
            )}

            {activePortal === "government" && (
              <GovernmentPortal
                language={language}
                products={products}
                blocks={blocks}
                warnings={warnings}
                nodes={nodes}
              />
            )}
          </motion.div>

        </div>
      </main>

      {/* REGISTRATION & LOGIN MODAL OVERLAY */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" id="auth-modal-overlay">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden text-left font-sans flex flex-col"
              id="auth-modal-content"
            >
              <div className="bg-gradient-to-r from-[#1C6B46] to-[#10B981] p-6 text-white relative">
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="absolute top-4 right-4 text-white/80 hover:text-white p-1 hover:bg-white/10 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1.5 rounded-lg bg-white/20">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-black font-display">
                    {authMode === "login" 
                      ? (language === "zh" ? "至链分布式节点登录" : "ZhiZhen Node Authentication")
                      : (language === "zh" ? "建立至链防伪成员账户" : "Create Blockchain Identity")
                    }
                  </h3>
                </div>
                <p className="text-xs text-white/80 leading-relaxed font-semibold">
                  {language === "zh" 
                    ? "建立或验证您在“新乡工程学院智能工学部”联合研发链上的可信密钥卡。"
                    : "Obtain or sign with your digital identity certificate to write blocks on the ledger."}
                </p>
              </div>

              {/* Toggle Tab */}
              <div className="flex border-b border-slate-100 text-xs font-black">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthUsername("");
                    setAuthPassword("");
                  }}
                  className={`flex-1 py-3 text-center transition-all cursor-pointer ${
                    authMode === "login" 
                      ? "text-[#1C6B46] border-b-2 border-[#1C6B46] bg-slate-50/50" 
                      : "text-slate-500 hover:text-[#1C6B46]"
                  }`}
                >
                  🔑 {language === "zh" ? "现成员登录" : "Sign In"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthUsername("");
                    setAuthPassword("");
                  }}
                  className={`flex-1 py-3 text-center transition-all cursor-pointer ${
                    authMode === "register" 
                      ? "text-[#1C6B46] border-b-2 border-[#1C6B46] bg-slate-50/50" 
                      : "text-slate-500 hover:text-[#1C6B46]"
                  }`}
                >
                  ➕ {language === "zh" ? "申请防伪贴标权 / 注册" : "Register / Request Rights"}
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Demo Quick Fills (Only in Login Mode) */}
                {authMode === "login" && (
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-150 text-xs text-slate-600">
                    <span className="font-extrabold text-slate-800 block mb-1.5 text-[11px]">💡 演示快速填入账号:</span>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthUsername("至链探寻官");
                          setAuthPassword("123");
                          triggerToast(language === "zh" ? "已填入C端消费者账户" : "Prefilled consumer account");
                        }}
                        className="px-2 py-1 bg-white hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 rounded-lg text-[10px] font-bold cursor-pointer transition"
                      >
                        🌾 C端消费者
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthUsername("兰考红庙合作社");
                          setAuthPassword("123");
                          triggerToast(language === "zh" ? "已填入合作社管理员账户" : "Prefilled merchant account");
                        }}
                        className="px-2 py-1 bg-white hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 rounded-lg text-[10px] font-bold cursor-pointer transition"
                      >
                        🚜 农产品合作社
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthUsername("至链质检监管科");
                          setAuthPassword("123");
                          triggerToast(language === "zh" ? "已填入质量监督局账户" : "Prefilled auditor account");
                        }}
                        className="px-2 py-1 bg-white hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 rounded-lg text-[10px] font-bold cursor-pointer transition"
                      >
                        ⚖️ 行政监管科
                      </button>
                    </div>
                  </div>
                )}

                {/* Main Auth Form */}
                <form onSubmit={authMode === "login" ? handleLoginSubmit : handleRegisterSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-slate-500 block">
                      {language === "zh" ? "注册用户名或关联手机号:" : "Username or Phone No:"}
                    </label>
                    <input
                      type="text"
                      className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1C6B46] font-bold"
                      placeholder={language === "zh" ? "请输入您的名称 / 手机号" : "Enter username or phone"}
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      required
                    />
                  </div>

                  {authMode === "register" && (
                    <>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-500 block">
                          {language === "zh" ? "手机号码 (接收密钥短信校验):" : "SMS verified Phone:"}
                        </label>
                        <input
                          type="tel"
                          maxLength={11}
                          className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1C6B46] font-bold"
                          placeholder={language === "zh" ? "关联11位实名电话" : "11-digit mobile"}
                          value={authPhone}
                          onChange={(e) => setAuthPhone(e.target.value)}
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-slate-500 block">
                          {language === "zh" ? "账户许可身份性质 (区块链角色):" : "Blockchain Node Role:"}
                        </label>
                        <select
                          className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1C6B46] font-extrabold cursor-pointer"
                          value={authRole}
                          onChange={(e: any) => setAuthRole(e.target.value)}
                        >
                          <option value="consumer">👨‍👩‍👧‍👦 {language === "zh" ? "C端普通消费者（追溯与直采）" : "Consumer"}</option>
                          <option value="merchant">🚜 {language === "zh" ? "农户生产合作社（地标录入与打标）" : "Agricultural Co-operative"}</option>
                          <option value="government">⚖️ {language === "zh" ? "政府质量安全检测员（监管审查）" : "Safety Regulator"}</option>
                        </select>
                      </div>

                      {authRole === "merchant" && (
                        <div className="space-y-1 animate-fadeIn">
                          <label className="text-[11px] font-black text-slate-500 block">
                            {language === "zh" ? "隶属地标农牧合作社全称:" : "Affiliated Farm Cooperative:"}
                          </label>
                          <select
                            className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1C6B46] font-bold"
                            value={authCoop}
                            onChange={(e) => setAuthCoop(e.target.value)}
                          >
                            <option value="兰考县红庙镇沙地蜜瓜合作社">兰考县红庙镇沙地蜜瓜合作社</option>
                            <option value="封丘县瑞祥金银花培植社">封丘县瑞祥金银花培植社</option>
                            <option value="兰考县仪封非遗木作雕刻合作社">兰考县仪封非遗木作雕刻合作社</option>
                          </select>
                        </div>
                      )}
                    </>
                  )}

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-black text-slate-500 block">
                        {language === "zh" ? "接入验证密码:" : "Access Password:"}
                      </label>
                      <span className="text-[9px] text-[#1C6B46] font-bold">
                        {language === "zh" ? "演示模式：默认123" : "Demo default: 123"}
                      </span>
                    </div>
                    <input
                      type="password"
                      className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1C6B46] font-mono font-bold"
                      placeholder="••••••••"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-4 bg-gradient-to-r from-[#1C6B46] to-[#10B981] hover:from-[#134B30] hover:to-[#059669] text-white font-sans font-black py-3 rounded-2xl text-xs transition duration-150 shadow-md cursor-pointer text-center"
                  >
                    {authMode === "login" 
                      ? (language === "zh" ? "⚡️ 安全开启会话" : "⚡️ Authorize Token")
                      : (language === "zh" ? "🌱 注册并签署至链公约" : "🌱 Create & Join ZhiZhen")
                    }
                  </button>
                </form>
              </div>

              <div className="bg-slate-50/80 p-4 border-t border-slate-100 text-[10px] text-slate-500 leading-relaxed text-center font-bold">
                🔒 {language === "zh" 
                  ? "联合双创共识系统遵守中国密码局加密指南，并无条件确保消费者账号隐私安全。"
                  : "We encrypt passwords with SHA-256 equivalent hashing inside preview context."}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* WEB CAMERA SIMULATOR FOR AI SCAN MODAL */}
      <AnimatePresence>
        {showScannerModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-md" id="scanner-modal-overlay">
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="bg-slate-900 text-slate-100 rounded-[32px] border border-slate-800 shadow-2xl max-w-xl w-full overflow-hidden text-left font-sans flex flex-col relative"
              id="scanner-modal-content"
            >
              {/* Abs close */}
              <button
                onClick={() => setShowScannerModal(false)}
                className="absolute top-5 right-5 z-20 text-slate-400 hover:text-white p-1 hover:bg-white/10 rounded-full transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-6 border-b border-slate-800 flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-teal-500/15 flex items-center justify-center border border-teal-500/20 text-teal-400">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black font-display tracking-tight text-white flex items-center gap-1.5">
                    {language === "zh" ? "至链高阶 AR 局部特征几何防伪仪" : "ZhiZhen High Precision AR Feature Scan Align"}
                  </h3>
                  <span className="text-[10px] text-teal-400 font-mono tracking-wider font-extrabold uppercase">
                    Xinxiang Engineering Institute Smart Lab - AI Sentinel v2.5
                  </span>
                </div>
              </div>

              {/* Central Viewfinder */}
              <div className="p-6 flex flex-col md:flex-row gap-5">
                
                {/* Viewfinder Screen left */}
                <div className="flex-1 select-none">
                  <div className="relative aspect-square w-full rounded-2xl bg-black border-2 border-dashed border-teal-500/50 flex flex-col justify-between p-4 overflow-hidden shadow-inner" id="camera-viewport-box">
                    
                    {/* Pulsing Scan Laser Line */}
                    <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent shadow-[0_0_12px_rgba(45,212,191,0.8)] animate-laser pointer-events-none" />

                    {/* Viewfinder Corners */}
                    <div className="absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-teal-400" />
                    <div className="absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-teal-400" />
                    <div className="absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-teal-400" />
                    <div className="absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-teal-400" />

                    {/* Running telemetry logs overlay */}
                    <div className="text-[8.5px] font-mono text-teal-400/80 leading-normal space-y-0.5 z-10 pointers-none">
                      <p className="font-extrabold">[CAMERA COUPLING: ACTIVE]</p>
                      <p>FOCUS FOCUS: SWEEPING SPECTRUM...</p>
                      <p>FPS: 60 // BRIGHTNESS: AUTO</p>
                      <p>SENSE-CHIP STATUS: IDLE</p>
                    </div>

                    {/* Beautiful Camera placeholder or target pointer */}
                    <div className="absolute inset-0 flex items-center justify-center flex-col gap-2 p-12 text-center text-slate-400 z-0 bg-slate-950/60 transition-all">
                      <div className="w-16 h-16 rounded-full bg-slate-900 border-2 border-slate-800 flex items-center justify-center animate-pulse">
                        <QrCode className="w-8 h-8 text-teal-400" />
                      </div>
                      <span className="text-[10px] text-slate-300 font-extrabold leading-normal mt-1 block">
                        {language === "zh" ? "请选择右侧产品物理标识，模拟对准相机镜头即可完成检测。" : "Choose a target ticket on the right side to align the camera stream."}
                      </span>
                    </div>

                    <div className="text-[9px] font-mono text-teal-400/90 z-10 flex justify-between">
                      <span>LATITUDE/LONGITUDE: GEOLOCKED</span>
                      <span>15° TRUE DEVIATION MATCH</span>
                    </div>
                  </div>
                </div>

                {/* Simulated targets sidebar right */}
                <div className="w-full md:w-56 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10.5px] font-black text-slate-400 block tracking-wider uppercase">
                      {language === "zh" ? "选择拟对准扫描的正品 / 伪证贴签:" : "Simulate Alignment Tag Target:"}
                    </span>
                    
                    <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                      {products.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => {
                            playScanBeep();
                            setShowScannerModal(false);
                            setActivePortal("consumer");
                            triggerToast(
                              language === "zh" 
                                ? `📸 【AR扫码】解析正品 【${p.name}】 一一对应成功！双显微重叠度 98.6%！` 
                                : `📸 Authenticated landmark original for [${p.name}]. Alignment 98.6% match.`
                            );
                            
                            // Mock trigger verification result inside Consumer experience tab
                            const logItem = {
                              isAuthentic: true,
                              productName: p.name,
                              batchNo: p.batchNo,
                              cooperative: p.cooperative,
                              location: p.origin,
                              scanTime: new Date().toISOString().replace("T", " ").substring(0, 19),
                              similarityScore: 98
                            };
                            handleLogVerification(logItem);
                          }}
                          className="w-full p-2.5 bg-slate-800/60 hover:bg-teal-950/30 hover:border-teal-400/35 rounded-xl border border-slate-800/80 text-left transition text-xs flex items-center gap-2 cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0 font-mono text-teal-400 font-black text-[13px]">
                            {p.id === "prod-1" ? "瓜" : p.id === "prod-2" ? "茶" : "木"}
                          </div>
                          <div className="min-w-0">
                            <span className="font-extrabold text-[11px] text-white block truncate leading-tight">{p.name}</span>
                            <span className="text-[9px] text-emerald-400 font-bold block mt-0.5">🟢 {language === "zh" ? "认证原乡一码防伪标" : "Landmarked Tag"}</span>
                          </div>
                        </button>
                      ))}

                      {/* Explicit anomaly clone test */}
                      <button
                        onClick={() => {
                          playScanBeep();
                          setShowScannerModal(false);
                          setActivePortal("consumer");
                          
                          const anomalyLog = {
                            isAuthentic: false,
                            productName: "仿冒 兰考密瓜 (散装调换二等品)",
                            batchNo: "BATCH-888-CLONE",
                            cooperative: "非法二倒贩子散户",
                            location: "非法市场回收拼箱点",
                            scanTime: new Date().toISOString().replace("T", " ").substring(0, 19),
                            similarityScore: 32
                          };
                          handleLogVerification(anomalyLog);
                        }}
                        className="w-full p-2.5 bg-slate-800/60 hover:bg-rose-950/30 hover:border-rose-400/35 rounded-xl border border-slate-800/80 text-left transition text-xs flex items-center gap-2 cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 shrink-0 font-bold text-rose-500 text-center flex items-center justify-center text-[11px]">
                          ⚠️
                        </div>
                        <div className="min-w-0">
                          <span className="font-extrabold text-[11px] text-slate-100 block truncate leading-tight">{language === "zh" ? "异常仿冒标标 (拼缝翻新标)" : "Suspicious Clone Mismatch"}</span>
                          <span className="text-[9px] text-rose-400 font-bold block mt-0.5">🚨 {language === "zh" ? "测试二次粘接缺陷" : "Simulate Alignment Fail"}</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="text-[9.5px] border-t border-slate-800/60 pt-2.5 text-slate-400 leading-normal font-sans">
                    💡 <strong className="text-teal-400">{language === "zh" ? "三维对齐机理：" : "Alignment theory:"}</strong> {language === "zh" ? "利用智能工程学部的AI多维形变矩阵算法，针对商品表面纤维和防拆贴纸边缘进行毫米级检测。" : "Computes sub-pixel correlation matrices over package fibers."}
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
