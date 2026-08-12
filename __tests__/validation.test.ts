import { isValidEmail, isValidMobile, validateRegisterForm, validateLoginForm } from '@/utils/validation';
import { RegisterFormValues } from '@/types';

describe('isValidEmail', () => {
  it('accepts valid emails', () => {
    expect(isValidEmail('jane@example.com')).toBe(true);
  });
  it('rejects invalid emails', () => {
    expect(isValidEmail('jane@example')).toBe(false);
    expect(isValidEmail('not-an-email')).toBe(false);
  });
});

describe('isValidMobile', () => {
  it('accepts exactly 10 digits', () => {
    expect(isValidMobile('9876543210')).toBe(true);
  });
  it('rejects wrong lengths or non-numeric', () => {
    expect(isValidMobile('98765')).toBe(false);
    expect(isValidMobile('98765432101')).toBe(false);
    expect(isValidMobile('98765abcde')).toBe(false);
  });
});

const validForm: RegisterFormValues = {
  fullName: 'Jane Doe',
  email: 'jane@example.com',
  gender: 'Female',
  mobile: '9876543210',
  address: '221B Baker Street',
  city: 'Pune',
  password: 'secret1',
  confirmPassword: 'secret1',
};

describe('validateRegisterForm', () => {
  it('returns no errors for a fully valid form', () => {
    expect(validateRegisterForm(validForm)).toEqual({});
  });

  it('flags mismatched passwords', () => {
    const errors = validateRegisterForm({ ...validForm, confirmPassword: 'different' });
    expect(errors.confirmPassword).toBeDefined();
  });

  it('flags short passwords', () => {
    const errors = validateRegisterForm({ ...validForm, password: '123', confirmPassword: '123' });
    expect(errors.password).toBeDefined();
  });

  it('flags missing required fields', () => {
    const errors = validateRegisterForm({ ...validForm, fullName: '' });
    expect(errors.fullName).toBeDefined();
  });
});

describe('validateLoginForm', () => {
  it('requires both fields', () => {
    const errors = validateLoginForm('', '');
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it('passes for valid credentials shape', () => {
    const errors = validateLoginForm('jane@example.com', 'secret1');
    expect(errors).toEqual({});
  });
});
