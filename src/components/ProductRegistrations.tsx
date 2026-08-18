import React, { useState } from 'react';
import { ProductRegistration } from '../types';
import { EmptyState } from './EmptyState';
import { Search, FileSpreadsheet, Store } from 'lucide-react';

interface ProductRegistrationsProps {
  isEmptyMode: boolean;
  productRegistrations: ProductRegistration[];
  onPopulateData: () => void;
}

export const ProductRegistrations: React.FC<ProductRegistrationsProps> = ({
  isEmptyMode,
  productRegistrations,
  onPopulateData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [registrations] = useState<ProductRegistration[]>(productRegistrations);

  // Filter registrations
  const displayRegistrations = isEmptyMode
    ? []
    : registrations.filter((reg) => {
        const matchesQuery =
          reg.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          reg.productId.includes(searchQuery) ||
          reg.activityId.toLowerCase().includes(searchQuery.toLowerCase()) ||
          reg.shopName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || reg.auditStatus === statusFilter;
        return matchesQuery && matchesStatus;
      });

  const pendingCount = registrations.filter((r) => r.auditStatus === 'pending').length;
  const approvedCount = registrations.filter((r) => r.auditStatus === 'approved').length;
  const rejectedCount = registrations.filter((r) => r.auditStatus === 'rejected').length;

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Top Header Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col gap-4 bg-slate-50/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>商品报名查询</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                穿山甲招商库
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              商家提报至穿山甲联盟招商活动的商品报名记录与团长选品审核
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                const header = '商品名称,商品ID,店铺名称,所属活动,达人佣金率,团长服务费率,价格,库存,报名时间,审核状态\n';
                const rows = registrations
                  .map(
                    (r) =>
                      `"${r.productName}","${r.productId}","${r.shopName}","${r.activityName}",${r.commissionRate}%,${r.serviceFeeRate}%,¥${r.price},${r.stock},"${r.registeredTime}","${r.auditStatus}"`
                  )
                  .join('\n');
                const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `穿山甲招商平台_商品报名记录_${Date.now()}.csv`;
                a.click();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-2xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
              导出报名数据
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 flex-wrap">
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
                全部 ({registrations.length})
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'pending'
                    ? 'bg-white text-amber-700 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                待审核 ({pendingCount})
              </button>
              <button
                onClick={() => setStatusFilter('approved')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'approved'
                    ? 'bg-white text-emerald-700 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                审核通过 ({approvedCount})
              </button>
              <button
                onClick={() => setStatusFilter('rejected')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'rejected'
                    ? 'bg-white text-rose-700 font-bold shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                已驳回 ({rejectedCount})
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索商品名称 / 商品ID / 店铺 / 活动ID"
                className="pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-64 md:w-80 shadow-2xs"
              />
            </div>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            共查询到 <span className="font-bold text-indigo-600">{displayRegistrations.length}</span> 条报名记录
          </div>
        </div>
      </div>

      {/* Product Registration Table */}
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50/80 text-slate-600 font-medium border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-normal text-slate-600">报名商品信息</th>
              <th className="py-3 px-4 font-normal text-slate-600">所属招商活动</th>
              <th className="py-3 px-4 font-normal text-slate-600">达人佣金 / 团长服务费</th>
              <th className="py-3 px-4 font-normal text-slate-600">价格 & 库存</th>
              <th className="py-3 px-4 font-normal text-slate-600">报名时间</th>
              <th className="py-3 px-4 font-normal text-slate-600">审核状态</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayRegistrations.length > 0 ? (
              displayRegistrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Product Info */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={reg.productImg}
                        alt={reg.productName}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 shadow-2xs"
                      />
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 line-clamp-1 max-w-xs">
                          {reg.productName}
                        </span>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1 font-medium">
                          <span>商品ID: <code className="text-slate-600 font-mono">{reg.productId}</code></span>
                          <span className="text-slate-300">|</span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <Store className="w-3 h-3 text-slate-400" />
                            {reg.shopName}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Activity info */}
                  <td className="py-3.5 px-4 text-slate-600">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-800">{reg.activityName}</span>
                      <span className="text-[11px] text-slate-400 font-mono mt-0.5">{reg.activityId}</span>
                    </div>
                  </td>

                  {/* Rates */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <span className="text-rose-600 font-bold">达人佣金 {reg.commissionRate}%</span>
                      <span className="text-emerald-600 text-[11px] font-semibold mt-0.5">
                        服务费分成 {reg.serviceFeeRate}%
                      </span>
                    </div>
                  </td>

                  {/* Price & Stock */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-rose-600 font-bold font-mono text-sm">¥{reg.price}</span>
                        <span className="text-slate-400 line-through font-mono text-[11px]">¥{reg.originalPrice}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 mt-0.5">
                        库存: {reg.stock.toLocaleString()} 件
                      </span>
                    </div>
                  </td>

                  {/* Registered Time */}
                  <td className="py-3.5 px-4 text-[11px] text-slate-500">
                    {reg.registeredTime}
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 px-4">
                    {reg.auditStatus === 'approved' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-full border border-emerald-200">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                        审核通过
                      </span>
                    )}
                    {reg.auditStatus === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-amber-700 bg-amber-50 rounded-full border border-amber-200">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                        待审核
                      </span>
                    )}
                    {reg.auditStatus === 'rejected' && (
                      <div className="flex flex-col">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold text-rose-700 bg-rose-50 rounded-full border border-rose-200 w-fit">
                          已驳回
                        </span>
                        {reg.rejectReason && (
                          <span className="text-[10px] text-rose-500 mt-0.5 truncate max-w-[120px]">
                            {reg.rejectReason}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-14">
                  <EmptyState
                    title="暂无报名商品"
                    description="暂无符合条件的商家商品报名记录。"
                    onPopulateData={onPopulateData}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
