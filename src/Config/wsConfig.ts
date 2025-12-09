import { BACKEND_URL } from './envConfig';

export function connectSocket(id: string) {
  const url = BACKEND_URL.split('://')[1];
  const socket = new WebSocket(`ws://${url}?userId=${id}`);
  return socket;
}
