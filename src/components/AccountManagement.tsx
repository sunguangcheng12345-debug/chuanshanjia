import React, { useState } from 'react';
import { CustomerAccount } from '../types';
import {
  UserPlus,
  Search,
  Building2,
  Phone,
  User,
  Copy,
  Check,
  Eye,
  EyeOff,
  ShieldCheck,
  Edit2,
  Power,
  Info,
  Sparkles,
  KeyRound,
  X
} from 'lucide-react';

interface AccountManagementProps {
  customers: CustomerAccount[];
  onAddCustomer: (customer: Omit<CustomerAccount, 'id' | 'createdAt'>) => void;
  onUpdateCustomer: (id: string, updates: Partial<CustomerAccount>) => void;
  onDeleteCustomer: (id: string) => void;
}

export const AccountManagement: React.FC<AccountManagementProps> = ({
  customers,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal State for Open Account
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerAccount | null>(null);

  // Form State
  const [formCompanyName, setFormCompanyName] = useState('');
  const [formContactPerson, setFormContactPerson] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formAccountType, setFormAccountType] = useState<CustomerAccount['accountType']>('一级团长');
  const [formRemark, setFormRemark] = useState('');
  const [formError, setFormError] = useState('');
  const [showPasswordInForm, setShowPasswordInForm] = useState(false);

  // Table show passwords state
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter customers
  const filteredCustomers = customers.filter((c) => {
    const matchesQuery =
      c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery);
    const matchesType = typeFilter === 'all' || c.accountType === typeFilter;
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesQuery && matchesType && matchesStatus;
  });

  const activeCount = customers.filter((c) => c.status === 'active').length;
  const disabledCount = customers.filter((c) => c.status === 'disabled').length;

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let pwd = 'Csj@';
    for (let i = 0; i < 6; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  const handleOpenCreateModal = () => {
    setEditingCustomer(null);
    setFormCompanyName('');
    setFormContactPerson('');
    setFormPhone('');
    setFormPassword(generateRandomPassword());
    setFormAccountType('一级团长');
    setFormRemark('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cust: CustomerAccount) => {
    setEditingCustomer(cust);
    setFormCompanyName(cust.companyName);
    setFormContactPerson(cust.contactPerson);
    setFormPhone(cust.phone);
    setFormPassword(cust.password);
    setFormAccountType(cust.accountType);
    setFormRemark(cust.remark || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompanyName.trim()) {
      setFormError('请输入客户公司名称');
      return;
    }
    if (!formContactPerson.trim()) {
      setFormError('请输入联系人姓名');
      return;
    }
    if (!formPhone.trim() || !/^1[3-9]\d{9}$/.test(formPhone.trim())) {
      setFormError('请输入正确的11位手机号码（默认登录账号）');
      return;
    }
    if (!formPassword.trim() || formPassword.length < 6) {
      setFormError('请设置不少于6位的登录密码');
      return;
    }

    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, {
        companyName: formCompanyName.trim(),
        contactPerson: formContactPerson.trim(),
        phone: formPhone.trim(),
        password: formPassword.trim(),
        accountType: formAccountType,
        remark: formRemark.trim(),
      });
    } else {
      // Check duplicate phone
      if (customers.some((c) => c.phone === formPhone.trim())) {
        setFormError('该手机号已开通账号，请勿重复开通');
        return;
      }
      onAddCustomer({
        companyName: formCompanyName.trim(),
        contactPerson: formContactPerson.trim(),
        phone: formPhone.trim(),
        password: formPassword.trim(),
        accountType: formAccountType,
        status: 'active',
        remark: formRemark.trim(),
      });
    }

    setIsModalOpen(false);
  };

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-full space-y-5">
      {/* Admin Notice Banner */}
      <div className="bg-indigo-900/90 text-white rounded-2xl p-4 sm:p-5 shadow-sm border border-indigo-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-indigo-200 shrink-0">
            <ShieldCheck className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">客户账号开通与管理中心</h2>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/90 text-white text-[10px] font-bold tracking-wide uppercase">
                Admin 专属权限
              </span>
            </div>
            <p className="text-xs text-indigo-200/90 mt-0.5">
              为入驻平台的客户（团长、服务商、KA商家等）开通账号与密码。客户默认使用<strong>「联系方式（手机号） + 登录密码」</strong>登录平台。
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-rose-950/20 active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>开通客户账号</span>
        </button>
      </div>

      {/* Main Content Card */}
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
                全部客户 ({customers.length})
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'active'
                    ? 'bg-white text-emerald-700 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                正常账号 ({activeCount})
              </button>
              <button
                onClick={() => setStatusFilter('disabled')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'disabled'
                    ? 'bg-white text-slate-700 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                已停用 ({disabledCount})
              </button>
            </div>

            {/* Account Type Filter */}
            <div className="relative">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="pl-3 pr-8 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-2xs"
              >
                <option value="all">全部业务类型</option>
                <option value="一级团长">一级团长</option>
                <option value="招商机构">招商机构</option>
                <option value="KA商家">KA商家</option>
                <option value="供应链服务商">供应链服务商</option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索公司名称 / 联系人 / 手机号..."
                className="pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56 sm:w-64 shadow-2xs"
              />
            </div>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            共查询到 <strong className="text-indigo-600">{filteredCustomers.length}</strong> 个客户账号
          </div>
        </div>

        {/* Customer Accounts Table */}
        <div className="overflow-x-auto min-h-[380px]">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 font-normal">公司名称</th>
                <th className="py-3.5 px-4 font-normal">业务类型</th>
                <th className="py-3.5 px-4 font-normal">联系人</th>
                <th className="py-3.5 px-4 font-normal">联系方式（登录账号）</th>
                <th className="py-3.5 px-4 font-normal">登录密码</th>
                <th className="py-3.5 px-4 font-normal">账号状态</th>
                <th className="py-3.5 px-4 font-normal">开通时间</th>
                <th className="py-3.5 px-4 font-normal text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((cust) => {
                  const isPwdVisible = !!visiblePasswords[cust.id];
                  return (
                    <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Company Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            {cust.companyName}
                          </span>
                          {cust.remark && (
                            <span className="text-[11px] text-slate-400 mt-0.5 truncate max-w-xs">
                              {cust.remark}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Account Type */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            cust.accountType === '一级团长'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : cust.accountType === '招商机构'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : cust.accountType === 'KA商家'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {cust.accountType}
                        </span>
                      </td>

                      {/* Contact Person */}
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{cust.contactPerson}</span>
                        </div>
                      </td>

                      {/* Phone (Login Account) */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-slate-900 font-bold">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{cust.phone}</span>
                          <button
                            onClick={() => handleCopyText(cust.phone, `phone_${cust.id}`)}
                            title="复制账号手机号"
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                          >
                            {copiedId === `phone_${cust.id}` ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Password */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-800 font-semibold select-all">
                            {isPwdVisible ? cust.password : '••••••••'}
                          </span>
                          <button
                            onClick={() => togglePasswordVisibility(cust.id)}
                            title={isPwdVisible ? '隐藏密码' : '显示密码'}
                            className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                          >
                            {isPwdVisible ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => handleCopyText(cust.password, `pwd_${cust.id}`)}
                            title="复制密码"
                            className="text-slate-400 hover:text-indigo-600 p-0.5 cursor-pointer"
                          >
                            {copiedId === `pwd_${cust.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {cust.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            正常
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            已停用
                          </span>
                        )}
                      </td>

                      {/* Created Time */}
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                        {cust.createdAt}
                      </td>

                      {/* Operations */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2 text-xs">
                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEditModal(cust)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="编辑信息"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Toggle Status */}
                          <button
                            onClick={() =>
                              onUpdateCustomer(cust.id, {
                                status: cust.status === 'active' ? 'disabled' : 'active',
                              })
                            }
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              cust.status === 'active'
                                ? 'text-amber-500 hover:bg-amber-50 hover:text-amber-700'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={cust.status === 'active' ? '停用账号' : '启用账号'}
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
                  <td colSpan={8} className="py-14 text-center text-slate-400">
                    暂无匹配的客户账号记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Open / Edit Customer Account */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">
                  {editingCustomer ? '编辑客户账号信息' : '开通客户平台账号'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitForm} className="p-6 space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium flex items-center gap-2">
                  <Info className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Notice Tip */}
              <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-indigo-900 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-[11px] leading-relaxed">
                  <p className="font-bold text-indigo-950">账号登录规则：</p>
                  <p className="text-indigo-700">
                    客户开通账号后，<strong>默认使用【联系方式（手机号） + 登录密码】</strong>直接登录穿山甲招商平台。
                  </p>
                </div>
              </div>

              {/* 1. 公司名称 */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  公司名称 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formCompanyName}
                  onChange={(e) => setFormCompanyName(e.target.value)}
                  placeholder="请输入客户公司主体全称，例如：杭州xx科技有限公司"
                  className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* 2. 业务类型 & 联系人 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">
                    业务类型 <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formAccountType}
                    onChange={(e) => setFormAccountType(e.target.value as CustomerAccount['accountType'])}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="一级团长">一级团长</option>
                    <option value="招商机构">招商机构</option>
                    <option value="KA商家">KA商家</option>
                    <option value="供应链服务商">供应链服务商</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">
                    联系人姓名 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formContactPerson}
                    onChange={(e) => setFormContactPerson(e.target.value)}
                    placeholder="例如：李志强"
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* 3. 联系方式（手机号） */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  联系方式（即默认登录账号） <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    maxLength={11}
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="请输入11位手机号（用于接收通知与登录）"
                    className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* 4. 设置登录密码 */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-slate-700 font-bold">
                    设置登录密码 <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormPassword(generateRandomPassword())}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    生成强密码
                  </button>
                </div>

                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPasswordInForm ? 'text' : 'password'}
                    required
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    placeholder="请输入登录密码（至少6位）"
                    className="w-full pl-9 pr-20 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setShowPasswordInForm(!showPasswordInForm)}
                      className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title={showPasswordInForm ? '隐藏' : '显示'}
                    >
                      {showPasswordInForm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* 5. 备注信息 */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  合作备注（选填）
                </label>
                <textarea
                  rows={2}
                  value={formRemark}
                  onChange={(e) => setFormRemark(e.target.value)}
                  placeholder="填写业务对接说明、主推类目、月度GMV预估等..."
                  className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  {editingCustomer ? '保存修改' : '确认开通账号'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
