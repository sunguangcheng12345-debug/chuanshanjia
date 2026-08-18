import React, { useState, useMemo } from 'react';
import { OrderItem } from '../types';
import { EmptyState } from './EmptyState';
import { Calendar, Download, Search, RotateCcw, AlertTriangle, CheckCircle2, ChevronRight, FileText } from 'lucide-react';

interface OrderCenterProps {
  isEmptyMode: boolean;
  orders: OrderItem[];
  onPopulateData: () => void;
}

export const OrderCenter: React.FC<OrderCenterProps> = ({
  isEmptyMode,
  orders,
  onPopulateData,
}) => {
  // Filters for Data Overview
  const [overviewDate, setOverviewDate] = useState('2026-08-11 ~ 2026-08-17');
  const [overviewLeadActId, setOverviewLeadActId] = useState('');
  const [overviewPangolinActId, setOverviewPangolinActId] = useState('');
  const [overviewProductId, setOverviewProductId] = useState('');

  // Filters for Order List
  const [listDate, setListDate] = useState('2026-08-11 ~ 2026-08-17');
  const [listOrderSns, setListOrderSns] = useState('');
  const [listLeadActId, setListLeadActId] = useState('');
  const [listPangolinActId, setListPangolinActId] = useState('');
  const [listProductId, setListProductId] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    if (isEmptyMode) return [];
    return orders.filter((order) => {
      if (listOrderSns.trim()) {
        const sns = listOrderSns.split(/[\s,，]+/).map((s) => s.trim()).filter(Boolean);
        if (sns.length > 0 && !sns.some((sn) => order.orderSn.includes(sn))) {
          return false;
        }
      }
      if (listLeadActId.trim() && !order.leadActivityId.toLowerCase().includes(listLeadActId.trim().toLowerCase())) {
        return false;
      }
      if (listPangolinActId.trim() && !order.pangolinActivityId.toLowerCase().includes(listPangolinActId.trim().toLowerCase())) {
        return false;
      }
      if (listProductId.trim() && !order.productId.includes(listProductId.trim())) {
        return false;
      }
      return true;
    });
  }, [orders, isEmptyMode, listOrderSns, listLeadActId, listPangolinActId, listProductId]);

  // Compute KPI Statistics
  const metrics = useMemo(() => {
    if (isEmptyMode || orders.length === 0) {
      return {
        totalGmv: '0.00',
        orderCount: 0,
        buyItemCount: 0,
        estimatedServiceFee: '0.00',
        estimatedPangolinShare: '0.00',
        refundRate: '0.00%',
        riskOrderCount: 0,
        estimatedCommission: '0.00',
      };
    }

    const gmv = orders.reduce((sum, o) => sum + o.payGmv, 0);
    const count = orders.length;
    const items = orders.reduce((sum, o) => sum + o.buyCount, 0);
    const serviceFee = orders.reduce((sum, o) => sum + o.estimatedServiceFee, 0);
    const pangolinShare = orders.reduce((sum, o) => sum + o.estimatedPangolinShare, 0);
    const refundCount = orders.filter((o) => o.orderStatus === 'refunded' || o.orderStatus === 'refunding').length;
    const refundRate = count > 0 ? ((refundCount / count) * 100).toFixed(2) + '%' : '0.00%';
    const riskCount = orders.filter((o) => o.isRiskOrder).length;
    const commission = orders.reduce((sum, o) => sum + o.estimatedCommission, 0);

    return {
      totalGmv: gmv.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      orderCount: count,
      buyItemCount: items,
      estimatedServiceFee: serviceFee.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      estimatedPangolinShare: pangolinShare.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      refundRate,
      riskOrderCount: riskCount,
      estimatedCommission: commission.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    };
  }, [orders, isEmptyMode]);

  const handleExport = () => {
    if (filteredOrders.length === 0) {
      alert('暂无订单数据可导出');
      return;
    }
    const header = '支付完成时间,订单ID,商品ID,商品名称,一级团长活动ID,穿山甲活动ID,支付GMV,购买件数,预估招商服务费,预估穿山甲分成,订单状态,风险订单,预估带货佣金\n';
    const rows = filteredOrders
      .map(
        (o) =>
          `"${o.payTime}","${o.orderSn}","${o.productId}","${o.productName.replace(/"/g, '""')}","${o.leadActivityId}","${o.pangolinActivityId}",${o.payGmv},${o.buyCount},${o.estimatedServiceFee},${o.estimatedPangolinShare},"${o.orderStatus}",${o.isRiskOrder},${o.estimatedCommission}`
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `动信通_订单中心_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetFilters = () => {
    setListOrderSns('');
    setListLeadActId('');
    setListPangolinActId('');
    setListProductId('');
  };

  return (
    <div className="space-y-6">
      {/* 1. 数据总览 (Data Overview - Screenshot 2 Top) */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-[16px] font-bold text-slate-900">数据总览</h2>
            <div className="flex gap-2">
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">
                实时更新
              </span>
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full">
                高毛利指标
              </span>
            </div>
            <span className="text-xs text-slate-400">
              数据更新时间: {isEmptyMode ? '-' : '2026-08-18 09:30:00'}
            </span>
          </div>
        </div>

        {/* Filters for Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {/* Date Range Picker Input */}
          <div className="relative">
            <input
              type="text"
              value={`订单支付时间: ${overviewDate}`}
              onChange={(e) => setOverviewDate(e.target.value.replace('订单支付时间: ', ''))}
              className="w-full pl-3 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <input
            type="text"
            placeholder="一级团长活动 ID"
            value={overviewLeadActId}
            onChange={(e) => setOverviewLeadActId(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />

          <input
            type="text"
            placeholder="穿山甲活动 ID"
            value={overviewPangolinActId}
            onChange={(e) => setOverviewPangolinActId(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />

          <input
            type="text"
            placeholder="商品 ID"
            value={overviewProductId}
            onChange={(e) => setOverviewProductId(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* 8 KPI Stat Cards with Vibrant Palette pastel soft shades */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {/* Card 1: 支付GMV (元) - Light Emerald */}
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-emerald-800 font-semibold">支付GMV (元)</span>
            <span className="text-[22px] lg:text-[24px] font-black text-slate-900 mt-2 font-mono tracking-tight">
              ¥{metrics.totalGmv}
            </span>
          </div>

          {/* Card 2: 支付订单数 - Light Indigo */}
          <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-indigo-800 font-semibold">支付订单数</span>
            <span className="text-[22px] lg:text-[24px] font-black text-slate-900 mt-2 font-mono tracking-tight">
              {metrics.orderCount}
            </span>
          </div>

          {/* Card 3: 购买件数 - Light Purple */}
          <div className="bg-purple-50/60 border border-purple-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-purple-800 font-semibold">购买件数</span>
            <span className="text-[22px] lg:text-[24px] font-black text-slate-900 mt-2 font-mono tracking-tight">
              {metrics.buyItemCount}
            </span>
          </div>

          {/* Card 4: 预估招商服务费 (元) - Light Emerald */}
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-emerald-800 font-semibold">预估招商服务费 (元)</span>
            <span className="text-[22px] lg:text-[24px] font-black text-emerald-700 mt-2 font-mono tracking-tight">
              ¥{metrics.estimatedServiceFee}
            </span>
          </div>

          {/* Card 5: 预估穿山甲招商服务费分成 - Light Emerald */}
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-emerald-800 font-semibold">预估穿山甲招商分成</span>
            <span className="text-[22px] lg:text-[24px] font-black text-emerald-700 mt-2 font-mono tracking-tight">
              ¥{metrics.estimatedPangolinShare}
            </span>
          </div>

          {/* Card 6: 支付订单退款率 - Light Rose */}
          <div className="bg-rose-50/60 border border-rose-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-rose-800 font-semibold">支付订单退款率</span>
            <span className="text-[22px] lg:text-[24px] font-black text-rose-600 mt-2 font-mono tracking-tight">
              {metrics.refundRate}
            </span>
          </div>

          {/* Card 7: 风险订单数 - Light Rose */}
          <div className="bg-rose-50/60 border border-rose-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-rose-800 font-semibold">风险订单数</span>
            <span className="text-[22px] lg:text-[24px] font-black text-rose-600 mt-2 font-mono tracking-tight">
              {metrics.riskOrderCount}
            </span>
          </div>

          {/* Card 8: 预估带货总佣金 (元) - Light Emerald */}
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[12px] text-emerald-800 font-semibold">预估带货总佣金 (元)</span>
            <span className="text-[22px] lg:text-[24px] font-black text-slate-900 mt-2 font-mono tracking-tight">
              ¥{metrics.estimatedCommission}
            </span>
          </div>
        </div>
      </div>

      {/* 2. 订单列表 (Order List - Screenshot 2 Bottom) */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Title + Export Button */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-slate-900">订单列表</h2>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            导出数据
          </button>
        </div>

        {/* Multi-criteria Filter Bar */}
        <div className="p-4 bg-slate-50/40 border-b border-slate-100 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Date filter */}
            <div className="relative">
              <input
                type="text"
                value={`订单支付时间: ${listDate}`}
                onChange={(e) => setListDate(e.target.value.replace('订单支付时间: ', ''))}
                className="w-full pl-3 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Order IDs filter */}
            <input
              type="text"
              placeholder="订单号，多个用逗号或空格分隔"
              value={listOrderSns}
              onChange={(e) => setListOrderSns(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />

            {/* 一级团长活动 ID */}
            <input
              type="text"
              placeholder="一级团长活动 ID"
              value={listLeadActId}
              onChange={(e) => setListLeadActId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />

            {/* 穿山甲活动 ID */}
            <input
              type="text"
              placeholder="穿山甲活动 ID"
              value={listPangolinActId}
              onChange={(e) => setListPangolinActId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* 商品 ID */}
            <input
              type="text"
              placeholder="商品 ID"
              value={listProductId}
              onChange={(e) => setListProductId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />

            {(listOrderSns || listLeadActId || listPangolinActId || listProductId) && (
              <button
                onClick={handleResetFilters}
                className="px-3 py-2 text-xs text-indigo-600 font-semibold hover:bg-indigo-50 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> 重置筛选
              </button>
            )}
          </div>
        </div>

        {/* Table representation matching Screenshot 2 exactly */}
        <div className="overflow-x-auto min-h-[360px]">
          <table className="w-full text-left text-xs text-slate-600 whitespace-nowrap">
            <thead className="bg-slate-50/80 text-slate-600 font-normal border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 font-normal">支付完成时间</th>
                <th className="py-3 px-3 font-normal">订单ID</th>
                <th className="py-3 px-3 font-normal">商品ID</th>
                <th className="py-3 px-3 font-normal">商品名称</th>
                <th className="py-3 px-3 font-normal">一级团长活动 ID</th>
                <th className="py-3 px-3 font-normal">穿山甲活动 ID</th>
                <th className="py-3 px-3 font-normal">支付 GMV</th>
                <th className="py-3 px-3 font-normal">购买件数</th>
                <th className="py-3 px-3 font-normal">预估招商服务费</th>
                <th className="py-3 px-3 font-normal">预估穿山甲招商服务费分成</th>
                <th className="py-3 px-3 font-normal">订单状态</th>
                <th className="py-3 px-3 font-normal">风险订单</th>
                <th className="py-3 px-3 font-normal">预估带货总佣金</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-3 text-slate-500 font-mono text-[11px]">
                      {order.payTime}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-800 font-medium">
                      {order.orderSn}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-500">
                      {order.productId}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="max-w-[200px] truncate text-slate-800" title={order.productName}>
                        {order.productName}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-600">
                      {order.leadActivityId}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-600">
                      {order.pangolinActivityId}
                    </td>
                    <td className="py-3.5 px-3 font-mono font-semibold text-slate-900">
                      ¥{order.payGmv.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-800">
                      {order.buyCount}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-emerald-600 font-medium">
                      ¥{order.estimatedServiceFee.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-emerald-600 font-medium">
                      ¥{order.estimatedPangolinShare.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3">
                      {order.orderStatus === 'paid' && (
                        <span className="px-2 py-0.5 rounded text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                          已付款
                        </span>
                      )}
                      {order.orderStatus === 'settled' && (
                        <span className="px-2 py-0.5 rounded text-[11px] bg-blue-50 text-blue-700 border border-blue-200">
                          已结算
                        </span>
                      )}
                      {order.orderStatus === 'refunded' && (
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-500">
                          已退款
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3">
                      {order.isRiskOrder ? (
                        <span className="inline-flex items-center gap-1 text-rose-600 font-medium text-[11px]">
                          <AlertTriangle className="w-3 h-3" /> 是
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">否</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-rose-600 font-semibold">
                      ¥{order.estimatedCommission.toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={13} className="py-12">
                    <EmptyState
                      title="暂无订单数据"
                      description="筛选时间范围内暂无匹配的订单记录。"
                      onPopulateData={onPopulateData}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination Bar */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <span>共 <strong className="text-slate-800">{filteredOrders.length}</strong> 条记录</span>
          <div className="flex items-center gap-1.5">
            <button
              disabled
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-300 cursor-not-allowed"
            >
              上一页
            </button>
            <span className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold text-xs shadow-xs">
              1
            </span>
            <button
              disabled
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-300 cursor-not-allowed"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">订单详细信息</h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">订单号:</span>
                <span className="font-mono font-bold text-slate-900">{selectedOrder.orderSn}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">商品名称:</span>
                <span className="font-semibold text-slate-800 text-right max-w-xs">{selectedOrder.productName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">商品 ID:</span>
                <span className="font-mono text-slate-700">{selectedOrder.productId}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">支付时间:</span>
                <span className="font-mono text-slate-700">{selectedOrder.payTime}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">支付金额 (GMV):</span>
                <span className="font-black text-slate-900 font-mono text-sm">¥{selectedOrder.payGmv.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">预估招商服务费:</span>
                <span className="font-black text-emerald-600 font-mono text-sm">¥{selectedOrder.estimatedServiceFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">预估穿山甲分成:</span>
                <span className="font-black text-emerald-600 font-mono text-sm">¥{selectedOrder.estimatedPangolinShare.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-500">一级团长活动 ID:</span>
                <span className="font-mono text-slate-700">{selectedOrder.leadActivityId}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">订单状态:</span>
                <span className="font-bold text-slate-900">
                  {selectedOrder.orderStatus === 'paid' ? '已付款' : selectedOrder.orderStatus === 'settled' ? '已结算' : '已退款'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
