/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

import { refreshToken } from '@/Api/auth';
import { BACKEND_URL } from '@/Config/envConfig';

const defaultOptions: AxiosRequestConfig = {
  baseURL: `${BACKEND_URL}/`,
  withCredentials: true,
};

export const axiosInstance = axios.create(defaultOptions);

axiosInstance.interceptors.request.use(
  (request: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      request.headers['access_token'] = token;
    }
    return request;
  },
  (error: AxiosError) => Promise.reject(error),
);

let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (error: any) => void }[] = [];

const processQueue = (error: any, token: string | null) => {
  failedQueue.forEach((process) => {
    if (error) process.reject(error);
    else if (token) process.resolve(token);
  });
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers['access_token'] = token;
              resolve(axiosInstance(originalRequest));
            },
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        const token = await refreshToken();
        localStorage.setItem('access_token', token);
        processQueue(null, token);
        originalRequest.headers['access_token'] = token;
        return axiosInstance(originalRequest);
      } catch (error) {
        processQueue(error, null);
        localStorage.removeItem('access_token');
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);
