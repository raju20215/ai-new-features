import json
import os
import pandas as pd
import io
import re
from google import genai
from dotenv import load_dotenv
from business_module.processor import process_business_text

load_dotenv()

AGENTS_FILE = "agents_db.json"

def load_agents():
    if not os.path.exists(AGENTS_FILE): return []
    try:
        with open(AGENTS_FILE, "r") as f: return json.load(f)
    except: return []

def save_agent(agent_data):
    agents = load_agents()
    existing = next((i for i, a in enumerate(agents) if a["name"] == agent_data["name"]), None)
    if existing is not None: agents[existing] = agent_data
    else: agents.append(agent_data)
    with open(AGENTS_FILE, "w") as f: json.dump(agents, f, indent=4)
    return agents

def delete_agent(agent_name):
    agents = load_agents()
    agents = [a for a in agents if a["name"] != agent_name]
    with open(AGENTS_FILE, "w") as f: json.dump(agents, f, indent=4)
    return agents

# --- TOOL 1: DATA ANALYST ---
def run_local_data_analysis(text, file_context=None):
    try:
        data_source = text
        # If file exists and looks like CSV, use it
        if file_context and (file_context.get("name", "").endswith(".csv") or "," in file_context.get("text", "")):
            data_source = file_context["text"]

        if data_source.count(",") < 2 or data_source.count("\n") < 1: return None
        
        df = pd.read_csv(io.StringIO(data_source), sep=None, engine="python")
        if len(df) < 2: return None
        
        stats = df.describe().to_markdown()
        return f"""
### 📊 Data Tool Result
I analyzed the data locally (Pandas).

**Source:** {file_context['name'] if file_context else 'Pasted Text'}
**Rows:** {len(df)} | **Columns:** {len(df.columns)}

**Statistical Summary:**
{stats}
"""
    except: return None

# --- TOOL 2: STRATEGY ENGINE ---
def run_local_strategy(text, file_context=None):
    target_text = text
    if file_context: target_text = file_context["text"]

    if len(target_text.split()) < 20: return None
    
    result = process_business_text(target_text, use_llm=False)
    if not result["insights"]: return None
    
    insights_str = "\n".join([f"- {i['type']}: {i['msg']}" for i in result['insights']])
    return f"""
### 🧠 Strategy Tool Result
Scan of: **{file_context['name'] if file_context else 'Text'}**

**Sentiment:** {result['sentiment']['label']}
**Key Signals:**
{insights_str}
"""

# --- TOOL 3: CALCULATOR ---
def run_calculator(text):
    try:
        match = re.search(r'calculate\s+([\d\.\s\+\-\*\/]+)', text.lower())
        if match:
            res = eval(match.group(1), {"__builtins__": None}, {})
            return f"### 🧮 Calculator: {res}"
    except: return None
    return None

# --- MAIN CHAT ROUTER ---
def run_agent_chat(agent_config, history, user_msg, file_context=None):
    """
    Updated to accept 'file_context' (Filename + Text content)
    """
    enabled_tools = agent_config.get('tools_enabled', [])
    
    # 1. CHECK TOOLS
    if "Data Analysis" in enabled_tools:
        res = run_local_data_analysis(user_msg, file_context)
        if res: return res

    if "Strategy Engine" in enabled_tools:
        res = run_local_strategy(user_msg, file_context)
        if res: return res

    if "Calculator" in enabled_tools:
        res = run_calculator(user_msg)
        if res: return res

    # 2. FALLBACK TO GEMINI
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key: return "Error: API Key Missing"
        
        client = genai.Client(api_key=api_key)
        
        # Include File Content in System Prompt
        file_prompt = ""
        if file_context:
            file_prompt = f"\n\nUSER UPLOADED FILE '{file_context['name']}':\n{file_context['text'][:30000]}\n(Use this file to answer)"

        system_prompt = f"""
        IDENTITY: You are '{agent_config['name']}', a {agent_config['role_description']}.
        TONE: {agent_config['tone']}
        INSTRUCTIONS: {agent_config.get('custom_instructions', '')}
        {file_prompt}
        """
        
        contents = [{"role": "user", "parts": [{"text": system_prompt}]}]
        for msg in history[-4:]:
            role = "model" if msg["role"] == "ai" else "user"
            contents.append({"role": role, "parts": [{"text": msg["text"]}]})
        contents.append({"role": "user", "parts": [{"text": user_msg}]})
        
        res = client.models.generate_content(model="gemini-2.0-flash", contents=contents)
        return res.text
    except Exception as e:
        return f"Agent Error: {str(e)}"
