import React from "react";
import { TraceBlock } from "../types";
import { motion } from "motion/react";
import { Link2, ShieldCheck, Database, Server, Cpu, Layers } from "lucide-react";

interface BlockchainVisualizerProps {
  language?: "zh" | "en";
  blocks: TraceBlock[];
  selectedBlockIndex: number | null;
  onSelectBlock: (index: number) => void;
  isMiningBlock?: boolean;
}

export default function BlockchainVisualizer({
  language = "zh",
  blocks,
  selectedBlockIndex,
  onSelectBlock,
  isMiningBlock = false,
}: BlockchainVisualizerProps) {
  const selectedBlock = blocks.find((b) => b.index === selectedBlockIndex) || blocks[blocks.length - 1];

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-md relative overflow-hidden bg-dot-grid" id="blockchain-visualizer-container">
      {/* Decorative gradient glowing bar: ZhiZhen pastel gradient strip */}
      <div className="absolute top-0 left-0 right-0 h-[4px] rainbow-gradient-bar" />
      
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left column: Block tape flow scrollbar wrapper */}
        <div className="lg:w-7/12 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Layers className="text-[#1C6B46] w-5 h-5 animate-pulse" id="layers-icon" />
              <h3 className="text-base font-extrabold text-[#221F1C] font-display">
                {language === "zh" ? "至链 · 分布式可载账本" : "Zhilian Chain · Distributed Immutable Ledger"}
              </h3>
              <span className="ml-auto text-[10px] font-mono font-bold text-[#1C6B46] bg-[#1C6B46]/10 border border-[#1C6B46]/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1C6B46] animate-pulse" />
                {language === "zh" ? "可信溯源专网 V1.5" : "Durable Ledger Fabric Sandbox V1.5"}
              </span>
            </div>

            <p className="text-xs text-[#493D34] font-medium mb-5 leading-normal">
              {language === "zh"
                ? "依托联合双校科研开发出的“AI视觉自适应微观分割”特质指纹存证算法，针对地标生态农产品进行全闭环物防标记。在贴标节点，所有实物参数一经网签上链即不可撤销篡改。"
                : "Based on 'AI adaptive split-spectral micro-texture' anti-counterfeiting image signature algorithm developed by school double-creation center, providing tamper-proof tracing for premium crops."}
            </p>
          </div>

          {/* Interactive tape flow */}
          <div className="relative py-2 overflow-x-auto select-none scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
            <div className="flex items-center gap-4 min-w-[500px] py-1">
              {blocks.map((block, idx) => {
                const isSelected = selectedBlockIndex === block.index;
                const isFirst = idx === 0;

                return (
                  <React.Fragment key={block.index}>
                    {!isFirst && (
                      <div className="flex flex-col items-center justify-center">
                        <Link2 className="text-[#1C6B46]/40 h-4 w-4 shrink-0 -mx-1" />
                        <span className="text-[9px] font-mono text-[#1C6B46]/60 mt-0.5 font-bold">
                          LINK
                        </span>
                      </div>
                    )}

                    <motion.div
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelectBlock(block.index)}
                      className={`cursor-pointer p-3.5 rounded-xl border shrink-0 transition-all text-left w-44 ${
                        isSelected
                          ? "bg-[#1C6B46]/8 border-2 border-[#1C6B46] shadow-md ring-1 ring-[#1C6B46]/20 text-[#221F1C]"
                          : "bg-white border-[#EAE6D9] hover:border-[#1C6B46]/50 hover:bg-[#FAF9F3] text-[#493D34]"
                      }`}
                      id={`block-card-${block.index}`}
                    >
                      <div className="flex items-center justify-between pointer-events-none">
                        <span className={`text-[10px] font-mono font-extrabold ${isSelected ? 'text-[#1C6B46]' : 'text-[#493D34]'}`}>
                          # {block.index} {language === "zh" ? "[区块]" : "[Block]"}
                        </span>
                        <ShieldCheck
                          className={`w-4 h-4 ${
                            block.payload.inspectionPass ? "text-[#1C6B46]" : "text-[#E28714]"
                          }`}
                        />
                      </div>

                      <h4 className="text-xs font-extrabold text-[#221F1C] mt-2 truncate font-sans">
                        {block.productName}
                      </h4>

                      <div className="text-[10px] text-[#493D34] mt-1 font-mono truncate">
                        HASH: <span className="font-extrabold text-[#221F1C]">{block.hash.substring(0, 10)}</span>...
                      </div>

                      <div className={`mt-2 pt-2 border-t flex items-center justify-between text-[9px] font-mono ${isSelected ? 'border-[#1C6B46]/20' : 'border-[#EAE6D9]'} text-[#493D34]`}>
                        <span className="truncate max-w-[90px] font-extrabold" title={block.cooperative}>
                          {block.cooperative.substring(0, 5)}...
                        </span>
                        <span className="font-bold">{block.timestamp.split(" ")[1]?.substring(0, 5)}</span>
                      </div>
                    </motion.div>
                  </React.Fragment>
                );
              })}

              {/* Mining Mock Loader */}
              {isMiningBlock && (
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center">
                    <Link2 className="text-[#E28714] h-4 w-4 animate-pulse" />
                  </div>

                  <div className="p-3.5 rounded-xl border-2 border-dashed border-[#E28714] bg-white w-44 shrink-0 animate-pulse text-left shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-[#E28714] font-extrabold">
                        # {blocks.length ? blocks[blocks.length - 1].index + 1 : 100} {language === "zh" ? "[上链中]" : "[Mining]"}
                      </span>
                      <Server className="w-3.5 h-3.5 text-[#E28714] animate-spin" />
                    </div>
                    <div className="text-xs font-extrabold text-[#221F1C] mt-2 font-display">
                      {language === "zh" ? "微观提取并写入中..." : "Extracting micro-metrics..."}
                    </div>
                    <div className="text-[9px] font-mono text-[#493D34] mt-1 truncate">
                      MINING: SHA-256 Hashing
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Connected Nodes Dashboard Status Indicator */}
          <div className="mt-4 pt-3 border-t border-[#EAE6D9] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[10px] text-[#493D34] font-mono">
            <span className="text-xs font-display font-extrabold text-[#221F1C]">
              {language === "zh" ? "记账共识见证群：" : "Consensus Witness Nodes:"}
            </span>
            <span className="flex items-center gap-1 font-semibold text-[#1C6B46]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1C6B46] animate-pulse" />
              {language === "zh" ? "科创高校节点组" : "R&D Academics Group Node"}
            </span>
            <span className="flex items-center gap-1 font-semibold text-[#E28714]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E28714] animate-pulse" />
              {language === "zh" ? "地标农户合作社数据网关" : "Farmer Co-op Gateway Node"}
            </span>
            <span className="flex items-center gap-1 font-semibold text-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              {language === "zh" ? "生态安全行政监管连" : "Regulatory Authority Node"}
            </span>
          </div>
        </div>

        {/* Right column: Single selected block introspection card */}
        <div className="lg:w-5/12 bg-[#FAF9F3] border border-[#EAE6D9] rounded-xl p-5 shadow-inner" id="block-inspector-panel">
          {selectedBlock ? (
            <div className="flex flex-col h-full justify-between gap-4">
              <div>
                <dt className="flex items-center gap-2 mb-2">
                  <Database className="text-[#1C6B46] w-4 h-4" />
                  <span className="text-xs font-mono font-bold text-[#1C6B46] tracking-wider uppercase">
                    {language === "zh" 
                      ? `分布式块追踪元数据解析 · Block ${selectedBlock.index}`
                      : `Distributed Block Metadata Parse · Block ${selectedBlock.index}`}
                  </span>
                </dt>

                <h3 className="text-sm font-extrabold text-[#221F1C] mt-1 flex items-center gap-1.5 flex-wrap">
                  {selectedBlock.productName}
                  <span className="text-[11px] font-bold text-[#493D34]">({selectedBlock.cooperative})</span>
                </h3>

                <ul className="mt-3.5 space-y-1.5 text-xs">
                  <li className="flex justify-between items-start py-1 border-b border-[#EAE6D9]/60">
                    <span className="text-[#493D34] font-semibold shrink-0">
                      {language === "zh" ? "本区上链特征 HASH" : "Current Block HASH"}
                    </span>
                    <span className="text-[#221F1C] font-mono text-[10px] font-bold break-all text-right max-w-[200px]" id="current-block-hash">
                      {selectedBlock.hash}
                    </span>
                  </li>
                  <li className="flex justify-between items-start py-1 border-b border-[#EAE6D9]/60">
                    <span className="text-[#493D34] font-semibold shrink-0">
                      {language === "zh" ? "父级指向哈希 PREV" : "Preceding Parent HASH PREV"}
                    </span>
                    <span className="text-[#221F1C] font-mono text-[10px] font-bold break-all text-right max-w-[200px]" id="prev-block-hash">
                      {selectedBlock.previousHash}
                    </span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-[#EAE6D9]/60">
                    <span className="text-[#493D34] font-semibold">
                      {language === "zh" ? "广播区块时间 TIMESTAMP" : "Block Timestamp"}
                    </span>
                    <span className="text-[#221F1C] font-mono font-bold">{selectedBlock.timestamp}</span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-[#EAE6D9]/60">
                    <span className="text-[#493D34] font-semibold">
                      {language === "zh" ? "AI与指纹对比特征码 MATCH" : "AI Signature Match Status"}
                    </span>
                    <span className="text-[#1C6B46] font-extrabold flex items-center gap-1 bg-[#1C6B46]/10 px-1.5 py-0.5 rounded border border-[#1C6B46]/20">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {language === "zh" ? "特征高度契合 · 允许通关" : "Highly Synced · Veracity Confirmed"}
                    </span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-[#EAE6D9]/60">
                    <span className="text-[#493D34] font-semibold">
                      {language === "zh" ? "自主决策智能合约 STATUS" : "Smart Contract Flow STATUS"}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#1C6B46]/10 text-[#1C6B46] border border-[#1C6B46]/30 font-mono">
                      {selectedBlock.smartContractStatus === "合规" 
                        ? (language === "zh" ? "✓ 许可签贴防伪流转" : "✓ Approved: QR Seal Issuance")
                        : (language === "zh" ? "⚠ 锁定拦截溯源链断开" : "⚠ Intercepted: Token Locked")}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="bg-white p-3.5 rounded-lg border border-[#EAE6D9] shadow-sm">
                <h4 className="text-[10px] font-extrabold text-[#1C6B46] uppercase tracking-wider mb-1.5 flex items-center gap-1 font-mono">
                  <Cpu className="text-[#1C6B46] w-3.5 h-3.5" />
                  {language === "zh" ? "上链微观物防指纹 (Block Payload)" : "Secured Block Physical Payload"}
                </h4>
                <div className="space-y-2 text-xs text-[#221F1C] leading-normal font-sans">
                  <div>
                    <span className="text-[#493D34] text-[10px] block font-bold">
                      {language === "zh" ? "物候农技日志:" : "Harvest Crop Logs:"}
                    </span>
                    <span className="text-[#221F1C] font-medium">{selectedBlock.payload.harvestInfo}</span>
                  </div>
                  <div className="pt-2 border-t border-[#EAE6D9] grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[#493D34] text-[10px] block font-bold">
                        {language === "zh" ? "全程冷链温湿度:" : "Cold-chain Telemetry:"}
                      </span>
                      <span className="text-[#221F1C] font-semibold">{selectedBlock.payload.temperatureRecord}</span>
                    </div>
                    <div>
                      <span className="text-[#493D34] text-[10px] block font-bold">
                        {language === "zh" ? "区块广播签领人:" : "Block Signing Agent:"}
                      </span>
                      <span className="text-[#221F1C] font-semibold">{selectedBlock.payload.inspectorName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 h-full text-slate-500 text-xs gap-2">
              <Database className="w-8 h-8 opacity-40 text-[#1C6B46]" />
              {language === "zh" ? "点击侧边存证区块，分析深度防伪元数据" : "Select any block on the tape to audit micro-telemetry data."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
