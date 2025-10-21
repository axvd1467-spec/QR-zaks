import React, {useState} from 'react';
import API, { setToken } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const nav = useNavigate();
  async function submit(e){ e.preventDefault();
    try{
      const res = await API.post('/login',{email,password});
      setToken(res.data.token);
      nav('/');
    }catch(err){ alert('Login failed') }
  }
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md card">
        <h2 className="text-2xl font-bold mb-4" style={{color:'var(--accent)'}}>Zaks QR — Login</h2>
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full p-2 border rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="w-full p-2 border rounded" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <div className="flex justify-between items-center">
            <button className="btn-primary">Login</button>
            <a href="/register" className="text-sm text-gray-500">Register</a>
          </div>
        </form>
      </div>
    </div>
  );
}
