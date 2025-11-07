// Email validation
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || email.trim() === "") {
    return {
      isValid: false,
      message: "Vui lòng nhập email",
    };
  }

  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      message: "Email không hợp lệ",
    };
  }

  return {
    isValid: true,
    message: "",
  };
};

// Phone validation (Vietnamese phone numbers)
export const validatePhone = (phone) => {
  const phoneRegex = /^(0|\+84)[0-9]{9}$/;
  const cleanedPhone = phone.replace(/\s/g, "");

  if (!phone || phone.trim() === "") {
    return {
      isValid: false,
      message: "Vui lòng nhập số điện thoại",
    };
  }

  if (!phoneRegex.test(cleanedPhone)) {
    return {
      isValid: false,
      message: "Số điện thoại không hợp lệ (phải có 10 chữ số)",
    };
  }

  return {
    isValid: true,
    message: "",
  };
};

// Full name validation
export const validateFullName = (fullName) => {
  if (!fullName || fullName.trim() === "") {
    return {
      isValid: false,
      message: "Vui lòng nhập họ và tên",
    };
  }

  if (fullName.trim().length < 2) {
    return {
      isValid: false,
      message: "Họ tên quá ngắn",
    };
  }

  return {
    isValid: true,
    message: "",
  };
};

// Password validation
export const validatePassword = (password) => {
  if (!password || password.trim() === "") {
    return {
      isValid: false,
      message: "Vui lòng nhập mật khẩu",
    };
  }

  if (password.length < 6) {
    return {
      isValid: false,
      message: "Mật khẩu phải có ít nhất 6 ký tự",
    };
  }

  return {
    isValid: true,
    message: "",
  };
};

// Required field validation
export const validateRequired = (value, fieldName = "Trường này") => {
  if (!value || (typeof value === "string" && value.trim() === "")) {
    return {
      isValid: false,
      message: `${fieldName} là bắt buộc`,
    };
  }

  return {
    isValid: true,
    message: "",
  };
};

// Number validation
export const validateNumber = (value, min = null, max = null) => {
  const num = Number(value);

  if (isNaN(num)) {
    return {
      isValid: false,
      message: "Giá trị phải là số",
    };
  }

  if (min !== null && num < min) {
    return {
      isValid: false,
      message: `Giá trị phải lớn hơn hoặc bằng ${min}`,
    };
  }

  if (max !== null && num > max) {
    return {
      isValid: false,
      message: `Giá trị phải nhỏ hơn hoặc bằng ${max}`,
    };
  }

  return {
    isValid: true,
    message: "",
  };
};

// Form validation helper
export const validateForm = (formData, rules) => {
  const errors = {};

  Object.keys(rules).forEach((field) => {
    const rule = rules[field];
    const value = formData[field];

    if (rule.required) {
      const result = validateRequired(value, rule.label);
      if (!result.isValid) {
        errors[field] = result.message;
        return;
      }
    }

    if (rule.type === "email") {
      const result = validateEmail(value);
      if (!result.isValid) {
        errors[field] = result.message;
      }
    }

    if (rule.type === "phone") {
      const result = validatePhone(value);
      if (!result.isValid) {
        errors[field] = result.message;
      }
    }

    if (rule.type === "password") {
      const result = validatePassword(value);
      if (!result.isValid) {
        errors[field] = result.message;
      }
    }

    if (rule.minLength && value.length < rule.minLength) {
      errors[field] = `${rule.label} phải có ít nhất ${rule.minLength} ký tự`;
    }

    if (rule.maxLength && value.length > rule.maxLength) {
      errors[field] = `${rule.label} không được quá ${rule.maxLength} ký tự`;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export default {
  validateEmail,
  validatePhone,
  validateFullName,
  validatePassword,
  validateRequired,
  validateNumber,
  validateForm,
};
