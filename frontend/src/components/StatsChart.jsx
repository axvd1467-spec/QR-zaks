import React, {useEffect, useState} from 'react';
import API from '../services/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function StatsChart({linkId}){
  const [data,setData] = useState([]);
  useEffect(()=>{ if(linkId) load(); },[linkId]);
  async function load(){
    try{
      const res = await API.get(`/links/${linkId}/stats`);
      setData(res.data.map(r=>({day: r.day, cnt: parseInt(r.cnt)})));
    }catch(err){ console.error(err) }
  }
  return (
    <div style={{width:'100%', height:240}}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="cnt" stroke="var(--primary)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
