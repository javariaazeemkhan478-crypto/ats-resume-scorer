import pdfplumber
import pytesseract
from pdf2image import convert_from_bytes
from PIL import Image
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import spacy

# Windows Tesseract path
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

nlp = spacy.load("en_core_web_sm")

COMMON_SKILLS = [
    "python", "java", "javascript", "react", "node", "django", "sql",
    "postgresql", "mongodb", "aws", "docker", "kubernetes", "git",
    "machine learning", "deep learning", "tensorflow", "pytorch",
    "data analysis", "pandas", "numpy", "scikit-learn", "nlp",
    "rest api", "html", "css", "typescript", "flutter", "kotlin",
    "c++", "c#", "php", "ruby", "swift", "excel", "power bi",
    "communication", "leadership", "teamwork", "agile", "scrum",
    "firebase", "mysql", "sqlite", "linux", "bash", "jenkins",
    "ci/cd", "figma", "jira", "trello", "redux", "graphql",
    "spring", "hibernate", "selenium", "junit", "fastapi",
]

EXPERIENCE_KEYWORDS = ["years", "experience", "worked", "developed", "built", "managed", "led"]
EDUCATION_KEYWORDS = ["bachelor", "master", "phd", "degree", "university", "bs", "ms", "bsc", "msc", "bscs"]


def extract_text_from_pdf(pdf_file):
    text = ""

    # Step 1: Normal pdfplumber extraction
    try:
        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        print(f"pdfplumber error: {e}")

    # Step 2: Agar text nahi mila toh OCR fallback
    if not text.strip():
        print("Normal extraction failed — trying OCR...")
        try:
            pdf_file.seek(0)
            pdf_bytes = pdf_file.read()
            images = convert_from_bytes(pdf_bytes, dpi=200)
            for img in images:
                ocr_text = pytesseract.image_to_string(img)
                if ocr_text:
                    text += ocr_text + "\n"
        except Exception as e:
            print(f"OCR error: {e}")

    return text.strip()


def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()


def extract_skills(text):
    text_lower = text.lower()
    found_skills = []
    for skill in COMMON_SKILLS:
        if skill in text_lower:
            found_skills.append(skill)
    return list(set(found_skills))


def extract_entities_spacy(text):
    doc = nlp(text[:5000])
    entities = {
        "organizations": [],
        "locations": [],
        "persons": [],
    }
    for ent in doc.ents:
        if ent.label_ == "ORG":
            entities["organizations"].append(ent.text)
        elif ent.label_ == "GPE":
            entities["locations"].append(ent.text)
        elif ent.label_ == "PERSON":
            entities["persons"].append(ent.text)
    return entities


def calculate_keyword_score(resume_text, jd_text):
    resume_words = set(clean_text(resume_text).split())
    jd_words = set(clean_text(jd_text).split())

    stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'is', 'are', 'was', 'were'}
    jd_words = jd_words - stop_words
    resume_words = resume_words - stop_words

    if not jd_words:
        return 0

    matched = resume_words & jd_words
    return round((len(matched) / len(jd_words)) * 100, 2)


def calculate_tfidf_score(resume_text, jd_text):
    vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
    try:
        tfidf_matrix = vectorizer.fit_transform([clean_text(resume_text), clean_text(jd_text)])
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        return round(similarity * 100, 2)
    except:
        return 0.0


def check_eligibility(score):
    if score >= 60:
        return "✅ You are ELIGIBLE for this job!"
    elif score >= 40:
        return "⚠️ You are PARTIALLY eligible — improve your resume!"
    else:
        return "❌ You are NOT eligible yet — significant improvements needed!"


def calculate_ats_score(resume_text, job_description):
    # 1. TF-IDF Score (60% weight)
    tfidf_score = calculate_tfidf_score(resume_text, job_description)

    # 2. Keyword Score (40% weight)
    keyword_score = calculate_keyword_score(resume_text, job_description)

    # 3. Final weighted score
    final_score = round((tfidf_score * 0.6) + (keyword_score * 0.4), 2)

    # 4. Skills
    resume_skills = set(extract_skills(resume_text))
    jd_skills = set(extract_skills(job_description))
    matched = sorted(list(resume_skills & jd_skills))
    missing = sorted(list(jd_skills - resume_skills))

    # 5. Eligibility
    eligibility = check_eligibility(final_score)

    # 6. Suggestions
    suggestions = generate_suggestions(final_score, missing, resume_text)

    return {
        "ats_score": final_score,
        "tfidf_score": tfidf_score,
        "keyword_score": keyword_score,
        "eligibility": eligibility,
        "matched_skills": matched,
        "missing_skills": missing,
        "suggestions": suggestions,
    }


def generate_suggestions(score, missing_skills, resume_text):
    suggestions = []
    resume_lower = resume_text.lower()

    if score < 30:
        suggestions.append("Very low match! Rewrite resume targeting this job description.")
    elif score < 50:
        suggestions.append("Resume needs significant improvements to match this job.")
    elif score < 70:
        suggestions.append("Decent match! Add more relevant keywords from the job description.")
    else:
        suggestions.append("Great match! Minor tweaks can make it perfect.")

    if missing_skills:
        suggestions.append(f"Add these missing skills: {', '.join(missing_skills[:5])}")

    if not any(w in resume_lower for w in EXPERIENCE_KEYWORDS):
        suggestions.append("Add work experience details with action verbs like 'developed', 'built', 'managed'.")

    if not any(w in resume_lower for w in EDUCATION_KEYWORDS):
        suggestions.append("Add your education/degree information clearly.")

    if "project" not in resume_lower:
        suggestions.append("Add a Projects section to showcase practical experience.")

    if len(resume_text.split()) < 300:
        suggestions.append("Resume is too short! Add more details about experience and skills.")

    if "github" not in resume_lower and "portfolio" not in resume_lower:
        suggestions.append("Add your GitHub profile or portfolio link.")

    return suggestions