import { Product, TraceBlock, ScanWarning, NodeStatus } from "./types";

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "兰考沙地密瓜",
    category: "生鲜果蔬",
    origin: "河南省开封市兰考县红庙镇三义寨村",
    cooperative: "兰考裕农红薯蜜瓜种植农民专业合作社",
    price: 36.8,
    unit: "箱 (4个装)",
    stock: 120,
    harvestDate: "2026-06-05",
    batchNo: "LK20260605-MG08",
    description: "种植于黄河故道沙质土壤，日照充足，有机肥种植，果皮网纹均匀。糖度平均达15°，口感爽脆清甜，是名副其实的绿肥扶贫生态网红瓜。",
    trademarkId: "ZHI_ZHEN_TM_00451",
    isOrganic: true,
    refImage: "melon_ref",
    refDescription: "外壳呈均匀网纹编织结构，色泽呈微黄色微绿，头部带有十字型自然绿藤柄，腰部围径约45-50cm。无挤压破裂痕迹，带有合作社高光防伪防撕签贴。",
    temperatureRange: "10°C - 15°C"
  },
  {
    id: "prod-2",
    name: "封丘金银花特制茶",
    category: "特产茶叶",
    origin: "河南省新乡市封丘县金银花种植示范基地",
    cooperative: "封丘县瑞祥金银花专业联社",
    price: 58.0,
    unit: "罐 (100g)",
    stock: 250,
    harvestDate: "2026-05-20",
    batchNo: "FQ20260520-JYH11",
    description: "封丘金银花具有2500多年历史，国家地理标志保护产品。手工初采露水花针，气味清香扑鼻，泡水后汤色透亮黄绿，具有极高的清热祛湿养生价值。",
    trademarkId: "ZHI_ZHEN_TM_11890",
    isOrganic: true,
    refImage: "honeysuckle_ref",
    refDescription: "干茶花针呈棒状微弯，长2-3.5cm，色泽呈淡绿黄至黄白色。带有微细毛绒，手感干燥松散，外罐印有特制防伪二维码，红外线边缘裁切防伪金丝线。",
    temperatureRange: "15°C - 25°C"
  },
  {
    id: "prod-3",
    name: "焦桐手工竹雕艺术收纳盒",
    category: "手工艺品",
    origin: "河南省开封市兰考县仪封乡竹木文创车间",
    cooperative: "兰考县焦桐非遗手工木竹合作社",
    price: 188.0,
    unit: "个",
    stock: 45,
    harvestDate: "2026-05-12",
    batchNo: "LK20260512-ZD88c",
    description: "非物质文化遗产。采用纯天然楠竹加工，由老手艺工匠精心雕刻焦裕禄红琴‘焦桐’微缩浮雕图案。表面手感温润，是承载红色情怀的高端实用伴手礼。",
    trademarkId: "ZHI_ZHEN_TM_55321",
    isOrganic: false,
    refImage: "carving_ref",
    refDescription: "边长约18*12*10cm，盒盖表面有微凹浮雕琴身及焦桐叶脉络。天然竹木黄褐纤维，竹节条纹不规则对称。盒底印有手工艺师印章并在右下角打码微型金属溯源印泥。",
    temperatureRange: "-5°C - 40°C"
  }
];

