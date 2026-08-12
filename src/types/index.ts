export type Gender = 'Male' | 'Female' | 'Other';

export interface User {
  fullName: string;
  email: string;
  gender: Gender;
  mobile: string;
  address: string;
  city: string;
  password: string; // NOTE: stored as-is locally for assignment scope; a real app would hash this.
  avatar?: string;
}

export interface PicsumImage {
  id: string;
  author: string;
  width: number;
  height: number;
  url: string;
  download_url: string;
}

export interface RegisterFormValues {
  fullName: string;
  email: string;
  gender: Gender | '';
  mobile: string;
  address: string;
  city: string;
  password: string;
  confirmPassword: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}
