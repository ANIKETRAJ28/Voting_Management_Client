import axios from 'axios';

import { axiosInstance } from '@/Config/axiosConfig';
import { BACKEND_URL } from '@/Config/envConfig';

export async function getUser(): Promise<{ id: string; address: string }> {
  const response = await axiosInstance.get('/auth');
  return response.data.data;
}

export async function authenticateUser(address: string): Promise<string> {
  const response = await axiosInstance.post('/auth/authenticate', {
    address,
  });
  return response.data.data;
}

export async function verifyUser(data: { address: string; signature: string; nonce: string }): Promise<string> {
  const response = await axiosInstance.post('/auth/verify', data);
  return response.data.data;
}

export async function refreshToken(): Promise<string> {
  const response = await axios.post(`${BACKEND_URL}/auth/refresh`, {}, { withCredentials: true });
  return response.data.data;
}

export async function logout(access_token: string) {
  await axiosInstance.post('/auth/logout', {}, { headers: { access_token: access_token } });
}
