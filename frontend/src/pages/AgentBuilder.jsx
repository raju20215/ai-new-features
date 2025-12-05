import { useState, useEffect } from "react";
import axios from "axios";
import { Bot, Save, Trash2, Play, Settings, Plus, Sparkles, Wand2, Paperclip, X, BarChart2, Briefcase, Calculator } from "lucide-react";

export default function AgentBuilder() {
  const api = "http://localhost:5000/api";
  
  const [agents, setAgents] = useState([]);
  const [activeAgent, setActiveAgent] = useState(null);
  const [view, setView] = useState("config"); // "config" or "chat"
  
  const [genPrompt, setGenPrompt] = useState("");
  const [genLoading, setGenLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    role_description: "",
    tone: "Professional",
    skills: [],
    tools_enabled: [],
    custom_instructions: ""
  });
  
  const [chatHistory, setChatHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);

  const TEMPLATES = {
      "Data Analyst": {
          name: "Data Wizard",
          role_description: "Senior Data Analyst. I process CSV data locally.",
          tone: "Analytical",
          skills: ["Python", "SQL", "Data Visualization"],
          tools_enabled: ["Data Analysis", "Calculator"],
          custom_instructions: "Analyze data tables precisely. Provide summary statistics and identify trends."
      },
      "Business Strategist": {
          name: "Strategy Engine",
          role_description: "Business Strategist. I detect risks and sentiment.",
          tone: "Direct & Professional",
          skills: ["Risk Detection", "SWOT Analysis"],
          tools_enabled: ["Strategy Engine"],
          custom_instructions: "Scan text for business risks, opportunities, and sentiment signals."
      },
      "Marketing Pro": {
          name: "Growth Guru",
          role_description: "Digital Marketing Expert.",
          tone: "Persuasive",
          skills: ["Copywriting", "SEO"],
          tools_enabled: [],
          custom_instructions: "Focus on viral hooks, CTAs, and audience engagement."
      }
  };

  useEffect(() => { fetchAgents(); }, []);

  const fetchAgents = async () => {
    try {
        const res = await axios.get(`${api}/agents`);
        setAgents(res.data);
    } catch (e) { console.error("Backend offline?"); }
  };

  const applyTemplate = (key) => setForm(TEMPLATES[key]);

  const handleSave = async () => {
    if (!form.name) return alert("Name is required");
    await axios.post(`${api}/agents/save`, form);
    fetchAgents();
    alert("Agent Saved!");
  };

  const handleDelete = async (name) => {
    if(!confirm("Delete this agent?")) return;
    await axios.post(`${api}/agents/delete`, { name });
    fetchAgents();
    createNew();
  };

  const selectAgent = (agent) => {
    setActiveAgent(agent);
    setForm(agent);
    setChatHistory([]);
    setView("config");
  };

  const createNew = () => {
    setActiveAgent(null);
    setForm({ name: "", role_description: "", tone: "Professional", skills: [], tools_enabled: [], custom_instructions: "" });
    setView("config");
  };

  const handleMagicGenerate = async () => {
      if (!genPrompt.trim()) return;
      setGenLoading(true);
      try {
          const res = await axios.post(`${api}/agents/generate`, { description: genPrompt });
          if (res.data.error) alert(res.data.error);
          else setForm({ ...res.data, tools_enabled: ["Calculator"] });
      } catch (err) { alert("Failed to generate."); }
      setGenLoading(false);
  };

  const handleFileUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);
      try {
          const res = await axios.post(`${api}/upload`, formData);
          setAttachedFile({ name: res.data.filename, text: res.data.text });
      } catch { alert("Upload failed"); }
      setLoading(false);
  };

  const sendMessage = async () => {
    if (!input.trim() && !attachedFile) return;
    
    const userMsg = { 
        role: "user", 
        text: input, 
        file: attachedFile ? attachedFile.name : null 
    };
    
    setChatHistory([...chatHistory, userMsg]);
    const msgPayload = input;
    const filePayload = attachedFile;
    
    setInput("");
    setAttachedFile(null);
    setLoading(true);

    try {
        const res = await axios.post(`${api}/agent/chat`, {
            config: form,
            history: chatHistory,
            message: msgPayload,
            file_context: filePayload
        });
        setChatHistory(prev => [...prev, { role: "ai", text: res.data.result }]);
    } catch (err) { alert("Chat Error"); }
    setLoading(false);
  };

  const toggleSkill = (skill) => {
      const current = form.skills || [];
      if (current.includes(skill)) setForm({ ...form, skills: current.filter(s => s !== skill) });
      else setForm({ ...form, skills: [...current, skill] });
  };

  const toggleTool = (tool) => {
      const current = form.tools_enabled || [];
      if (current.includes(tool)) setForm({ ...form, tools_enabled: current.filter(t => t !== tool) });
      else setForm({ ...form, tools_enabled: [...current, tool] });
  };

  const SKILL_OPTIONS = ["Python", "SQL", "Data Visualization", "Excel", "Statistics", "SWOT Analysis", "Risk Assessment", "SEO", "Copywriting"];
  const TOOL_OPTIONS = [
      { id: "Data Analysis", icon: BarChart2, desc: "Process CSV/Tables" },
      { id: "Strategy Engine", icon: Briefcase, desc: "Detect Risks/Sentiment" },
      { id: "Calculator", icon: Calculator, desc: "Math operations" }
  ];

  return (
    <div className="flex gap-6 h-full">
      {/* SIDEBAR */}
      <div className="w-64 flex flex-col gap-4 border-r pr-4">
        <button onClick={createNew} className="bg-indigo-600 text-white p-3 rounded-lg flex items-center gap-2 justify-center font-bold hover:bg-indigo-700 shadow-md transition-all"><Plus size={20}/> New Agent</button>
        <div className="flex-1 overflow-y-auto space-y-2">
            {agents.map((agent, i) => (
                <div key={i} onClick={() => selectAgent(agent)} className={`p-3 rounded-lg cursor-pointer flex items-center gap-3 border transition-all ${activeAgent?.name === agent.name ? "bg-indigo-50 border-indigo-200 text-indigo-900" : "bg-white border-transparent hover:bg-gray-50"}`}>
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-full"><Bot size={18}/></div>
                    <div className="truncate"><div className="font-bold text-sm">{agent.name}</div><div className="text-xs text-gray-500 truncate w-32">{agent.role_description}</div></div>
                </div>
            ))}
        </div>
      </div>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">{activeAgent ? <><Bot className="text-indigo-600"/> {activeAgent.name}</> : "Create New Agent"}</h2>
            <div className="flex bg-gray-100 p-1 rounded-lg">
                <button onClick={() => setView("config")} className={`px-4 py-1.5 text-sm font-bold rounded-md flex items-center gap-2 ${view==="config" ? "bg-white shadow text-indigo-600" : "text-gray-500"}`}><Settings size={16}/> Configure</button>
                <button onClick={() => setView("chat")} className={`px-4 py-1.5 text-sm font-bold rounded-md flex items-center gap-2 ${view==="chat" ? "bg-white shadow text-green-600" : "text-gray-500"}`}><Play size={16}/> Test / Run</button>
            </div>
        </div>

        {view === "config" && (
            <div className="flex-1 overflow-y-auto pr-2 space-y-6">
                {/* MAGIC GENERATOR */}
                <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-5 rounded-xl shadow-lg text-white">
                    <h3 className="font-bold flex items-center gap-2 mb-2"><Sparkles size={18}/> Magic Generator</h3>
                    <div className="flex gap-2"><input className="flex-1 p-2.5 rounded-lg text-gray-900 text-sm outline-none" placeholder="e.g. A strict financial auditor..." value={genPrompt} onChange={(e) => setGenPrompt(e.target.value)} onKeyPress={(e) => e.key === "Enter" && handleMagicGenerate()} /><button onClick={handleMagicGenerate} disabled={genLoading} className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-indigo-50 flex items-center gap-2">{genLoading ? "..." : <><Wand2 size={16}/> Create</>}</button></div>
                </div>

                {/* TEMPLATES */}
                <div className="grid grid-cols-3 gap-4">
                    {Object.keys(TEMPLATES).map(k => (
                        <div key={k} onClick={() => applyTemplate(k)} className="bg-gray-50 p-3 rounded-lg border hover:border-indigo-400 cursor-pointer text-center text-sm font-bold text-gray-600 hover:text-indigo-600 transition-all">{k}</div>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2"><label className="text-xs font-bold text-gray-500 uppercase">Name</label><input className="w-full p-3 border rounded-lg bg-gray-50 outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
                    <div className="space-y-2"><label className="text-xs font-bold text-gray-500 uppercase">Tone</label><input className="w-full p-3 border rounded-lg bg-gray-50 outline-none" value={form.tone} onChange={e => setForm({...form, tone: e.target.value})} /></div>
                </div>
                <div className="space-y-2"><label className="text-xs font-bold text-gray-500 uppercase">Role</label><textarea className="w-full p-3 border rounded-lg bg-gray-50 h-20 outline-none" value={form.role_description} onChange={e => setForm({...form, role_description: e.target.value})} /></div>
                
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Skills</label>
                        <div className="flex flex-wrap gap-2">
                            {SKILL_OPTIONS.map(skill => (
                                <button key={skill} onClick={() => toggleSkill(skill)} className={`px-3 py-1.5 text-sm rounded-full border transition-all ${form.skills?.includes(skill) ? "bg-indigo-100 border-indigo-300 text-indigo-800 font-bold" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"}`}>{skill}</button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Active Tools</label>
                        <div className="flex flex-col gap-2">
                            {TOOL_OPTIONS.map(tool => (
                                <button key={tool.id} onClick={() => toggleTool(tool.id)} className={`px-3 py-2 text-sm rounded-lg border text-left flex items-center gap-2 transition-all ${form.tools_enabled?.includes(tool.id) ? "bg-green-50 border-green-300 text-green-800 font-bold" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                                    <tool.icon size={16}/> 
                                    <div><div>{tool.id}</div><div className="text-[10px] opacity-70 font-normal">{tool.desc}</div></div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                
                <div className="space-y-2"><label className="text-xs font-bold text-gray-500 uppercase">Instructions</label><textarea className="w-full p-3 border rounded-lg bg-gray-50 h-32 outline-none font-mono text-sm" value={form.custom_instructions} onChange={e => setForm({...form, custom_instructions: e.target.value})} /></div>

                <div className="flex gap-4 pt-4">
                    <button onClick={handleSave} className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md"><Save size={20}/> Save Agent</button>
                    {activeAgent && <button onClick={() => handleDelete(activeAgent.name)} className="flex items-center gap-2 bg-red-50 text-red-600 px-6 py-3 rounded-lg font-bold hover:bg-red-100 border border-red-200"><Trash2 size={20}/> Delete</button>}
                </div>
            </div>
        )}

        {view === "chat" && (
            <div className="flex flex-col h-full bg-gray-50 rounded-xl border overflow-hidden">
                <div className="bg-white p-3 border-b flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div><span className="text-xs font-bold text-gray-500 uppercase">Live: {form.name}</span></div>
                    <button onClick={() => setChatHistory([])} className="text-xs text-gray-400 hover:text-red-500">Clear</button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatHistory.length === 0 && <div className="text-center text-gray-400 mt-10"><Bot size={48} className="mx-auto mb-2 opacity-20"/><p>Chat with <b>{form.name}</b>.</p></div>}
                    {chatHistory.map((msg, i) => (
                        <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`p-3 rounded-2xl max-w-[80%] shadow-sm text-sm ${msg.role === "user" ? "bg-gray-800 text-white rounded-br-none" : "bg-white border text-gray-800 rounded-bl-none"}`}>
                                {msg.file && <div className="mb-2 px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-bold inline-flex items-center gap-1"><Paperclip size={12}/> {msg.file}</div>}
                                <div className="whitespace-pre-wrap font-mono">{msg.text}</div>
                            </div>
                        </div>
                    ))}
                    {loading && <div className="text-xs text-gray-400 ml-2 animate-pulse">Thinking...</div>}
                </div>
                <div className="p-4 bg-white border-t space-y-2">
                    {attachedFile && (
                        <div className="flex items-center justify-between bg-gray-100 p-2 rounded-lg text-xs">
                            <span className="flex items-center gap-2 text-gray-700"><Paperclip size={14}/> {attachedFile.name}</span>
                            <button onClick={() => setAttachedFile(null)} className="text-red-500 hover:bg-red-100 p-1 rounded"><X size={14}/></button>
                        </div>
                    )}
                    <div className="flex gap-2">
                        <label className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer text-gray-500 transition-colors">
                            <Paperclip size={20}/>
                            <input type="file" className="hidden" onChange={handleFileUpload} />
                        </label>
                        <input className="flex-1 p-3 border rounded-lg outline-none focus:ring-2 ring-indigo-500 transition-all" placeholder={`Message ${form.name}...`} value={input} onChange={e => setInput(e.target.value)} onKeyPress={e => e.key === "Enter" && sendMessage()} />
                        <button onClick={sendMessage} disabled={loading} className="bg-indigo-600 text-white px-6 rounded-lg font-bold hover:bg-indigo-700 transition-all">Send</button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
