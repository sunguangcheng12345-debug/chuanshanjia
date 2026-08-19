import React, { useState } from 'react';
import {
  TabKey,
  UserRole,
  ProductRegistration,
  OrderItem,
  SettlementItem,
  CustomerAccount,
  LeaderProductBinding,
  BrandBinding,
} from './types';
import {
  INITIAL_PRODUCT_REGISTRATIONS,
  INITIAL_ORDERS,
  INITIAL_SETTLEMENTS,
  INITIAL_CUSTOMERS,
  INITIAL_BINDINGS,
  INITIAL_BRAND_BINDINGS,
} from './mockData';

import { Header } from './components/Header';
import { ProductRegistrations } from './components/ProductRegistrations';
import { OrderCenter } from './components/OrderCenter';
import { SettlementCenter } from './components/SettlementCenter';
import { BrandPool } from './components/BrandPool';
import { AccountManagement } from './components/AccountManagement';
import { ProductBindingManagement } from './components/ProductBindingManagement';
import { DataImportCenter } from './components/DataImportCenter';
import {
  UploadInvoiceModal,
  ContractSignModal,
  FilingModal,
} from './components/Modals';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  // Navigation State (Default to 商品报名查询)
  const [currentTab, setCurrentTab] = useState<TabKey>('registrations');

  // User Role State: default to 'admin' so the user can directly see and use "账号管理" & "团长商品绑定"
  const [userRole, setUserRole] = useState<UserRole>('admin');

  // Empty mode control
  const [isEmptyMode, setIsEmptyMode] = useState<boolean>(false);

  // Contract & Filing State
  const [isContractSigned, setIsContractSigned] = useState<boolean>(false);
  const [isFilingCompleted, setIsFilingCompleted] = useState<boolean>(false);

  // Data Store
  const [productRegistrations] = useState<ProductRegistration[]>(INITIAL_PRODUCT_REGISTRATIONS);
  const [orders] = useState<OrderItem[]>(INITIAL_ORDERS);
  const [settlements, setSettlements] = useState<SettlementItem[]>(INITIAL_SETTLEMENTS);
  const [customers, setCustomers] = useState<CustomerAccount[]>(INITIAL_CUSTOMERS);
  const [bindings, setBindings] = useState<LeaderProductBinding[]>(INITIAL_BINDINGS);
  const [brandBindings, setBrandBindings] = useState<BrandBinding[]>(INITIAL_BRAND_BINDINGS);

  // Modal States
  const [isUploadInvoiceOpen, setIsUploadInvoiceOpen] = useState(false);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isFilingModalOpen, setIsFilingModalOpen] = useState(false);

  // Toast banner state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handlePopulateData = () => {
    setIsEmptyMode(false);
    showToast('已加载穿山甲招商平台数据');
  };

  const handleInvoiceUploadSuccess = (invoiceSn: string) => {
    setSettlements((prev) =>
      prev.map((s, idx) =>
        idx === 0
          ? {
              ...s,
              status: 'processing_payment',
              invoiceUploaded: true,
              invoiceSn,
              payProgressText: '发票验真通过，款项处理中',
              payProgress: 75,
            }
          : s
      )
    );
    showToast(`电子发票 ${invoiceSn} 上传成功，财务已进入打款流程！`);
  };

  const handleContractSigned = () => {
    setIsContractSigned(true);
    showToast('《穿山甲招商平台电商联盟合作协议》签署成功！');
  };

  const handleFilingCompleted = () => {
    setIsFilingCompleted(true);
    showToast('团长机构备案信息核验通过！');
  };

  // Customer Account Handlers
  const handleAddCustomer = (newCust: Omit<CustomerAccount, 'id' | 'createdAt'>) => {
    const createdItem: CustomerAccount = {
      ...newCust,
      id: `CUST-${String(customers.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setCustomers([createdItem, ...customers]);
    showToast(`客户【${newCust.companyName}】平台账号已成功开通！`);
  };

  const handleUpdateCustomer = (id: string, updates: Partial<CustomerAccount>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    // Also sync companyName / contactPerson in bindings if company name changes
    if (updates.companyName || updates.contactPerson || updates.phone || updates.accountType) {
      setBindings((prev) =>
        prev.map((b) => {
          if (b.customerId === id) {
            return {
              ...b,
              companyName: updates.companyName || b.companyName,
              contactPerson: updates.contactPerson !== undefined ? updates.contactPerson : b.contactPerson,
              phone: updates.phone !== undefined ? updates.phone : b.phone,
              accountType: updates.accountType || b.accountType,
            };
          }
          return b;
        })
      );
    }
    showToast('客户账号信息已更新');
  };

  const handleDeleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showToast('客户账号已删除');
  };

  // Product Binding Handlers
  const handleAddBinding = (newBinding: {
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
  }) => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const item: LeaderProductBinding = {
      ...newBinding,
      id: `BIND-${String(bindings.length + 1).padStart(3, '0')}`,
      boundAt: nowStr,
      boundBy: '平台管理员 (Admin)',
    };
    setBindings([item, ...bindings]);
    showToast(`成功将商品【${newBinding.productId}】绑定至公司【${newBinding.companyName}】！`);
  };

  const handleBatchAddBindings = (customerId: string, productIds: string[], remark?: string) => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) return;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let addedCount = 0;

    const newItems: LeaderProductBinding[] = [];

    productIds.forEach((pid, idx) => {
      // Avoid duplicate
      const alreadyExists = bindings.some(
        (b) => (b.customerId === cust.id || b.companyName === cust.companyName) && b.productId === pid
      );
      if (!alreadyExists && !newItems.some((n) => n.productId === pid)) {
        const matched = productRegistrations.find((p) => p.productId === pid);
        newItems.push({
          id: `BIND-${String(bindings.length + addedCount + 1).padStart(3, '0')}`,
          customerId: cust.id,
          companyName: cust.companyName,
          contactPerson: cust.contactPerson,
          phone: cust.phone,
          accountType: cust.accountType,
          productId: pid,
          productName: matched?.productName || `商品ID: ${pid}`,
          productImg: matched?.productImg,
          shopName: matched?.shopName,
          price: matched?.price,
          commissionRate: matched?.commissionRate,
          status: 'active',
          boundAt: nowStr,
          boundBy: '平台管理员 (Admin)',
          remark: remark || undefined,
        });
        addedCount++;
      }
    });

    if (newItems.length > 0) {
      setBindings([...newItems, ...bindings]);
      showToast(`成功为【${cust.companyName}】批量绑定 ${newItems.length} 个商品！`);
    } else {
      showToast('所有输入的商品ID此前均已绑定，无需重复添加');
    }
  };

  const handleUpdateBinding = (id: string, updates: Partial<LeaderProductBinding>) => {
    setBindings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
    showToast('绑定配置已更新');
  };

  const handleDeleteBinding = (id: string) => {
    setBindings((prev) => prev.filter((b) => b.id !== id));
    showToast('已删除该商品绑定记录');
  };

  // Brand Pool Handlers
  const handleAddBrandBinding = (newBinding: Omit<BrandBinding, 'id'>) => {
    const created: BrandBinding = {
      ...newBinding,
      id: `BND-BR-${String(brandBindings.length + 1).padStart(3, '0')}`,
    };
    setBrandBindings([created, ...brandBindings]);
  };

  const handleRenewBrandBinding = (bindingId: string, extensionMonths: number = 1) => {
    setBrandBindings((prev) =>
      prev.map((b) => {
        if (b.id !== bindingId) return b;
        // Compute new expiration date by adding extensionMonths to current expiresAt or now
        const baseDate = new Date(b.expiresAt.replace(/-/g, '/'));
        const now = new Date('2026-08-19T01:15:00');
        const start = baseDate > now ? baseDate : now;
        start.setMonth(start.getMonth() + extensionMonths);
        const pad = (n: number) => String(n).padStart(2, '0');
        const newExpiresAt = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())} ${pad(start.getHours())}:${pad(start.getMinutes())}:${pad(start.getSeconds())}`;

        return {
          ...b,
          expiresAt: newExpiresAt,
          status: 'active',
        };
      })
    );
  };

  const handleUnbindBrand = (bindingId: string) => {
    setBrandBindings((prev) =>
      prev.map((b) =>
        b.id === bindingId
          ? {
              ...b,
              status: 'expired_unbound',
              remark: `${b.remark ? b.remark + ' · ' : ''}手动提前解绑`,
            }
          : b
      )
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-800 flex flex-col font-sans antialiased selection:bg-rose-500 selection:text-white">
      {/* 1. Header (Navigation & User Badge with Admin toggle) */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        userRole={userRole}
        onToggleUserRole={setUserRole}
      />

      {/* 2. Global Toast Message */}
      {toastMessage && (
        <div className="fixed top-18 right-6 z-50 bg-slate-900/90 backdrop-blur-md text-white px-4 py-2.5 rounded-lg shadow-xl text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 3. Main Container Area */}
      <main className="flex-1 max-w-[1720px] w-full mx-auto p-4 lg:p-6">
        {/* Tab View Routers */}
        {currentTab === 'registrations' && (
          <ProductRegistrations
            isEmptyMode={isEmptyMode}
            productRegistrations={productRegistrations}
            onPopulateData={handlePopulateData}
          />
        )}

        {currentTab === 'orders' && (
          <OrderCenter
            isEmptyMode={isEmptyMode}
            orders={orders}
            onPopulateData={handlePopulateData}
          />
        )}

        {currentTab === 'settlement' && (
          <SettlementCenter
            isEmptyMode={isEmptyMode}
            settlements={settlements}
            onOpenUploadInvoice={() => setIsUploadInvoiceOpen(true)}
            onPopulateData={handlePopulateData}
          />
        )}

        {/* 品牌池 (管理员和团长公司均可见并可访问) */}
        {currentTab === 'brand_pool' && (
          <BrandPool
            userRole={userRole}
            customers={customers}
            brandBindings={brandBindings}
            onAddBrandBinding={handleAddBrandBinding}
            onRenewBrandBinding={handleRenewBrandBinding}
            onUnbindBrand={handleUnbindBrand}
          />
        )}

        {/* 账号管理 (只有 Admin 角色可见并可访问) */}
        {currentTab === 'accounts' && userRole === 'admin' && (
          <AccountManagement
            customers={customers}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomer={handleUpdateCustomer}
            onDeleteCustomer={handleDeleteCustomer}
          />
        )}

        {/* 团长商品绑定 (只有 Admin 角色可见并可访问) */}
        {currentTab === 'bindings' && userRole === 'admin' && (
          <ProductBindingManagement
            customers={customers}
            bindings={bindings}
            productRegistrations={productRegistrations}
            onAddBinding={handleAddBinding}
            onBatchAddBindings={handleBatchAddBindings}
            onUpdateBinding={handleUpdateBinding}
            onDeleteBinding={handleDeleteBinding}
          />
        )}

        {/* 全量数据导入 (只有 Admin 角色可见并可访问) */}
        {currentTab === 'data_import' && userRole === 'admin' && (
          <DataImportCenter />
        )}
      </main>

      {/* Modals */}
      <UploadInvoiceModal
        isOpen={isUploadInvoiceOpen}
        onClose={() => setIsUploadInvoiceOpen(false)}
        onSuccess={handleInvoiceUploadSuccess}
      />

      <ContractSignModal
        isOpen={isContractModalOpen}
        onClose={() => setIsContractModalOpen(false)}
        onSignComplete={handleContractSigned}
      />

      <FilingModal
        isOpen={isFilingModalOpen}
        onClose={() => setIsFilingModalOpen(false)}
        onFilingComplete={handleFilingCompleted}
      />
    </div>
  );
}
