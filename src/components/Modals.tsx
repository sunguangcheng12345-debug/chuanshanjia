import React, { useState } from 'react';
import { ActivityItem, ProductRegistration } from '../types';
import { Upload, CheckCircle2, ShieldCheck, FileText, Gift, Copy, Share2, Sparkles, X, Check } from 'lucide-react';

// 1. Upload Electronic Invoice Modal (上传电子发票)
export const UploadInvoiceModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (invoiceSn: string, amount: number) => void;
}> = ({ isOpen, onClose, onSuccess }) => {
  const [invoiceSn, setInvoiceSn] = useState('');
  const [amount, setAmount] = useState('');
  const [fileUploaded, setFileUploaded] = useState(false);
  const [taxRate, setTaxRate] = useState('6%');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceSn) {
      alert('请输入发票代码或发票号码');
      return;
    }
    onSuccess(invoiceSn, parseFloat(amount) || 142580.62);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">上传电子发票</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs">
          {/* Drag & Drop Box */}
          <div
            onClick={() => setFileUploaded(true)}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
              fileUploaded
                ? 'border-emerald-300 bg-emerald-50/60'
                : 'border-indigo-200 hover:border-indigo-500 bg-indigo-50/20'
            }`}
          >
            {fileUploaded ? (
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-9 h-9 text-emerald-500 mb-2" />
                <span className="font-bold text-emerald-900">已选择: 增值税电子专用发票.pdf (1.2MB)</span>
                <span className="text-[11px] text-slate-500 mt-1">系统已自动解析发票代码及税额</span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="font-bold text-slate-800">点击或拖拽上传电子发票 (PDF / OFD / XML)</span>
                <span className="text-[11px] text-slate-400 mt-1">支持全电发票 / 增值税电子专票，单文件最大20MB</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-medium mb-1">发票号码 / 数电票号 *</label>
              <input
                type="text"
                required
                placeholder="例如: 241120000000892019"
                value={invoiceSn}
                onChange={(e) => setInvoiceSn(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">开票金额(含税元) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="例如: 142580.62"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-medium mb-1">开票税率</label>
            <select
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
            >
              <option value="6%">6% (一般纳税人 现代服务/信息技术)</option>
              <option value="1%">1% (小规模纳税人 优惠税率)</option>
              <option value="3%">3% (小规模纳税人 标准税率)</option>
            </select>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-[11px] text-amber-800 leading-relaxed">
            <strong>发票抬头须知：</strong>必须为“穿山甲电商联盟网络科技有限公司”，开票内容须包含“*现代服务*技术服务费”或“*经纪代理服务*招商服务费”。
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              确认提交发票
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 2. Sign Contract Modal (去签署合同)
export const ContractSignModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSignComplete: () => void;
}> = ({ isOpen, onClose, onSignComplete }) => {
  const [agreed, setAgreed] = useState(false);
  const [signing, setSigning] = useState(false);

  if (!isOpen) return null;

  const handleSign = () => {
    setSigning(true);
    setTimeout(() => {
      setSigning(false);
      onSignComplete();
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-slate-100 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">
              穿山甲招商平台电商联盟团长招商合作协议 (在线签约)
            </h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Terms Content */}
        <div className="flex-1 overflow-y-auto py-4 text-xs text-slate-600 space-y-3 leading-relaxed border-b border-slate-100 my-2 pr-2">
          <p className="font-bold text-slate-800">
            甲方：穿山甲招商平台网络科技有限公司
          </p>
          <p className="font-bold text-slate-800">
            乙方：穿山甲招商平台认证团长机构（用户5001900434025）
          </p>
          <p>
            为促进电商联盟生态的健康发展，规范招商团长与商户、达人之间的推广合作，甲乙双方依据《中华人民共和国民法典》、《中华人民共和国电子商务法》等法律法规，遵循平等、自愿、公平、诚实信用的原则，就招商团长推广服务达成如下协议：
          </p>
          <h4 className="font-bold text-slate-900 pt-1">第一条 合作内容与服务费</h4>
          <p>
            1.1 乙方通过穿山甲招商平台审核商家商品提报，组织电商达人进行带货推广。<br />
            1.2 甲方按结算账单为乙方结算招商服务费，月度结算周期为次月第10个工作日。
          </p>
          <h4 className="font-bold text-slate-900 pt-1">第二条 资质合规与税收规范</h4>
          <p>
            2.1 乙方承诺具备合法的企业法人资格或个体经营主体，提交真实的营业执照及对公账户信息。<br />
            2.2 乙方在申请提现或结算时，应依据国家税法规定开具合法有效的增值税发票。
          </p>
          <h4 className="font-bold text-slate-900 pt-1">第三条 电子签约法律效力</h4>
          <p>
            3.1 本协议采用电子签名方式订立，各方通过短信验证码、CFCA国密数字证书或实名认证点击确认，即视为签署生效，与纸质手写签名或盖章具有同等法律效力。
          </p>
        </div>

        <div className="pt-3 space-y-3">
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none font-medium">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
            <span>我已阅读并完全同意上述《穿山甲招商平台电商联盟团长招商合作协议》全部条款</span>
          </label>

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              稍后签署
            </button>
            <button
              onClick={handleSign}
              disabled={!agreed || signing}
              className={`px-5 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-xs ${
                agreed && !signing
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              {signing ? '正在加盖电子印章...' : '使用CFCA企业电子印章签署'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 3. Organization Filing Modal (去备案)
export const FilingModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onFilingComplete: () => void;
}> = ({ isOpen, onClose, onFilingComplete }) => {
  const [companyName, setCompanyName] = useState('杭州动信通网络传媒科技有限公司');
  const [creditCode, setCreditCode] = useState('91330108MA28XX8819');
  const [legalPerson, setLegalPerson] = useState('孙广成');
  const [bankAccount, setBankAccount] = useState('62284804029104910');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilingComplete();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">电商招商团长机构备案</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-700 font-medium mb-1">企业/机构主体全称 *</label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-medium mb-1">统一社会信用代码 *</label>
              <input
                type="text"
                required
                value={creditCode}
                onChange={(e) => setCreditCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">法定代表人 *</label>
              <input
                type="text"
                required
                value={legalPerson}
                onChange={(e) => setLegalPerson(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-medium mb-1">对公银行账号 *</label>
            <input
              type="text"
              required
              value={bankAccount}
              onChange={(e) => setBankAccount(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="border border-dashed border-indigo-200 rounded-xl p-3 text-center bg-indigo-50/20">
            <span className="text-[11px] text-slate-600 font-medium">营业执照扫描件已自动同步工商数据库认证通过</span>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              提交备案信息
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 4. Create Activity Modal (新建招商活动)
export const CreateActivityModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onCreate: (activity: ActivityItem) => void;
}> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'团长招商' | '专属活动' | '平台大促' | '爆品直连'>('团长招商');
  const [commissionRate, setCommissionRate] = useState(30);
  const [serviceFeeRate, setServiceFeeRate] = useState(6.0);
  const [startTime, setStartTime] = useState('2026-08-20 00:00:00');
  const [endTime, setEndTime] = useState('2026-09-20 23:59:59');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert('请填写活动名称');
      return;
    }
    const rand = Math.floor(100000 + Math.random() * 900000);
    const newAct: ActivityItem = {
      id: `ACT-2026-${Date.now().toString().slice(-4)}`,
      name,
      activityId: `LEAD_ACT_${rand}`,
      pangolinActivityId: `CSJ_202608_${rand.toString().slice(0, 3)}`,
      status: 'active',
      startTime,
      endTime,
      commissionRate,
      merchantCount: 1,
      productCount: 1,
      gmv: 0,
      serviceFeeRate,
      description: description || '动信通优质团长招商专场。',
      type,
    };
    onCreate(newAct);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-base">创建新招商活动</h3>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-full">
              团长专场
            </span>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-700 font-medium mb-1">活动名称 *</label>
            <input
              type="text"
              required
              placeholder="例如: 2026早秋美妆高佣团长招商专场"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-medium mb-1">活动类型</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
              >
                <option value="团长招商">团长招商</option>
                <option value="专属活动">专属活动</option>
                <option value="平台大促">平台大促</option>
                <option value="爆品直连">爆品直连</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">团长招商服务费率 (%) *</label>
              <input
                type="number"
                step="0.1"
                required
                value={serviceFeeRate}
                onChange={(e) => setServiceFeeRate(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-medium mb-1">开始时间</label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">结束时间</label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-medium mb-1">活动简介 / 招商门槛</label>
            <textarea
              rows={3}
              placeholder="说明主推品类、发货时效、佣金要求及扶持资源..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              发布招商活动
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
