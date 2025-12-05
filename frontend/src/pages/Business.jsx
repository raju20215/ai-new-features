import { useState } from "react";
import axios from "axios";
import { UploadCloud } from "lucide-react";

export default function Business() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const api = "http://localhost:5000/api";

  // New: Handle File Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(`${api}/upload`, formData);
      setText(res.data.text); // Auto-fill the text area
    } catch (err) {
      console.error(err);
      alert("Error processing file. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${api}/business/analyze`, { text, use_llm: true });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Error analyzing text.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-6 h-full">
      {/* Input Column */}
      <div className="w-1/3 flex flex-col">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          📊 Business Intel
        </h2>

        {/* File Uploader */}
        <div className="mb-4 p-4 bg-white border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition-colors relative">
            <div className="flex items-center justify-center gap-2 text-gray-500">
                <UploadCloud size={20}/>
                <span className="text-sm font-medium">Upload Report / Strategy Doc</span>
            </div>
            <input 
                type="file" 
                onChange={handleFileUpload} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept=".pdf,.docx,.txt,.md"
            />
        </div>

        <textarea 
          className="flex-1 p-4 border rounded-lg shadow-sm mb-4 resize-none focus:ring-2 ring-blue-500 outline-none"
          placeholder="Or paste text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        
        <button 
          onClick={analyze} 
          disabled={loading || !text.trim()} 
          className={`py-3 rounded-lg font-bold transition-all shadow-sm ${
            loading || !text.trim() ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {loading ? "Processing..." : "🔍 Generate Insights"}
        </button>
      </div>

      {/* Results Column */}
      <div className="flex-1 overflow-y-auto space-y-6 p-2">
        {result ? (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow border text-center">
                <div className="text-xs font-bold text-gray-400 uppercase">Sentiment</div>
                <div className={`text-xl font-bold ${result.sentiment.label === "Positive" ? "text-green-600" : result.sentiment.label === "Negative" ? "text-red-600" : "text-gray-700"}`}>
                  {result.sentiment.label}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow border text-center">
                <div className="text-xs font-bold text-gray-400 uppercase">Complexity</div>
                <div className="text-xl font-bold text-indigo-600">
                  {result.stats.is_complex ? "High (Hybrid)" : "Low (Local)"}
                </div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow border text-center">
                <div className="text-xs font-bold text-gray-400 uppercase">Key Entities</div>
                <div className="text-xl font-bold text-gray-800">
                  {(result.entities.Companies?.length || 0) + (result.entities.Financials?.length || 0)}
                </div>
              </div>
            </div>

            {/* Auto-Detected Signals */}
            <div className="bg-white p-6 rounded-lg shadow border">
              <h3 className="font-bold text-lg mb-4 text-gray-800">🚨 Signals Detected</h3>
              <div className="space-y-2">
                {result.insights && result.insights.length > 0 ? (
                  result.insights.map((ins, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <span className="bg-blue-100 text-blue-800 text-[10px] uppercase font-bold px-2 py-1 rounded tracking-wide">
                        {ins.type}
                      </span>
                      <span className="text-gray-700 text-sm font-medium">{ins.msg}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-400 italic text-sm">No critical signals detected locally.</div>
                )}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white p-6 rounded-lg shadow border">
              <h3 className="font-bold text-lg mb-2 text-gray-800">📝 Executive Summary</h3>
              <p className="text-gray-600 leading-relaxed text-sm">{result.summary}</p>
            </div>

            {/* AI Strategic Advice */}
            {result.llm_analysis && (
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-lg shadow-sm border border-indigo-100">
                <h3 className="font-bold text-lg mb-3 text-indigo-900">🧠 AI Strategic Advice</h3>
                <div className="prose text-sm text-gray-800 whitespace-pre-wrap">
                  {result.llm_analysis}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 border-2 border-dashed rounded-lg bg-gray-50 m-2">
            <UploadCloud size={48} className="mb-4 opacity-20"/>
            <p>Upload a file or paste text to begin analysis.</p>
          </div>
        )}
      </div>
    </div>
  );
}
