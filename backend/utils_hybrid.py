import spacy
import re
import pdfplumber
import docx
import difflib
import os
import textstat
import traceback
from textblob import TextBlob
from bs4 import BeautifulSoup

# Load CPU Models
print("⏳ Loading NLP Models...")
try:
    nlp = spacy.load("en_core_web_sm")
    print("✅ NLP Models Loaded")
except:
    import en_core_web_sm
    nlp = en_core_web_sm.load()
    print("✅ NLP Models Loaded (Fallback)")

# 1. ROBUST EXTRACTOR (Now with HTML Support)
def extract_text(file_storage):
    filename = file_storage.filename
    ext = os.path.splitext(filename)[1].lower()
    print(f"📂 Processing file: {filename}")
    text = ""
    
    try:
        if ext == ".pdf":
            with pdfplumber.open(file_storage) as pdf:
                for page in pdf.pages:
                    extracted = page.extract_text()
                    if extracted: text += extracted + "\n"

        elif ext == ".docx":
            doc = docx.Document(file_storage)
            text = "\n".join([p.text for p in doc.paragraphs])

        elif ext in [".html", ".htm"]:
            # HTML Extraction using BeautifulSoup
            soup = BeautifulSoup(file_storage.read(), "html.parser")
            # get_text with separator ensures words don't stick together
            text = soup.get_text(separator="\n")

        elif ext in [".txt", ".md", ".csv"]:
            text = file_storage.read().decode("utf-8", errors="ignore")
            
        else:
            return f"Error: Unsupported file type {ext}"

    except Exception as e:
        return f"Error reading file: {e}"

    return text

# 2. GRAMMAR
def local_grammar_check(text):
    try:
        blob = TextBlob(text)
        corrected = str(blob.correct())
        if text == corrected: return corrected, 0
        count = len(set(text.split()) - set(corrected.split()))
        return corrected, max(1, count)
    except Exception as e: return f"Error: {e}", 0

# 3. TEMPLATES
def generate_template(platform, topic, audience):
    if platform == "LinkedIn":
        return f"🎯 HOOK: [Statement about {topic}]\n\n🗣️ PROBLEM: Why {audience} struggles.\n\n💡 INSIGHTS:\n1️⃣ [Point 1]\n2️⃣ [Point 2]\n\n🚀 SOLUTION: [The Fix]\n\n#{topic.replace(' ', '')}"
    return f"Title: {topic}\nAudience: {audience}\n\n[Structure...]"

# 4. COMPARE
def compare_docs(text1, text2):
    d = difflib.Differ()
    diff = list(d.compare(text1.splitlines(), text2.splitlines()))
    added = [l[2:] for l in diff if l.startswith("+ ")]
    removed = [l[2:] for l in diff if l.startswith("- ")]
    return added, removed

# 5. READABILITY
def get_readability_stats(text):
    if not text: return {}
    return {
        "reading_time": f"{max(1, round(textstat.lexicon_count(text, removepunct=True) / 200))} min",
        "grade": textstat.text_standard(text, float_output=False),
        "score": textstat.flesch_reading_ease(text),
        "words": textstat.lexicon_count(text, removepunct=True)
    }

# 6. TIMELINE
def extract_timeline(text):
    doc = nlp(text[:50000])
    dates = []
    for ent in doc.ents:
        if ent.label_ == "DATE":
            context = ent.sent.text.strip()
            dates.append({"date": ent.text, "event": context})
    return dates

# 7. ENTITIES
def extract_entities(text):
    doc = nlp(text[:50000])
    entities = []
    for ent in doc.ents:
        if ent.label_ not in ["DATE", "TIME", "PERCENT", "MONEY", "QUANTITY", "ORDINAL", "CARDINAL"]:
            entities.append({"text": ent.text, "label": ent.label_})
    # Deduplicate while preserving order
    seen = set()
    unique_entities = []
    for e in entities:
        if (e["text"], e["label"]) not in seen:
            seen.add((e["text"], e["label"]))
            unique_entities.append(e)
    return unique_entities

# 8. SENTIMENT
def analyze_sentiment(text):
    try:
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        subjectivity = blob.sentiment.subjectivity
        
        if polarity > 0.1: label = "Positive"
        elif polarity < -0.1: label = "Negative"
        else: label = "Neutral"
        
        return {"score": polarity, "label": label, "subjectivity": subjectivity}
    except Exception as e:
        return {"score": 0, "label": "Error", "subjectivity": 0}
