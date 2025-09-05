import api from '../lib/api';

export async function login(email, password) {
  return api.post(`/login`, { email, password });
}

export async function validateEmail(email) {
  return api.post(`/validate-email`, { email });
}

export async function verifyOtp(email, otp) {
  return api.post(`/verify-otp`, { email, otp });
}

export async function confirmNewPassword(email, otp, password) {
  return api.post(`/confirm-password`, { email, otp, password });
}