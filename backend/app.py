from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import json
from google import genai
from utils_hybrid import *
from business_module.processor import process_business_text
from contract_module.reviewer import review_contract
from agent_module.engine import load_agents, save_agent, delete_agent, run_agent_chat

load_dotenv()
app = Flask(__name__)
CORS(app)

def ask_gemini(prompt, json_mode=False):
    try:
        client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        config = {"response_mime_type": "application/json"} if json_mode else {}
        res = client.models.generate_content(model="gemini-2.0-flash", contents=prompt, config=config)
        return res.text
    except Exception as e: return str(e)

# CORE
@app.route("/api/upload", methods=["POST"])
def upload():
    if "file" not in request.files: return jsonify({"error": "No file"}), 400
    return jsonify({"filename": request.files["file"].filename, "text": extract_text(request.files["file"])})

# AGENTS
@app.route("/api/agents", methods=["GET"])
def get_agents(): return jsonify(load_agents())

@app.route("/api/agents/save", methods=["POST"])
def save_new_agent(): return jsonify(save_agent(request.json))

@app.route("/api/agents/delete", methods=["POST"])
def remove_agent(): return jsonify(delete_agent(request.json["name"]))

@app.route("/api/agent/chat", methods=["POST"])
def chat_agent():
    d = request.json
    return jsonify({"result": run_agent_chat(d["config"], d["history"], d["message"], d.get("file_context"))})

@app.route("/api/agents/generate", methods=["POST"])
def generate_agent_config():
    prompt = f"""
    Act as AI Architect. Create Agent Config for: "{request.json.get('description')}"
    JSON Format:
    {{ "name": "Name", "role_description": "Role", "tone": "Tone", "skills": ["Skill1"], "custom_instructions": "Instructions" }}
    """
    try:
        raw = ask_gemini(prompt, json_mode=True)
        return jsonify(json.loads(raw))
    except: return jsonify({"error": "Failed"}), 500

# OTHERS (Preserved)
@app.route("/api/grammar", methods=["POST"])
def grammar():
    f, c = local_grammar_check(request.json.get("text", ""))
    return jsonify({"fixed": f, "count": c})

@app.route("/api/stats", methods=["POST"])
def stats(): return jsonify(get_readability_stats(request.json.get("text", "")))

@app.route("/api/writer/rewrite", methods=["POST"])
def rewrite():
    d = request.json
    return jsonify({"result": ask_gemini(f"Rewrite. Tone: {d['tone']}. Format: {d['format']}. Goal: {d['goal']}.\n{d['text']}")})

@app.route("/api/writer/chat", methods=["POST"])
def writer_chat(): return jsonify({"result": ask_gemini(f"Text: {request.json['text']}\nReq: {request.json['request']}")})

@app.route("/api/creator/template", methods=["POST"])
def creator_template(): return jsonify({"result": generate_template(request.json['platform'], request.json['topic'], request.json['audience'])})

@app.route("/api/creator/write", methods=["POST"])
def creator_write():
    d = request.json
    prompt = f"""
    Write {d['platform']} post.
    Inputs: Topic: {d['topic']}, Audience: {d['audience']}, Key: {d['key_msg']}, CTA: {d['cta']}
    Structure: {d['structure']}
    
    OUTPUT:
    ### 1. 📝 Content
    ### 2. 🎨 Visuals
    ### 3. 🚀 Strategy
    """
    return jsonify({"result": ask_gemini(prompt)})

@app.route("/api/creator/idea", methods=["POST"])
def creator_idea(): return jsonify({"result": ask_gemini(f"5 Viral Ideas for: {request.json['niche']}")})

@app.route("/api/creator/seo", methods=["POST"])
def creator_seo():
    prompt = f"SEO Analysis for '{request.json['keyword']}'. JSON Format: {{ 'keyword': '', 'competition': 'Low/High', 'difficulty': 'Easy/Hard', 'volume': '', 'suggestions': [], 'related_keywords': [] }}"
    return jsonify(json.loads(ask_gemini(prompt, json_mode=True)))

@app.route("/api/business/analyze", methods=["POST"])
def business_analyze(): return jsonify(process_business_text(request.json.get("text", ""), True))

@app.route("/api/analyzer/timeline", methods=["POST"])
def analyzer_timeline(): return jsonify({"events": extract_timeline(request.json['text'])})

@app.route("/api/analyzer/compare", methods=["POST"])
def analyzer_compare():
    a, r = compare_docs(request.json['text1'], request.json['text2'])
    return jsonify({"added": a, "removed": r})

@app.route("/api/analyzer/compare/insight", methods=["POST"])
def analyzer_compare_insight():
    return jsonify({"result": ask_gemini(f"Compare:\nA: {request.json['text1'][:10000]}\nB: {request.json['text2'][:10000]}")})

@app.route("/api/analyzer/chat", methods=["POST"])
def analyzer_chat():
    d = request.json
    return jsonify({"result": ask_gemini(f"Role: {d['profession']}. Context: {d['context'][:30000]}. Q: {d['question']}")})

@app.route("/api/contract/review", methods=["POST"])
def contract_review():
    return jsonify(review_contract(request.json.get("text", ""), request.json.get("mode", "local")))

if __name__ == "__main__":
    app.run(debug=True, port=5000)
