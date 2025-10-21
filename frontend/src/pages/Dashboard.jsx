import React, {useEffect, useState} from 'react';
import API, { loadToken } from '../services/api';
import QRCard from '../components/QRCard';
import StatsChart from '../components/StatsChart';
import { useNavigate } from 'react-router-dom';

export default function Dashboard(){
  const [links,setLinks] = useState([]);
  const [folders,setFolders] = useState([]);
  const [selectedLink,setSelectedLink] = useState(null);
  const [creating,setCreating] = useState(false);
  const [label,setLabel] = useState('');
  const [target,setTarget] = useState('');
  const [folderId,setFolderId] = useState('');
  const nav = useNavigate();

  useEffect(()=>{ const t = loadToken(); if(!t) nav('/login'); fetchAll(); },[]);

  async function fetchAll(){
    try{
      const [lres, fres] = await Promise.all([API.get('/links'), API.get('/folders')]);
      setLinks(lres.data); setFolders(fres.data);
    }catch(err){ console.error(err); }
  }

  async function createLink(e){
    e.preventDefault();
    try{
      const res = await API.post('/links',{label,target,folder_id: folderId || null});
      setLabel(''); setTarget(''); setCreating(false);
      fetchAll();
    }catch(err){ alert('Create failed') }
  }

  return (
    <div>
      <div className="header">
        <div className="logo">Zaks<span style={{color:'var(--primary)'}}>QR</span></div>
        <div style={{marginLeft:'auto'}}><button className="btn-primary" onClick={()=>setCreating(s=>!s)}>Create QR</button></div>
      </div>
      <div style={{display:'flex'}}>
        <aside className="sidebar">
          <div className="mb-4">
            <h4 className="text-sm text-gray-500">Folders</h4>
            <div className="mt-2 space-y-2">
              <button className="w-full text-left p-2 rounded hover:bg-gray-50">All</button>
              {folders.map(f=> <div key={f.id} className="p-2 rounded hover:bg-gray-50">{f.name}</div>)}
            </div>
          </div>
          <div className="mt-6">
            <h4 className="text-sm text-gray-500">Export</h4>
            <div className="mt-2">
              <a className="text-sm text-indigo-600" href="/api/export/links.csv">Download CSV</a>
            </div>
          </div>
        </aside>
        <main style={{flex:1, padding:20}}>
          {creating && (
            <div className="card mb-4">
              <form onSubmit={createLink} className="space-y-2">
                <input className="w-full p-2 border rounded" placeholder="Label" value={label} onChange={e=>setLabel(e.target.value)} />
                <input className="w-full p-2 border rounded" placeholder="https://target.url" value={target} onChange={e=>setTarget(e.target.value)} />
                <select className="w-full p-2 border rounded" value={folderId} onChange={e=>setFolderId(e.target.value)}>
                  <option value=''>No folder</option>
                  {folders.map(f=> <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <button className="btn-primary">Create</button>
                  <button type="button" className="p-2 border rounded" onClick={()=>setCreating(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div style={{display:'grid', gridTemplateColumns:'1fr 360px', gap:16}}>
            <div>
              {links.map(l=> <QRCard key={l.id} link={l} onSelect={()=>setSelectedLink(l)} />)}
            </div>
            <aside>
              <div className="card">
                <h4 className="font-semibold">Stats</h4>
                {selectedLink ? <StatsChart linkId={selectedLink.id} /> : <div className="text-sm text-gray-500 mt-4">Select a QR to view stats</div>}
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
