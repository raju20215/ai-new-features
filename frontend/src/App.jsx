import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Writer from "./pages/Writer";
import Creator from "./pages/Creator";
import Analyzer from "./pages/Analyzer";
import Business from "./pages/Business";
import ContractReview from "./pages/ContractReview";
import AgentBuilder from "./pages/AgentBuilder";
import { Bot, PenTool, FileText, PieChart, Shield, Cpu } from "lucide-react";

function App() {
  return (
    <Router>
      <div className="flex h-screen">
        <div className="w-64 bg-white border-r p-4 flex flex-col">
          <h1 className="text-2xl font-bold text-indigo-600 mb-8 flex items-center gap-2"><Cpu/> AI Feature ?</h1>
          <nav className="space-y-2">
            <Link to="/" className="flex items-center gap-3 p-3 rounded hover:bg-indigo-50 text-gray-700 font-medium"><PenTool size={18}/> Writer</Link>
            <Link to="/creator" className="flex items-center gap-3 p-3 rounded hover:bg-indigo-50 text-gray-700 font-medium"><Bot size={18}/> Creator</Link>
            <Link to="/analyzer" className="flex items-center gap-3 p-3 rounded hover:bg-indigo-50 text-gray-700 font-medium"><FileText size={18}/> Analyzer</Link>
            <div className="border-t my-2"></div>
            <Link to="/business" className="flex items-center gap-3 p-3 rounded bg-blue-50 text-blue-700 font-bold"><PieChart size={18}/> Business Intel</Link>
            <Link to="/contract" className="flex items-center gap-3 p-3 rounded bg-purple-50 text-purple-700 font-bold"><Shield size={18}/> Contract Review</Link>
            <div className="border-t my-2"></div>
            <Link to="/agents" className="flex items-center gap-3 p-3 rounded bg-green-50 text-green-700 font-bold"><Bot size={18}/> Agent Factory</Link>
          </nav>
        </div>
        <div className="flex-1 overflow-auto p-8 bg-slate-50">
          <Routes>
            <Route path="/" element={<Writer />} />
            <Route path="/creator" element={<Creator />} />
            <Route path="/analyzer" element={<Analyzer />} />
            <Route path="/business" element={<Business />} />
            <Route path="/contract" element={<ContractReview />} />
            <Route path="/agents" element={<AgentBuilder />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
export default App;
