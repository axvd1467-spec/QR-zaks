import React, {useState} from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const nav = useNavigate();
  async function submit(e){ e.preventDefault();
    try{
      await API.post('/register',{email,password});
      alert('Registered — now login');
      nav('/login');
    }catch(err){ alert('Register failed') }
  }
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md card">
        <h2 className="text-2xl font-bold mb-4" style={{color:'var(--accent)'}}>Zaks QR — Register</h2>
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full p-2 border rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="w-full p-2 border rounded" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <div className="flex justify-between items-center">
            <button className="btn-primary">Register</button>
            <a href="/login" className="text-sm text-gray-500">Login</a>
          </div>
        </form>
      </div>
    </div>
  );
}
