import React, { useState, useMemo } from 'react';
import { CustomerAccount, LeaderProductBinding, ProductRegistration } from '../types';
import {
  Link2,
  Plus,
  Search,
  Building2,
  Package,
  Layers,
  CheckCircle2,
  Copy,
  Check,
  Edit2,
  Power,
  Trash2,
  Sparkles,
  Info,
  X,
  ExternalLink,
  Store,
  Filter,
  FileSpreadsheet
} from 'lucide-react';

interface ProductBindingManagementProps {
  customers: CustomerAccount[];
  bindings: LeaderProductBinding[];
  productRegistrations: ProductRegistration[];
  onAddBinding: (binding: {
    customerId: string;
    companyName: string;
    contactPerson?: string;
    phone?: string;
    accountType?: CustomerAccount['accountType'];
    productId: string;
    productName?: string;
    productImg?: string;
    shopName?: string;
    price?: number;
    commissionRate?: number;
    status: 'active' | 'disabled';
    remark?: string;
  }) => void;
  onBatchAddBindings: (customerId: string, productIds: string[], remark?: string) => void;
  onUpdateBinding: (id: string, updates: Partial<LeaderProductBinding>) => void;
  onDeleteBinding: (id: string) => void;
}

export const ProductBindingManagement: React.FC<ProductBindingManagementProps> = ({
  customers,
  bindings,
  productRegistrations,
  onAddBinding,
  onBatchAddBindings,
  onUpdateBinding,
  onDeleteBinding,
}) => {
  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Single Binding Modal State
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [editingBinding, setEditingBinding] = useState<LeaderProductBinding | null>(null);

  // Single Form State
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formProductId, setFormProductId] = useState('');
  const [formProductName, setFormProductName] = useState('');
  const [formRemark, setFormRemark] = useState('');
  const [formStatus, setFormStatus] = useState<'active' | 'disabled'>('active');
  const [formError, setFormError] = useState('');

  // Batch Binding Modal State
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchCustomerId, setBatchCustomerId] = useState('');
  const [batchProductIdsText, setBatchProductIdsText] = useState('');
  const [batchRemark, setBatchRemark] = useState('');
  const [batchError, setBatchError] = useState('');

  // Selected customer object for single modal
  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === formCustomerId) || null;
  }, [customers, formCustomerId]);

  // Selected customer object for batch modal
  const selectedBatchCustomer = useMemo(() => {
    return customers.find((c) => c.id === batchCustomerId) || null;
  }, [customers, batchCustomerId]);

  // Real-time matched product lookup from product registrations
  const matchedProduct = useMemo(() => {
    const trimmedId = formProductId.trim();
    if (!trimmedId) return null;
    return productRegistrations.find((p) => p.productId === trimmedId) || null;
  }, [formProductId, productRegistrations]);

  // Parsed batch product IDs
  const parsedBatchProductIds = useMemo(() => {
    if (!batchProductIdsText.trim()) return [];
    return Array.from(
      new Set(
        batchProductIdsText
          .split(/[\n,，\s]+/)
          .map((id) => id.trim())
          .filter((id) => id.length > 0)
      )
    );
  }, [batchProductIdsText]);

  // Filtered bindings
  const filteredBindings = useMemo(() => {
    return bindings.filter((b) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        b.companyName.toLowerCase().includes(q) ||
        b.productId.includes(q) ||
        (b.productName && b.productName.toLowerCase().includes(q)) ||
        (b.contactPerson && b.contactPerson.toLowerCase().includes(q)) ||
        (b.phone && b.phone.includes(q));

      const matchesCompany =
        selectedCompanyFilter === 'all' || b.customerId === selectedCompanyFilter || b.companyName === selectedCompanyFilter;

      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;

      return matchesSearch && matchesCompany && matchesStatus;
    });
  }, [bindings, searchQuery, selectedCompanyFilter, statusFilter]);

  // Statistics calculation
  const stats = useMemo(() => {
    const totalBindings = bindings.length;
    const activeBindings = bindings.filter((b) => b.status === 'active').length;
    const uniqueCompanies = new Set(bindings.map((b) => b.companyName)).size;
    const uniqueProducts = new Set(bindings.map((b) => b.productId)).size;

    return { totalBindings, activeBindings, uniqueCompanies, uniqueProducts };
  }, [bindings]);

  // Copy helper
  const handleCopyText = (text: string, idKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open single create modal
  const handleOpenCreateModal = () => {
    setEditingBinding(null);
    setFormCustomerId(customers.length > 0 ? customers[0].id : '');
    setFormProductId('');
    setFormProductName('');
    setFormRemark('');
    setFormStatus('active');
    setFormError('');
    setIsSingleModalOpen(true);
  };

  // Open single edit modal
  const handleOpenEditModal = (binding: LeaderProductBinding) => {
    setEditingBinding(binding);
    setFormCustomerId(binding.customerId);
    setFormProductId(binding.productId);
    setFormProductName(binding.productName || '');
    setFormRemark(binding.remark || '');
    setFormStatus(binding.status);
    setFormError('');
    setIsSingleModalOpen(true);
  };

  // Open batch modal
  const handleOpenBatchModal = () => {
    setBatchCustomerId(customers.length > 0 ? customers[0].id : '');
    setBatchProductIdsText('');
    setBatchRemark('');
    setBatchError('');
    setIsBatchModalOpen(true);
  };

  // Submit Single Form
  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerId) {
      setFormError('请选择要绑定的团长/客户公司');
      return;
    }
    const cleanProductId = formProductId.trim();
    if (!cleanProductId) {
      setFormError('请输入商品ID');
      return;
    }

    const cust = customers.find((c) => c.id === formCustomerId);
    if (!cust) {
      setFormError('所选客户信息不存在');
      return;
    }

    // Check duplicate if creating
    if (!editingBinding) {
      const exists = bindings.some(
        (b) => (b.customerId === cust.id || b.companyName === cust.companyName) && b.productId === cleanProductId
      );
      if (exists) {
        setFormError(`该公司已绑定过商品ID【${cleanProductId}】，无需重复添加`);
        return;
      }
    }

    // Find matched product if any
    const matched = productRegistrations.find((p) => p.productId === cleanProductId);

    if (editingBinding) {
      onUpdateBinding(editingBinding.id, {
        customerId: cust.id,
        companyName: cust.companyName,
        contactPerson: cust.contactPerson,
        phone: cust.phone,
        accountType: cust.accountType,
        productId: cleanProductId,
        productName: formProductName.trim() || matched?.productName || editingBinding.productName || `商品ID: ${cleanProductId}`,
        productImg: matched?.productImg || editingBinding.productImg,
        shopName: matched?.shopName || editingBinding.shopName,
        price: matched?.price || editingBinding.price,
        commissionRate: matched?.commissionRate || editingBinding.commissionRate,
        status: formStatus,
        remark: formRemark.trim() || undefined,
      });
    } else {
      onAddBinding({
        customerId: cust.id,
        companyName: cust.companyName,
        contactPerson: cust.contactPerson,
        phone: cust.phone,
        accountType: cust.accountType,
        productId: cleanProductId,
        productName: formProductName.trim() || matched?.productName || `商品ID: ${cleanProductId}`,
        productImg: matched?.productImg,
        shopName: matched?.shopName,
        price: matched?.price,
        commissionRate: matched?.commissionRate,
        status: formStatus,
        remark: formRemark.trim() || undefined,
      });
    }

    setIsSingleModalOpen(false);
  };

  // Submit Batch Form
  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchCustomerId) {
      setBatchError('请选择要绑定的团长/客户公司');
      return;
    }
    if (parsedBatchProductIds.length === 0) {
      setBatchError('请输入至少一个有效的商品ID');
      return;
    }

    onBatchAddBindings(batchCustomerId, parsedBatchProductIds, batchRemark.trim() || undefined);
    setIsBatchModalOpen(false);
  };

  return (
    <div className="w-full space-y-5">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm border border-indigo-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-indigo-200 shrink-0">
            <Link2 className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">团长商品绑定管理</h2>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/90 text-white text-[10px] font-bold tracking-wide uppercase">
                Admin 手动配置
              </span>
            </div>
            <p className="text-xs text-indigo-200/90 mt-0.5">
              将<strong>账号管理</strong>中已开通的团长/客户公司与指定<strong>商品ID</strong>进行绑定授权。支持管理员单条手动录入与批量快速绑定。
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleOpenBatchModal}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-indigo-700/80 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl border border-indigo-500/50 transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-200" />
            <span>批量绑定商品</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-rose-950/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>手动绑定商品</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">累计绑定记录</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">{stats.totalBindings} <span className="text-xs font-normal text-slate-400">条</span></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">正常生效中</div>
            <div className="text-xl font-black text-emerald-600 mt-0.5">{stats.activeBindings} <span className="text-xs font-normal text-slate-400">条</span></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">已绑定团长公司</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">{stats.uniqueCompanies} <span className="text-xs font-normal text-slate-400">家</span></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">覆盖商品ID数</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">{stats.uniqueProducts} <span className="text-xs font-normal text-slate-400">个</span></div>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Filter and Search Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/40">
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Quick Status Tabs */}
            <div className="inline-flex p-1 bg-slate-200/60 rounded-xl text-xs font-medium text-slate-600">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-white text-indigo-700 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                全部绑定 ({bindings.length})
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'active'
                    ? 'bg-white text-emerald-700 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                生效中 ({bindings.filter((b) => b.status === 'active').length})
              </button>
              <button
                onClick={() => setStatusFilter('disabled')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'disabled'
                    ? 'bg-white text-slate-800 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                已解绑 ({bindings.filter((b) => b.status === 'disabled').length})
              </button>
            </div>

            {/* Company Dropdown Filter (Sourced dynamically from Account Management) */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 shadow-xs">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400 font-medium">公司筛选:</span>
              <select
                value={selectedCompanyFilter}
                onChange={(e) => setSelectedCompanyFilter(e.target.value)}
                className="bg-transparent border-none text-slate-800 font-semibold focus:outline-none cursor-pointer max-w-[180px] truncate"
              >
                <option value="all">全部公司 ({customers.length})</option>
                {customers.map((cust) => (
                  <option key={cust.id} value={cust.id}>
                    {cust.companyName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜索商品ID、商品名、公司名、联系人..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9.5 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-200/80 font-medium">
                <th className="py-3 px-4 w-14">序号</th>
                <th className="py-3 px-4 min-w-[220px]">团长公司名称（来自账号管理）</th>
                <th className="py-3 px-4 min-w-[160px]">绑定商品ID</th>
                <th className="py-3 px-4 w-36">绑定时间</th>
                <th className="py-3 px-4 w-28">状态</th>
                <th className="py-3 px-4 w-24 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBindings.length > 0 ? (
                filteredBindings.map((binding, idx) => {
                  return (
                    <tr key={binding.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Index / ID */}
                      <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                        {String(idx + 1).padStart(2, '0')}
                      </td>

                      {/* Company Name & Details */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 text-xs hover:text-indigo-600">
                              {binding.companyName}
                            </span>
                            {binding.accountType && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                {binding.accountType}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            {binding.contactPerson && (
                              <span>联系人: {binding.contactPerson}</span>
                            )}
                            {binding.phone && (
                              <span className="font-mono">{binding.phone}</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Product ID */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-indigo-600 bg-indigo-50/80 px-2 py-0.5 rounded border border-indigo-100 text-[11px] select-all">
                            {binding.productId}
                          </span>
                          <button
                            onClick={() => handleCopyText(binding.productId, `pid_${binding.id}`)}
                            title="复制商品ID"
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                          >
                            {copiedId === `pid_${binding.id}` ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Bound Time */}
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                        {binding.boundAt}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {binding.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            生效中
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            已解绑
                          </span>
                        )}
                      </td>

                      {/* Operations */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1 text-xs">
                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEditModal(binding)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="编辑绑定信息"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Toggle Status */}
                          <button
                            onClick={() =>
                              onUpdateBinding(binding.id, {
                                status: binding.status === 'active' ? 'disabled' : 'active',
                              })
                            }
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              binding.status === 'active'
                                ? 'text-amber-500 hover:bg-amber-50 hover:text-amber-700'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={binding.status === 'active' ? '暂停解绑' : '恢复生效'}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Link2 className="w-8 h-8 text-slate-300" />
                      <p className="text-xs">暂无匹配的团长商品绑定记录</p>
                      <button
                        onClick={handleOpenCreateModal}
                        className="mt-1 px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        立即手动绑定商品
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1. Single Manual Binding Modal */}
      {isSingleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-900 to-indigo-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-700/60 border border-indigo-500/40 flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-indigo-200" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">
                    {editingBinding ? '编辑团长商品绑定' : '手动绑定商品到团长公司'}
                  </h3>
                  <p className="text-[11px] text-indigo-200">
                    选择已开通账号的公司并手动录入要绑定的商品ID
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSingleModalOpen(false)}
                className="w-7 h-7 rounded-lg text-indigo-200 hover:text-white hover:bg-indigo-700/50 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSingleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                  <Info className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Step 1: Select Company from Account Management */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <span>1. 选择公司名称</span>
                    <span className="text-rose-500">*</span>
                    <span className="text-[10px] text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded font-normal">
                      联动账号管理列表
                    </span>
                  </label>
                  <span className="text-[10px] text-slate-400">共 {customers.length} 家可用公司</span>
                </div>
                <select
                  value={formCustomerId}
                  onChange={(e) => {
                    setFormCustomerId(e.target.value);
                    setFormError('');
                  }}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  required
                >
                  <option value="" disabled>请选择团长/客户公司</option>
                  {customers.map((cust) => (
                    <option key={cust.id} value={cust.id}>
                      {cust.companyName} ({cust.accountType} · {cust.contactPerson})
                    </option>
                  ))}
                </select>

                {/* Selected Customer Card Preview */}
                {selectedCustomer && (
                  <div className="p-2.5 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-center justify-between text-xs">
                    <div className="flex flex-col">
                      <span className="font-bold text-indigo-950">{selectedCustomer.companyName}</span>
                      <span className="text-[10px] text-slate-500 mt-0.5">
                        账号/手机: {selectedCustomer.phone} · 联系人: {selectedCustomer.contactPerson}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700">
                      {selectedCustomer.accountType}
                    </span>
                  </div>
                )}
              </div>

              {/* Step 2: Manually enter Product ID */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <span>2. 手动输入商品ID</span>
                  <span className="text-rose-500">*</span>
                  <span className="text-[10px] text-slate-400 font-normal">（如 694827104921）</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formProductId}
                    onChange={(e) => {
                      setFormProductId(e.target.value);
                      setFormError('');
                    }}
                    placeholder="请输入要绑定的商品ID，如：694827104921"
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                    required
                  />
                  {matchedProduct && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      已自动匹配系统商品
                    </span>
                  )}
                </div>

                {/* Real-time matched product preview */}
                {matchedProduct && (
                  <div className="p-3 bg-emerald-50/40 rounded-xl border border-emerald-200 flex items-center gap-3 animate-in fade-in">
                    <img
                      src={matchedProduct.productImg}
                      alt={matchedProduct.productName}
                      className="w-12 h-12 rounded-lg object-cover border border-emerald-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900 text-xs line-clamp-1">{matchedProduct.productName}</div>
                      <div className="flex items-center gap-3 mt-1 text-[11px]">
                        <span className="text-slate-500">{matchedProduct.shopName}</span>
                        <span className="font-bold text-rose-600 font-mono">¥{matchedProduct.price.toFixed(2)}</span>
                        <span className="text-emerald-600 font-semibold">佣金 {matchedProduct.commissionRate}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Custom Product Name (If not matched) */}
              {!matchedProduct && formProductId.trim() && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                    <span>商品名称（可选自定义备注）</span>
                  </label>
                  <input
                    type="text"
                    value={formProductName}
                    onChange={(e) => setFormProductName(e.target.value)}
                    placeholder="输入商品名称或描述（选填）"
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {/* Status and Remark */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">绑定状态</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'active' | 'disabled')}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  >
                    <option value="active">正常生效</option>
                    <option value="disabled">暂停解绑</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">备注说明（选填）</label>
                  <input
                    type="text"
                    value={formRemark}
                    onChange={(e) => setFormRemark(e.target.value)}
                    placeholder="如：秋季大促专属定向绑定"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSingleModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  {editingBinding ? '保存修改' : '确认手动绑定'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Batch Manual Binding Modal */}
      {isBatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-900 to-indigo-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-700/60 border border-indigo-500/40 flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-200" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">批量绑定商品到团长公司</h3>
                  <p className="text-[11px] text-indigo-200">
                    快速粘贴多个商品ID批量与选定公司完成绑定
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsBatchModalOpen(false)}
                className="w-7 h-7 rounded-lg text-indigo-200 hover:text-white hover:bg-indigo-700/50 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleBatchSubmit} className="p-6 space-y-4 overflow-y-auto">
              {batchError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                  <Info className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{batchError}</span>
                </div>
              )}

              {/* Company Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <span>目标团长/客户公司</span>
                  <span className="text-rose-500">*</span>
                </label>
                <select
                  value={batchCustomerId}
                  onChange={(e) => {
                    setBatchCustomerId(e.target.value);
                    setBatchError('');
                  }}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  required
                >
                  <option value="" disabled>请选择团长/客户公司</option>
                  {customers.map((cust) => (
                    <option key={cust.id} value={cust.id}>
                      {cust.companyName} ({cust.accountType} · {cust.contactPerson})
                    </option>
                  ))}
                </select>
              </div>

              {/* Product IDs Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <span>商品ID列表（一行一个或逗号分隔）</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded">
                    已识别 {parsedBatchProductIds.length} 个商品ID
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={batchProductIdsText}
                  onChange={(e) => {
                    setBatchProductIdsText(e.target.value);
                    setBatchError('');
                  }}
                  placeholder={`示例：\n694827104921\n694827104922\n694827104923\n或支持逗号/空格分隔`}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all leading-relaxed"
                  required
                />
              </div>

              {/* Batch Remark */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">批量备注说明（选填）</label>
                <input
                  type="text"
                  value={batchRemark}
                  onChange={(e) => setBatchRemark(e.target.value)}
                  placeholder="如：2026早秋选品批量授权导入"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsBatchModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={parsedBatchProductIds.length === 0}
                  className={`px-5 py-2 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer ${
                    parsedBatchProductIds.length > 0
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  确认批量绑定 ({parsedBatchProductIds.length} 个)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
