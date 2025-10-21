import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';

export default function QRCard({link, onSelect}){
  const base = (import.meta.env.VITE_REDIRECT_BASE || 'http://localhost:4000') + '/r/';
  const url = base + link.code;
  return (
    <div className="card mb-4 flex gap-4 items-center">
      <div className="qr-wrap"><QRCodeCanvas value={url} size={100} /></div>
      <div style={{flex:1}}>
        <div className="flex justify-between">
          <div>
            <h4 className="font-semibold">{link.label}</h4>
            <div className="text-sm text-gray-500">{link.target}</div>
            <div className="text-xs text-gray-400 mt-2">Created: {new Date(link.created_at).toLocaleString()}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{link.scans || 0}</div>
            <div className="text-sm text-gray-500">Scans</div>
            <button className="mt-3 p-2 border rounded" onClick={onSelect}>View</button>
          </div>
        </div>
      </div>
    </div>
  );
}
