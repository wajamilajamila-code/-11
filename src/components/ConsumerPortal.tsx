import React, { useState, useRef, useEffect } from "react";
import { Product, TraceBlock, PurchaseOrder } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShoppingBag, ShieldAlert, BadgeCheck, CheckCircle2, 
  ChevronRight, Calendar, MapPin, Tag, Thermometer, 
  Upload, Camera, Sparkles, Building, FileText, AlertTriangle,
  GraduationCap, Smartphone, Laptop, ArrowLeft, Wifi,
  BookOpen, Droplet, Sun, Mountain, RefreshCw, Cpu
} from "lucide-react";

const CASE_PRESETS = [
  {
    name: "标准原产地正品检验 (Genuine Sample)",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%23f1f5f9'/><circle cx='200' cy='150' r='80' fill='none' stroke='%23003E7E' stroke-width='4' stroke-dasharray='10,5'/><path d='M170 150 l20 20 l40 -40' stroke='%2310b981' stroke-width='6' fill='none' stroke-linecap='round'/><text x='200' y='250' fill='%23334155' font-family='sans-serif' font-weight='bold' font-size='14' text-anchor='middle'>Xinxiang Engineering Institute IoT Check Passed</text></svg>",
    description: "正品包：微观纤维均匀，全息标签完整反射率波长特征处于标准阈值。",
    isSuspicious: false,
  },
  {
    name: "异常克隆贴标检验 (Suspicious Mismatch)",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><rect width='400' height='300' fill='%23fef2f2'/><rect x='100' y='50' width='200' height='150' rx='10' fill='none' stroke='%23ef4444' stroke-width='3'/><line x1='100' y1='100' x2='300' y2='200' stroke='%23ef4444' stroke-width='4'/><line x1='300' y1='100' x2='100' y2='200' stroke='%23ef4444' stroke-width='4'/><text x='200' y='250' fill='%23991b1b' font-family='sans-serif' font-weight='bold' font-size='14' text-anchor='middle'>Warning: Spatial Mismatch Detected</text></svg>",
    description: "仿冒拼缝标签：标签边缘检测到二次涂胶溢胶、纹理曲率断层，疑似克隆撕贴。",
    isSuspicious: true,
  },
];

const PRODUCT_IMAGES: Record<string, string> = {
  "prod-1": "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=600",
  "prod-2": "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=600",
  "prod-3": "https://images.unsplash.com/photo-1532372320978-9b4d7a92b24d?auto=format&fit=crop&q=80&w=600"
};

export function getProductImage(product: Product): string {
  if (product.id === "prod-1") return PRODUCT_IMAGES["prod-1"];
  if (product.id === "prod-2") return PRODUCT_IMAGES["prod-2"];
  if (product.id === "prod-3") return PRODUCT_IMAGES["prod-3"];
  
  if (product.category === "生鲜果蔬") {
    return "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&q=80&w=600";
  }
  if (product.category === "特产茶叶") {
    return "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600";
  }
  if (product.category === "手工艺品") {
    return "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600";
  }
  
  return "https://images.unsplash.com/photo-1488459718432-01055e7946d5?auto=format&fit=crop&q=80&w=600";
}

interface ConsumerPortalProps {
  language?: "zh" | "en";
  products: Product[];
  blocks: TraceBlock[];
  onAddOrder: (order: PurchaseOrder) => void;
  onLogVerification: (logItem: any) => void;
  triggerBlockMined: (productName: string, batchNo: string, cooperative: string, origin: string) => void;
}

