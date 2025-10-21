import axios from 'axios';
const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' });
export function setToken(t){ API.defaults.headers.common['Authorization'] = 'Bearer ' + t; localStorage.setItem('token', t); }
export function loadToken(){ const t = localStorage.getItem('token'); if(t) setToken(t); return t; }
export default API;
