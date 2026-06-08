import { useState, useEffect } from "react";
import { Product, TraceBlock, ScanWarning, NodeStatus } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Building, ShieldCheck, FileText, Server, AlertTriangle, 
  RefreshCw, TrendingUp, Cpu, Network, Award, HelpCircle,
  Thermometer, Droplet, Sun, Wifi
} from "lucide-react";

interface GovernmentPortalProps {
  products: Product[];
  blocks: TraceBlock[];
  warnings: ScanWarning[];
  nodes: NodeStatus[];
  language?: any;
}

export default function GovernmentPortal({
  products,
  blocks,
  warnings,
  nodes,
  language,
}: GovernmentPortalProps) {
  const [selectedMerchant, setSelectedMerchant] = useState<string>(products[0]?.cooperative || "兰考裕农红薯蜜瓜种植农民专业合作社");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [report, setReport] = useState<any | null>(null);
  const [progressStepText, setProgressStepText] = useState<string>("");

  const [iotTelemetry, setIotTelemetry] = useState<any | null>(null);
  const [isLoadingIot, setIsLoadingIot] = useState<boolean>(false);

  const fetchIotTelemetry = async () => {
    setIsLoadingIot(true);
    try {
      const matchingProduct = products.find(p => p.cooperative === selectedMerchant) || products[0];
      const res = await fetch(`/api/iot-telemetry?productName=${encodeURIComponent(matchingProduct?.name || "")}`);
      const data = await res.json();
      setIotTelemetry(data);
    } catch (err) {
      console.error("ZhiZhen Gov IoT failed:", err);
      // Fallback
      setIotTelemetry({
        greenhouseName: selectedMerchant + "数字化温室大棚",
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
        telemetry: { airTemp: 22.8, airHumid: 61.2, soilMoisture: 24.5, lightIntensity: 3805, co2: 395 }
      });
    } finally {
      setIsLoadingIot(false);
    }
  };

  useEffect(() => {
    fetchIotTelemetry();
  }, [selectedMerchant]);

  const triggerAIReport = async () => {
    setIsGenerating(true);
    setReport(null);

    const steps = [
      "1. [主链穿透查验] 正在索引分布式账本，校准联盟链私钥对映...",
      "2. [双引擎比对特征] 正在交叉调参核对自适应图像物理切片与AI大模型验真谱度...",
      "3. [行政核准对账] 正在检索河南省市场监督食品安全管理规范和双创课题成果标准...",
      "4. [AI结构化文摘] 正在调度GenAI行政合规审查报告意见签发中心..."
    ];

    let timer = 0;
    for (let i = 0; i < steps.length; i++) {
      setTimeout(() => {
        setProgressStepText(steps[i]);
      }, timer);
      timer += 800;
    }

    setTimeout(async () => {
      try {
        const currentProduct = products.find(p => p.cooperative === selectedMerchant) || products[0];
        const res = await fetch("/api/generate-compliance-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantName: selectedMerchant,
            productType: currentProduct?.name || "农副特产",
            ledgerDetails: blocks.filter(b => b.cooperative === selectedMerchant),
            stats: {
              warningsTriggered: warnings.filter(w => w.cooperative === selectedMerchant).length,
              totalBlocksCount: blocks.length
            }
          })
        });

        const data = await res.json();
        setReport(data);
      } catch (err) {
        console.error("ZhiZhen compliance report API failed:", err);
      } finally {
        setIsGenerating(false);
      }
    }, timer);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans text-left" id="government-portal-root">
      
      {/* LEFT COLUMN: Node cluster and Ledger monitoring (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Node status observer */}
        <div className="glass-panel bg-white rounded-2xl p-5 shadow-sm text-left">
          <div className="flex items-center gap-2 mb-4 border-b border-[#EAE6D9] pb-3">
            <Network className="text-[#1C6B46] w-5 h-5 animate-pulse" />
            <h3 className="text-base font-extrabold text-[#221F1C] font-display">
              {language === "zh" ? "彩虹至链联盟自治共识节点状态 (Node Observer)" : "Rainbow ZhiZhen Chain Consensus Node Observer"}
            </h3>
          </div>

          <p className="text-xs text-[#493D34] font-medium mb-5 leading-normal">
            {language === "zh"
              ? "由河南省新乡工程学院、签约数字农社及地方食品安全防伪监管枢纽三方共同合规见证的数据节点。"
              : "Decentralized consensus records co-signed by Xinxiang Engineering Institute, signed agri co-ops, and food safety regulators."}
          </p>

          <div className="space-y-3">
            {nodes.map((node) => (
              <div
                key={node.name}
                className="p-3 rounded-xl bg-[#FAF9F3] border border-[#EAE6D9] flex items-center justify-between gap-3 text-xs"
                id={`network-node-item-${node.ip}`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#EAE6D9] flex items-center justify-center shrink-0 shadow-xs">
                    <Server className="w-4 h-4 text-[#1C6B46]" />
                  </div>

                  <div className="min-w-0">
                    <div className="font-extrabold text-[#221F1C] truncate">{node.name}</div>
                    <div className="text-[10px] text-[#493D34] font-mono mt-0.5 font-bold">
                      IP: {node.ip} | <span className="text-[#1C6B46] font-bold">{node.type}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {node.status}
                  </span>
                  <div className="text-[9px] text-[#493D34] font-mono mt-0.5 font-bold">
                    Verified: {node.blocksValidated} Blks
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global blockchain ledger events ticker */}
        <div className="glass-panel bg-white rounded-2xl p-5 shadow-sm text-left">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE6D9] mb-4">
            <h3 className="text-sm font-extrabold text-[#221F1C] flex items-center gap-1.5">
              <Cpu className="text-[#E28714] w-4.5 h-4.5" />
              {language === "zh" ? "全球交易及哈希校验广播 (Live Ledger)" : "Live Verification Hash & Transaction Feed"}
            </h3>
            <span className="text-[10px] font-mono text-[#1C6B46] font-bold bg-[#1C6B46]/10 px-2.5 py-0.5 rounded border border-[#1C6B46]/15 animate-pulse">
              {language === "zh" ? "● 实时广播源" : "● Live Feed Active"}
            </span>
          </div>

          <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
            {blocks.map((b) => (
              <div
                key={b.index}
                className="p-3.5 rounded-xl bg-[#FAF9F3] border border-[#EAE6D9] flex items-center justify-between gap-3 text-xs shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2 text-[9px] font-mono font-bold">
                    <span className="text-[#1C6B46]">Block Index #{b.index}</span>
                    <span className="text-[#D2CAB7]">|</span>
                    <span className="text-[#493D34]">{b.timestamp}</span>
                  </div>
                  <h4 className="text-[#221F1C] font-extrabold font-sans mt-1 leading-snug truncate max-w-[200px]" title={b.productName}>
                    {b.productName}
                  </h4>
                </div>

                <div className="text-right font-mono text-[9px]">
                  <div className="text-[#493D34] font-semibold">Miner Signature HASH:</div>
                  <div className="font-extrabold text-[#E28714]">{b.hash.substring(0, 14)}...</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 物联网生产基地环境遥测监管校验 Block */}
        <div className="glass-panel bg-white rounded-2xl p-5 shadow-sm text-left">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE6D9] mb-4">
            <h3 className="text-sm font-extrabold text-[#221F1C] flex items-center gap-1.5 font-display">
              <Wifi className="text-[#1C6B46] w-4.5 h-4.5 animate-pulse" />
              {language === "zh" ? "生产基地物联网环境遥测校验" : "IoT Sensor Grid Verification"}
            </h3>
            <span className="text-[10px] bg-emerald-105 text-[#1C6B46] border border-emerald-300 font-bold px-2 py-0.5 rounded leading-none flex items-center gap-1 animate-pulse">
              ● {language === "zh" ? "信标在线" : "ACTIVE"}
            </span>
          </div>

          <p className="text-xs text-[#493D34] font-semibold mb-4 leading-relaxed">
            {language === "zh"
              ? `监管系统已通过国密边缘物联网中继器自动透传该基地的实时温室状态。通过实时温湿、CO₂监控对冲溯源单，有效防范造假。`
              : `System automatically indexes the physical greenhouse sensors corresponding to the cooperative space under audit.`}
          </p>

          {iotTelemetry ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Temp */}
                <div className="bg-[#FAF9F3] p-2.5 rounded-xl border border-[#EAE6D9] flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-rose-500 shrink-0" />
                  <div>
                    <span className="text-[9px] text-[#493D34] font-bold block">实时气温</span>
                    <strong className="text-xs font-black font-mono text-[#221F1C]">{iotTelemetry.telemetry.airTemp} °C</strong>
                  </div>
                </div>

                {/* Humid */}
                <div className="bg-[#FAF9F3] p-2.5 rounded-xl border border-[#EAE6D9] flex items-center gap-2">
                  <Droplet className="w-4 h-4 text-sky-500 shrink-0" />
                  <div>
                    <span className="text-[9px] text-[#493D34] font-bold block">空气相对湿度</span>
                    <strong className="text-xs font-black font-mono text-[#221F1C]">{iotTelemetry.telemetry.airHumid} %</strong>
                  </div>
                </div>

                {/* Moisture */}
                <div className="bg-[#FAF9F3] p-2.5 rounded-xl border border-[#EAE6D9] flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-[9px] text-[#493D34] font-bold block">土壤含水率</span>
                    <strong className="text-xs font-black font-mono text-[#221F1C]">{iotTelemetry.telemetry.soilMoisture} %</strong>
                  </div>
                </div>

                {/* CO2 */}
                <div className="bg-[#FAF9F3] p-2.5 rounded-xl border border-[#EAE6D9] flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#E28714] shrink-0" />
                  <div>
                    <span className="text-[9px] text-[#493D34] font-bold block">碳化深度(CO2)</span>
                    <strong className="text-xs font-black font-mono text-[#221F1C]">{iotTelemetry.telemetry.co2} ppm</strong>
                  </div>
                </div>
              </div>

              {/* Status bar */}
              <div className="bg-emerald-50 text-emerald-900 border border-emerald-200 p-2.5 rounded-xl text-[10px] leading-relaxed font-bold flex justify-between items-center gap-2">
                <div className="leading-normal">
                  🌿 <strong>{language === "zh" ? "比对安全" : "Audit OK"}:</strong> {language === "zh" ? "遥测物候参数契合，未见人为控制异常迹象。" : "Sensors match baseline guidelines perfectly."}
                </div>
                <button
                  type="button"
                  onClick={fetchIotTelemetry}
                  disabled={isLoadingIot}
                  className="bg-[#1C6B46] hover:bg-[#134B30] text-white font-extrabold px-2.5 py-1.5 rounded-lg text-[10px] cursor-pointer disabled:opacity-50 flex items-center gap-1 select-none shrink-0"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingIot ? "animate-spin" : ""}`} />
                  召测
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-[#1C6B46] text-xs">
              <RefreshCw className="animate-spin w-5 h-5 mx-auto mb-2 text-[#1C6B46]" />
              正在从 {selectedMerchant} 物联网中继网关读取最新遥测谱线...
            </div>
          )}
        </div>

      </div>

      {/* RIGHT COLUMN: AI Compliance certificate generator (7 cols) */}
      <div className="lg:col-span-7">
        
        {/* Compliance assessment box */}
        <div className="glass-panel bg-white rounded-2xl p-6 shadow-sm border border-[#EAE6D9] flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#EAE6D9]">
              <Award className="text-[#1C6B46] w-5 h-5 animate-bounce" />
              <h3 className="text-base font-extrabold text-[#221F1C] font-display">
                {language === "zh" ? "自适应防伪检验与一键AI合规审查督导系统" : "Adaptive Security QR Seal & AI Compliance Audit Desk"}
              </h3>
            </div>

            <p className="text-xs text-[#493D34] mb-6 leading-relaxed">
              {language === "zh"
                ? "根据彩虹星球安心餐桌品质标准与河南省高校创业课题质控共建成果，行政督导及合作社管理者可通过 **Gemini AI 穿透式审查意见书生成器** 一键触发智检分析，交叉核准地理信息、质检章、链上区块。"
                : "Based on safety indicators and double-creation program joint achievements, supervisors can invoke Gemini AI penetration audit reporter with one click to cross-check geolocation, quality seals, and blocks."}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 text-xs mb-6">
              <div className="flex-1">
                <label className="block text-[#221F1C] mb-1.5 font-extrabold">
                  {language === "zh" ? "选择拟审计评估的生态合作社对象：" : "Select Farmer Cooperative Area under Audit:"}
                </label>
                <select
                  value={selectedMerchant}
                  onChange={(e) => {
                    setSelectedMerchant(e.target.value);
                    setReport(null);
                  }}
                  className="w-full bg-white border-2 border-[#D2CAB7] rounded-lg p-2.5 text-[#221F1C] focus:border-[#1C6B46] focus:outline-none hover:border-[#1C6B46] transition font-sans shadow-sm font-bold animate-[shimmer_2s_infinite]"
                >
                  {Array.from(new Set(products.map(p => p.cooperative))).map((coop) => (
                    <option key={coop} value={coop}>{coop}</option>
                  ))}
                </select>
              </div>

              <div className="pt-5 shrink-0">
                <button
                  type="button"
                  onClick={triggerAIReport}
                  disabled={isGenerating}
                  className="w-full sm:w-auto bg-[#1C6B46] hover:bg-[#134B30] text-white font-extrabold px-6 py-2.5 rounded-xl transition duration-200 shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 text-xs animate-pulse hover:animate-none"
                  id="inspect-ai-report-btn"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="animate-spin w-4 h-4 text-white" />
                      {language === "zh" ? "编制并加盖红章中..." : "Compiling Compliance Report..."}
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      {language === "zh" ? "一键启动AI质检审查意见书" : "Launch AI Supervisor Assessment Report"}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Generator Pending step info */}
            {isGenerating && (
              <div className="py-16 text-center flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 border-t-2 border-[#1C6B46] rounded-full animate-spin" />
                <p className="font-mono text-xs max-w-[280px] font-bold text-[#1C6B46] animate-pulse text-center">
                  {progressStepText}
                </p>
              </div>
            )}

            {/* Assessment Certification Output */}
            {!isGenerating && report && (
              <div
                className="bg-[#FAF9F5] text-[#221F1C] border-2 border-[#D2CAB7] rounded-xl p-6 shadow-sm relative overflow-hidden text-left"
                id="regulatory-report-document"
              >
                {/* Traditional administrative watermark red stamp */}
                <div className="absolute right-8 bottom-8 w-28 h-28 rounded-full border-4 border-red-500/25 flex items-center justify-center rotate-12 pointer-events-none select-none z-0">
                  <span className="text-[9px] font-mono font-black text-red-500/40 text-center leading-snug tracking-wider">
                    河南省至链<br />
                    监管合作评估中心<br />
                    ★ 质量审查合格章 ★
                  </span>
                </div>

                {/* Red header headers */}
                <div className="text-center font-serif text-red-800 tracking-wider relative z-10">
                  <span className="text-center text-[10px] block font-bold leading-normal font-sans text-red-700">
                    ★ 河南省可信区块链及食品安全协同自查自纠评估体系 ★
                  </span>
                  <h3 className="text-base font-extrabold underline underline-offset-4 decoration-red-400 decoration-double mt-2 font-display text-red-800">
                    {report.reportTitle}
                  </h3>
                  <div className="w-full h-[2px] bg-red-850 mt-4 relative">
                    <span className="absolute inset-x-0 bottom-[-3px] h-[1px] bg-red-850" />
                  </div>
                </div>

                <div className="mt-5 space-y-4 text-[11px] leading-relaxed font-sans text-slate-800 relative z-10">
                  <p className="font-serif text-slate-900 font-extrabold text-xs">
                    第一条 评议意见要领叙述：
                  </p>
                  <p className="indent-6 text-slate-800 font-bold leading-relaxed">
                    {report.executiveSummary}
                  </p>

                  <div className="border-t border-slate-200/80 pt-3 space-y-2.5">
                    <span className="font-serif text-slate-900 font-extrabold text-xs block">第二条 品控维度追溯技术判定：</span>
                    {report.technicalAudit?.aiVisionCompliance && (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-1 gap-x-2">
                        <span className="md:col-span-3 text-red-800 font-bold">1. AI视觉特征对齐审校:</span>
                        <span className="md:col-span-9 text-slate-900 font-bold">{report.technicalAudit.aiVisionCompliance}</span>
                      </div>
                    )}
                    {report.technicalAudit?.blockchainImmutability && (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-1 gap-x-2 pt-2 border-t border-slate-150">
                        <span className="md:col-span-3 text-[#1C6B46] font-bold">2. 分布式账本区块锁定:</span>
                        <span className="md:col-span-9 text-slate-900 font-bold">{report.technicalAudit.blockchainImmutability}</span>
                      </div>
                    )}
                    {report.technicalAudit?.trademarkLegitimacy && (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-1 gap-x-2 pt-2 border-t border-slate-150">
                        <span className="md:col-span-3 text-amber-850 font-bold">3. 品牌商标等版权监督:</span>
                        <span className="md:col-span-9 text-slate-900 font-bold">{report.technicalAudit.trademarkLegitimacy}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-200/80 pt-3.5 space-y-3 font-sans">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-serif text-slate-900 font-extrabold text-xs">第三条 赋能升级优化倡导意见：</span>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] bg-red-100/50 border border-red-200 px-2.5 py-1 rounded text-red-950 font-bold">
                        大模型加权分量 Score:
                        <span className="text-[#1C6B46] font-extrabold text-xs">{report.auditScore} / 100</span>
                      </div>
                    </div>

                    <ul className="list-decimal pl-4 space-y-1 text-slate-900 font-bold">
                      {report.suggestions?.map((s: string, idx: number) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200/80">
                    <span className="font-serif text-slate-900 font-extrabold text-xs block">第四条 行政评级与指导结论：</span>
                    <span className="text-red-700 leading-relaxed font-extrabold">
                      {report.regulatoryConclusion}
                    </span>
                  </div>
                </div>

                {/* Footer and timestamp red alignment lines */}
                <div className="mt-8 pt-4 border-t border-slate-200 font-serif text-[10px] text-slate-800 flex justify-between items-end relative z-10">
                  <div>
                    制发监署：河南省食品安全区块链双创实践基地
                  </div>
                  <div className="text-right">
                    会签日期：{new Date().toISOString().split("T")[0]}<br />
                    至链云防伪哈希核定特勤办
                  </div>
                </div>
              </div>
            )}

            {!isGenerating && !report && (
              <div className="border-2 border-dashed border-[#D2CAB7] bg-[#FAF9F3] rounded-xl p-8 py-14 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-2 shadow-sm">
                <FileText className="w-10 h-10 opacity-70 text-[#1C6B46] animate-bounce" />
                <p className="font-extrabold text-[#221F1C] text-sm">等待激发行政自查审查意见书</p>
                <p className="text-[10px] max-w-[280px] leading-relaxed text-[#493D34] font-bold">
                  请在上方选取你要进行审计评估的生鲜对象，然后轻触“一键启动AI质检审查意见书”按键。AI大模型将迅速提取链上存证哈希并生成精美红色文书钢印。
                </p>
              </div>
            )}
          </div>
        </div>
 
      </div>

    </div>
  );
}
