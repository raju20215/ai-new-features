from sklearn.feature_extraction.text import TfidfVectorizer
import nltk
from nltk.corpus import stopwords

# Ensure resources exist (safe download)
try:
    nltk.data.find("corpora/stopwords")
except LookupError:
    nltk.download("stopwords")

def extract_keywords(text: str, top_n: int = 10):
    """
    Extract top N keywords using TF-IDF over sentences.
    Returns a list of unique keyword strings.
    """
    if not text: return []

    stop_words = list(stopwords.words("english"))
    
    # Treat sentences as documents for TF-IDF context
    sentences = [s.strip() for s in text.split(".") if s.strip()]
    clean_sentences = [s for s in sentences if len(s.split()) > 3]
    
    if not clean_sentences: return []

    vectorizer = TfidfVectorizer(stop_words=stop_words, max_features=top_n)
    try:
        tfidf_matrix = vectorizer.fit_transform(clean_sentences)
        feature_names = vectorizer.get_feature_names_out()
        return list(feature_names)
    except Exception:
        # Fallback for very short or weird text
        return []
