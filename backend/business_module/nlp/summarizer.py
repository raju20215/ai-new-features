import nltk
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.corpus import stopwords
from collections import defaultdict

# Ensure NLTK resources exist
try:
    nltk.data.find("tokenizers/punkt")
except LookupError:
    nltk.download("punkt")

try:
    nltk.data.find("corpora/stopwords")
except LookupError:
    nltk.download("stopwords")

def local_summarize(text: str, num_sentences: int = 3) -> str:
    """
    Simple extractive summarizer.
    - Scores sentences based on word frequency.
    - Returns up to num_sentences best sentences in original order.
    """
    if not text: return ""

    sentences = sent_tokenize(text)
    if len(sentences) <= num_sentences: return text
    
    words = word_tokenize(text.lower())
    stop_words = set(stopwords.words("english"))
    freq = defaultdict(int)
    
    for w in words:
        if w.isalnum() and w not in stop_words:
            freq[w] += 1
            
    if not freq: return " ".join(sentences[:num_sentences])

    ranking = defaultdict(int)
    for i, sent in enumerate(sentences):
        for w in word_tokenize(sent.lower()):
            if w in freq:
                ranking[i] += freq[w]
                
    indexes = sorted(ranking, key=ranking.get, reverse=True)[:num_sentences]
    summary = [sentences[i] for i in sorted(indexes)]
    return " ".join(summary)
