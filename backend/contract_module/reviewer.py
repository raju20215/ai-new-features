import spacy
import re
import os
import textstat
from dotenv import load_dotenv
from google import genai
from business_module.nlp.keywords import extract_keywords
from business_module.nlp.summarizer import local_summarize
# NEW: Hugging Face for Semantic Search
from sentence_transformers import SentenceTransformer, util

load_dotenv()

# --- LOAD MODELS ---
print("⏳ Loading Models...")
try:
    nlp = spacy.load("en_core_web_lg")
except:
    try:
        nlp = spacy.load("en_core_web_sm")
    except:
        import en_core_web_sm
        nlp = en_core_web_sm.load()

# Load Hugging Face Model (Runs locally, ~80MB)
try:
    hf_model = SentenceTransformer("all-MiniLM-L6-v2")
    print("✅ Neural Model Loaded!")
except Exception as e:
    print(f"⚠️ Neural Model failed: {e}")
    hf_model = None

# --- DEFINITIONS ---
CLAUSE_ANCHORS = {
    "Termination": "Either party may terminate this agreement with written notice for cause or convenience.",
    "Confidentiality": "The receiving party shall keep all information confidential and not disclose it to third parties.",
    "Indemnification": "The provider agrees to indemnify, defend, and hold harmless the client from claims and damages.",
    "Dispute Resolution": "Any dispute arising shall be settled by binding arbitration or in the courts of specific jurisdiction.",
    "Payment Terms": "Payment is due within 30 days of the invoice date. Late fees may apply.",
    "Intellectual Property": "All intellectual property rights, ownership, and deliverables belong to the client.",
    "Force Majeure": "Neither party shall be liable for failure to perform due to acts of God, war, or natural disasters.",
    "Non-Compete": "Employee agrees not to work for a competitor or solicit clients for a period of time.",
    "Liability Cap": "The total liability shall not exceed the fees paid under this agreement."
}

# Pre-compute anchors if model exists
if hf_model:
    ANCHOR_EMBEDDINGS = {k: hf_model.encode(v, convert_to_tensor=True) for k, v in CLAUSE_ANCHORS.items()}

# --- 1. CLAUSE EXTRACTION (NEURAL + REGEX FALLBACK) ---
def extract_clauses(text):
    clauses = []
    found_types = set()
    
    # Split into paragraphs (Smart Split)
    paragraphs = [p.strip() for p in text.split('\n\n') if len(p.strip()) > 50]
    if len(paragraphs) < 3: 
        paragraphs = [p.strip() for p in text.split('\n') if len(p.strip()) > 50]

    # STRATEGY A: NEURAL SEARCH (Smart)
    if hf_model:
        # Encode paragraphs (Batch for speed)
        # Limit to first 60 paragraphs to keep it fast
        target_paragraphs = paragraphs[:60] 
        if target_paragraphs:
            para_embeddings = hf_model.encode(target_paragraphs, convert_to_tensor=True)

            for label, anchor_emb in ANCHOR_EMBEDDINGS.items():
                # Compare this clause definition against ALL paragraphs
                scores = util.cos_sim(anchor_emb, para_embeddings)[0]
                best_idx = int(scores.argmax())
                best_score = float(scores[best_idx])

                # Threshold (0.35 is usually a good match for legal text)
                if best_score > 0.35 and label not in found_types:
                    match_text = target_paragraphs[best_idx]
                    clauses.append({"type": label, "text": match_text[:1200]})
                    found_types.add(label)

    # STRATEGY B: KEYWORD FALLBACK (If Neural misses or fails)
    # This catches things specific regex is better at (like "Net 30")
    keyword_backup = {
        "Payment Terms": ["net 30", "net 60", "invoicing"],
        "Liability Cap": ["limitation of liability", "aggregate liability"]
    }
    
    for para in paragraphs:
        para_lower = para.lower()
        for label, keys in keyword_backup.items():
            if label not in found_types:
                if any(k in para_lower for k in keys):
                    clauses.append({"type": label, "text": para[:1200]})
                    found_types.add(label)

    missing = [key for key in CLAUSE_ANCHORS.keys() if key not in found_types]
    return clauses, missing

