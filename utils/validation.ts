import { toast } from 'sonner';

export const validators = {
  required: (value: string, fieldName: string) => {
    if (!value || !value.trim()) {
      toast.error(`${fieldName}不能为空`);
      return false;
    }
    return true;
  },

  maxLength: (value: string, max: number, fieldName: string) => {
    if (value.length > max) {
      toast.error(`${fieldName}不能超过${max}个字符`);
      return false;
    }
    return true;
  },

  minLength: (value: string, min: number, fieldName: string) => {
    if (value.length < min) {
      toast.error(`${fieldName}至少需要${min}个字符`);
      return false;
    }
    return true;
  },

  number: (value: string, fieldName: string) => {
    if (isNaN(Number(value))) {
      toast.error(`${fieldName}必须是数字`);
      return false;
    }
    return true;
  },

  positiveNumber: (value: string, fieldName: string) => {
    const num = Number(value);
    if (isNaN(num) || num <= 0) {
      toast.error(`${fieldName}必须是正数`);
      return false;
    }
    return true;
  },

  range: (value: number, min: number, max: number, fieldName: string) => {
    if (value < min || value > max) {
      toast.error(`${fieldName}必须在${min}到${max}之间`);
      return false;
    }
    return true;
  },

  time: (value: string, fieldName: string) => {
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(value)) {
      toast.error(`${fieldName}格式不正确，应为 HH:mm`);
      return false;
    }
    return true;
  },

  email: (value: string, fieldName: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      toast.error(`${fieldName}格式不正确`);
      return false;
    }
    return true;
  },

  phone: (value: string, fieldName: string) => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(value)) {
      toast.error(`${fieldName}格式不正确`);
      return false;
    }
    return true;
  },
};

// 复合验证器
export function validateForm(
  data: Record<string, any>,
  rules: Record<string, Array<(value: any) => boolean>>
): boolean {
  for (const [field, validatorList] of Object.entries(rules)) {
    for (const validator of validatorList) {
      if (!validator(data[field])) {
        return false;
      }
    }
  }
  return true;
}

// 静默验证（不显示toast）
export const silentValidators = {
  required: (value: string) => {
    return !!(value && value.trim());
  },

  maxLength: (value: string, max: number) => {
    return value.length <= max;
  },

  minLength: (value: string, min: number) => {
    return value.length >= min;
  },

  number: (value: string) => {
    return !isNaN(Number(value));
  },

  positiveNumber: (value: string) => {
    const num = Number(value);
    return !isNaN(num) && num > 0;
  },

  range: (value: number, min: number, max: number) => {
    return value >= min && value <= max;
  },

  time: (value: string) => {
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    return timeRegex.test(value);
  },

  email: (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  },

  phone: (value: string) => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(value);
  },
};

// 获取验证错误消息（用于实时验证）
export function getValidationError(
  value: any,
  rules: Array<{ type: string; params?: any; message?: string }>
): string | null {
  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (!silentValidators.required(value)) {
          return rule.message || '此字段不能为空';
        }
        break;
      case 'maxLength':
        if (!silentValidators.maxLength(value, rule.params)) {
          return rule.message || `不能超过${rule.params}个字符`;
        }
        break;
      case 'minLength':
        if (!silentValidators.minLength(value, rule.params)) {
          return rule.message || `至少需要${rule.params}个字符`;
        }
        break;
      case 'number':
        if (!silentValidators.number(value)) {
          return rule.message || '必须是数字';
        }
        break;
      case 'positiveNumber':
        if (!silentValidators.positiveNumber(value)) {
          return rule.message || '必须是正数';
        }
        break;
      case 'time':
        if (!silentValidators.time(value)) {
          return rule.message || '格式不正确，应为 HH:mm';
        }
        break;
      case 'email':
        if (!silentValidators.email(value)) {
          return rule.message || '邮箱格式不正确';
        }
        break;
      case 'phone':
        if (!silentValidators.phone(value)) {
          return rule.message || '手机号格式不正确';
        }
        break;
    }
  }
  return null;
}
