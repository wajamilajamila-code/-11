export interface Product {
  id: string;
  name: string;
  category: "生鲜果蔬" | "特产茶叶" | "手工艺品" | "五谷杂粮";
  origin: string;
  cooperative: string;
  price: number;
  unit: string;
  stock: number;
  harvestDate: string;
  batchNo: string;
  description: string;
  trademarkId: string;
  isOrganic: boolean;
  refImage: string; // Base64 or standard asset keyword
  refDescription: string; // AI anchor description (color, surface text, QR location)
  temperatureRange: string;
}

export interface TraceBlock {
  index: number;
  timestamp: string;
  productName: string;
  batchNo: string;
  cooperative: string;
  origin: string;
  previousHash: string;
  hash: string;
  minerNode: string; // Miner body, e.g. "新乡工程学院智能工程学部"
  smartContractStatus: "合规" | "警告" | "未激活";
  payload: {
    harvestInfo: string;
    temperatureRecord: string;
    inspectionPass: boolean;
    inspectorName: string;
    qualityCertificate: string; // Hash or certificate NO.
    logisticsRoute?: string[];
  };
}

export interface PurchaseOrder {
  id: string;
  productName: string;
  cooperative: string;
  price: number;
  quantity: number;
  totalPrice: number;
  orderTime: string;
  buyerPhone: string;
  shippingAddress: string;
  status: "已付款" | "运输中" | "已收货";
  blockchainTxHash: string;
}

export interface ScanWarning {
  id: string;
  productName: string;
  batchNo: string;
  cooperative: string;
  warningType: "异地双重扫码(双冒)" | "视觉比对相似度偏低" | "地理围栏超出设定" | "商标未授权侵权";
  location: string;
  scanTime: string;
  details: string;
  resolved: boolean;
}

export interface NodeStatus {
  name: string;
  type: "高校节点" | "政务节点" | "企业节点" | "合作社边缘节点";
  ip: string;
  status: "在线" | "延迟高" | "离线";
  blocksValidated: number;
}
