import React, { useState } from 'react';
import { TabKey, UserRole } from '../types';
import { ChevronDown, ShieldAlert, UserCheck } from 'lucide-react';

interface HeaderProps {
  currentTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  userRole: UserRole;
  onToggleUserRole: (role: UserRole) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  userRole,
  onToggleUserRole,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Base tabs visible to all users (包括管理员和团长公司)
  const baseTabs: { key: TabKey; label: string }[] = [
    { key: 'registrations', label: '商品报名查询' },
    { key: 'orders', label: '订单中心' },
    { key: 'settlement', label: '结算中心' },
    { key: 'brand_pool', label: '品牌池' },
  ];

  // Admin accounts see "账号管理", "团长商品绑定" and "全量数据导入"
  const navTabs =
    userRole === 'admin'
      ? [
          ...baseTabs,
          { key: 'accounts' as TabKey, label: '账号管理' },
          { key: 'bindings' as TabKey, label: '团长商品绑定' },
          { key: 'data_import' as TabKey, label: '全量数据导入' },
        ]
      : baseTabs;

  return (
    <header className="bg-indigo-600 text-white sticky top-0 z-30 shadow-md shadow-indigo-950/10">
      <div className="max-w-[1720px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand Logo + Nav Links */}
        <div className="flex items-center gap-6 lg:gap-10">
          {/* Brand */}
          <div className="flex items-center cursor-pointer" onClick={() => onSelectTab('registrations')}>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[17px] tracking-tight text-white leading-none">
                  穿山甲招商平台
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/80 text-white font-semibold border border-indigo-400/40">
                  官方联盟
                </span>
              </div>
              <span className="text-[10px] text-indigo-200 font-normal leading-tight mt-1">
                穿山甲联盟 · 电商招商与撮合中心
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2 lg:gap-3">
            {navTabs.map((tab) => {
              const isActive = currentTab === tab.key;
              const isAdminTab = tab.key === 'accounts' || tab.key === 'bindings' || tab.key === 'data_import';
              return (
                <button
                  key={tab.key}
                  onClick={() => onSelectTab(tab.key)}
                  className={`px-3.5 sm:px-4 py-5 text-[15px] font-medium transition-all relative cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'text-white font-bold'
                      : 'text-indigo-100/90 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isAdminTab && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500 text-white font-extrabold uppercase tracking-tight shadow-2xs leading-none">
                      Admin
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-3.5 right-3.5 h-[3px] bg-white rounded-t-full shadow-sm" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: User Profile & Role Switcher */}
        <div className="flex items-center gap-3 lg:gap-4">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-full hover:bg-indigo-500/50 transition-colors cursor-pointer"
            >
              {/* Avatar circle */}
              <div
                className={`w-8 h-8 rounded-full border-2 border-white text-white flex items-center justify-center font-bold text-xs shadow-xs ${
                  userRole === 'admin' ? 'bg-rose-500' : 'bg-indigo-300 text-indigo-900'
                }`}
              >
                <span>{userRole === 'admin' ? '管' : '团'}</span>
              </div>

              {/* User text */}
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1">
                  <span className="text-[12px] font-semibold text-white leading-none">
                    {userRole === 'admin' ? '平台管理员 (Admin)' : '用户5001900434025'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-indigo-200 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] text-indigo-200 leading-tight">
                    {userRole === 'admin' ? '权限: 超级管理员' : 'ID: 1654927618'}
                  </span>
                  {userRole === 'admin' && (
                    <span className="text-[9px] bg-rose-400/30 text-rose-200 px-1 rounded font-bold border border-rose-400/40">
                      可见账号管理
                    </span>
                  )}
                </div>
              </div>
            </button>

            {/* User dropdown menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white text-slate-800 rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-1">
                {/* Role Switcher Box */}
                <div className="px-3 py-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">当前账号权限</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                        userRole === 'admin'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                    >
                      {userRole === 'admin' ? '超级管理员' : '普通客户 (团长)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {userRole === 'admin'
                      ? '已启用 Admin 权限，已显示「账号管理」一级 Tab'
                      : '普通客户视角，无法看到「账号管理」Tab'}
                  </p>

                  {/* Switch Role Button */}
                  <button
                    onClick={() => {
                      const nextRole = userRole === 'admin' ? 'customer' : 'admin';
                      onToggleUserRole(nextRole);
                      if (nextRole === 'customer' && currentTab === 'accounts') {
                        onSelectTab('registrations');
                      }
                    }}
                    className="mt-2.5 w-full py-1.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    {userRole === 'admin' ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                        <span>切换为「客户账号」视角</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                        <span className="text-rose-600">切换为「Admin管理员」</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
