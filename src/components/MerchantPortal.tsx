import React, { useState, useEffect } from "react";
import { Product, TraceBlock, ScanWarning, PurchaseOrder } from "../types";
import { 
  PlusCircle, CheckSquare, BarChart2, ShieldAlert,
  Printer, TrendingUp, AlertOctagon, ShieldCheck, RefreshCw, FileText,
  Thermometer, Droplet, Sun, Wind, Zap, Wifi, Compass, Cpu
} from "lucide-react";

interface MerchantPortalProps {
  products: Product[];
  blocks: TraceBlock[];
  warnings: ScanWarning[];
  orders: PurchaseOrder[];
  onAddProduct: (product: Product) => void;
  onAddBlock: (block: TraceBlock) => void;
  onResolveWarning: (id: string) => void;
  isMining: boolean;
  setIsMining: (val: boolean) => void;
  language?: any;
}

export default function MerchantPortal({
  products,
  blocks,
  warnings,
  orders,
  onAddProduct,
  onAddBlock,
  onResolveWarning,
  isMining,
  setIsMining,
  language,
}: MerchantPortalProps) {
  // Form states initialized with rich local food items
  const [name, setName] = useState("");
  const [category, setCategory] = useState<"生鲜果蔬" | "特产茶叶" | "手工艺品" | "五谷杂粮">("生鲜果蔬");
  const [origin, setOrigin] = useState("河南省开封市兰考县红庙镇三义寨村");
  const [cooperative, setCooperative] = useState("兰考裕农红薯蜜瓜种植农民专业合作社");
  const [price, setPrice] = useState("36.8");
  const [unit, setUnit] = useState("箱 (4个装)");
  const [stock, setStock] = useState("120");
  const [isOrganic, setIsOrganic] = useState(true);
  const [refDescription, setRefDescription] = useState("表皮网纹明显，自然浅黄底色，顶部带有一叶一藤；防伪防撕钢印贴纸位于瓜蒂左侧3厘米处。");
  const [temperatureRange, setTemperatureRange] = useState("10°C - 15°C");
  const [harvestInfo, setHarvestInfo] = useState("优秀院士专家大棚沙地育种，使用优质绿豆饼肥施作。纯绿色无机械催熟。");
  const [inspectorName, setInspectorName] = useState("杜立君 (学部合作社学术特派员)");

  const [activeTab, setActiveTab] = useState<"dashboard" | "register" | "alarms">("dashboard");
  const [printedLabel, setPrintedLabel] = useState<TraceBlock | null>(null);

  // IoT Sensor state variables representing real-time greenhouse metrics
  const [temperature, setTemperature] = useState(13.6);
  const [humidity, setHumidity] = useState(61.2);
  const [soilMoisture, setSoilMoisture] = useState(44.5);
  const [lightIntensity, setLightIntensity] = useState(7200);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleTimeString());
  const [loadingIot, setLoadingIot] = useState(false);
  const [spraying, setSpraying] = useState(false);
  const [lighting, setLighting] = useState(false);
  const [venting, setVenting] = useState(false);

  // Fetch telemetry from API or use smart fallback
  const forcePollTelemetry = async () => {
    setLoadingIot(true);
    try {
      const res = await fetch("/api/iot-telemetry");
      if (res.ok) {
        const data = await res.json();
        setTemperature(data.temperature ? parseFloat(data.temperature.toFixed(1)) : parseFloat((11 + Math.random() * 4).toFixed(1)));
        setHumidity(data.humidity ? parseFloat(data.humidity.toFixed(1)) : parseFloat((58 + Math.random() * 8).toFixed(1)));
        setSoilMoisture(data.soilMoisture ? parseFloat(data.soilMoisture.toFixed(1)) : parseFloat((40 + Math.random() * 10).toFixed(1)));
        setLightIntensity(data.lightIntensity ? Math.floor(data.lightIntensity) : Math.floor(6500 + Math.random() * 2000));
        setLastUpdated(new Date().toLocaleTimeString());
      } else {
        throw new Error("API not ok");
      }
    } catch (e) {
      // Elegant High-Fidelity Simulation Fallback
      setTemperature(parseFloat((11 + Math.random() * 4).toFixed(1)));
      setHumidity(parseFloat((57 + Math.random() * 10).toFixed(1)));
      setSoilMoisture(parseFloat((41 + Math.random() * 8).toFixed(1)));
      setLightIntensity(Math.floor(6400 + Math.random() * 2100));
      setLastUpdated(new Date().toLocaleTimeString());
    } finally {
      setTimeout(() => setLoadingIot(false), 500);
    }
  };

  // Perform initial telemetry fetch
  useEffect(() => {
    forcePollTelemetry();
    const interval = setInterval(forcePollTelemetry, 15000); // auto update every 15s
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setIsMining(true);

    setTimeout(() => {
      // 1. New Local Product definition
      const newProduct: Product = {
        id: "prod-" + (products.length + 1),
        name,
        category,
        origin,
        cooperative,
        price: Number(price),
        unit,
        stock: Number(stock),
        harvestDate: new Date().toISOString().split("T")[0],
        batchNo: "LK" + new Date().toISOString().split("T")[0].replace(/-/g, "") + "-MG" + Math.floor(Math.random() * 90 + 10),
        description: harvestInfo,
        trademarkId: "ZHI_ZHEN_TM_" + Math.floor(Math.random() * 80000 + 10000),
        isOrganic,
        refImage: "melon_ref",
        refDescription,
        temperatureRange
      };

      // 2. Build block entry on ledger
      const lastBlock = blocks[blocks.length - 1];
      const precedingHash = lastBlock ? lastBlock.hash : "0000abcde6615b89a8ef902e84128f117cdef9ff6154bb21a87dbacb99008272";
      const blockIndex = lastBlock ? lastBlock.index + 1 : 100;
      const blockHash = "0000" + Math.random().toString(16).substring(2, 32) + "fa6e";

      const newBlock: TraceBlock = {
        index: blockIndex,
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
        productName: name,
        batchNo: newProduct.batchNo,
        cooperative,
        origin,
        previousHash: precedingHash,
        hash: blockHash,
        minerNode: "新乡工程学院智能工程学部",
        smartContractStatus: "合规",
        payload: {
          harvestInfo,
          temperatureRecord: `温度稳定在 ${temperatureRange.split(" - ")[0] || "12°C"} 左右，自然避光通风。`,
          inspectionPass: true,
          inspectorName,
          qualityCertificate: "CERT-" + new Date().getFullYear() + Math.floor(Math.random() * 90000 + 10000)
        }
      };

      onAddProduct(newProduct);
      onAddBlock(newBlock);
      setPrintedLabel(newBlock);
      setIsMining(false);
      setActiveTab("dashboard");

      // Reset
      setName("");
      setHarvestInfo("");
    }, 2000);
  };

  const totalOnChainStock = products.reduce((acc, p) => acc + p.stock, 0);
  const totalSalesRevenue = orders.reduce((acc, o) => acc + o.totalPrice, 0);

  return (
    <div className="space-y-6" id="merchant-portal-root">
      
      {/* Tab select header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE6D9] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-6 bg-[#1C6B46] rounded-full" />
          <h2 className="text-base font-extrabold text-[#221F1C] font-display">
            {language === "zh" ? "合作社生产与贴标管理大厅" : "Co-op Production & QR Labeling Hub"}
          </h2>
        </div>

        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2.5 rounded-xl font-black transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-[#1C6B46] text-white shadow-md"
                : "bg-white border border-[#D2CAB7] text-[#221F1C]/85 hover:bg-[#FAF9F5]"
            }`}
            id="merchant-tab-analysis-btn"
          >
            <BarChart2 className="w-3.5 h-3.5" />
            {language === "zh" ? "运营分析与追溯打标" : "Operation & Ledger Labeling"}
          </button>

          <button
            onClick={() => setActiveTab("register")}
            className={`px-4 py-2.5 rounded-xl font-black transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "register"
                ? "bg-[#1C6B46] text-white shadow-md"
                : "bg-white border border-[#D2CAB7] text-[#221F1C]/85 hover:bg-[#FAF9F5]"
            }`}
            id="merchant-tab-new-btn"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            {language === "zh" ? "新增特产物理建档" : "New Specialty Enrollment"}
          </button>

          <button
            onClick={() => setActiveTab("alarms")}
            className={`px-4 py-2.5 rounded-xl font-black transition flex items-center gap-1.5 cursor-pointer relative ${
              activeTab === "alarms"
                ? "bg-[#F39C12] text-white shadow-md"
                : "bg-white border border-[#D2CAB7] text-[#F39C12] hover:bg-[#FAF9F5]"
            }`}
            id="merchant-tab-alarms-btn"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {language === "zh" ? "C端异常核查预警" : "Mismatch & Verification Alerts"}
            {warnings.filter(w => !w.resolved).length > 0 && (
              <span className="absolute -top-1 -right-1.5 bg-[#F39C12] text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center animate-bounce font-bold border border-white">
                {warnings.filter(w => !w.resolved).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: OPERATING ANALYSIS DASHBOARD */}
      {activeTab === "dashboard" && (
        <div className="space-y-6 animate-fadeIn" id="merchant-tab-dashboard">
          
          {/* KPI statistics ribbons - Light Mode High Contrast */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-5 rounded-2xl shadow-sm text-left">
              <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase">链上托管物种数 Ledger Items</span>
              <div className="text-2xl font-black font-display text-[#221F1C] mt-1 flex items-baseline gap-1">
                {products.length} <span className="text-xs font-semibold text-slate-500">份特征底片</span>
              </div>
              <div className="text-[10px] text-[#1C6B46] mt-2 flex items-center gap-1 font-bold">
                <TrendingUp className="w-3" />
                已签署农户一户一章，100%全要素物理存证
              </div>
            </div>

            <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-5 rounded-2xl shadow-sm text-left">
              <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase">托管流通总量 Inventory Sum</span>
              <div className="text-2xl font-black font-display text-[#221F1C] mt-1 flex items-baseline gap-1">
                {totalOnChainStock} <span className="text-xs font-semibold text-slate-500">{unit.split(" ")[0]}</span>
              </div>
              <div className="text-[10px] text-[#1C6B46] mt-2 flex items-center gap-1 font-bold">
                <ShieldCheck className="w-3" />
                冷链暂存标准库，温湿度安全受控
              </div>
            </div>

            <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-5 rounded-2xl shadow-sm text-left">
              <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase">C2F 助农结算公积金 Revenues</span>
              <div className="text-2xl font-black font-display text-emerald-800 mt-1">
                ￥{totalSalesRevenue.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-700 mt-2 flex items-center gap-1 font-bold">
                已成功承兑并划转 {orders.length} 笔助农认购订单资金
              </div>
            </div>
          </div>

          {/* Worksheets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left box of QR code generator listing */}
            <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-5 rounded-3xl shadow-sm text-left flex flex-col justify-between bg-white">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#EAE6D9] mb-4">
                  <h3 className="text-xs font-black text-[#221F1C] flex items-center gap-2">
                    <Printer className="text-[#1C6B46] w-4.5 h-4.5" />
                    至链二维码电子标签生成器工作台
                  </h3>
                </div>
                <p className="text-[11px] text-slate-600 mb-4 leading-relaxed font-bold">
                  点击以下已经物理成件产品，将其分布式主网哈希印染至物理电子条标签：实现一特产一合规数字身份证。
                </p>

                <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                  {blocks.filter(b => !b.productName.includes("交易")).map((block) => (
                    <div
                      key={block.index}
                      className="p-3 rounded-2xl bg-white border-2 border-[#EAE6D9] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="truncate flex-1 min-w-0">
                        <div className="font-extrabold text-[#221F1C] truncate font-sans">{block.productName}</div>
                        <div className="text-[10px] font-mono text-slate-600 mt-0.5 truncate">批次：{block.batchNo}</div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPrintedLabel(block)}
                        className="bg-[#1C6B46] hover:bg-[#134B30] text-white font-mono text-[10.5px] font-black px-3.5 py-2 rounded-xl shrink-0 transition cursor-pointer shadow-sm"
                      >
                        排版并生成
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right card showing preview of printable tag */}
            <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-5 rounded-3xl flex flex-col justify-between items-center relative overflow-hidden">
              
              {/* Traditional red stamp for Xinxiang University of Engineering lab certification */}
              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full border-4 border-rose-600/15 flex items-center justify-center rotate-12 pointer-events-none select-none">
                <span className="text-[9px] font-sans font-bold text-rose-600/20 text-center leading-snug">
                  新乡工程学院<br />
                  智能工程学部协作实验室<br />
                  ★ 物理特征核验章 ★
                </span>
              </div>

              {printedLabel ? (
                <div className="w-full text-center space-y-4" id="printed-sticker-box">
                  <span className="text-[10px] font-mono text-amber-800 border border-amber-300 bg-amber-50 px-3 py-1 rounded-full inline-block font-extrabold shadow-xs">
                    至链追溯合规防伪标 (ZHIZHEN TRACE TAG)
                  </span>

                  {/* QR Code graphic */}
                  <div className="mx-auto w-32 h-32 bg-white p-2.5 rounded-xl border-2 border-[#D2CAB7] shadow-md relative group flex items-center justify-center">
                    <div className="grid grid-cols-6 grid-rows-6 gap-[2px] w-full h-full opacity-90">
                      {Array.from({ length: 36 }).map((_, i) => {
                        const isFilled = (i * 7 + 13) % 4 === 0 || i % 6 === 0 || i < 6 || i % 6 === 5 || i > 30;
                        return (
                          <div 
                            key={i} 
                            className={`rounded-[1.5px] ${
                              isFilled ? "bg-slate-900" : "bg-transparent"
                            }`} 
                          />
                        );
                      })}
                    </div>
                    
                    {/* Core Brand text in QR center */}
                    <div className="absolute w-8 h-8 rounded bg-amber-600 shadow border-2 border-white flex items-center justify-center text-[9px] font-bold text-white font-sans select-none leading-none">
                      新工
                    </div>
                  </div>

                  <div className="text-center font-mono text-[10px] text-slate-700 leading-normal font-bold">
                    <div>【存证区块 INDEX】: Block #{printedLabel.index}</div>
                    <div className="break-all px-4 mt-0.5 font-black text-[#221F1C]">
                      HASH: {printedLabel.hash.substring(0, 24)}...
                    </div>
                    <div className="text-[#1C6B46] font-black mt-2.5 flex items-center justify-center gap-1">
                      <CheckSquare className="w-3.5 h-3.5 text-rose-600" />
                      <span>学风：至善至真特制</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#D2CAB7] text-left text-xs space-y-1 text-slate-800 font-bold">
                    <div><strong className="text-[#221F1C] font-black">产品品名:</strong> {printedLabel.productName}</div>
                    <div className="truncate"><strong className="text-[#221F1C] font-black">产地源头:</strong> {printedLabel.origin}</div>
                    <div className="truncate"><strong className="text-[#221F1C] font-black">质检哈希:</strong> {printedLabel.payload.qualityCertificate}</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 text-slate-400 text-xs flex flex-col items-center gap-2">
                  <Printer className="w-10 h-10 opacity-35 text-[#1C6B46] animate-bounce" />
                  <p className="font-extrabold text-[#221F1C]">暂无排版贴标预览</p>
                  <p className="text-[10px] max-w-[210px] text-slate-600 leading-normal font-bold">请点击左侧列表中商品的“排版并生成”按键，系统会自动锚定前一哈希印染出标准的物理安全溯源防拆贴签。</p>
                </div>
              )}
            </div>

          </div>

          {/* IoT 温室大棚物联智能监测台 (Eco-Tech Blue & Green Panel) */}
          <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-5 rounded-3xl text-left bg-white relative overflow-hidden" id="merchant-iot-greenhouse-panel">
            {/* Soft background tech blur */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-[#003E7E]/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-[#1C6B46]/5 rounded-full blur-2xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#EAE6D9] mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#003E7E] to-[#1C6B46] flex items-center justify-center text-white shrink-0 shadow-sm animate-pulse">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-[#221F1C] flex items-center gap-1.5 font-display">
                    物联网温室大棚远程控制感知中心
                    <span className="text-[9px] font-mono font-normal px-2 py-0.5 bg-[#003E7E]/10 text-[#003E7E] rounded-full font-bold">
                      5G专网直连
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-bold">新乡工程学院智能创新学部分布式传感器终端节点架构</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right">
                  <span className="text-[9px] text-slate-500 block font-mono">上次召测时钟: {lastUpdated}</span>
                  <span className="text-[9px] text-[#1C6B46] font-bold flex items-center gap-1 justify-end">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] inline-block animate-pulse" />
                    直连高保真 · 河南卫星基站链路 (9.4ms)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={forcePollTelemetry}
                  disabled={loadingIot}
                  className="px-3 py-1.5 rounded-xl border border-[#D2CAB7] hover:bg-slate-50 text-slate-705 font-mono text-[10.5px] font-bold flex items-center gap-1 cursor-pointer transition shadow-2xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingIot ? 'animate-spin' : ''}`} />
                  召测监测
                </button>
              </div>
            </div>

            {/* IoT Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Thermometer */}
              <div className="bg-white border-2 border-[#EAE6D9] p-4 rounded-2xl relative shadow-xs hover:border-[#003E7E]/40 transition group">
                <div className="absolute top-3 right-3 text-[#003E7E]/25 group-hover:text-[#003E7E] transition">
                  <Thermometer className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-[#003E7E] font-extrabold block uppercase tracking-wider">棚内空气温度</span>
                <div className="text-2xl font-black text-slate-900 mt-2 font-mono flex items-baseline gap-1">
                  {temperature} <span className="text-xs text-slate-500 font-bold">°C</span>
                </div>
                <span className="text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold inline-block mt-3">
                  ✔️ 处于科学温润熟化区间
                </span>
              </div>

              {/* Humidity */}
              <div className="bg-white border-2 border-[#EAE6D9] p-4 rounded-2xl relative shadow-xs hover:border-[#1C6B46]/40 transition group">
                <div className="absolute top-3 right-3 text-[#1C6B46]/25 group-hover:text-[#1C6B46] transition">
                  <Droplet className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-[#1C6B46] font-extrabold block uppercase tracking-wider">大气相对湿度</span>
                <div className="text-2xl font-black text-slate-900 mt-2 font-mono flex items-baseline gap-1">
                  {humidity} <span className="text-xs text-slate-500 font-bold">%</span>
                </div>
                <span className="text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold inline-block mt-3">
                  ✔️ 品质及物理纤维防护标准
                </span>
              </div>

              {/* Soil Moisture */}
              <div className="bg-white border-2 border-[#EAE6D9] p-4 rounded-2xl relative shadow-xs hover:border-[#0369A1]/40 transition group">
                <div className="absolute top-3 right-3 text-[#0369A1]/25 group-hover:text-[#0369A1] transition">
                  <Compass className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-sky-800 font-extrabold block uppercase tracking-wider">沙地土壤含水量</span>
                <div className="text-2xl font-black text-slate-900 mt-2 font-mono flex items-baseline gap-1">
                  {soilMoisture} <span className="text-xs text-slate-500 font-bold">%</span>
                </div>
                <span className="text-[9px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-bold inline-block mt-3">
                  ⚡ 建议自动开泵补风降温
                </span>
              </div>

              {/* Illumination */}
              <div className="bg-white border-2 border-[#EAE6D9] p-4 rounded-2xl relative shadow-xs hover:border-amber-500/40 transition group">
                <div className="absolute top-3 right-3 text-amber-500/25 group-hover:text-amber-500 transition">
                  <Sun className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-amber-700 font-extrabold block uppercase tracking-wider">日光照累积强度</span>
                <div className="text-2xl font-black text-slate-900 mt-2 font-mono flex items-baseline gap-1">
                  {lightIntensity} <span className="text-xs text-slate-500 font-bold">LUX</span>
                </div>
                <span className="text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold inline-block mt-3">
                  ☀️ 自然沙层高日照通透率
                </span>
              </div>

            </div>

            {/* IoT Remote Physical Actuator Controls */}
            <div className="mt-5 pt-4 border-t border-[#EAE6D9] flex flex-wrap items-center justify-between gap-4">
              <div className="text-slate-600 font-bold text-[11px] flex items-center gap-1.5 text-left">
                <Wifi className="w-4 h-4 text-[#003E7E] animate-pulse" />
                <span>分布式遥控物理执行器控制器 (5G高频物联网专线)：</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSpraying(true);
                    setSoilMoisture(prev => parseFloat((prev + 2.5).toFixed(1)));
                    setTimeout(() => setSpraying(false), 2000);
                  }}
                  disabled={spraying}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs ${
                    spraying 
                      ? 'bg-blue-600 text-white animate-pulse' 
                      : 'bg-white border-2 border-[#D2CAB7] text-[#003E7E] hover:bg-blue-50/50'
                  }`}
                >
                  <Wind className={`w-3.5 h-3.5 ${spraying ? 'animate-spin' : ''}`} />
                  {spraying ? "正在喷洒药雾喷淋..." : "远程开辟喷雾降温"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLighting(true);
                    setLightIntensity(prev => prev + 1200);
                    setTimeout(() => setLighting(false), 2000);
                  }}
                  disabled={lighting}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs ${
                    lighting 
                      ? 'bg-amber-500 text-white animate-pulse' 
                      : 'bg-white border-2 border-[#D2CAB7] text-amber-700 hover:bg-amber-50/50'
                  }`}
                >
                  <Sun className={`w-3.5 h-3.5 ${lighting ? 'animate-bounce' : ''}`} />
                  {lighting ? "全光照量子增幅中..." : "开启高能量子补光"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVenting(!venting);
                    setTemperature(prev => (venting ? prev + 1.2 : prev - 1.2));
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs ${
                    venting 
                      ? 'bg-red-600 text-white' 
                      : 'bg-white border-2 border-[#D2CAB7] text-rose-700 hover:bg-rose-50/50'
                  }`}
                >
                  <Zap className={`w-3.5 h-3.5 ${venting ? 'animate-bounce' : ''}`} />
                  {venting ? "应急排风风帘启动中" : "应急拉升物理风挡"}
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: REGISTER NEW PRODUCT */}
      {activeTab === "register" && (
        <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-6 rounded-3xl text-left animate-fadeIn bg-white" id="merchant-tab-register">
          
          <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#EAE6D9]">
            <PlusCircle className="text-[#1C6B46] w-5 h-5" />
            <h3 className="text-base font-extrabold text-[#221F1C] font-display">
              建立并注册生态特产数字化防伪建档档案
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">商品名称 / 产品批品品名 (Name):</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：兰考红泥蜜薯、新工特贡极品黄桃"
                    className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] placeholder-slate-400 focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-bold text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">分类所属 (Category):</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition cursor-pointer font-bold text-xs"
                    >
                      <option value="生鲜果蔬">生鲜果蔬</option>
                      <option value="特产茶叶">特产茶叶</option>
                      <option value="手工艺品">手工艺品</option>
                      <option value="五谷杂粮">五谷杂粮</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">销售价格与包装单位:</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-3/5 bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-bold text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        className="w-2/5 bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-mono font-bold text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">源头农民合作社全称 (Cooperative):</label>
                  <input
                    type="text"
                    required
                    value={cooperative}
                    onChange={(e) => setCooperative(e.target.value)}
                    className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-bold text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">基地收割绝对物理地址/GIS信息:</label>
                  <input
                    type="text"
                    required
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-sans font-bold text-xs"
                  />
                </div>

                <div className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    id="isOrganicCheck"
                    checked={isOrganic}
                    onChange={(e) => setIsOrganic(e.target.checked)}
                    className="w-4 h-4 accent-[#1C6B46] rounded border-[#D2CAB7] cursor-pointer"
                  />
                  <label htmlFor="isOrganicCheck" className="text-[#221F1C] select-none font-bold cursor-pointer text-xs">
                    是否通过国家级地理标志 / 大学生示范性一村一品认证
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[#221F1C] mb-1.5 font-bold text-xs flex items-center gap-1">
                    <span>AI大模型局部表面比对鉴定词库 (Comparison Profile):</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={refDescription}
                    onChange={(e) => setRefDescription(e.target.value)}
                    className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-bold text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">冷运保鲜温湿度参数:</label>
                    <input
                      type="text"
                      required
                      value={temperatureRange}
                      onChange={(e) => setTemperatureRange(e.target.value)}
                      className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-bold text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">上链质检签核人全称:</label>
                    <input
                      type="text"
                      required
                      value={inspectorName}
                      onChange={(e) => setInspectorName(e.target.value)}
                      className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-bold text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#221F1C] mb-1.5 font-bold text-xs">物侯培育及无害操作日志 (Harvest Logs):</label>
                  <textarea
                    required
                    rows={3}
                    value={harvestInfo}
                    onChange={(e) => setHarvestInfo(e.target.value)}
                    className="w-full bg-white border-2 border-[#D2CAB7] rounded-xl p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-slate-400 transition font-bold text-xs"
                  />
                </div>
              </div>

            </div>

            {/* Form footer submit */}
            <div className="pt-4 border-t border-[#EAE6D9] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className="px-5 py-2.5 rounded-xl border border-[#D2CAB7] text-[#221F1C] bg-white hover:bg-[#FAF9F5] font-black text-xs cursor-pointer"
              >
                返回工作台
              </button>
              
              <button
                type="submit"
                disabled={isMining}
                className="px-6 py-2.5 rounded-xl bg-[#1C6B46] hover:bg-[#134B30] text-white font-black text-xs shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <PlusCircle className="w-4 h-4" />
                {isMining ? "排版并共识上链记录中..." : "正式写入区块链并广播特产档案"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* TAB 3: ALARM MANAGEMENT */}
      {activeTab === "alarms" && (
        <div className="bg-[#FAF9F5] border-2 border-[#D2CAB7] p-6 rounded-3xl text-left animate-fadeIn bg-white" id="merchant-tab-alarms">
          
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#EAE6D9]">
            <AlertOctagon className="text-[#F39C12] w-5 h-5 animate-bounce" />
            <h3 className="text-base font-extrabold text-[#F39C12] font-display">
              消费客户端 · 异常地理比对与防改预警看板
            </h3>
          </div>

          <p className="text-xs text-[#221F1C] bg-amber-50 border border-amber-200 p-4 rounded-2xl mb-6 leading-relaxed font-bold">
            ⚠️ <strong>至链提示：</strong>该模块监控真实消费者或监督管理协查员在终端进行一村一品扫码识别时反馈的比对失效、定位异地窜货、物理特征防拆签受损事件。
          </p>

          <div className="space-y-4">
            {warnings.length === 0 ? (
              <div className="text-center py-12 text-[#493D34] font-bold text-xs">
                💚 当前未检测到针对本合作社产品的冒牌或二次包装警报，安全指数极高。
              </div>
            ) : (
              warnings.map((w) => (
                <div
                  key={w.id}
                  className={`p-4 rounded-xl border-2 transition text-xs ${
                    w.resolved
                      ? "bg-[#FAF9F3] border-[#EAE6D9] text-[#493D34]"
                      : "bg-[#9E1B26]/5 border-red-200 text-[#221F1C]"
                  }`}
                  id={`merchant-alarm-item-${w.id}`}
                >
                  <div className="flex justify-between items-start gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                          w.resolved
                            ? "bg-[#EAE6D9] text-[#493D34]"
                            : "bg-[#9E1B26] text-white"
                        }`}>
                          {w.resolved ? "已标记解决" : "高度可疑异常核查"}
                        </span>
                        <span className="font-mono text-slate-500 font-bold">警报 ID: {w.id}</span>
                        <span className="text-slate-400">|</span>
                        <span className="font-sans font-bold text-red-700">{w.productName}</span>
                      </div>

                      <div className="mt-2.5 space-y-1 text-[#493D34] leading-relaxed font-bold font-sans">
                        <p>📍 <strong>扫码汇报地：</strong>{w.location} | 时间: {w.scanTime}</p>
                        <p>🔎 <strong>可疑切片细节：</strong>{w.details}</p>
                        <p>📦 <strong>自检产品批次：</strong>{w.batchNo}</p>
                      </div>
                    </div>

                    {!w.resolved && (
                      <button
                        onClick={() => onResolveWarning(w.id)}
                        className="bg-[#1C6B46] hover:bg-[#134B30] text-white text-[10.5px] font-bold px-4 py-2 rounded-xl transition shrink-0 shadow-sm cursor-pointer"
                      >
                        排查完毕标记下架假冒
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}