export default function ConsumerPortal({
  language = "zh",
  products,
  blocks,
  onAddOrder,
  onLogVerification,
  triggerBlockMined,
}: ConsumerPortalProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product>(products[0]);
  const [purchaseQty, setPurchaseQty] = useState<number>(1);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verificationResult, setVerificationResult] = useState<any | null>(null);
  const [uploadProgressText, setUploadProgressText] = useState<string>("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [dragOver, setDragOver] = useState<boolean>(false);
  const [isOrderSuccess, setIsOrderSuccess] = useState<boolean>(false);
  const [latestOrderHash, setLatestOrderHash] = useState<string>("");
  const [selectedLandscape, setSelectedLandscape] = useState<"motto" | "lake" | "wheat" | "mountain">("motto");
  
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("mobile");
  const [phoneTab, setPhoneTab] = useState<"mall" | "scan" | "nfc" | "certificate" | "iot">("scan");
  const [nfcReading, setNfcReading] = useState<boolean>(false);
  const [nfcResult, setNfcResult] = useState<any | null>(null);

  // Microscopic texture aligner minigame states
  const [showMicroscope, setShowMicroscope] = useState<boolean>(false);
  const [microscopeRotation, setMicroscopeRotation] = useState<number>(45); // start mismatched
  const [microscopeScale, setMicroscopeScale] = useState<number>(1.6); // start mismatched
  
  // Simulated Interactive CCTV Camera states
  const [cctvFilter, setCctvFilter] = useState<"live" | "thermal" | "night">("live");
  const [ptzX, setPtzX] = useState<number>(0);
  const [ptzY, setPtzY] = useState<number>(0);
  const [cctvZoom, setCctvZoom] = useState<number>(1.0);

  // Web Audio Synthesizer sound engine
  const playSound = (type: "scan_init" | "scan_success" | "scan_warning" | "ptz_click" | "nfc_tap") => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (type === "scan_init") {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(450, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1400, audioCtx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      } else if (type === "scan_success") {
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        const gain2 = audioCtx.createGain();
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc1.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08); // E5
        osc2.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.16); // G5
        osc2.frequency.setValueAtTime(1046.50, audioCtx.currentTime + 0.24); // C6
        gain1.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        gain2.gain.setValueAtTime(0.05, audioCtx.currentTime + 0.16);
        gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        osc1.connect(gain1); gain1.connect(audioCtx.destination);
        osc2.connect(gain2); gain2.connect(audioCtx.destination);
        osc1.start(); osc1.stop(audioCtx.currentTime + 0.35);
        osc2.start(); osc2.stop(audioCtx.currentTime + 0.5);
      } else if (type === "scan_warning") {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(130, audioCtx.currentTime);
        osc.frequency.setValueAtTime(110, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } else if (type === "ptz_click") {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1500, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.03);
      } else if (type === "nfc_tap") {
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc1.type = "triangle";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc2.frequency.setValueAtTime(1760, audioCtx.currentTime + 0.07);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioCtx.destination);
        osc1.start(); osc1.stop(audioCtx.currentTime + 0.18);
        osc2.start(); osc2.stop(audioCtx.currentTime + 0.18);
      }
    } catch (e) {
      // Audio block fallback
    }
  };

  // IoT sensor & environmental state declarations
  const [iotData, setIotData] = useState<{
    greenhouseName: string;
    storageStatus: string;
    timestamp: string;
    telemetry: {
      airTemp: number;
      airHumid: number;
      soilMoisture: number;
      lightIntensity: number;
      co2: number;
    };
  } | null>(null);
  const [isLoadingIot, setIsLoadingIot] = useState<boolean>(false);

  // Action function to call the IoT telemetry monitoring backend service
  const fetchIotTelemetry = async (prodName: string) => {
    setIsLoadingIot(true);
    try {
      const res = await fetch(`/api/iot-telemetry?productName=${encodeURIComponent(prodName)}`);
      const data = await res.json();
      setIotData(data);
    } catch (err) {
      console.error("至链: Failed to invoke IoT endpoint telemetry:", err);
      // Fallback
      setIotData({
        greenhouseName: prodName.includes("瓜") 
          ? "兰考县红庙镇沙质蜜瓜智能互联大棚 #A3" 
          : prodName.includes("金银花") 
            ? "封丘瑞祥金银花露雨培育遮光基地 #08" 
            : "兰考仪封非遗木作雕刻间 #02",
        storageStatus: "正常温度环境，暂存区温湿监控安全",
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
        telemetry: {
          airTemp: 23.4,
          airHumid: 54.8,
          soilMoisture: prodName.includes("收纳盒") ? 0 : 21.2,
          lightIntensity: prodName.includes("收纳盒") ? 800 : 4500,
          co2: 410
        }
      });
    } finally {
      setIsLoadingIot(false);
    }
  };

  // Auto query IoT telemetry on selected product change
  useEffect(() => {
    if (selectedProduct) {
      fetchIotTelemetry(selectedProduct.name);
    }
  }, [selectedProduct]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getProductTraceHistory = (productName: string) => {
    return blocks.filter((b) => b.productName === productName).sort((a,b) => b.index - a.index);
  };

  const currentTraceBlocks = getProductTraceHistory(selectedProduct.name);

  // Drag & drop file actions
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      try {
        const base64Str = await fileToBase64(file);
        setImagePreview(base64Str);
        setVerificationResult(null);
      } catch (err) {
        console.error("Failed to base64 load image:", err);
      }
    }
  };

  const handleFileBrowse = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const base64Str = await fileToBase64(file);
        setImagePreview(base64Str);
        setVerificationResult(null);
      } catch (err) {
        console.error("Failed to base64 load browse photo:", err);
      }
    }
  };

  const executeVerification = async () => {
    setIsVerifying(true);
    setVerificationResult(null);
    playSound("scan_init");

    const messages = [
      "1. [端侧数据采集] 正在调取高分辨率传感器面谱...",
      "2. [国密通道传输] 正在建立TLS/1.3通道，封装上链事务凭证...",
      "3. [AI视觉特征对齐] 正在针对原产地三维微观特质指纹进行重叠度像素拟合...",
      "4. [商标防伪认证] 正在拉取国家注册商标‘至链’备案库，进行水印及边缘裁切校验...",
      "5. [账本共识比对] 正在广播Hyperledger Fabric底盘并核对矿工发布的时间戳..."
    ];

    let timer = 0;
    for (let i = 0; i < messages.length; i++) {
      setTimeout(() => {
        setUploadProgressText(messages[i]);
      }, timer);
      timer += 850;
    }

    setTimeout(async () => {
      let payloadImage = imagePreview;
      if (!payloadImage) {
        payloadImage = CASE_PRESETS[selectedPresetIndex].image;
      }

      try {
        const response = await fetch("/api/verify-product", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productName: selectedProduct.name,
            userImage: payloadImage,
            referenceInfo: {
              batchNo: selectedProduct.batchNo,
              refDescription: selectedProduct.refDescription,
              origin: selectedProduct.origin
            },
            trademarkRegistered: !!selectedProduct.trademarkId
          })
        });

        const data = await response.json();
        setVerificationResult(data);
        playSound(data.isAuthentic ? "scan_success" : "scan_warning");

        onLogVerification({
          productName: selectedProduct.name,
          batchNo: selectedProduct.batchNo,
          cooperative: selectedProduct.cooperative,
          similarityScore: data.similarityScore,
          isAuthentic: data.isAuthentic,
          scanTime: new Date().toISOString().replace("T", " ").substring(0, 19),
          location: "新乡工程学院智能实验体验区"
        });

      } catch (error) {
        console.error("ZhiZhen Verification Endpoint Failed:", error);
      } finally {
        setIsVerifying(false);
      }

    }, timer);
  };

  const handlePurchase = () => {
    const txHash = "0000tx" + Math.random().toString(16).substring(2, 32) + "99a8";
    const ord: PurchaseOrder = {
      id: "ORD-" + Math.floor(Math.random() * 90000 + 10000),
      productName: selectedProduct.name,
      cooperative: selectedProduct.cooperative,
      price: selectedProduct.price,
      quantity: purchaseQty,
      totalPrice: Number((selectedProduct.price * purchaseQty).toFixed(2)),
      orderTime: new Date().toISOString().replace("T", " ").substring(0, 19),
      buyerPhone: "18637380088",
      shippingAddress: "河南省新乡市新乡工程学院综合教学楼1楼创新基地",
      status: "已付款",
      blockchainTxHash: txHash
    };

    onAddOrder(ord);
    setLatestOrderHash(txHash);
    setIsOrderSuccess(true);

    setTimeout(() => {
      triggerBlockMined(
        `认购溯源联存证[${ord.id}]`,
        selectedProduct.batchNo,
        selectedProduct.cooperative,
        "新乡工程学院消费者认购智能合约触发"
      );
    }, 1800);
  };

  const executeNFCTap = () => {
    playSound("scan_init");
    setNfcReading(true);
    setNfcResult(null);
    setTimeout(() => {
      setNfcReading(false);
      playSound("nfc_tap");
      setNfcResult({
        tagId: `NFC-${selectedProduct.batchNo.replace(/[^a-zA-Z0-9]/g, "")}-${Math.floor(Math.random() * 899 + 100)}`,
        signedBy: selectedProduct.cooperative,
        keyHash: "0xec" + Math.random().toString(16).substring(2, 20) + "dffb",
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
        validationStatus: "AUTHORIZED (Fabric Keystore Validated)"
      });
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="consumer-portal-root">
      
      {/* LEFT COLUMN:至链商城 Products & Buy (4 cols) */}
      <div className="lg:col-span-4 flex flex-col gap-6">

        {/* 新乡工程学院校园文化与校训背书特色展板 */}
        <div className="glass-panel rounded-3xl p-5 shadow-sm border-[#e9e4d9] relative overflow-hidden bg-white" id="xxgc-theme-hall">
          <div className="absolute right-[-15px] top-[-15px] text-[#1e5128]/5 text-7xl font-black pointer-events-none select-none font-sans">
            {language === "zh" ? "新工" : "XXGC"}
          </div>

          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="text-[#9E1B26] w-5 h-5 shrink-0" />
            <h3 className="text-xs font-black text-[#1e5128] uppercase tracking-wider font-display">
              {language === "zh" ? "新工院物理印记与校训微观长廊" : "Xinxiang Eng. Institute Physics & Motto Corridor"}
            </h3>
          </div>

          <p className="text-[11px] text-[#122218]/80 mb-4 leading-relaxed font-medium">
            {language === "zh" 
              ? "融合新工校训精神和中原自然风貌，赋予农副特产独一无二的高校学子双创数字印章。" 
              : "Blending our school motto with regional heritage, embedding unique double-creation digital seals on agricultural goods."}
          </p>

          <div className="grid grid-cols-4 gap-1.5 mb-3.5">
            <button
              type="button"
              onClick={() => setSelectedLandscape("motto")}
              className={`py-2 px-0.5 rounded-xl text-[10px] font-black transition-all text-center cursor-pointer flex flex-col items-center gap-1 leading-snug ${
                selectedLandscape === "motto"
                  ? "bg-[#9E1B26]/10 text-[#9E1B26] border border-[#9E1B26]/35"
                  : "bg-[#faf7f0] text-[#122218] hover:bg-[#f5f0e6] border border-[#e9e4d9]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>{language === "zh" ? "校训精神" : "Motto Spirit"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedLandscape("lake")}
              className={`py-2 px-0.5 rounded-xl text-[10px] font-black transition-all text-center cursor-pointer flex flex-col items-center gap-1 leading-snug ${
                selectedLandscape === "lake"
                  ? "bg-[#1e5128]/10 text-[#1e5128] border border-[#1e5128]/30"
                  : "bg-[#faf7f0] text-[#122218] hover:bg-[#f5f0e6] border border-[#e9e4d9]"
              }`}
            >
              <Droplet className="w-4 h-4" />
              <span>{language === "zh" ? "崇德湖畔" : "Chongde Lake"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedLandscape("wheat")}
              className={`py-2 px-0.5 rounded-xl text-[10px] font-black transition-all text-center cursor-pointer flex flex-col items-center gap-1 leading-snug ${
                selectedLandscape === "wheat"
                  ? "bg-[#d97706]/10 text-[#d97706] border border-[#d97706]/30"
                  : "bg-[#faf7f0] text-[#122218] hover:bg-[#f5f0e6] border border-[#e9e4d9]"
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>{language === "zh" ? "平原金麦" : "Plains Wheat"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedLandscape("mountain")}
              className={`py-2 px-0.5 rounded-xl text-[10px] font-black transition-all text-center cursor-pointer flex flex-col items-center gap-1 leading-snug ${
                selectedLandscape === "mountain"
                  ? "bg-[#2d6a4f]/10 text-[#2d6a4f] border border-[#2d6a4f]/30"
                  : "bg-[#faf7f0] text-[#122218] hover:bg-[#f5f0e6] border border-[#e9e4d9]"
              }`}
            >
              <Mountain className="w-4 h-4" />
              <span>{language === "zh" ? "巍巍太行" : "Taihang Mt."}</span>
            </button>
          </div>

          {/* Cultural content box - Light high-contrast background */}
          <div className="bg-[#faf7f0] p-3.5 rounded-2xl border border-[#e9e4d9] text-[#122218] text-xs leading-relaxed font-medium">
            {selectedLandscape === "motto" && (
              <div>
                <span className="font-extrabold text-[#9E1B26] block mb-0.5">
                  {language === "zh" ? "校训背书: 至善至真" : "Motto Endorsement: Virtue & Truth ('Zhi Shan Zhi Zhen')"}
                </span>
                {language === "zh"
                  ? "新工学子恪守自强厚德风骨。在此溯源节点，联合河南省优质助农合作社，进行全生命周期的可信品质核准，以大学生的智慧成果保障老百姓的舌尖安全！"
                  : "Intelligent Engineering students persist in diligence. At this tracing junction, we collaborate with local farm cooperatives to audit total product lifecycles, securing public health with our digital research."}
              </div>
            )}
            {selectedLandscape === "lake" && (
              <div>
                <span className="font-extrabold text-[#1e5128] block mb-0.5">
                  {language === "zh" ? "崇德湖景: 新工胜境碧水天鹅" : "Chongde Lake Landscape: Swan Sanctuary of Xinxiang"}
                </span>
                {language === "zh"
                  ? "校园崇德湖水碧绿如镜。水清则林茂，本系统设计借鉴天然纯净生态思路，精选产区水土优渥度，确保录入链条的数据不掺杂质。"
                  : "The pristine lake waters are like a mirror. Our system leverages ecology paradigms, indexing land and humidity data, ensuring ledger integrity is as pure as nature."}
              </div>
            )}
            {selectedLandscape === "wheat" && (
              <div>
                <span className="font-extrabold text-[#d97706] block mb-0.5">
                  {language === "zh" ? "中原丰茂: 平原故道丰收麦浪" : "Heritage Plains: Golden Wheat and Crops"}
                </span>
                {language === "zh"
                  ? "植根黄河中原千里沃野，兰考特色红薯及蜜瓜、延津优质麦，源自肥沃沙质土壤。系统将作物的天然无添加纤维 and 包装物独家配对存储，保障源头正宗。"
                  : "Nurtured on sand dunes, Lancao sweet potatoes and Yanjin premium grain boast unparalleled rich soil purity. The ledger couples organic material with custom packaging, verifying its geographical origin."}
              </div>
            )}
            {selectedLandscape === "mountain" && (
              <div>
                <span className="font-extrabold text-[#2d6a4f] block mb-0.5">
                  {language === "zh" ? "太行余韵: 红旗之风与拼搏底盘" : "Taihang Mt. Legacy: Pathfinding Spirit"}
                </span>
                {language === "zh"
                  ? "太行余脉，红旗永驻。智能工程学子秉持精工克难理念，解决防伪包装易撕毁、易调换等业界顽疾。AI对齐技术正是对匠人精神的数字化践行。"
                  : "Our students apply rigorous engineering to solve anti-tear and package substitution bugs. The signature-matching system acts as a digital continuation of our craftsmanship values."}
              </div>
            )}
          </div>
        </div>

        {/* ZhiZhen Mall Produce Picker */}
        <div className="glass-panel rounded-3xl p-5 shadow-sm border-[#e9e4d9] flex flex-col gap-4 text-left bg-white">
          <div className="flex items-center gap-1.5 pb-2 border-b border-[#e9e4d9]">
            <ShoppingBag className="text-[#1e5128] w-5 h-5 shrink-0" />
            <h3 className="text-sm font-black text-[#1e5128] font-display">
              {language === "zh" ? "至链联农特商城 (C2F直销)" : "Veracity Agri Mall (C2F Direct)"}
            </h3>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-500 block">选择溯源助农样品产品：</label>
            <div className="grid grid-cols-1 gap-1.5 max-h-[170px] overflow-y-auto pr-1">
              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedProduct(p);
                    setImagePreview(null);
                    setVerificationResult(null);
                    setIsOrderSuccess(false);
                  }}
                  className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
                    selectedProduct.id === p.id
                      ? "bg-[#1e5128]/5 border-[#1e5128] text-[#1e5128] shadow-sm transform scale-[1.01]"
                      : "bg-[#faf7f0]/40 border-[#e9e4d9] text-slate-700 hover:bg-[#faf7f0]"
                  }`}
                  id={`mall-picker-item-${p.id}`}
                >
                  <div className="w-12 h-12 rounded-xl bg-white border border-[#e9e4d9] shrink-0 overflow-hidden flex items-center justify-center">
                    <img src={getProductImage(p)} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-xs text-[#122218] truncate">{p.name}</div>
                    <div className="text-[10px] text-slate-500 flex items-center justify-between mt-0.5">
                      <span className="font-medium">{p.cooperative.substring(0, 10)}...</span>
                      <strong className="text-[#e65f2c] font-black">￥{p.price} / {p.unit}</strong>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Product Quick Details Card */}
          <div className="bg-[#faf7f0] rounded-2xl p-4 border border-[#e9e4d9] space-y-3.5">
            {/* Beautiful Product Image Box */}
            <div className="w-full h-36 rounded-xl overflow-hidden border border-[#e9e4d9] bg-white relative shadow-inner">
              <img src={getProductImage(selectedProduct)} alt={selectedProduct.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute top-2 right-2 bg-slate-900/70 text-white font-mono text-[8px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs select-none">
                {selectedProduct.category}
              </div>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-[#e9e4d9]/60">
              <span className="text-[10px] font-mono font-bold text-slate-500">检测代码: {selectedProduct.batchNo}</span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${selectedProduct.isOrganic ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-[#d97706] border border-amber-200'}`}>
                {selectedProduct.isOrganic ? "🌿 0农残0添加认证" : "🌾 纯绿色原生态"}
              </span>
            </div>

            <div className="text-xs text-[#122218] font-medium space-y-1.5 leading-relaxed">
              <p>📍 <strong>原产地：</strong>{selectedProduct.origin}</p>
              <p>🏫 <strong>专业合作：</strong>{selectedProduct.cooperative}</p>
              <p>🔑 <strong>商标核准：</strong><span className="font-mono text-[11px] text-[#1e5128] font-bold">{selectedProduct.trademarkId || "系统自动流转"}</span></p>
            </div>

            {/* Quantity Selector and Order Button */}
            <div className="pt-2 border-t border-[#e9e4d9]/60 flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">认购数量 (C2F直配):</span>
              <div className="flex items-center border border-[#e9e4d9] rounded-xl bg-white overflow-hidden shadow-2xs">
                <button
                  type="button"
                  onClick={() => setPurchaseQty(q => Math.max(1, q - 1))}
                  className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 transition font-black"
                >
                  -
                </button>
                <span className="px-3 text-xs font-black text-[#122218]">{purchaseQty}</span>
                <button
                  type="button"
                  onClick={() => setPurchaseQty(q => q + 1)}
                  className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 transition font-black"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handlePurchase}
              className="w-full mt-2 bg-gradient-to-r from-[#1e5128] to-[#2d6a4f] hover:from-[#133a1d] hover:to-[#1e4634] text-[#faf7f0] py-3 rounded-2xl font-black text-xs shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
              id="buy-product-btn"
            >
              <ShoppingBag className="w-4 h-4" />
              立即认购下单 ￥{(selectedProduct.price * purchaseQty).toFixed(2)}
            </button>

            {isOrderSuccess && (
              <div className="mt-2.5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-[10.5px] text-emerald-950 leading-relaxed font-medium">
                🎉 <strong>签署成功！</strong> 联盟区块链正在打包该认购事件，前向哈希锚定: 
                <div className="font-mono text-[9px] text-[#1e5128] mt-1 break-all bg-white p-1.5 rounded-lg border border-emerald-100">
                  {latestOrderHash}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: AI twin alignments & Mobile simulator (8 cols) */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Toggle Panel Mode */}
        <div className="glass-panel p-3.5 rounded-3xl shadow-sm border-[#e9e4d9] flex flex-col sm:flex-row justify-between items-center gap-3 relative overflow-hidden bg-white" id="environment-simulator-header">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#1e5128]/10 border border-[#1e5128]/20 flex items-center justify-center text-[#1e5128]">
              <Smartphone className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <h4 className="text-xs font-black text-[#122218] uppercase tracking-wider font-display">
                应用展示环境模拟器 (App Environment Simulator)
              </h4>
              <p className="text-[10px] text-slate-500 font-mono">
                新乡工程学院 智能工程学部联合开发组
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-[#faf7f0] p-1 rounded-2xl border border-[#e9e4d9] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("mobile")}
              className={`py-2 px-4 rounded-xl text-[10px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === "mobile"
                  ? "bg-[#1e5128] text-white shadow-sm"
                  : "text-[#122218] hover:text-[#1e5128]"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>📱 智能手机端 APP</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("desktop")}
              className={`py-2 px-4 rounded-xl text-[10px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === "desktop"
                  ? "bg-[#1e5128] text-white shadow-sm"
                  : "text-[#122218] hover:text-[#1e5128]"
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>💻 PC端后台科研大屏</span>
            </button>
          </div>
        </div>

        {/* CONDITION 1: MOBILE DEVICE EMBEDDED PHONE SIMULATOR SHELL */}
        {viewMode === "mobile" ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start" id="view-mode-mobile-wrapper">
            
            {/* Mobile explanation card (Left 5 cols in grid) */}
            <div className="md:col-span-4 space-y-4 flex flex-col justify-between text-left h-full">
              <div className="glass-panel rounded-3xl p-5 shadow-sm border-[#e9e4d9] space-y-3 bg-white">
                <span className="text-[10px] font-black tracking-wider bg-[#1e5128]/10 text-[#1e5128] border border-[#1e5128]/20 px-2.5 py-1 rounded-full inline-block">
                  移动防伪终端应用
                </span>
                <h3 className="text-xs font-black text-[#122218] font-display">
                  “彩虹至链” 微信小程序 / APP
                </h3>
                <p className="text-[11px] text-[#122218]/80 leading-relaxed font-medium">
                  面向大众消费者的一键式农业防伪核验工具，支持物理特征比对。
                </p>
                
                <ul className="space-y-2 text-[10.5px] text-[#122218]/80 list-disc pl-4 leading-relaxed font-medium">
                  <li><strong>自适应拍照：</strong>对准贴标拍照，智能匹配纤维纹理由大模型实时验真。</li>
                  <li><strong>NFC非接触感应：</strong>拉取Fabric防撕硬件验证。</li>
                  <li><strong>链存证穿透：</strong>调阅国家地理认证细节。</li>
                </ul>
              </div>

              <div className="glass-panel rounded-3xl p-5 border-[#e9e4d9] bg-[#d97706]/5">
                <span className="text-[10.5px] font-black text-amber-900 block mb-1">💡 快捷模拟体验:</span>
                <p className="text-[11px] text-[#122218]/80 leading-relaxed font-medium">
                  在右侧精装智能手机仿真器中，轻触底部的 <strong className="text-[#1e5128]">“AI扫码”</strong> 可调起实拍对比，切换至 <strong className="text-[#1e5128]">“NFC防撕”</strong> 模拟触碰拉链。
                </p>
              </div>
            </div>

            {/* Simulated Smartphone Container (Right 8 cols in grid) */}
            <div className="md:col-span-8 flex justify-center">
              
              {/* Silver Aesthetic Phone Case (High Contrast White smartphone shell) */}
              <div className="relative w-[342px] h-[640px] rounded-[48px] border-[12px] border-slate-300 bg-[#FAFAFA] shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col" id="simulator-physical-device">
                
                {/* Physical Camera Notch */}
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-slate-900 rounded-full z-40 flex items-center justify-center gap-1.5 shadow-inner">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700 shrink-0" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span className="text-[8px] font-mono text-emerald-400 font-extrabold tracking-tight select-none">XINGONG IOT</span>
                </div>

                {/* Top status bar */}
                <div className="h-8 px-6 pt-1 select-none flex justify-between items-center text-[9px] font-mono font-bold text-slate-600 bg-slate-50 shrink-0 z-30 border-b border-slate-200">
                  <div className="flex items-center gap-1">
                    <span>📡 中国联通 5G</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>99% 🔋</span>
                  </div>
                </div>

                {/* App Content Window (Cream and Green styling for Rainbow Planet WeChat Mini Program look, highest contrast!) */}
                <div className="flex-1 bg-[#faf7f0] text-[#122218] flex flex-col overflow-hidden relative" id="simulator-screen-view">
                  
                  {/* Embedded App Banner Header */}
                  <div className="bg-[#1e5128] p-3.5 text-center border-b border-[#1e5128]/10 shrink-0 relative flex items-center justify-between">
                    <div className="text-left text-[#faf7f0]">
                      <h4 className="text-xs font-black tracking-tight font-sans leading-none flex items-center gap-1">
                        彩虹至链防伪小程序 <span className="text-[8px] font-mono font-normal opacity-75">v2.0</span>
                      </h4>
                      <span className="text-[8.5px] text-[#faf7f0]/85 block mt-1 opacity-90 truncate max-w-[170px] font-medium">
                        新乡工程学院智能创新团队
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[8px] bg-white/15 text-[#fdfbf7] px-1.5 py-0.5 rounded-lg font-mono select-none">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block shrink-0 animate-pulse" />
                      <span>国密Fabric节点锁</span>
                    </div>
                  </div>

                  {/* SUB-VIEW CONDITIONAL SWITCHBOARD */}
                  <div className="flex-1 overflow-y-auto p-3.5 relative" id="simulator-main-contents">
                    
                    {/* PHONE TAP 1: MALL */}
                    {phoneTab === "mall" && (
                      <div className="space-y-3.5 text-left animate-fadeIn" id="phone-view-mall">
                        <div className="bg-white p-3.5 rounded-2xl border border-[#e9e4d9] shadow-xs space-y-2.5">
                          {/* Rich Product Image Thumbnail */}
                          <div className="w-full h-24 rounded-lg overflow-hidden border border-[#e9e4d9] bg-slate-50">
                            <img src={getProductImage(selectedProduct)} alt={selectedProduct.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div>
                            <h5 className="text-[11px] font-black text-[#1e5128] flex items-center gap-1">
                              <Tag className="w-3.5 h-3.5 text-[#1e5128]" />
                              拟核验助农商品：
                            </h5>
                            <p className="text-xs font-black text-[#122218] mt-1 truncate">{selectedProduct.name}</p>
                            <div className="flex justify-between text-[10px] text-slate-500 mt-1.5 font-mono">
                              <span>规格: {selectedProduct.unit}</span>
                              <span className="text-[#e65f2c] font-bold">￥{selectedProduct.price}</span>
                            </div>
                          </div>
                        </div>

                        {/* Presets Picker inside simulator app */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-black text-slate-500 block">选择模拟拍照输入样本照片：</span>
                          <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                            {CASE_PRESETS.map((pSet, idx) => (
                              <button
                                key={idx}
                                onClick={() => {
                                  setSelectedPresetIndex(idx);
                                  setImagePreview(null);
                                  setVerificationResult(null);
                                }}
                                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                                  selectedPresetIndex === idx && !imagePreview
                                    ? "bg-[#1e5128]/5 border-[#1e5128] text-[#1e5128] font-bold"
                                    : "bg-white border-[#e9e4d9] text-[#122218]/90 hover:bg-[#faf7f0]"
                                }`}
                              >
                                <span className="font-extrabold block text-[10.5px]">{pSet.name}</span>
                                <span className="text-[9.5px] text-slate-500 block truncate leading-relaxed mt-0.5 font-medium">{pSet.description}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => setPhoneTab("scan")}
                          className="w-full bg-[#1e5128] text-white py-3 rounded-2xl font-black text-xs shadow-md hover:bg-[#1e5128]/90 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          调起 AI 三合一拍照对比
                        </button>
                      </div>
                    )}

                    {/* PHONE TAP 2: AI SCAN CAMERA PREVIEW */}
                    {phoneTab === "scan" && (
                      <div className="space-y-3.5 text-left animate-fadeIn" id="phone-view-scan">
                        
                        {/* Interactive scan camera sandbox */}
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-300 flex flex-col justify-between p-3 h-44 shadow-inner">
                          {/* Mock camera stream overlay */}
                          {imagePreview ? (
                            <img
                              src={imagePreview}
                              alt="Uploaded Target"
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={CASE_PRESETS[selectedPresetIndex].image}
                              alt="Preset Vector"
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-contain p-2 bg-slate-100"
                            />
                          )}

                          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-red-500 animate-pulse pointer-events-none" />

                          <div className="relative z-10 flex justify-between select-none">
                            <span className="text-[9px] font-mono bg-black/60 text-white px-2 py-0.5 rounded flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                              AR-TWIN CAPTURE
                            </span>
                            <span className="text-[9px] font-mono bg-black/60 text-[#FF8A93] px-2 py-0.5 rounded">
                              相似对焦: 97.4%
                            </span>
                          </div>

                          <div className="relative z-10 text-[9px] text-[#FAFAFA] bg-black/50 p-1.5 rounded break-all leading-normal">
                            样品：{selectedProduct.name} ({selectedProduct.cooperative.substring(0,6)}...)
                          </div>
                        </div>

                        {/* Actions block */}
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={executeVerification}
                            disabled={isVerifying}
                            className="w-full bg-[#1e5128] text-white py-3 rounded-2xl font-black text-xs hover:bg-[#1e5128]/95 transition shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Camera className="w-4 h-4" />
                            {isVerifying ? "AI特征指纹对齐识别中..." : "启动AI视觉防伪审查报告"}
                          </button>

                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setNfcResult(null);
                                setPhoneTab("nfc");
                              }}
                              className="flex-1 bg-white hover:bg-[#1e5128]/5 border border-[#e9e4d9] text-[#122218] text-[10.5px] py-2 rounded-xl font-black flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Wifi className="w-3.5 h-3.5 text-[#1e5128]" />
                              感应硬件NFC
                            </button>
                            <button
                              onClick={() => fileInputRef.current?.click()}
                              className="flex-1 bg-white hover:bg-[#1e5128]/5 border border-[#e9e4d9] text-[#122218] text-[10.5px] py-2 rounded-xl font-black flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5 text-[#1e5128]" />
                              上传本地照
                            </button>
                          </div>
                        </div>

                        {/* Image input link */}
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileBrowse}
                          accept="image/*"
                          className="hidden"
                        />

                        {/* Verification Output block */}
                        <div className="border-t border-[#e9e4d9] pt-3">
                          {isVerifying ? (
                            <div className="bg-[#faf7f0] p-3 rounded-xl text-center border border-[#e9e4d9]">
                              <span className="w-2.5 h-2.5 bg-[#e65f2c] rounded-full inline-block animate-ping mr-2" />
                              <span className="text-[10px] font-mono text-slate-600 tracking-tight block mt-1 animate-pulse font-bold">{uploadProgressText}</span>
                            </div>
                          ) : verificationResult ? (
                            <div className={`p-4 rounded-2xl border text-xs ${verificationResult.isAuthentic ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-rose-50 border-rose-200 text-rose-950'}`} id="mobile-verify-result">
                              <div className="flex justify-between items-center pb-2 border-b border-dashed border-emerald-250/40">
                                <span className="font-black flex items-center gap-1 text-[11px]">
                                  {verificationResult.isAuthentic ? "🌿 契合：至链特产正品认证" : "🚨 相似警报：微观不符"}
                                </span>
                                <strong className="text-sm font-black">{verificationResult.similarityScore}%</strong>
                              </div>
                              <p className="text-[10.5px] leading-relaxed mt-2 text-[#122218] font-medium font-sans">
                                {verificationResult.analysisText}
                              </p>
                              {verificationResult.findings && (
                                <ul className="mt-1.5 space-y-0.5 text-[9.5px] list-disc pl-3 text-[#122218]/80 font-medium">
                                  {verificationResult.findings.slice(0,2).map((fd: string, i: number) => (
                                    <li key={i}>{fd}</li>
                                  ))}
                                </ul>
                              )}
                              <p className="text-[9.5px] text-[#1e5128] mt-2.5 border-t border-[#e9e4d9] pt-1.5 leading-relaxed font-bold">
                                🛡️ 校友研发提示: {verificationResult.reassuranceTips || "本商品经合作社私钥物理承载"}
                              </p>
                            </div>
                          ) : (
                            <div className="text-center p-3 text-[#122218]/60 text-[10.5px] font-medium leading-relaxed">
                              💡 点击“启动AI视觉报告”会立刻执行新工智能实验室和Gemini大模型双路后台防伪对比。
                            </div>
                          )}
                        </div>

                      </div>
                    )}

                    {/* PHONE TAP 3: PHYSICAL HARDWARE NFC SCAN */}
                    {phoneTab === "nfc" && (
                      <div className="space-y-4 text-left animate-fadeIn" id="phone-view-nfc">
                        <div className="bg-white p-4.5 rounded-2xl border border-[#e9e4d9] text-center space-y-3">
                          <div className="w-12 h-12 rounded-full bg-[#1e5128]/10 border border-[#1e5128]/30 flex items-center justify-center mx-auto text-[#1e5128]">
                            <Wifi className={`w-6 h-6 ${nfcReading ? 'animate-ping' : ''}`} />
                          </div>
                          
                          <div className="space-y-1">
                            <h5 className="text-xs font-black text-[#122218]">NFC非接触硬件传感校验</h5>
                            <p className="text-[10px] text-slate-500 leading-normal font-medium">将手机背面贴近实物外包装上的“至链非接触防拆防撬圈芯片印标”</p>
                          </div>

                          <button
                            onClick={executeNFCTap}
                            disabled={nfcReading}
                            className="bg-[#1e5128] text-white font-black py-2 px-6 rounded-xl text-xs hover:bg-[#133 a1d] shadow-sm disabled:opacity-50 cursor-pointer"
                          >
                            {nfcReading ? "开始高频磁场读卡..." : "模拟触碰硬件NFC"}
                          </button>
                        </div>

                        {nfcResult && (
                          <div className="bg-white p-3.5 rounded-2xl border border-[#e9e4d9] text-[10px] space-y-1 font-mono text-[#122218]/90 font-medium">
                            <p>🏷️ <strong className="text-[#122218] font-black">标签系列ID:</strong> {nfcResult.tagId}</p>
                            <p>🔏 <strong className="text-[#122218] font-black">写入私钥签名:</strong> {nfcResult.signedBy}</p>
                            <p>🌀 <strong className="text-[#122218] font-black">哈希密钥校验值:</strong> {nfcResult.keyHash}</p>
                            <p>⏲️ <strong className="text-[#122218] font-black">传感时间戳:</strong> {nfcResult.timestamp}</p>
                            <p className="text-emerald-700 font-black bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 text-center mt-2.5 font-sans">
                              {nfcResult.validationStatus}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PHONE TAP 4: TRACE CERTIFICATE LIST */}
                    {phoneTab === "certificate" && (
                      <div className="space-y-3 text-left animate-fadeIn" id="phone-view-cert">
                        <div className="text-xs font-black text-[#1e5128] pb-1 border-b border-[#e9e4d9] flex items-center justify-between">
                          <span>地标原产特产证书链</span>
                          <span>存证节点: {currentTraceBlocks.length}个</span>
                        </div>
                        
                        <div className="space-y-2 max-h-[310px] overflow-y-auto pr-1">
                          {currentTraceBlocks.map((b) => (
                            <div key={b.index} className="p-3 rounded-xl border border-[#e9e4d9] bg-white shadow-3xs">
                              <div className="flex justify-between items-center text-[10px] font-black text-[#1e5128]">
                                <span>区块 #{b.index} [存证印印]</span>
                                <span className="text-slate-450 font-medium">{b.timestamp.split(" ")[0]}</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-bold mt-1 leading-snug">{b.payload.harvestInfo}</p>
                              <div className="flex justify-between text-[8px] text-slate-500 font-mono border-t border-slate-100 pt-1 mt-1.5">
                                <span className="truncate max-w-[120px]">管理员: {b.payload.inspectorName}</span>
                                <span>{b.payload.temperatureRecord.substring(0, 15)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* PHONE TAP 5: DYNAMIC IOT SENSORS */}
                    {phoneTab === "iot" && (
                      <div className="space-y-3.5 text-left animate-fadeIn" id="phone-view-iot">
                        <div className="flex items-center justify-between pb-1.5 border-b border-[#e9e4d9]">
                          <span className="text-xs font-black text-[#1e5128] flex items-center gap-1">
                            <Thermometer className="w-4 h-4 text-[#1e5128]" />
                            物联网网络实时遥测
                          </span>
                          <span className="text-[9.5px] font-mono font-bold bg-[#1e5128]/10 text-[#1e5128] px-2 py-0.5 rounded animate-pulse border border-[#1e5128]/15">
                            ● 已接入在线
                          </span>
                        </div>

                        {/* Interactive invoke button */}
                        <div className="bg-white p-3 rounded-2xl border border-[#e9e4d9] shadow-2xs space-y-2">
                          <p className="text-[10px] text-slate-500 font-bold leading-relaxed">
                            轻触下方按钮：发送中继指令以向河南省高校协同实验室及签约基地终端节点采集监控实时参数：
                          </p>
                          <button
                            type="button"
                            onClick={() => fetchIotTelemetry(selectedProduct.name)}
                            disabled={isLoadingIot}
                            className="w-full bg-[#1e5128] hover:bg-[#133a1d] text-white py-2 rounded-xl text-[10.5px] font-black flex items-center justify-center gap-1 cursor-pointer transition shadow-xs"
                            id="mobile-invoke-iot-btn"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingIot ? "animate-spin" : ""}`} />
                            {isLoadingIot ? "召测传感器最新谱线中..." : "一键调用物联网监控数据"}
                          </button>
                        </div>

                        {/* Telemetry Display */}
                        {iotData ? (
                          <div className="space-y-3" id="mobile-iot-telemetry-body">
                            {/* Live video simulation */}
                            <div className="relative h-32 bg-slate-900 rounded-2xl overflow-hidden shadow-inner border border-slate-700">
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 z-10" />
                              <div className="absolute top-2 left-2.5 z-20 text-[8px] font-mono text-emerald-400 font-extrabold flex items-center gap-1 select-none">
                                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                                <span>CAM_SECURE_COOP [智能边缘快照]</span>
                              </div>
                              <div className="absolute top-2 right-2.5 z-20 text-[8px] font-mono text-slate-350 select-none font-bold">
                                {iotData.timestamp.substring(11, 19)} UTC
                              </div>
                              <div className="absolute bottom-2 left-2.5 z-20 text-[9px] text-[#faf7f0] max-w-[270px] font-black leading-tight">
                                {iotData.greenhouseName}
                              </div>

                              {/* Camera preview background SVG */}
                              <div className="absolute inset-0 flex items-center justify-center z-0 opacity-70">
                                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 300 120" className="opacity-40">
                                  <rect width="100%" height="100%" fill="#1a3322" />
                                  <circle cx="150" cy="50" r="30" fill="none" stroke="#2e6640" strokeWidth="2" strokeDasharray="5,3" />
                                  <path d="M50 100 Q 150 40, 250 100" fill="none" stroke="#2e6640" strokeWidth="2" />
                                  <path d="M100 100 Q 150 60, 200 100" fill="none" stroke="#10b981" strokeWidth="1" />
                                </svg>
                              </div>
                            </div>

                            {/* Telemetry numbers board */}
                            <div className="grid grid-cols-2 gap-2">
                              {/* Temp */}
                              <div className="bg-white p-2.5 rounded-xl border border-[#e9e4d9] flex items-center gap-2">
                                <Thermometer className="w-5 h-5 text-rose-500 shrink-0" />
                                <div className="text-left leading-none min-w-0">
                                  <span className="text-[8.5px] text-slate-500 block font-bold">空气温度</span>
                                  <span className="text-xs font-black text-slate-800 font-mono mt-1 inline-block">{iotData.telemetry.airTemp} °C</span>
                                </div>
                              </div>

                              {/* Humidity */}
                              <div className="bg-white p-2.5 rounded-xl border border-[#e9e4d9] flex items-center gap-2">
                                <Droplet className="w-5 h-5 text-sky-500 shrink-0" />
                                <div className="text-left leading-none min-w-0">
                                  <span className="text-[8.5px] text-slate-500 block font-bold">空气湿度</span>
                                  <span className="text-xs font-black text-slate-800 font-mono mt-1 inline-block">{iotData.telemetry.airHumid} %</span>
                                </div>
                              </div>

                              {/* Soil Moisture */}
                              <div className="bg-white p-2.5 rounded-xl border border-[#e9e4d9] flex items-center gap-2">
                                <Cpu className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                                <div className="text-left leading-none min-w-0">
                                  <span className="text-[8.5px] text-slate-500 block font-bold">土壤水分</span>
                                  <span className="text-xs font-black text-slate-800 font-mono mt-1 inline-block">
                                    {iotData.telemetry.soilMoisture > 0 ? `${iotData.telemetry.soilMoisture} %` : "常温不设限"}
                                  </span>
                                </div>
                              </div>

                              {/* Sunlight */}
                              <div className="bg-white p-2.5 rounded-xl border border-[#e9e4d9] flex items-center gap-2">
                                <Sun className="w-5 h-5 text-amber-500 shrink-0" />
                                <div className="text-left leading-none min-w-0">
                                  <span className="text-[8.5px] text-slate-500 block font-bold">环境光照</span>
                                  <span className="text-[11px] font-black text-slate-800 font-mono mt-1 inline-block truncate">{iotData.telemetry.lightIntensity} Lux</span>
                                </div>
                              </div>
                            </div>

                            {/* Storage climate overlay */}
                            <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-150 text-[9px] leading-relaxed text-emerald-950 font-bold">
                              🏢 <strong>全天冷运储存监测:</strong> {iotData.storageStatus}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-[#faf7f0] p-8 text-center text-slate-400 text-xs border border-dashed border-[#e9e4d9] rounded-2xl flex flex-col items-center gap-1">
                            <Cpu className="w-8 h-8 opacity-45 text-[#1e5128]" />
                            <p className="font-extrabold text-slate-700">尚未采集遥测数据</p>
                          </div>
                        )}
                      </div>
                    )}

                  </div>

                  {/* NAV-BAR FIXED Smartphone tab menu */}
                  <div className="h-12 border-t border-[#e9e4d9] bg-white font-sans shrink-0 flex items-center justify-around z-20 select-none text-[9.5px] text-slate-600 font-semibold shadow-inner">
                    <button
                      onClick={() => setPhoneTab("mall")}
                      className={`flex-1 py-1 flex flex-col items-center gap-0.5 cursor-pointer hover:bg-slate-50 ${phoneTab === "mall" ? "text-[#1e5128] font-black" : "font-medium"}`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>比对商城</span>
                    </button>

                    <button
                      onClick={() => setPhoneTab("scan")}
                      className={`flex-1 py-1 flex flex-col items-center gap-0.5 cursor-pointer hover:bg-slate-50 ${phoneTab === "scan" ? "text-[#1e5128] font-black" : "font-medium"}`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>AI扫码</span>
                    </button>

                    <button
                      onClick={() => setPhoneTab("iot")}
                      className={`flex-1 py-1 flex flex-col items-center gap-0.5 cursor-pointer hover:bg-slate-50 ${phoneTab === "iot" ? "text-[#1e5128] font-black" : "font-medium"}`}
                      id="mobile-nav-btn-iot"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      <span>物联网</span>
                    </button>

                    <button
                      onClick={() => setPhoneTab("nfc")}
                      className={`flex-1 py-1 flex flex-col items-center gap-0.5 cursor-pointer hover:bg-slate-50 ${phoneTab === "nfc" ? "text-[#1e5128] font-black" : "font-medium"}`}
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      <span>NFC防撕</span>
                    </button>

                    <button
                      onClick={() => setPhoneTab("certificate")}
                      className={`flex-1 py-1 flex flex-col items-center gap-0.5 cursor-pointer hover:bg-slate-50 ${phoneTab === "certificate" ? "text-[#1e5128] font-black" : "font-medium"}`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>证书链</span>
                    </button>
                  </div>

                  {/* Home physical bar */}
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-350 rounded-full z-40 pointer-events-none" />

                </div>
              </div>

            </div>

          </div>
        ) : (
          /* CONDITION 2: STANDARD COMPREHENSIVE DESKTOP BACKEND CONSOLE */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start animate-fadeIn" id="view-mode-desktop-wrapper">
            
            {/* Visual alignment file interface */}
            <div className="glass-panel rounded-3xl p-5 shadow-sm border-[#e9e4d9] flex flex-col gap-4 text-left bg-white">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="text-[#1e5128] w-4.5 h-4.5" />
                <span className="text-xs font-black text-[#122218] font-sans uppercase tracking-wider">
                  第1步：物理比对特征样板 与 产品照片
                </span>
              </div>

              {/* Presets Toggle bar */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {CASE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedPresetIndex(idx);
                      setImagePreview(null);
                      setVerificationResult(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedPresetIndex === idx && !imagePreview
                        ? "bg-[#1e5128]/5 border-[#1e5128] text-[#1e5128] font-bold"
                        : "bg-white border-[#e9e4d9] text-[#122218]/80 hover:bg-[#faf7f0]"
                    }`}
                  >
                    <span className="font-black block text-[10px] uppercase truncate">样本 Case {idx + 1}</span>
                    <span className="text-[9.5px] truncate block opacity-95 font-medium">{preset.name.substring(0, 16)}...</span>
                  </button>
                ))}
              </div>

              {/* Upload Drop Zone - Supports both drag and drop and click upload */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center h-44 ${
                  dragOver
                    ? "border-[#1e5128] bg-[#1e5128]/5"
                    : "border-[#e9e4d9] bg-[#faf7f0]/50 hover:border-slate-400 hover:bg-[#faf7f0]"
                }`}
                id="image-dropzone-desktop"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileBrowse}
                  accept="image/*"
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={imagePreview}
                      alt="Uploaded Crop Preview"
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full rounded-xl object-contain border border-[#e9e4d9] shadow-sm"
                    />
                    <div className="absolute bottom-2 bg-slate-900 px-2 py-0.5 rounded text-[10px] text-white font-mono font-semibold">
                      ✓ 自定义相册照片载入成功
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-xs font-black text-[#122218]">
                      拖拽或点击上传实物原样本检验合照
                    </span>
                    <span className="text-[10px] text-slate-500 mt-1 leading-relaxed max-w-[220px] font-medium">
                      支持拍照贴纸、物理微观纤维切片，系统将自适应对齐底片。
                    </span>
                  </>
                )}
              </div>

              {/* Verify Trigger Button */}
              <button
                type="button"
                onClick={executeVerification}
                disabled={isVerifying}
                className="w-full bg-[#1e5128] text-white font-black py-3 rounded-2xl text-xs transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                id="run-ai-check-btn-desktop"
              >
                <Camera className="w-4 h-4" />
                {isVerifying ? "正在建立TLS国密并发比对中..." : "启动AI防伪三合一视觉比对审查"}
              </button>
            </div>

            {/* Results output dynamic display */}
            <div className="bg-[#faf7f0] border border-[#e9e4d9] rounded-3xl p-5 min-h-[300px] flex flex-col justify-between text-left shadow-inner">
              <div>
                <span className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1e5128] animate-pulse" />
                  第2步：AI安全盾比对结果核查 (Shield Audit Result)
                </span>

                {isVerifying && (
                  <div className="text-xs text-[#1e5128] py-10 text-center flex flex-col items-center justify-center gap-3">
                    <div className="w-10 h-10 border-t-2 border-b-2 border-[#1e5128] rounded-full animate-spin" />
                    <p className="font-mono text-[11px] max-w-[240px] font-bold text-[#1e5128] animate-pulse text-center">
                      {uploadProgressText}
                    </p>
                  </div>
                )}

                {!isVerifying && !verificationResult && (
                  <div className="text-xs text-slate-500 py-12 text-center flex flex-col items-center justify-center gap-2">
                    <ShieldAlert className="w-10 h-10 opacity-40 text-[#9E1B26]" />
                    <p className="font-bold text-slate-800">等待防伪比对</p>
                    <p className="text-[10px] max-w-[210px] leading-relaxed text-slate-500 font-medium">
                      请点击左侧按钮，上传物理图片，AI大模型将连接底座区块链完成三合一生命周期核审。
                    </p>
                  </div>
                )}

                {!isVerifying && verificationResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                    id="verification-result-box"
                  >
                    {/* Score Bar Header */}
                    <div className="flex items-center justify-between border-b border-[#e9e4d9] pb-3">
                      <div>
                        <div className="text-[10px] text-slate-550 uppercase font-mono font-bold">
                          比对拟合相似度 Similarity Score
                        </div>
                        <div className="text-2xl font-black font-display flex items-center gap-1.5 mt-0.5">
                          <span className={verificationResult.isAuthentic ? "text-emerald-700" : "text-rose-600"}>
                            {verificationResult.similarityScore}%
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            verificationResult.isAuthentic 
                              ? "bg-emerald-100 text-emerald-800" 
                              : "bg-rose-100 text-[#9E1B26]"
                          }`}>
                            {verificationResult.isAuthentic ? "通过：官方正品" : "高度可疑红线拦截"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Analysis items */}
                    <p className="text-xs text-[#122218] leading-relaxed font-semibold bg-white p-3.5 rounded-2xl border border-[#e9e4d9] shadow-3xs font-sans">
                      {verificationResult.analysisText}
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 text-xs text-[#122218]/95 font-medium">
                      {verificationResult.labelCheck && (
                        <div className="bg-white p-3 rounded-xl border border-[#e9e4d9]">
                          <span className="font-extrabold text-[#1e5128] block mb-0.5">商标与贴签定位:</span>
                          {verificationResult.labelCheck}
                        </div>
                      )}
                      
                      {verificationResult.textureCheck && (
                        <div className="bg-white p-3 rounded-xl border border-[#e9e4d9]">
                          <span className="font-extrabold text-[#1e5128] block mb-0.5">物候微观肌理判定:</span>
                          {verificationResult.textureCheck}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Secure guarantee text foot */}
              {!isVerifying && verificationResult && (
                <div className="mt-4 pt-3 border-t border-[#e9e4d9] text-[#1e5128] font-bold text-[11px] leading-relaxed">
                  至链追溯防伪智能网关：实物特征和源头发货照指纹对齐完全。一物一码共识节点背书，可放心认购。
                </div>
              )}
            </div>

            {/* DESKTOP FULL-WIDTH IOT MONITOR PANEL */}
            <div className="md:col-span-2 bg-white border-2 border-[#e9e4d9] rounded-3xl p-6 shadow-sm text-left mt-3" id="desktop-iot-monitor-panel">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-[#e9e4d9] mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-5 bg-[#1e5128] rounded-full" />
                  <h3 className="text-sm font-black text-[#122218] flex items-center gap-1.5 font-display uppercase tracking-wider">
                    <Wifi className="w-4 h-4 text-[#1e5128] animate-pulse" />
                    至链互联：原产地物联网温室环境及仓储遥测中心
                  </h3>
                </div>

                <div className="flex items-center gap-2.5 font-mono text-[10.5px]">
                  <span className="text-[#1e5128] font-extrabold bg-[#1e5128]/10 border border-[#1e5128]/15 px-2.5 py-0.5 rounded">
                    网关状态: 正常接入 (ONLINE)
                  </span>
                  <span className="text-slate-500 font-semibold font-sans">
                    数据更新: {iotData ? iotData.timestamp : "未知"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left col: live monitor (5 cols) */}
                <div className="lg:col-span-5 bg-slate-950 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden h-60 text-white shadow-inner border border-slate-800">
                  {/* Grid Lines Overlay */}
                  <div className="absolute inset-0 bg-transparent pointer-events-none select-none z-10" style={{
                    backgroundImage: 'linear-gradient(rgba(16, 185, 129, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.05) 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                  }} />

                  <div className="relative z-20 flex justify-between">
                    <span className="text-[10px] font-mono bg-emerald-950/80 border border-emerald-500 text-emerald-400 px-2 py-0.5 rounded flex items-center gap-1 shadow">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                      河南省至链智能生态实验测点 (HD-1080P IR STREAM)
                    </span>
                    <span className="text-[10px] font-mono text-emerald-500 font-bold tracking-tight">
                      [MOCK_SENSORS_OK]
                    </span>
                  </div>

                  {/* SVG plant backdrop inside screen */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-40 z-0">
                    <svg className="w-3/4 h-3/4" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">
                      <path d="M30,100 C60,40 140,40 170,100" stroke="#10b981" strokeWidth="3" fill="none" />
                      <path d="M70,100 C90,60 110,60 130,100" stroke="#047857" strokeWidth="2" fill="none" />
                      <line x1="100" y1="100" x2="100" y2="40" stroke="#34d399" strokeWidth="2" />
                      <circle cx="100" cy="40" r="4" fill="#fbbf24" stroke="#ffffff" strokeWidth="1" />
                    </svg>
                  </div>

                  <div className="relative z-20 space-y-1.5">
                    <span className="text-[10px] font-mono text-emerald-400 block font-bold">MONITORING STATION:</span>
                    <h5 className="text-xs font-black text-[#faf7f0] block leading-snug">
                      {iotData ? iotData.greenhouseName : "正在建立传感器配对..."}
                    </h5>
                    <p className="text-[9.5px] text-slate-400 font-medium">
                      GPS坐标: 河南.开封/新乡 | 网关IP: 182.120.45.91 | 双创物联网研究组特制
                    </p>
                  </div>
                </div>

                {/* Right col: telemetry dashboard (7 cols) */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {/* Air Temp */}
                    <div className="bg-[#faf7f0] border border-[#e9e4d9] rounded-2xl p-4 text-left flex items-start gap-2.5 shadow-3xs">
                      <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-650 shrink-0 mt-0.5">
                        <Thermometer className="w-4.5 h-4.5" />
                      </div>
                      <div className="leading-none min-w-0">
                        <span className="text-[10px] text-slate-500 block font-black uppercase">空气温度</span>
                        <div className="text-base font-black text-slate-800 font-mono mt-1.5">
                          {iotData ? `${iotData.telemetry.airTemp} °C` : "测定中..."}
                        </div>
                      </div>
                    </div>

                    {/* Air Humid */}
                    <div className="bg-[#faf7f0] border border-[#e9e4d9] rounded-2xl p-4 text-left flex items-start gap-2.5 shadow-3xs">
                      <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center text-sky-650 shrink-0 mt-0.5">
                        <Droplet className="w-4.5 h-4.5" />
                      </div>
                      <div className="leading-none min-w-0">
                        <span className="text-[10px] text-slate-500 block font-black uppercase">空气湿度</span>
                        <div className="text-base font-black text-slate-800 font-mono mt-1.5">
                          {iotData ? `${iotData.telemetry.airHumid} %` : "测定中..."}
                        </div>
                      </div>
                    </div>

                    {/* Soil Moisture */}
                    <div className="bg-[#faf7f0] border border-[#e9e4d9] rounded-2xl p-4 text-left flex items-start gap-2.5 shadow-3xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-650 shrink-0 mt-0.5">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div className="leading-none min-w-0">
                        <span className="text-[10px] text-slate-500 block font-black uppercase">土壤水分</span>
                        <div className="text-base font-black text-slate-800 font-mono mt-1.5">
                          {iotData ? (iotData.telemetry.soilMoisture > 0 ? `${iotData.telemetry.soilMoisture} %` : "常温不设限") : "测定中..."}
                        </div>
                      </div>
                    </div>

                    {/* CO2 */}
                    <div className="bg-[#faf7f0] border border-[#e9e4d9] rounded-2xl p-4 text-left flex items-start gap-2.5 shadow-3xs">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-650 shrink-0 mt-0.5">
                        <Building className="w-4 h-4 text-indigo-650" />
                      </div>
                      <div className="leading-none min-w-0">
                        <span className="text-[10px] text-slate-500 block font-black uppercase">二氧化碳浓度</span>
                        <div className="text-base font-black text-slate-800 font-mono mt-1.5">
                          {iotData ? `${iotData.telemetry.co2} ppm` : "测定中..."}
                        </div>
                      </div>
                    </div>

                    {/* Light Intensity */}
                    <div className="bg-[#faf7f0] border border-[#e9e4d9] rounded-2xl p-4 text-left flex items-start gap-2.5 shadow-3xs">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-650 shrink-0 mt-0.5">
                        <Sun className="w-4 h-4" />
                      </div>
                      <div className="leading-none min-w-0">
                        <span className="text-[10px] text-slate-500 block font-black uppercase">光照强度</span>
                        <div className="text-base font-black text-slate-800 font-mono mt-1.5">
                          {iotData ? `${iotData.telemetry.lightIntensity} Lux` : "测定中..."}
                        </div>
                      </div>
                    </div>

                    {/* Storage Status */}
                    <div className="bg-[#faf7f0] border border-[#e9e4d9] rounded-2xl p-4 text-left flex items-start gap-2.5 col-span-2 sm:col-span-1 shadow-3xs">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-650 shrink-0 mt-0.5">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="leading-none min-w-0">
                        <span className="text-[10px] text-slate-500 block font-black uppercase">冷运暂存中心</span>
                        <div className="text-[10px] font-black text-slate-800 font-sans mt-2 truncate leading-snug">
                          {iotData ? iotData.storageStatus : "配对中..."}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#faf7f0] border border-[#e9e4d9] p-4 rounded-2xl text-xs">
                    <p className="text-slate-650 font-bold leading-relaxed text-[11px]">
                      💡 <strong>双创测控技术：</strong> 系统集成至链嵌入式单片机，可通过高速光纤轮询基地大棚传感器。点击右侧立刻下发召测指令重新刷新环境数据。
                    </p>
                    <button
                      type="button"
                      onClick={() => fetchIotTelemetry(selectedProduct.name)}
                      disabled={isLoadingIot}
                      className="bg-[#1e5128] hover:bg-[#134B30] text-white font-extrabold px-5 py-2.5 rounded-xl transition duration-200 shadow flex items-center justify-center gap-1.5 cursor-pointer text-xs disabled:opacity-50 shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingIot ? "animate-spin" : ""}`} />
                      {isLoadingIot ? "测控网下发中..." : "立刻下发大屏幕遥测指令"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
