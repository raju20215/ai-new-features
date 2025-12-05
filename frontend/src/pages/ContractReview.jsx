import { useState } from "react";
import axios from "axios";
import { 
  FileText, UploadCloud, AlertTriangle, CheckCircle, 
  Briefcase, ShoppingCart, Shield, User, Package, Globe, ArrowLeft 
} from "lucide-react";

export default function ContractReview() {
  const api = "http://localhost:5000/api";
  
  const [step, setStep] = useState(1);
  const [contractType, setContractType] = useState("");
  const [text, setText] = useState("");
  const [mode, setMode] = useState("local");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await axios.post(`${api}/upload`, formData);
      setText(res.data.text);
    } catch (err) {
      alert("Error parsing contract file.");
    } finally {
      setLoading(false);
    }
  };

  const review = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${api}/contract/review`, { text, mode });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Error running contract review.");
    } finally {
      setLoading(false);
    }
  };

  const local = result?.local;
  const llmReview = result?.llm_review;

  const getScoreColor = (score) => {
    if (score < 30) return "text-green-600";
    if (score < 70) return "text-orange-500";
    return "text-red-600";
  };

  const TypeCard = ({ icon: Icon, title, desc, type }) => (
    <div onClick={() => { setContractType(type); setStep(2); }}
      className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-indigo-500 hover:shadow-md cursor-pointer transition-all group">
      <div className="flex items-center gap-4 mb-3">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
          <Icon size={24} />
        </div>
        <h3 className="font-bold text-gray-800 text-lg">{title}</h3>
      </div>
      <p className="text-sm text-gray-500">{desc}</p>
    </div>
  );

  // VISUAL CLAUSE CARD (Big, Scrollable, Yellow Highlight)
  const ClauseCard = ({ type, text }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-all h-80 flex flex-col group">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
        <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-sm group-hover:animate-pulse"></div>
        <span className="text-sm font-bold uppercase text-gray-700 tracking-wide">{type}</span>
      </div>
      
      {/* Aesthetic Placeholder Lines */}
      <div className="space-y-2 mb-4 opacity-30">
        <div className="h-1.5 bg-gray-400 rounded w-3/4"></div>
        <div className="h-1.5 bg-gray-400 rounded w-full"></div>
      </div>

      {/* Scrollable Text Content */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 overflow-y-auto flex-1 custom-scrollbar shadow-inner">
        <p className="text-sm text-gray-800 leading-relaxed font-medium whitespace-pre-wrap">"{text}"</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-indigo-900 flex items-center gap-2">
          {step === 2 && <button onClick={() => {setStep(1); setResult(null);}} className="hover:bg-gray-200 p-1 rounded-full mr-2"><ArrowLeft size={20}/></button>}
          <FileText size={24}/> {step === 1 ? "Upload Contract" : `Reviewing: ${contractType}`}
        </h2>
      </div>

      {step === 1 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 overflow-y-auto p-2">
          <TypeCard icon={Briefcase} title="Selling" desc="General sales agreement." type="Selling" />
          <TypeCard icon={ShoppingCart} title="Buying" desc="General customer agreement." type="Buying" />
          <TypeCard icon={Shield} title="NDA" desc="Non-Disclosure." type="NDA" />
          <TypeCard icon={User} title="Services" desc="Consulting/Contractor." type="Services" />
          <TypeCard icon={Package} title="Goods" desc="Supply Chain." type="Goods" />
          <TypeCard icon={Globe} title="SaaS" desc="Software License." type="SaaS" />
        </div>
      )}

      {step === 2 && (
        <div className="flex gap-6 h-full overflow-hidden">
          {/* LEFT CONTROLS */}
          <div className="w-1/3 flex flex-col space-y-4">
            <div className="p-6 border-2 border-dashed border-indigo-200 rounded-xl bg-indigo-50/50 hover:bg-indigo-50 transition-colors relative group cursor-pointer text-center">
                <UploadCloud size={32} className="mx-auto text-indigo-400 mb-2"/>
                <span className="text-sm font-semibold text-indigo-700 block">Upload File</span>
                <span className="text-xs text-indigo-400">(PDF, DOCX)</span>
                <input type="file" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.docx,.txt"/>
            </div>
            <textarea className="flex-1 p-4 border rounded-xl shadow-sm resize-none text-sm focus:ring-2 ring-indigo-500 outline-none" placeholder="Or paste contract text here..." value={text} onChange={(e) => setText(e.target.value)}/>
            <div className="bg-white p-3 rounded border shadow-sm">
               <div className="font-semibold text-xs text-gray-500 uppercase mb-2">Mode</div>
               <div className="flex gap-4">
                 <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="mode" value="local" checked={mode === "local"} onChange={() => setMode("local")} className="text-indigo-600"/> <span className="text-sm">Local</span></label>
                 <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="mode" value="llm" checked={mode === "llm"} onChange={() => setMode("llm")} className="text-indigo-600"/> <span className="text-sm">AI Expert</span></label>
               </div>
            </div>
            <button onClick={review} disabled={loading || !text.trim()} className={`py-3 rounded-lg font-bold text-white transition-all shadow-md ${loading || !text.trim() ? "bg-gray-300" : "bg-indigo-600 hover:bg-indigo-700"}`}>{loading ? "Analyzing..." : "?? Analyze Now"}</button>
          </div>

          {/* RIGHT RESULTS */}
          <div className="flex-1 overflow-y-auto pr-2 space-y-6 pb-10">
            {!result && <div className="flex items-center justify-center h-full text-gray-400 bg-gray-50 rounded-xl border">Select a file to see the breakdown.</div>}
            {local && (
              <>
                {/* 1. MISSING CONCEPTS (Playbook Feature) */}
                {local.missing_clauses.length > 0 ? (
                    <div className="bg-red-50 border-l-4 border-red-500 p-5 rounded-r-xl shadow-sm flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="text-red-600" size={24} />
                            <h3 className="text-red-900 font-bold text-lg">Missing Critical Concepts</h3>
                        </div>
                        <p className="text-red-700 text-sm">This document is missing <b>{local.missing_clauses.length}</b> standard clauses.</p>
                        <div className="flex flex-wrap gap-2">
                            {local.missing_clauses.map((m, i) => (
                                <span key={i} className="bg-white text-red-600 border border-red-200 px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1">
                                    <CheckCircle size={12} className="text-red-400"/> {m}
                                </span>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r-xl shadow-sm flex items-center gap-3">
                        <CheckCircle className="text-green-600" size={24} />
                        <span className="text-green-800 font-bold">All standard clauses detected.</span>
                    </div>
                )}

                {/* 2. CLAUSE CARDS (Big & Scrollable) */}
                {local.clauses.length > 0 && (
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                            ?? Detected Clauses ({local.clauses.length})
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {local.clauses.map((c, i) => <ClauseCard key={i} type={c.type} text={c.text} />)}
                        </div>
                    </div>
                )}

                {/* 3. SCORECARD (Risk & Complexity) */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow-sm border text-center relative overflow-hidden">
                        <div className="text-xs font-bold text-gray-500 uppercase z-10 relative">Risk Score</div>
                        <div className={`text-4xl font-bold ${getScoreColor(local.risk_score)} z-10 relative`}>{local.risk_score}/100</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
                        <div className="text-xs font-bold text-gray-500 uppercase">Complexity</div>
                        <div className="text-xl font-bold text-gray-800 mt-1">{local.complexity.level}</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
                        <div className="text-xs font-bold text-gray-500 uppercase">Keywords</div>
                        <div className="text-xl font-bold text-blue-600 mt-1">{local.keywords.length}</div>
                    </div>
                </div>

                {/* 4. AI ADVICE */}
                {result.mode === "llm" && llmReview && (
                    <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl border border-indigo-100 shadow-sm">
                        <h3 className="font-bold text-lg text-indigo-900 mb-4">?? AI Senior Counsel Report</h3>
                        <div className="prose prose-sm max-w-none text-gray-700 font-sans whitespace-pre-wrap">
                            {llmReview}
                        </div>
                    </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