# --- 2. PLAYBOOK ENGINE (PRESERVED) ---
def analyze_playbook(text):
    """Checks against standard business rules."""
    deviations = []
    text_lower = text.lower()

    if "net 30" in text_lower or "30 days" in text_lower: pass 
    elif "due upon receipt" in text_lower:
        deviations.append({"clause": "Payment", "issue": "Immediate payment required.", "fix": "Request Net 45 or Net 60."})
    
    if "new york" not in text_lower and "delaware" not in text_lower and "california" not in text_lower:
        deviations.append({"clause": "Jurisdiction", "issue": "Governing law is uncommon.", "fix": "Standardize to NY, DE, or CA."})

    if "limitation of liability" not in text_lower:
        deviations.append({"clause": "Liability", "issue": "No Liability Cap found.", "fix": "Insert cap (e.g. 12 months fees)."})
    
    if "automatically renew" in text_lower:
        deviations.append({"clause": "Term", "issue": "Auto-renewal enabled.", "fix": "Change to 'Mutual written agreement'."})

    return deviations

# --- 3. RISK SCORING (PRESERVED) ---
def analyze_risks_local(text):
    risks = []
    text_lower = text.lower()
    risk_score = 0
    
    risk_terms = {
        "unilateral_termination": {"terms": ["may terminate", "sole discretion"], "msg": "Unilateral Termination Rights", "severity": "High", "points": 20},
        "indemnity_broad": {"terms": ["indemnify", "all claims"], "msg": "Broad Indemnification", "severity": "Medium", "points": 15},
        "arbitration": {"terms": ["binding arbitration", "waive jury"], "msg": "Mandatory Arbitration", "severity": "High", "points": 15},
        "auto_renewal": {"terms": ["automatically renew", "auto-renewal"], "msg": "Auto-Renewal Clause", "severity": "Medium", "points": 10},
        "non_compete": {"terms": ["non-compete", "non-solicitation"], "msg": "Restrictive Covenant", "severity": "High", "points": 25}
    }

    for key, rule in risk_terms.items():
        for term in rule["terms"]:
            if term in text_lower:
                risks.append({"msg": rule["msg"], "severity": rule["severity"]})
                risk_score += rule["points"]
                break
    return risks, min(risk_score, 100)

# --- 4. METADATA (PRESERVED) ---
def get_legalese_score(text):
    try:
        score = textstat.flesch_reading_ease(text)
        complexity = max(0, 100 - score)
        level = "Dense" if complexity > 70 else "Standard" if complexity > 50 else "Simple"
        return {"score": round(complexity), "level": level}
    except:
        return {"score": 0, "level": "Unknown"}

# --- MAIN ORCHESTRATOR ---
def review_contract(text, mode="local"):
    result = {"mode": mode, "local": {}, "llm_review": None}

    # Run Local Engines
    clauses, missing = extract_clauses(text)
    risks, risk_score = analyze_risks_local(text)
    deviations = analyze_playbook(text) # Keeping Playbook!
    complexity = get_legalese_score(text)
    keywords = extract_keywords(text[:10000], top_n=8)
    summary = local_summarize(text[:50000], num_sentences=3)

    result["local"] = {
        "summary": summary,
        "clauses": clauses,
        "missing_clauses": missing,
        "risks": risks,
        "deviations": deviations, # Playbook passed to frontend
        "risk_score": risk_score,
        "complexity": complexity,
        "keywords": keywords
    }

    # Run LLM (If requested)
    if mode == "llm":
        try:
            client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
            
            # Context-Aware Prompt
            prompt = f"""
            Act as Senior Legal Counsel. Review this contract.
            
            CONTEXT FROM LOCAL SCAN:
            - Risk Score: {risk_score}/100
            - Missing Clauses: {missing}
            - Playbook Deviations: {[d['issue'] for d in deviations]}

            OUTPUT FORMAT (Markdown):
            ### 1. 📝 Executive Summary
            ### 2. 🚩 Red Flags
            ### 3. 🔍 Missing Critical Clauses
            ### 4. 🚀 Negotiation Strategy
            ---
            Contract Text:
            {text[:30000]}
            """
            res = client.models.generate_content(model="gemini-2.0-flash", contents=prompt)
            result["llm_review"] = res.text
        except Exception as e:
            result["llm_review"] = f"LLM Error: {str(e)}"

    return result
