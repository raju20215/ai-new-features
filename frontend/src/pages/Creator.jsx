import { useState } from "react";
import axios from "axios";
import { CheckCircle, Tag, Search, Cpu } from "lucide-react";

export default function Creator() {
  const [mode, setMode] = useState("Generator");
  const [config, setConfig] = useState({ platform: "LinkedIn", topic: "", audience: "", key_msg: "", cta: "" });
  const [content, setContent] = useState("");
  const [seoResult, setSeoResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extraInput, setExtraInput] = useState("");

  const api = "http://localhost:5000/api";

  const runAction = async (action) => {
    setLoading(true);
    let res;
    
    if (action === "seo") {
        res = await axios.post(`${api}/creator/seo`, { keyword: extraInput });
        setSeoResult(res.data);
        setContent("");
    } else {
        if (action === "blueprint") res = await axios.post(`${api}/creator/template`, config);
        if (action === "write") res = await axios.post(`${api}/creator/write`, { ...config, structure: content });
        if (action === "idea") res = await axios.post(`${api}/creator/idea`, { niche: extraInput });
        
        setContent(res.data.result);
        setSeoResult(null);
    }
    setLoading(false);
  };

  return (
    <div className="flex gap-6 h-full">
      <div className="flex-1 flex flex-col overflow-hidden">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Cpu size={24} className="text-indigo-600"/> Content Studio
        </h2>
        
        {/* ==========================
            SEO DASHBOARD VIEW
           ========================== */}
        {mode === "SEO" && seoResult ? (
            <div className="flex-1 overflow-y-auto space-y-8 p-2">
                
                <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-900 font-medium flex items-center gap-2">
                    <Search size={20}/> SEO Analysis for "{seoResult.keyword}"
                </div>

                {/* 1. Metrics Row (Matched Colors) */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-center">
                        <div className="text-2xl font-bold text-blue-700">{seoResult.volume}</div>
                        <div className="text-xs text-blue-600 font-semibold uppercase mt-1">Search Volume</div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 text-center">
                        <div className="text-2xl font-bold text-orange-700">{seoResult.difficulty}</div>
                        <div className="text-xs text-orange-600 font-semibold uppercase mt-1">Difficulty</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg border border-red-100 text-center">
                        <div className="text-2xl font-bold text-red-700">{seoResult.competition}</div>
                        <div className="text-xs text-red-600 font-semibold uppercase mt-1">Competition</div>
                    </div>
                </div>

                {/* 2. SEO Suggestions Section */}
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <CheckCircle className="text-gray-800" size={20} /> SEO Suggestions
                    </h3>
                    <div className="bg-white border rounded-xl shadow-sm p-2">
                        <ul className="divide-y divide-gray-100">
                            {seoResult.suggestions.map((suggestion, index) => (
                                <li key={index} className="p-3 text-gray-700 text-sm flex items-start gap-3 hover:bg-gray-50">
                                    <span className="text-green-500 font-bold">•</span> {suggestion}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* 3. Related Keywords Section (Chips) */}
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Tag className="text-gray-800" size={20} /> Related Keywords
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {seoResult.related_keywords.map((keyword, index) => (
                            <span key={index} className="px-3 py-1.5 bg-green-50 text-green-700 text-sm font-medium rounded-full border border-green-100">
                                {keyword}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        ) : (
            /* STANDARD EDITOR VIEW */
            <textarea 
              className="flex-1 p-6 border rounded-xl shadow-sm resize-none focus:ring-2 ring-indigo-500 outline-none text-lg text-gray-700"
              value={content} 
              onChange={(e) => setContent(e.target.value)} 
              placeholder={mode === "Generator" ? "Your content will appear here..." : "Results will appear here..."}
            />
        )}
      </div>
      
      {/* RIGHT TOOLBAR */}
      <div className="w-80 space-y-4">
        <div className="bg-white p-2 rounded-lg shadow-sm border flex gap-1">
          {["Generator", "Idea Lab", "SEO"].map(m => (
            <button key={m} onClick={() => {setMode(m); setContent(""); setSeoResult(null);}} 
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
                  mode===m ? "bg-gray-900 text-white shadow-md" : "text-gray-500 hover:bg-gray-100"
              }`}>
              {m}
            </button>
          ))}
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border space-y-4">
          {mode === "Generator" ? (
            <>
              <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Platform</label>
                  <select className="w-full p-2 bg-gray-50 border rounded-lg outline-none focus:border-indigo-500" 
                    onChange={(e)=>setConfig({...config, platform: e.target.value})}>
                    <option>LinkedIn</option><option>Twitter</option><option>Blog</option><option>Instagram</option>
                  </select>
              </div>
              <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Topic</label>
                  <input className="w-full p-2 bg-gray-50 border rounded-lg outline-none focus:border-indigo-500" 
                    placeholder="e.g. AI Trends" onChange={(e)=>setConfig({...config, topic: e.target.value})} />
              </div>
              <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Audience</label>
                  <input className="w-full p-2 bg-gray-50 border rounded-lg outline-none focus:border-indigo-500" 
                    placeholder="e.g. CTOs" onChange={(e)=>setConfig({...config, audience: e.target.value})} />
              </div>
              <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Core Message</label>
                  <input className="w-full p-2 bg-gray-50 border rounded-lg outline-none focus:border-indigo-500" 
                    placeholder="e.g. Efficiency is key" onChange={(e)=>setConfig({...config, key_msg: e.target.value})} />
              </div>
              <div className="pt-2 space-y-2">
                  <button onClick={()=>runAction("blueprint")} className="w-full bg-white border-2 border-indigo-100 text-indigo-600 py-2.5 rounded-lg font-bold hover:bg-indigo-50 transition-colors">
                    ⚡ Blueprint (Free)
                  </button>
                  <button onClick={()=>runAction("write")} disabled={loading} className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 shadow-md transition-all">
                    {loading ? "Writing..." : "🧠 AI Write"}
                  </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">
                      {mode === "SEO" ? "Target Keyword" : "Niche / Industry"}
                  </label>
                  <input className="w-full p-3 bg-gray-50 border rounded-lg outline-none focus:border-indigo-500" 
                    placeholder={mode === "SEO" ? "e.g. Digital Marketing" : "e.g. Fitness"} 
                    onChange={(e)=>setExtraInput(e.target.value)} />
              </div>
              
              <button onClick={()=>runAction(mode === "SEO" ? "seo" : "idea")} disabled={loading} 
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md mt-4 transition-all">
                {loading ? "Running..." : `Run ${mode}`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
