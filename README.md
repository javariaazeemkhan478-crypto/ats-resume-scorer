# 🎯 ATS Resume Scorer

AI-powered resume analyzer using TF-IDF + Cosine Similarity NLP.

## 🚀 Features
- Upload Resume PDF
- Paste Job Description
- Get ATS Match Score
- See Matched & Missing Skills
- Get Improvement Suggestions
- Download PDF Report
- View Score History

## 🛠️ Tech Stack
- **Backend:** Django, Django REST Framework
- **Frontend:** React + Vite
- **Database:** PostgreSQL
- **ML/NLP:** scikit-learn, spaCy, TF-IDF, Cosine Similarity
- **PDF:** pdfplumber, ReportLab

## ⚙️ Setup

### Backend
cd backend
pip install django djangorestframework psycopg2-binary django-cors-headers pdfplumber scikit-learn spacy nltk python-dotenv reportlab
python -m spacy download en_core_web_sm
python manage.py migrate
python manage.py runserver 8001

### Frontend
cd frontend
npm install
npm run dev

## 📡 API Endpoints
- POST /api/analyze-resume/ — Resume analyze karo
- GET  /api/history/        — Scan history dekho
- GET  /api/download-report/{id}/ — PDF report download karo

## 👩‍💻 Developer
Built with ❤️ using Django + React + ML