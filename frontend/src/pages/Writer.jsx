import { useState } from "react";
import axios from "axios";

export default function Writer() {
  const [text, setText] = useState("");
  const [config, setConfig] = useState({ tone: "Professional", format: "Email", goal: "" });
  const [chatReq, setChatReq] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const api = "http://localhost:5000/api";

  const checkGrammar = async () => {
    setLoading(true);
    const res = await axios.post(`${api}/grammar`, { text });
    setText(res.data.fixed);
    setLoading(false);
  };

  const rewrite = async () => {
    setLoading(true);
    const res = await axios.post(`${api}/writer/rewrite`, { ...config, text });
    setText(res.data.result);
    setLoading(false);
  };

  const chatEdit = async () => {
    if(!chatReq) return;
    setLoading(true);
    const res = await axios.post(`${api}/writer/chat`, { text, request: chatReq });
    setText(res.data.result);
    setChatReq("");
    setLoading(false);
  };

  const getStats = async () => {
    const res = await axios.post(`${api}/stats`, { text });
    setStats(res.data);
  };

  return (
    <div className="flex gap-6 h-full">
      <div className="flex-1 flex flex-col">
        <h2 className="text-2xl font-bold mb-4">?? AI Writer</h2>
        <textarea className="flex-1 p-4 border rounded-lg shadow-sm resize-none focus:ring-2 ring-indigo-500 outline-none" 
          value={text} onChange={(e) => setText(e.target.value)} placeholder="Write here..." />
        
        <div className="mt-4 flex gap-2">
          <input className="flex-1 p-2 border rounded" placeholder="Ask editor (e.g. 'Make it shorter')" 
            value={chatReq} onChange={(e) => setChatReq(e.target.value)} />
          <button onClick={chatEdit} disabled={loading} className="bg-gray-800 text-white px-4 rounded">Apply</button>
        </div>
      </div>
      
      <div className="w-80 space-y-4 overflow-y-auto">
        <div className="bg-white p-4 rounded-lg shadow border space-y-3">
          <h3 className="font-bold">??? Controls</h3>
          <button onClick={checkGrammar} disabled={loading} className="w-full bg-green-100 text-green-700 py-2 rounded">? Grammar Check</button>
          
          <hr/>
          
          <select className="w-full p-2 border rounded" onChange={(e)=>setConfig({...config, tone: e.target.value})}>
            <option>Professional</option><option>Casual</option><option>Persuasive</option><option>Witty</option>
          </select>
          <select className="w-full p-2 border rounded" onChange={(e)=>setConfig({...config, format: e.target.value})}>
            <option>Email</option><option>LinkedIn</option><option>Report</option><option>Blog</option>
          </select>
          <input className="w-full p-2 border rounded" placeholder="Goal (e.g. Convince boss)" 
            onChange={(e)=>setConfig({...config, goal: e.target.value})} />
          
          <button onClick={rewrite} disabled={loading} className="w-full bg-indigo-600 text-white py-2 rounded">? Rewrite</button>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border">
          <button onClick={getStats} className="w-full border py-1 rounded text-sm mb-2">?? Refresh Stats</button>
          {stats && (
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-gray-50 p-2 rounded"><b>{stats.words}</b><div className="text-xs">Words</div></div>
              <div className="bg-gray-50 p-2 rounded"><b>{stats.reading_time}</b><div className="text-xs">Time</div></div>
              <div className="col-span-2 text-xs text-gray-500 mt-1">Grade: {stats.grade}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
