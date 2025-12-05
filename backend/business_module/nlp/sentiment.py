from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import nltk

# Ensure VADER lexicon exists (safe download)
try:
    nltk.data.find("sentiment/vader_lexicon")
except LookupError:
    nltk.download("vader_lexicon")

analyzer = SentimentIntensityAnalyzer()

def analyze_sentiment(text: str):
    """
    Analyze sentiment using VADER.
    
    Returns:
        {
            "score": float,         # compound score
            "label": "Positive" | "Negative" | "Neutral",
            "details": dict         # full VADER scores
        }
    """
    if not text: 
        return {"score": 0.0, "label": "Neutral", "details": {"neg": 0, "neu": 1, "pos": 0, "compound": 0}}
        
    scores = analyzer.polarity_scores(text)
    compound = scores["compound"]
    
    if compound >= 0.05: 
        label = "Positive"
    elif compound <= -0.05: 
        label = "Negative"
    else: 
        label = "Neutral"
    
    return {"score": compound, "label": label, "details": scores}
