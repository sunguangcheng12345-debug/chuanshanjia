import React, { useState, useMemo } from 'react';
import { BrandBinding, CustomerAccount, UserRole } from '../types';
import { AVAILABLE_BRAND_CATALOG, BrandCatalogItem } from '../mockData';
import {
  Sparkles,
  ShieldCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Search,
  Plus,
  RotateCcw,
  Calendar,
  Layers,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  X,
  FileCheck,
  Check,
  Tag,
  Award,
  Link as LinkIcon,
  Unlink,
  HelpCircle,
  Clock3
} from 'lucide-react';

interface BrandPoolProps {
  userRole: UserRole;
  customers: CustomerAccount[];
  brandBindings: BrandBinding[];
  onAddBrandBinding: (binding: Omit<BrandBinding, 'id'>) => void;
  onRenewBrandBinding: (bindingId: string, extensionMonths?: number) => void;
  onUnbindBrand: (bindingId: string) => void;
}

// Helper to calculate days remaining until expiration
function getRemainingDays(expiresAtStr: string): number {
  const target = new Date(expiresAtStr.replace(/-/g, '/')).getTime();
  const now = new Date('2026-08-19T01:15:00').getTime(); // Current simulation timestamp
  const diffMs = target - now;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

// Helper to compute expiration date 1 month (or N months) from now
function computeExpirationDate(startDate: Date, months: number = 1): string {
  const d = new Date(startDate);
  d.setMonth(d.getMonth() + months);
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export const BrandPool: React.FC<BrandPoolProps> = ({
  userRole,
  customers,
  brandBindings,
  onAddBrandBinding,
  onRenewBrandBinding,
  onUnbindBrand,
}) => {
  // Filters for Bound Brands
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'expiring_soon' | 'expired_unbound'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Fields for Modal
  const [formBrandName, setFormBrandName] = useState('');
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formRemark, setFormRemark] = useState('');

  // Toast alert
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Current logged in customer simulation for customer role
  const currentCustomer = customers.find((c) => c.id === 'CUST-001') || customers[0];

  // Processed bindings with dynamic remaining days & auto-unbinding state
  const processedBindings = useMemo(() => {
    return brandBindings.map((item) => {
      const remainingDays = getRemainingDays(item.expiresAt);
      let calculatedStatus: 'active' | 'expiring_soon' | 'expired_unbound' = item.status;

      if (remainingDays <= 0) {
        calculatedStatus = 'expired_unbound';
      } else if (remainingDays <= 7) {
        calculatedStatus = 'expiring_soon';
      } else {
        calculatedStatus = 'active';
      }

      return {
        ...item,
        status: calculatedStatus,
        remainingDays,
      };
    });
  }, [brandBindings]);

  // Filtered bindings
  const filteredBindings = useMemo(() => {
    return processedBindings.filter((item) => {
      // If customer role, only show own company's bindings
      if (userRole === 'customer' && currentCustomer) {
        if (item.customerId !== currentCustomer.id && item.companyName !== currentCustomer.companyName) {
          return false;
        }
      }

      if (selectedStatus !== 'all' && item.status !== selectedStatus) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = item.brandName.toLowerCase().includes(q);
        const matchId = item.brandId.toLowerCase().includes(q);
        const matchCompany = item.companyName.toLowerCase().includes(q);
        if (!matchName && !matchId && !matchCompany) return false;
      }

      return true;
    });
  }, [processedBindings, userRole, currentCustomer, selectedStatus, searchQuery]);

  // Metrics overview
  const metrics = useMemo(() => {
    const totalCatalog = AVAILABLE_BRAND_CATALOG.length;
    const relevantBindings =
      userRole === 'customer' && currentCustomer
        ? processedBindings.filter((b) => b.customerId === currentCustomer.id)
        : processedBindings;

    const activeCount = relevantBindings.filter((b) => b.status === 'active').length;
    const expiringCount = relevantBindings.filter((b) => b.status === 'expiring_soon').length;
    const expiredCount = relevantBindings.filter((b) => b.status === 'expired_unbound').length;

    return {
      totalCatalog,
      activeCount,
      expiringCount,
      expiredCount,
      totalBound: relevantBindings.length,
    };
  }, [processedBindings, userRole, currentCustomer]);

  // Open modal
  const handleOpenBindModal = () => {
    setFormBrandName('');

    if (userRole === 'customer' && currentCustomer) {
      setFormCustomerId(currentCustomer.id);
    } else if (customers.length > 0) {
      setFormCustomerId(customers[0].id);
    }

    setFormRemark('');
    setIsModalOpen(true);
  };

  // Submit Brand Binding
  const handleSubmitBinding = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formBrandName.trim()) {
      alert('请输入品牌名称');
      return;
    }

    const selectedCust = customers.find((c) => c.id === formCustomerId) || currentCustomer;
    if (!selectedCust) {
      alert('请选择需要绑定的团长公司');
      return;
    }

    // Default validity: exactly 1 month
    const now = new Date('2026-08-19T01:15:00');
    const pad = (n: number) => String(n).padStart(2, '0');
    const boundAtStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const expiresAtStr = computeExpirationDate(now, 1);

    const newBinding: Omit<BrandBinding, 'id'> = {
      brandId: `BR-${Math.floor(8800 + Math.random() * 1000)}`,
      brandName: formBrandName.trim(),
      brandLogo: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=120&auto=format&fit=crop&q=80',
      category: '美妆个护',
      customerId: selectedCust.id,
      companyName: selectedCust.companyName,
      contactPerson: selectedCust.contactPerson,
      phone: selectedCust.phone,
      accountType: selectedCust.accountType,
      boundAt: boundAtStr,
      expiresAt: expiresAtStr,
      status: 'active',
      boundBy: userRole === 'admin' ? '平台管理员 (Admin)' : `${selectedCust.contactPerson} (自主申请)`,
      authLevel: '核心一级',
      exclusiveRate: 5.0,
      remark: formRemark.trim() || '新绑定品牌，默认有效期 1 个月，过期自动解绑',
    };

    onAddBrandBinding(newBinding);
    setIsModalOpen(false);
    showToast(`成功将品牌【${formBrandName}】绑定至【${selectedCust.companyName}】，默认有效期 1 个月（至 ${expiresAtStr}）。`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleRenew = (binding: BrandBinding) => {
    onRenewBrandBinding(binding.id, 1);
    showToast(`已为品牌【${binding.brandName}】续期 1 个月，有效期已顺延！`);
  };

  const handleUnbind = (binding: BrandBinding) => {
    if (window.confirm(`确定要提前解绑品牌【${binding.brandName}】与【${binding.companyName}】的绑定关系吗？`)) {
      onUnbindBrand(binding.id);
      showToast(`已解除品牌【${binding.brandName}】的绑定关系。`);
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 shadow-sm border border-indigo-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-indigo-200 shrink-0">
            <Award className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">品牌池 (Brand Pool)</h2>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/50 text-indigo-100 text-[11px] font-semibold border border-indigo-400/30">
                {userRole === 'admin' ? '管理员模式' : '团长公司模式'}
              </span>
            </div>
            <p className="text-xs text-indigo-200/90 mt-1 max-w-2xl leading-relaxed">
              支持将精选品牌授权绑定至团长公司。<strong>绑定后默认有效期为 1 个月</strong>，到期后系统将<strong>自动解绑</strong>释放品牌名额，保障品牌招商权益高效流转。
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => handleOpenBindModal()}
            className="px-4 py-2 bg-white hover:bg-slate-50 text-indigo-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{userRole === 'admin' ? '手动绑定品牌' : '申请绑定品牌'}</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between shadow-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-500 hover:text-emerald-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">品牌库总容量</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">
              {metrics.totalCatalog} <span className="text-xs font-normal text-slate-400">个品牌</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">当前有效绑定</div>
            <div className="text-xl font-black text-emerald-600 mt-0.5">
              {metrics.activeCount} <span className="text-xs font-normal text-slate-400">个</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">即将到期 (≤7天)</div>
            <div className="text-xl font-black text-amber-600 mt-0.5">
              {metrics.expiringCount} <span className="text-xs font-normal text-slate-400">个</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
            <Unlink className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">已过期自动解绑</div>
            <div className="text-xl font-black text-slate-600 mt-0.5">
              {metrics.expiredCount} <span className="text-xs font-normal text-slate-400">个</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bound Brands Table Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Filters Row */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/40">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="搜索品牌名称、品牌ID、公司名称..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8.5 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 self-end sm:self-center">
              <span className="text-xs text-slate-400 font-medium mr-1 shrink-0">状态:</span>
              {[
                { key: 'all', label: '全部' },
                { key: 'active', label: '有效绑定' },
                { key: 'expiring_soon', label: '即将到期' },
                { key: 'expired_unbound', label: '已自动解绑' },
              ].map((st) => (
                <button
                  key={st.key}
                  onClick={() => setSelectedStatus(st.key as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    selectedStatus === st.key
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}

              {(searchQuery || selectedStatus !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStatus('all');
                  }}
                  className="ml-1 px-2.5 py-1 text-xs text-indigo-600 hover:bg-indigo-50 rounded-lg font-medium flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> 重置
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bound Brands Table */}
        <div className="overflow-x-auto min-h-[350px]">
          <table className="w-full text-left text-xs text-slate-600 whitespace-nowrap">
            <thead className="bg-slate-50/80 text-slate-600 font-normal border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 font-normal">品牌信息</th>
                <th className="py-3.5 px-4 font-normal">绑定的团长公司</th>
                <th className="py-3.5 px-4 font-normal">绑定生效时间</th>
                <th className="py-3.5 px-4 font-normal">到期时间 (1个月)</th>
                <th className="py-3.5 px-4 font-normal">有效期倒计时</th>
                <th className="py-3.5 px-4 font-normal">状态</th>
                <th className="py-3.5 px-4 font-normal text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBindings.length > 0 ? (
                filteredBindings.map((item) => {
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* 品牌信息 */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.brandLogo || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=120&auto=format&fit=crop&q=80'}
                            alt={item.brandName}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{item.brandName}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {item.brandId}</div>
                          </div>
                        </div>
                      </td>

                      {/* 绑定的团长公司 */}
                      <td className="py-3.5 px-4">
                        <div>
                          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span>{item.companyName}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {item.contactPerson} · {item.phone}
                          </div>
                        </div>
                      </td>

                      {/* 绑定生效时间 */}
                      <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">
                        {item.boundAt}
                      </td>

                      {/* 到期时间 */}
                      <td className="py-3.5 px-4 font-mono text-slate-700 text-[11px] font-medium">
                        {item.expiresAt}
                      </td>

                      {/* 有效期倒计时 */}
                      <td className="py-3.5 px-4">
                        {item.status === 'expired_unbound' ? (
                          <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                            <Clock3 className="w-3.5 h-3.5 text-slate-400" />
                            <span>已满1个月到期</span>
                          </div>
                        ) : item.status === 'expiring_soon' ? (
                          <div className="flex items-center gap-1.5 text-amber-600 font-bold font-mono text-[11px]">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                            <span>剩余 {item.remainingDays} 天</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-emerald-600 font-bold font-mono text-[11px]">
                            <Clock className="w-3.5 h-3.5 text-emerald-500" />
                            <span>剩余 {item.remainingDays} 天</span>
                          </div>
                        )}
                      </td>

                      {/* 状态 */}
                      <td className="py-3.5 px-4">
                        {item.status === 'active' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            有效绑定中
                          </span>
                        )}
                        {item.status === 'expiring_soon' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                            即将过期
                          </span>
                        )}
                        {item.status === 'expired_unbound' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-500 border border-slate-200 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                            已自动解绑
                          </span>
                        )}
                      </td>

                      {/* 操作 */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* 续期按钮 */}
                          <button
                            onClick={() => handleRenew(item)}
                            title="顺延有效期 1 个月"
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>续期1个月</span>
                          </button>

                          {/* 解绑按钮 (仅对有效或即将过期的解绑) */}
                          {item.status !== 'expired_unbound' && (
                            <button
                              onClick={() => handleUnbind(item)}
                              title="立即解除绑定"
                              className="px-2 py-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                            >
                              解绑
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-400 text-xs">
                    暂无匹配的品牌绑定记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Total Note */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <span>
            共 <strong className="text-slate-800">{filteredBindings.length}</strong> 条品牌绑定记录 · 默认绑定有效期为 1 个月 (30天)
          </span>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span>注：到期后系统将自动变更状态为「已自动解绑」</span>
          </div>
        </div>
      </div>

      {/* =================== MODAL: BIND BRAND TO COMPANY =================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {userRole === 'admin' ? '绑定品牌到团长公司' : '申请绑定品牌授权'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitBinding} className="p-5 space-y-4">
              {/* Target Company Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  选择绑定的团长公司 <span className="text-rose-500">*</span>
                </label>
                {userRole === 'admin' ? (
                  <select
                    value={formCustomerId}
                    onChange={(e) => setFormCustomerId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                    required
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName} （{c.accountType} · {c.contactPerson}）
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold flex items-center justify-between">
                    <span>{currentCustomer?.companyName}</span>
                    <span className="text-indigo-600 font-normal">当前账号</span>
                  </div>
                )}
              </div>

              {/* Brand Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  品牌名称 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formBrandName}
                  onChange={(e) => setFormBrandName(e.target.value)}
                  placeholder="如: 珀莱雅 PROYA"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                  required
                />
              </div>

              {/* Default Validity Info Notice */}
              <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs text-indigo-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-indigo-700">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>默认有效期规则：1 个月（30天）</span>
                </div>
                <p className="text-[11px] text-indigo-600/90 leading-normal">
                  绑定后将自动设定生效起止时间。<strong>满 1 个月后系统将自动解绑</strong>，释放品牌席位。如需继续合作可随时点击「续期 1 个月」。
                </p>
              </div>

              {/* Remark */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  绑定备注 / 授权说明
                </label>
                <textarea
                  rows={2}
                  value={formRemark}
                  onChange={(e) => setFormRemark(e.target.value)}
                  placeholder="如: 秋季重点招商对接，提供独家主推机制"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                />
              </div>

              {/* Modal Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  确认绑定 (生效1个月)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
