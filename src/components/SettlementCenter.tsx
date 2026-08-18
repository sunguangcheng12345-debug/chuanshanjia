import React, { useState } from 'react';
import { SettlementItem } from '../types';
import { EmptyState } from './EmptyState';
import { Calendar, ChevronDown } from 'lucide-react';

interface SettlementCenterProps {
  isEmptyMode: boolean;
  settlements: SettlementItem[];
  onOpenUploadInvoice?: () => void;
  onPopulateData: () => void;
}

export const SettlementCenter: React.FC<SettlementCenterProps> = ({
  isEmptyMode,
  settlements,
  onPopulateData,
}) => {
  const [businessPeriod, setBusinessPeriod] = useState('');
  const [businessType, setBusinessType] = useState('团长');

  const displaySettlements = isEmptyMode
    ? []
    : settlements.filter((item) => {
        if (businessType && item.businessType !== businessType) return false;
        if (businessPeriod && !item.businessPeriod.includes(businessPeriod)) return false;
        return true;
      });

  return (
    <div className="w-full">
      {/* Main Table Container */}
      <div className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Top Filter Bar */}
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/40">
          <div className="flex flex-wrap items-center gap-3">
            {/* Date Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="业务时间: 开始时间 ~ 结束时间"
                value={businessPeriod ? `业务时间: ${businessPeriod}` : ''}
                onChange={(e) => setBusinessPeriod(e.target.value.replace('业务时间: ', ''))}
                className="pl-3 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-56 sm:w-64"
              />
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Business Type Select */}
            <div className="relative">
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="pl-3 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
              >
                <option value="团长">业务类型: 团长</option>
                <option value="服务商">业务类型: 服务商</option>
                <option value="机构">业务类型: 机构</option>
              </select>
              <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Main Table */}
        <div className="overflow-x-auto min-h-[380px]">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-normal">业务时间</th>
                <th className="py-3 px-4 font-normal">业务类型</th>
                <th className="py-3 px-4 font-normal">总收入(元)</th>
                <th className="py-3 px-4 font-normal">结算单状态</th>
                <th className="py-3 px-4 font-normal">支付进度</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displaySettlements.length > 0 ? (
                displaySettlements.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">
                      {item.businessPeriod}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {item.businessType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                      ¥{item.totalIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.status === 'paid' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          已结清
                        </span>
                      )}
                      {item.status === 'pending_sign' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          待确认签章
                        </span>
                      )}
                      {item.status === 'pending_invoice' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          待上传发票
                        </span>
                      )}
                      {item.status === 'processing_payment' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          打款处理中
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1 max-w-[160px]">
                        <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                          <span>{item.payProgressText}</span>
                          <span className="font-bold text-indigo-600">{item.payProgress}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-indigo-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${item.payProgress}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-16">
                    <EmptyState
                      title="内容为空"
                      description="当前筛选条件下暂无结算单记录。"
                      onPopulateData={onPopulateData}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-end gap-3 text-xs text-slate-500 bg-slate-50/50">
          <span>共 <strong className="text-slate-800">{displaySettlements.length}</strong> 条记录</span>
          <div className="flex items-center gap-1.5">
            <button
              disabled
              className="px-3 py-1.5 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-300 cursor-not-allowed"
            >
              上一页
            </button>
            <span className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold text-xs shadow-xs">
              1
            </span>
            <button
              disabled
              className="px-3 py-1.5 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-300 cursor-not-allowed"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
