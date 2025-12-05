import spacy

# Try to load spaCy model; assume user has installed:
# python -m spacy download en_core_web_sm
try:
    nlp = spacy.load("en_core_web_sm")
except Exception:
    # Fallback if module form is available
    try:
        import en_core_web_sm
        nlp = en_core_web_sm.load()
    except Exception as e:
        raise RuntimeError(
            f"spaCy model 'en_core_web_sm' is not installed. "
            f"Run: python -m spacy download en_core_web_sm. Details: {e}"
        )

def get_business_entities(text: str):
    """
    Extract business-relevant entities from text.
    Returns a dict: Companies, Dates, Financials, Locations.
    """
    if not text: return {"Companies": [], "Dates": [], "Financials": [], "Locations": []}

    # spaCy can be slow for huge text -> truncate safely
    doc = nlp(text[:50000])
    
    return {
        "Companies": list({e.text for e in doc.ents if e.label_ == "ORG"}),
        "Dates": list({e.text for e in doc.ents if e.label_ == "DATE"}),
        "Financials": list({e.text for e in doc.ents if e.label_ == "MONEY"}),
        "Locations": list({e.text for e in doc.ents if e.label_ == "GPE"})
    }
