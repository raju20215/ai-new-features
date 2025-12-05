from .nlp.sentiment import analyze_sentiment
from .nlp.keywords import extract_keywords
from .nlp.summarizer import local_summarize
from .nlp.entities import get_business_entities
from .rules.insights import run_business_rules
from dotenv import load_dotenv
import os
from google import genai
import json

load_dotenv()

def llm_fallback(text: str, local_data: dict):
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key: return {"summary": "Error: API Key Missing"}
            
        client = genai.Client(api_key=api_key)
        
        # Enhanced Prompt for deeper analysis
        prompt = f"""
        You are a Senior Business Strategy Consultant. Analyze this document.
        
        CONTEXT:
        - Detected Sentiment: {local_data['sentiment']['label']}
        - Key Entities: {local_data['entities']['Companies']}
        - Technical Risks: {[i['msg'] for i in local_data['rule_insights']]}
        
        TASK:
        Return a JSON object with exactly these fields:
        1. "summary": A professional executive summary (2 paragraphs max).
        2. "key_topics": A list of 5 short topic tags (e.g. "Revenue Growth", "Compliance").
        3. "recommendations": List of 3 strategic action points.
        4. "financials": A brief summary of financial data found (or "No financial data detected").
        5. "risk_assessment": A nuanced explanation of the risks found.
        6. "suggested_questions": List of 3 smart, specific questions the user should ask the chat about this doc.
        
        TEXT:
        {text[:30000]}
        """
        
        res = client.models.generate_content(
            model="gemini-2.0-flash", 
            contents=prompt,
            config={"response_mime_type": "application/json"}
        )
        return json.loads(res.text)
    except Exception as e:
        return {
            "summary": f"Error generating report: {e}", 
            "key_topics": [],
            "recommendations": [], 
            "financials": "Error", 
            "risk_assessment": "Error",
            "suggested_questions": []
        }

def process_business_text(text: str, use_llm: bool = True) -> dict:
    if not text: return {}

    # Local NLP
    summary = local_summarize(text)
    sentiment = analyze_sentiment(text)
    keywords = extract_keywords(text)
    entities = get_business_entities(text)
    rule_insights = run_business_rules(text, sentiment["label"], keywords)
    
    ai_data = None
    
    # LLM Enhancement
    if use_llm:
        local_data = {"sentiment": sentiment, "entities": entities, "rule_insights": rule_insights}
        ai_data = llm_fallback(text, local_data)
        
    return {
        "stats": {"words": len(text.split())},
        "local_summary": summary,
        "sentiment": sentiment,
        "keywords": keywords,
        "entities": entities,
        "insights": rule_insights,
        "ai_report": ai_data 
    }