export const INITIAL_LEDGER: TraceBlock[] = [
  {
    index: 101,
    timestamp: "2026-05-12 10:15:30",
    productName: "焦桐手工竹雕艺术收纳盒",
    batchNo: "LK20260512-ZD88c",
    cooperative: "兰考县焦桐非遗手工木竹合作社",
    origin: "河南省开封市兰考县仪封乡竹木文创车间",
    previousHash: "0000abcde6615b89a8ef902e84128f117cdef9ff6154bb21a87dbacb99008272",
    hash: "00004ff92a18eb781bb402127fd789eedcba77ac89ef01a88dfb01d3b9da88a1",
    minerNode: "新乡工程学院智能工程学部",
    smartContractStatus: "合规",
    payload: {
      harvestInfo: "资深雕刻工匠：李树堂手工打样制作，耗时32小时，楠竹含水率已烘干至8%。",
      temperatureRecord: "车间存储湿度42%，自然常温储存，未见病虫害霉斑。",
      inspectionPass: true,
      inspectorName: "王华凯 (至链校内质调员)",
      qualityCertificate: "CERT-20260512-NONPRO-98C"
    }
  },
  {
    index: 102,
    timestamp: "2026-05-20 09:30:12",
    productName: "封丘金银花特制茶",
    batchNo: "FQ20260520-JYH11",
    cooperative: "封丘县瑞祥金银花专业联社",
    origin: "河南省新乡市封丘县金银花种植示范基地",
    previousHash: "00004ff92a18eb781bb402127fd789eedcba77ac89ef01a88dfb01d3b9da88a1",
    hash: "0000a688bca88172bc983e2da02efb1dca5eac818817faee02ca2bcdaf23769c",
    minerNode: "河南鹏嘉科技有限公司",
    smartContractStatus: "合规",
    payload: {
      harvestInfo: "采摘自核心一类示范田，清晨露水未干完成初采。含杂率<0.5%，微波低温焙干锁香。",
      temperatureRecord: "储藏室温度18.5°C，相对湿度55%，避光阴凉条件保存。",
      inspectionPass: true,
      inspectorName: "焦恒立 (基地联合质检员)",
      qualityCertificate: "CERT-20260520-MEDIC-01A"
    }
  },
  {
    index: 103,
    timestamp: "2026-06-05 14:22:45",
    productName: "兰考沙地密瓜",
    batchNo: "LK20260605-MG08",
    cooperative: "兰考裕农红薯蜜瓜种植农民专业合作社",
    origin: "河南省开封市兰考县红庙镇三义寨村",
    previousHash: "0000a688bca88172bc983e2da02efb1dca5eac818817faee02ca2bcdaf23769c",
    hash: "000021c9a8dbcaee298bc72da738eedca26bb2da1faee08bc17db91bc9a98ef2",
    minerNode: "新乡工程学院智能工程学部",
    smartContractStatus: "合规",
    payload: {
      harvestInfo: "沙质故道二期温室大棚。清晨采收，平均糖度15.2°，无农残检测通过。",
      temperatureRecord: "冷气暂存库温度12.0°C，恒温冷链待运。",
      inspectionPass: true,
      inspectorName: "党留群 (特聘学术带头人)",
      qualityCertificate: "CERT-20260605-AGRI-102V"
    }
  }
];

export const INITIAL_WARNINGS: ScanWarning[] = [
  {
    id: "war-1",
    productName: "封丘金银花特制茶",
    batchNo: "FQ20260520-JYH11",
    cooperative: "封丘县瑞祥金银花专业联社",
    warningType: "异地双重扫码(双冒)",
    location: "黑龙江省哈尔滨市 (同期另一扫码发生于河南省新乡市)",
    scanTime: "2026-06-07 16:45:10",
    details: "同一个防伪溯源QR标签的动态口令密码，在5秒钟之内同时被哈尔滨与新乡的消费者终端请求调取比对。判断发生了不法商家盗版复印QR码、多贴包装假冒出售行为。",
    resolved: false
  },
  {
    id: "war-2",
    productName: "兰考沙地密瓜",
    batchNo: "LK20260605-MG08",
    cooperative: "兰考裕农红薯蜜瓜种植农民专业合作社",
    warningType: "视觉比对相似度偏低",
    location: "北京市海淀区中关村零售网点",
    scanTime: "2026-06-08 08:12:05",
    details: "用户上传照片进行比对，提取到外包装反光材质、网纹空隙曲率、密封金线排布与链上原纪录标准严重偏离，疑似发生了物理‘调包’，使用盗用空箱封装次品或低等级瓜出售。",
    resolved: false
  }
];

export const INITIAL_NODES: NodeStatus[] = [
  {
    name: "新乡工程学院智能工程学部",
    type: "高校节点",
    ip: "210.42.240.15",
    status: "在线",
    blocksValidated: 42
  },
  {
    name: "河南省食品市场监管数据中心",
    type: "政务节点",
    ip: "125.46.20.103",
    status: "在线",
    blocksValidated: 115
  },
  {
    name: "河南鹏嘉科技有限公司(技术主干)",
    type: "企业节点",
    ip: "218.28.140.24",
    status: "在线",
    blocksValidated: 78
  },
  {
    name: "兰考仪封乡合作社边缘摄像头集群",
    type: "合作社边缘节点",
    ip: "182.120.45.91",
    status: "在线",
    blocksValidated: 22
  }
];
