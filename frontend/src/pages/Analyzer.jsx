import { useState, useEffect } from "react";
import axios from "axios";
import {
    MessageSquare, FileText, UploadCloud, AlertTriangle,
    CheckCircle, Search, Lightbulb, TrendingUp, DollarSign,
    ArrowRight, Tag, ShieldAlert, Clock, Users, Activity, Layers,
    LayoutDashboard
} from "lucide-react";
import Timeline from "../components/Timeline";
import EntityList from "../components/EntityList";

export default function Analyzer() {
    const [files, setFiles] = useState({});
    const [activeDoc, setActiveDoc] = useState(null);
    const [viewMode, setViewMode] = useState("report"); // "report" or "chat"

    const [chat, setChat] = useState([]);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [profession, setProfession] = useState("Analyst");

    // Data states
    const [overviewData, setOverviewData] = useState(null);
    const [timelineData, setTimelineData] = useState(null);
    const [entityData, setEntityData] = useState(null);
    const [riskData, setRiskData] = useState(null);

    const api = "http://localhost:5000/api";

    useEffect(() => {
        if (!activeDoc && Object.keys(files).length > 0) {
            setActiveDoc(Object.keys(files)[0]);
        }
    }, [files, activeDoc]);

    // Reset data when doc changes
    useEffect(() => {
        setOverviewData(null);
        setTimelineData(null);
        setEntityData(null);
        setRiskData(null);
        setChat([]);
        if (activeDoc) {
            runFullAnalysis();
        }
    }, [activeDoc]);

    const handleUpload = async (e) => {
        const uploadedFiles = Array.from(e.target.files);
        if (uploadedFiles.length === 0) return;

        setLoading(true);
        const newFiles = { ...files };
        let firstNewFile = null;
        for (const file of uploadedFiles) {
            const formData = new FormData();
            formData.append("file", file);
            try {
                const res = await axios.post(`${api}/upload`, formData);
                newFiles[res.data.filename] = res.data.text;
                if (!firstNewFile) firstNewFile = res.data.filename;
            } catch (err) { console.error(err); }
        }
        setFiles(newFiles);
        if (!activeDoc && firstNewFile) setActiveDoc(firstNewFile);
        setLoading(false);
        e.target.value = "";
    };

    const runFullAnalysis = async () => {
        if (!activeDoc) return;
        setLoading(true);
        try {
            // Parallel fetch for speed
            const text = files[activeDoc];

            // 1. Overview
            axios.post(`${api}/business/analyze`, { text, use_llm: true })
                .then(res => setOverviewData(res.data))
                .catch(e => console.error("Overview error", e));

            // 2. Timeline
            axios.post(`${api}/analyzer/timeline`, { text })
                .then(res => setTimelineData(res.data.events))
                .catch(e => console.error("Timeline error", e));

            // 3. Entities
            axios.post(`${api}/analyzer/entities`, { text })
                .then(res => setEntityData(res.data.entities))
                .catch(e => console.error("Entities error", e));

            // 4. Risks
            axios.post(`${api}/analyzer/risks`, { text })
                .then(res => setRiskData(res.data.result))
                .catch(e => console.error("Risks error", e));

        } catch (err) { console.error(err); }
        setLoading(false);
    };

    const runChat = async (overrideQ = "") => {
        const q = overrideQ || question;
        if (!q) return;

        const newChat = [...chat, { role: "user", text: q }];
        setChat(newChat);
        setQuestion("");
        setLoading(true);

        const context = activeDoc ? files[activeDoc] : "";
        try {
            const res = await axios.post(`${api}/analyzer/chat`, { context, question: q, profession });
            setChat([...newChat, { role: "ai", text: res.data.result }]);
        } catch (err) { alert("Chat Error"); }
        setLoading(false);
    };

    const handleSuggestionClick = (q) => {
        setViewMode("chat");
        runChat(q);
    };

    const StatCard = ({ icon: Icon, label, value, color }) => (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${color.replace("text-", "bg-").replace("600", "50").replace("500", "50")}`}>
                <Icon className={color} size={20} />
            </div>
            <div>
                <div className="text-xs font-bold text-gray-400 uppercase">{label}</div>
                <div className="text-lg font-bold text-gray-800">{value}</div>
            </div>
        </div>
    );

    return (
        <div className="flex h-full gap-6 bg-gray-50/50">

            {/* SIDEBAR */}
            <div className="w-72 flex flex-col gap-4 border-r pr-4 bg-white p-4">
                <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white shadow-lg">
                    <h3 className="font-bold flex items-center gap-2 text-lg"><FileText size={20} /> Analyzer</h3>
                    <p className="text-blue-100 text-xs mt-1 opacity-80">{Object.keys(files).length} files loaded</p>
                </div>

                <label className="group flex flex-col items-center justify-center w-full h-24 border-2 border-indigo-100 border-dashed rounded-xl cursor-pointer bg-indigo-50/50 hover:bg-indigo-50 transition-all">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {loading ? <span className="text-indigo-500 font-bold animate-pulse">Processing...</span> : (
                            <>
                                <UploadCloud className="text-indigo-400 mb-1 group-hover:scale-110 transition-transform" />
                                <p className="text-xs text-gray-500 font-semibold">Click to Upload</p>
                            </>
                        )}
                    </div>
                    <input type="file" multiple className="hidden" onChange={handleUpload} disabled={loading} />
                </label>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                    {Object.keys(files).map(fname => (
                        <div key={fname}
                            onClick={() => { setActiveDoc(fname); }}
                            className={`p-3 rounded-lg cursor-pointer text-sm font-medium flex items-center gap-2 transition-all border ${activeDoc === fname ? "bg-white border-indigo-200 shadow-sm text-indigo-700 ring-1 ring-indigo-50" : "border-transparent text-gray-600 hover:bg-gray-100"
                                }`}
                        >
                            <FileText size={16} className={activeDoc === fname ? "text-indigo-500" : "text-gray-400"} />
                            <span className="truncate">{fname}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* MAIN DASHBOARD */}
            <div className="flex-1 flex flex-col overflow-hidden bg-white rounded-l-2xl shadow-sm border-l border-gray-100">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">{activeDoc || "Select a Document"}</h2>
                        <div className="flex gap-2 mt-1">
                            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-500">Business Intelligence Mode</span>
                        </div>
                    </div>

                    <div className="flex bg-gray-100 p-1 rounded-lg shadow-inner">
                        <button onClick={() => setViewMode("report")} className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-bold transition-all ${viewMode === "report" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                            <LayoutDashboard size={16} /> Full Report
                        </button>
                        <button onClick={() => setViewMode("chat")} className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-bold transition-all ${viewMode === "chat" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                            <MessageSquare size={16} /> Strategic Chat
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    {!activeDoc ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-300">
                            <Search size={64} className="mb-4 opacity-20" />
                            <p>Select a document to unlock insights.</p>
                        </div>
                    ) : (
                        <>
                            {/* UNIFIED REPORT VIEW */}
                            {viewMode === "report" && (
                                <div className="space-y-8">
                                    {!overviewData ? (
                                        <div className="text-center py-20">
                                            <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4" />
                                            <p className="text-gray-500">Generating Business Intelligence Report...</p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* 1. Top Metrics */}
                                            <div className="grid grid-cols-3 gap-4">
                                                <StatCard icon={TrendingUp} label="Sentiment" value={overviewData.sentiment.label} color={overviewData.sentiment.label === "Positive" ? "text-green-600" : "text-red-500"} />
                                                <StatCard icon={Users} label="Entities" value={(overviewData.entities.Companies?.length || 0) + (overviewData.entities.Financials?.length || 0)} color="text-indigo-600" />
                                                <StatCard icon={AlertTriangle} label="Risk Signals" value={overviewData.insights.length} color={overviewData.insights.length > 0 ? "text-orange-500" : "text-green-600"} />
                                            </div>

                                            {/* 2. Executive Summary */}
                                            {overviewData.ai_report && (
                                                <div className="bg-white p-6 rounded-xl border border-indigo-50 shadow-sm">
                                                    <h3 className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2"><Lightbulb size={20} className="text-yellow-500" /> Executive Summary</h3>
                                                    <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed">
                                                        {overviewData.ai_report.summary}
                                                    </div>

                                                    {/* Suggested Questions Chips */}
                                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                                        <p className="text-xs font-bold text-gray-400 uppercase mb-2">Suggested Follow-ups:</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {overviewData.ai_report.suggested_questions.map((sq, i) => (
                                                                <button key={i} onClick={() => handleSuggestionClick(sq)}
                                                                    className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-medium rounded-full hover:bg-indigo-100 transition-colors border border-indigo-100">
                                                                    {sq}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* 3. Two-Column Layout: Timeline & Entities */}
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                {/* Timeline */}
                                                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                                                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Clock size={18} /> Key Timeline</h3>
                                                    <div className="max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                                                        {timelineData ? <Timeline events={timelineData} /> : <p className="text-gray-400 italic">Loading timeline...</p>}
                                                    </div>
                                                </div>

                                                {/* Entities */}
                                                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                                                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Users size={18} /> Involved Entities</h3>
                                                    <div className="max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                                                        {entityData ? <EntityList entities={entityData} /> : <p className="text-gray-400 italic">Loading entities...</p>}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* 4. Business Risks (Full Width) */}
                                            <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                                                <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2"><ShieldAlert /> Commercial & Operational Risks</h3>
                                                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                                                    {riskData || "Analyzing risks..."}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* CHAT VIEW */}
                            {viewMode === "chat" && (
                                <div className="h-full flex flex-col">
                                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 pb-4">
                                        {chat.length === 0 && (
                                            <div className="text-center mt-20">
                                                <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <MessageSquare className="text-indigo-500" size={32} />
                                                </div>
                                                <h3 className="font-bold text-gray-800 text-lg">Strategic Business Chat</h3>
                                                <p className="text-gray-500 text-sm mb-6">Ask about revenue, compliance, or strategy.</p>

                                                {overviewData?.ai_report?.suggested_questions && (
                                                    <div className="flex flex-col gap-2 max-w-md mx-auto">
                                                        {overviewData.ai_report.suggested_questions.map((sq, i) => (
                                                            <button key={i} onClick={() => runChat(sq)}
                                                                className="p-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:border-indigo-300 hover:text-indigo-700 hover:shadow-sm transition-all text-left">
                                                                "{sq}"
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {chat.map((msg, i) => (
                                            <div key={i} className={`p-4 rounded-2xl max-w-[85%] shadow-sm ${msg.role === "user" ? "bg-indigo-600 text-white ml-auto rounded-br-none" : "bg-white border border-gray-200 text-gray-800 rounded-bl-none"
                                                }`}>
                                                <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>
                                            </div>
                                        ))}
                                        {loading && <div className="text-xs text-gray-400 animate-pulse ml-2">AI is thinking...</div>}
                                    </div>
                                    <div className="flex gap-2 p-2 bg-white border rounded-xl shadow-sm">
                                        <input className="flex-1 p-2 bg-transparent outline-none text-sm"
                                            placeholder="Ask about revenue, strategy, or risks..." value={question} onChange={(e) => setQuestion(e.target.value)} onKeyPress={(e) => e.key === "Enter" && runChat()} />
                                        <button onClick={() => runChat()} disabled={loading} className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors">
                                            <ArrowRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
