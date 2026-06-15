import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronDown, Check } from 'lucide-react';

interface ServiceConsultModalProps {
  onClose: () => void;
}

const dutyOptions = ['企业负责人', 'IT负责人', 'HR负责人', '行政负责人', '其他'];
const callStatusOptions = ['方便接听', '暂时不方便'];

export function ServiceConsultModal({ onClose }: ServiceConsultModalProps) {
  const [formData, setFormData] = useState({
    orgId: '',
    area: '',
    duty: '',
    callStatus: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [openSelect, setOpenSelect] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const handleSelect = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: false }));
    setOpenSelect(null);
  };

  const handleSubmit = () => {
    const newErrors: Record<string, boolean> = {};
    if (!formData.orgId) newErrors.orgId = true;
    if (!formData.area) newErrors.area = true;
    if (!formData.duty) newErrors.duty = true;
    if (!formData.callStatus) newErrors.callStatus = true;
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onClose();
  };

  const renderSelect = (
    field: string,
    placeholder: string,
    options: string[],
    label: string,
    disabled = false
  ) => {
    const isOpen = openSelect === field;
    const hasError = errors[field];
    return (
      <div className="mb-5">
        <label className="block mb-1.5" style={{ fontSize: '14px', color: '#1F2329' }}>
          <span style={{ color: '#F53F3F', marginRight: '4px' }}>*</span>
          {label}
        </label>
        <div className="relative">
          <div
            className="flex items-center justify-between cursor-pointer transition-colors"
            style={{
              height: '36px',
              padding: '0 12px',
              borderRadius: '6px',
              border: `1px solid ${hasError ? '#F53F3F' : isOpen ? '#0089FF' : '#E5E6EB'}`,
              backgroundColor: disabled ? '#F7F8FA' : '#fff',
              opacity: disabled ? 0.7 : 1,
            }}
            onClick={() => {
              if (!disabled) setOpenSelect(isOpen ? null : field);
            }}
          >
            <span style={{ fontSize: '14px', color: formData[field as keyof typeof formData] ? '#1F2329' : '#C9CDD4' }}>
              {formData[field as keyof typeof formData] || placeholder}
            </span>
            <ChevronDown className="w-4 h-4 text-gray-400" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </div>
          {isOpen && options.length > 0 && (
            <div
              className="absolute left-0 right-0 bg-white z-10 overflow-auto"
              style={{
                top: '40px',
                borderRadius: '6px',
                border: '1px solid #E5E6EB',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                maxHeight: '200px',
              }}
            >
              {options.map((opt) => (
                <div
                  key={opt}
                  className="flex items-center justify-between cursor-pointer transition-colors hover:bg-[#F2F3F5]"
                  style={{ height: '36px', padding: '0 12px', fontSize: '14px', color: '#1F2329' }}
                  onClick={() => handleSelect(field, opt)}
                >
                  <span>{opt}</span>
                  {formData[field as keyof typeof formData] === opt && (
                    <Check className="w-4 h-4" style={{ color: '#0089FF' }} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex: 10000, backgroundColor: 'rgba(140,140,140,0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white flex flex-col"
        style={{ width: '640px', height: '608px', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
        onClick={() => setOpenSelect(null)}
      >
        {/* 头部 */}
        <div className="flex items-start justify-between flex-shrink-0" style={{ padding: '24px 24px 0 24px' }}>
          <div>
            <div style={{ fontSize: '16px', color: '#1F2329' }}>服务咨询</div>
            <div style={{ fontSize: '13px', color: '#86909C', marginTop: '4px' }}>填写企业信息，专属客服会尽快与你取得联系</div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center hover:bg-gray-100 rounded transition-colors flex-shrink-0"
            style={{ width: '28px', height: '28px' }}
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 表单内容 */}
        <div className="flex-1 overflow-auto" style={{ padding: '20px 24px' }}>
          {renderSelect('orgId', '请选择我的组织', ['我的企业A', '我的企业B'], '我的组织', true)}
          {renderSelect('area', '请选择所在地区', [
            '北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '武汉', '西安', '重庆'
          ], '所在地区')}
          {renderSelect('duty', '请选择职务', dutyOptions, '职务')}
          {renderSelect('callStatus', '请选择呼叫状态', callStatusOptions, '呼叫状态')}

          {/* 温馨提示 */}
          <div style={{ padding: '12px', backgroundColor: '#FFFBE6', borderRadius: '6px', marginTop: '4px' }}>
            <div style={{ fontSize: '13px', color: '#86909C', marginBottom: '4px' }}>温馨提示</div>
            <div style={{ fontSize: '12px', color: '#86909C', lineHeight: '18px' }}>
              提交后将由钉钉认证的第三方合作伙伴，通过电话、钉钉等方式与你联系，已开启隐私号码保护，对服务小二隐藏你的真实手机号；你也可以通过官方客服电话（400-111-6555）主动与我们取得联系。
            </div>
          </div>

          {/* 协议勾选 */}
          <div className="flex items-start gap-2" style={{ marginTop: '12px' }}>
            <div
              className="flex items-center justify-center flex-shrink-0 cursor-pointer"
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '3px',
                border: agreed ? 'none' : '1px solid #C9CDD4',
                backgroundColor: agreed ? '#0089FF' : '#fff',
                marginTop: '2px',
              }}
              onClick={() => setAgreed(!agreed)}
            >
              {agreed && <Check className="w-3 h-3 text-white" />}
            </div>
            <span style={{ fontSize: '13px', color: '#4E5969', lineHeight: '20px' }}>
              我已阅读并同意
              <a
                href="https://terms.alicdn.com/legal-agreement/terms/suit_bu1_dingtalk/suit_bu1_dingtalk202104281757_63889.html"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#0089FF' }}
              >
                个人信息保护法律声明
              </a>
            </span>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-2 flex-shrink-0" style={{ padding: '12px 24px 20px 24px' }}>
          <button
            onClick={onClose}
            className="transition-colors hover:bg-gray-50"
            style={{
              height: '32px',
              padding: '0 16px',
              borderRadius: '5px',
              border: '1px solid #E5E6EB',
              fontSize: '14px',
              color: '#1F2329',
              backgroundColor: '#fff',
            }}
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="transition-opacity hover:opacity-90"
            style={{
              height: '32px',
              padding: '0 16px',
              borderRadius: '5px',
              fontSize: '14px',
              color: '#fff',
              backgroundColor: '#0089FF',
              border: 'none',
            }}
          >
            立即咨询
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
