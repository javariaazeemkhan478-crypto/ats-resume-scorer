from django.urls import path
from .views import (
    AnalyzeResumeView,
    HistoryListView,
    DownloadReportView,
    RegisterView,
    LoginView,
    LogoutView
)

urlpatterns = [
    path('analyze-resume/', AnalyzeResumeView.as_view(), name='analyze-resume'),
    path('history/', HistoryListView.as_view(), name='history'),
    path('download-report/<int:pk>/', DownloadReportView.as_view(), name='download-report'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
]