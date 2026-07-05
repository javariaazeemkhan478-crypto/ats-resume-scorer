from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListAPIView
from .models import ResumeAnalysis
from .serializers import ResumeAnalysisSerializer
from .ml_engine import extract_text_from_pdf, calculate_ats_score
from django.http import HttpResponse
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors
import io


class AnalyzeResumeView(APIView):
    def post(self, request):
        resume_file = request.FILES.get('resume')
        job_description = request.data.get('job_description', '')
        token_key = request.headers.get('Authorization', '').replace('Token ', '')

        if not resume_file:
            return Response({'error': 'Resume PDF required'}, status=400)
        if not job_description:
            return Response({'error': 'Job description required'}, status=400)
        if not resume_file.name.endswith('.pdf'):
            return Response({'error': 'Only PDF files allowed'}, status=400)

        try:
            resume_text = extract_text_from_pdf(resume_file)
            if not resume_text:
                return Response({'error': 'Could not extract text from PDF'}, status=400)

            result = calculate_ats_score(resume_text, job_description)

            # User dhundo token se
            user = None
            if token_key:
                try:
                    token = Token.objects.get(key=token_key)
                    user = token.user
                except:
                    pass

            analysis = ResumeAnalysis.objects.create(
                user=user,
                resume_filename=resume_file.name,
                job_description=job_description,
                ats_score=result['ats_score'],
                matched_skills=result['matched_skills'],
                missing_skills=result['missing_skills'],
                suggestions=result['suggestions'],
            )

            return Response({
                'id': analysis.id,
                'ats_score': result['ats_score'],
                'tfidf_score': result.get('tfidf_score', 0),
                'keyword_score': result.get('keyword_score', 0),
                'eligibility': result.get('eligibility', ''),
                'matched_skills': result['matched_skills'],
                'missing_skills': result['missing_skills'],
                'suggestions': result['suggestions'],
                'created_at': str(analysis.created_at),
            }, status=200)

        except Exception as e:
            return Response({'error': str(e)}, status=500)


class HistoryListView(APIView):
    def get(self, request):
        token_key = request.headers.get('Authorization', '').replace('Token ', '')
        
        try:
            token = Token.objects.get(key=token_key)
            user = token.user
            analyses = ResumeAnalysis.objects.filter(user=user).order_by('-created_at')
        except:
            analyses = ResumeAnalysis.objects.none()

        data = []
        for a in analyses:
            data.append({
                'id': a.id,
                'resume_filename': a.resume_filename,
                'ats_score': a.ats_score,
                'matched_skills': a.matched_skills,
                'missing_skills': a.missing_skills,
                'suggestions': a.suggestions,
                'created_at': str(a.created_at),
            })
        return Response(data)

class DownloadReportView(APIView):
    def get(self, request, pk):
        try:
            analysis = ResumeAnalysis.objects.get(pk=pk)
        except ResumeAnalysis.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)

        buffer = io.BytesIO()
        p = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter

        p.setFillColor(colors.HexColor('#0ea5e9'))
        p.rect(0, height - 80, width, 80, fill=True, stroke=False)
        p.setFillColor(colors.white)
        p.setFont("Helvetica-Bold", 22)
        p.drawString(50, height - 50, "ATS Resume Score Report")

        p.setFillColor(colors.black)
        p.setFont("Helvetica-Bold", 16)
        p.drawString(50, height - 110, f"ATS Score: {analysis.ats_score}%")
        p.setFont("Helvetica", 12)
        p.drawString(50, height - 135, f"Resume: {analysis.resume_filename}")
        p.drawString(50, height - 155, f"Date: {str(analysis.created_at)[:19]}")

        p.setFont("Helvetica-Bold", 14)
        p.drawString(50, height - 195, "Matched Skills:")
        p.setFont("Helvetica", 11)
        matched_text = ', '.join(analysis.matched_skills) if analysis.matched_skills else 'None'
        p.drawString(50, height - 215, matched_text[:90])

        p.setFont("Helvetica-Bold", 14)
        p.drawString(50, height - 255, "Missing Skills:")
        p.setFont("Helvetica", 11)
        missing_text = ', '.join(analysis.missing_skills) if analysis.missing_skills else 'None'
        p.drawString(50, height - 275, missing_text[:90])

        p.setFont("Helvetica-Bold", 14)
        p.drawString(50, height - 315, "Suggestions:")
        p.setFont("Helvetica", 11)
        y = height - 335
        for suggestion in analysis.suggestions:
            p.drawString(50, y, f"• {suggestion[:85]}")
            y -= 22

        p.save()
        buffer.seek(0)

        response = HttpResponse(buffer.read(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="ats_report_{pk}.pdf"'
        response['Access-Control-Allow-Origin'] = '*'
        return response


class RegisterView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        email = request.data.get('email', '')

        if not username or not password:
            return Response({'error': 'Username aur password required hai'}, status=400)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already exists'}, status=400)

        user = User.objects.create_user(username=username, password=password, email=email)
        token, _ = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Account ban gaya!',
            'token': token.key,
            'username': user.username
        }, status=201)


class LoginView(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(username=username, password=password)

        if not user:
            return Response({'error': 'Username ya password galat hai'}, status=400)

        token, _ = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Login ho gaya!',
            'token': token.key,
            'username': user.username
        }, status=200)


class LogoutView(APIView):
    def post(self, request):
        token = request.headers.get('Authorization', '').replace('Token ', '')
        try:
            Token.objects.filter(key=token).delete()
        except:
            pass
        return Response({'message': 'Logout ho gaya!'}, status=200)