// src/shared/validations/validations.ts

interface ValidationRule {
  message: string;
  test: string;
}

interface FieldValidations {
  [rule: string]: ValidationRule;
}

export interface ValidationsSchema {
  [field: string]: FieldValidations;
}

export const validations: ValidationsSchema = {
  company: {
    required: {
      message: "Company name is required",
      test: "value.trim().length > 0"
    },
    minLength: {
      message: "Company name must be at least 2 characters",
      test: "value.trim().length >= 2"
    }
  },
  contact: {
    required: {
      message: "Contact name is required",
      test: "value.trim().length > 0"
    },
    minLength: {
      message: "Contact name must be at least 2 characters",
      test: "value.trim().length >= 2"
    }
  },
  email: {
    required: {
      message: "Email is required",
      test: "value.trim().length > 0"
    },
    pattern: {
      message: "Please enter a valid email address",
      test: "/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value)"
    }
  },
  phone: {
    required: {
      message: "Phone number is required",
      test: "value.trim().length > 0"
    },
    pattern: {
      message: "Please enter a valid 10-digit phone number",
      test: "/^\\d{10}$/.test(value)"
    }
  },
  otp: {
    length: {
      message: "Please enter a valid 4-digit OTP",
      test: "value.length === 4"
    }
  },
  username: {
    required: {
      message: "Username is required",
      test: "value.trim().length > 0"
    },
    minLength: {
      message: "Username must be at least 3 characters",
      test: "value.trim().length >= 3"
    }
  },
  password: {
    required: {
      message: "Password is required",
      test: "value.trim().length > 0"
    },
    minLength: {
      message: "Password must be at least 6 characters",
      test: "value.trim().length >= 6"
    }
  }
};

export default validations;