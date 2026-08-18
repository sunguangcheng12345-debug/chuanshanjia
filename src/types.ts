export type TabKey = 'registrations' | 'orders' | 'settlement' | 'accounts' | 'bindings';

export type UserRole = 'admin' | 'customer';

export type SettlementSubTab = 'settlement_list' | 'invoice_list';

export interface LeaderProductBinding {
  id: string;
  customerId: string; // 关联的客户账号ID
  companyName: string; // 公司名称 (从账号管理中获取)
  contactPerson?: string; // 联系人
  phone?: string; // 联系方式
  accountType?: '一级团长' | '招商机构' | 'KA商家' | '供应链服务商';
  productId: string; // 商品 ID (管理员手动输入)
  productName?: string; // 商品名称
  productImg?: string;
  shopName?: string;
  price?: number;
  commissionRate?: number;
  status: 'active' | 'disabled'; // 绑定状态
  boundAt: string; // 绑定时间
  boundBy: string; // 绑定人 (如 '平台管理员')
  remark?: string; // 备注
}

export interface CustomerAccount {
  id: string;
  companyName: string; // 公司名称
  contactPerson: string; // 联系人
  phone: string; // 联系方式（默认登录账号）
  password: string; // 登录密码
  accountType: '一级团长' | '招商机构' | 'KA商家' | '供应链服务商';
  status: 'active' | 'disabled'; // 账号状态
  createdAt: string; // 开通时间
  lastLoginAt?: string;
  remark?: string;
}

export interface ActivityItem {
  id: string;
  name: string;
  activityId: string;
  pangolinActivityId: string;
  status: 'active' | 'upcoming' | 'ended' | 'auditing';
  startTime: string;
  endTime: string;
  commissionRate: number; // e.g. 25 (%)
  merchantCount: number;
  productCount: number;
  gmv: number;
  serviceFeeRate: number; // e.g. 5 (%)
  description?: string;
  type: '团长招商' | '专属活动' | '平台大促' | '爆品直连';
}

export interface ProductRegistration {
  id: string;
  productId: string;
  productName: string;
  productImg: string;
  shopName: string;
  activityId: string;
  activityName: string;
  price: number;
  originalPrice: number;
  commissionRate: number;
  serviceFeeRate: number;
  stock: number;
  registeredTime: string;
  auditStatus: 'approved' | 'pending' | 'rejected';
  rejectReason?: string;
}

export interface OrderItem {
  id: string;
  orderSn: string;
  payTime: string;
  productId: string;
  productName: string;
  productImg?: string;
  leadActivityId: string; // 一级团长活动 ID
  pangolinActivityId: string; // 穿山甲活动 ID
  payGmv: number; // 支付 GMV
  buyCount: number; // 购买件数
  estimatedServiceFee: number; // 预估招商服务费 (元)
  estimatedPangolinShare: number; // 预估穿山甲招商服务费分成
  orderStatus: 'paid' | 'settled' | 'refunded' | 'refunding';
  isRiskOrder: boolean; // 风险订单
  estimatedCommission: number; // 预估带货总佣金
  buyerName?: string;
  settlementMonth?: string;
}

export interface SettlementItem {
  id: string;
  businessPeriod: string; // 业务时间 e.g. 2026-07
  businessType: '团长' | '服务商' | '机构' | '达人';
  totalIncome: number; // 总收入(元)
  status: 'pending_sign' | 'signed_pending_audit' | 'pending_invoice' | 'processing_payment' | 'paid';
  payProgress: number; // percentage 0 - 100
  payProgressText: string;
  invoiceUploaded: boolean;
  invoiceSn?: string;
  orderCount: number;
  gmv: number;
  paperRequired?: boolean;
}
