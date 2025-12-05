def run_business_rules(text: str, sentiment_label: str, keywords: list):
    """
    Simple rule-based engine to detect business signals.
    
    Returns:
        List[{"type": str, "msg": str}]
    """
    insights = []
    if not text: return insights
    
    text_lower = text.lower()
    keywords_lower = [k.lower() for k in (keywords or [])]
    
    # 1. Sales Drop
    if any(x in text_lower for x in ["sales", "revenue", "income"]) and any(y in text_lower for y in ["drop", "decline", "decrease", "down", "fall"]):
        insights.append({"type": "Critical", "msg": "📉 Revenue Risk Detected: Text indicates declining financial metrics."})

    # 2. Competitive Pressure
    if "competit" in text_lower or "market share" in text_lower:
        insights.append({"type": "Strategic", "msg": "⚔️ Market Pressure: Competitor activity or market share concerns detected."})

    # 3. Customer Sentiment
    if sentiment_label == "Negative" and any(x in text_lower for x in ["customer", "client", "service", "support", "feedback"]):
        insights.append({"type": "Urgent", "msg": "😠 Customer Dissatisfaction: Negative sentiment correlated with customer service terms."})

    # 4. Supply Chain
    if any(x in text_lower for x in ["supply", "logistics", "delivery", "shipping", "delay", "warehouse"]):
        insights.append({"type": "Operational", "msg": "🚚 Supply Chain Alert: Potential logistics or delivery issues found."})

    # 5. Growth Opportunity
    if any(x in text_lower for x in ["growth", "expand", "launch", "opportunity", "new market", "scale"]):
        insights.append({"type": "Opportunity", "msg": "🚀 Growth Signal: Expansion or new opportunity identified."})

    # 6. Legal/Compliance
    if any(x in text_lower for x in ["audit", "compliance", "regulation", "lawsuit", "gdpr", "policy"]):
        insights.append({"type": "Compliance", "msg": "⚖️ Legal/Compliance Check: Regulatory or legal terms detected."})

    # 7. Staffing / HR
    if any(x in text_lower for x in ["hiring", "turnover", "staff", "employee", "resign", "attrition"]):
        insights.append({"type": "HR", "msg": "👥 Workforce Signal: Hiring, retention, or staffing topics mentioned."})

    return insights
