import { io } from 'socket.io-client';
export const socket = io(import.meta.env.VITE_SERVER_URL || (import.meta.env.PROD ? location.origin : `http://${location.hostname}:3001`), { transports: ['websocket'] });
socket.on('ping_s', ack => ack());      // o servidor mede o ping com este ack

