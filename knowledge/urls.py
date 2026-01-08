from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import (
    KnowledgeArtifactViewSet,
    ProjectViewSet,
    CollaborationSpaceViewSet,
    csrf_view,
    me_view,
    api_login_view,
    api_logout_view,
    api_register_view,
)

router = DefaultRouter()  # API router
router.register('artifacts', KnowledgeArtifactViewSet)
router.register('projects', ProjectViewSet)
router.register('collaborations', CollaborationSpaceViewSet)

urlpatterns = [
    # SPA utility + auth
    path('csrf/', csrf_view, name='api_csrf'),
    path('me/', me_view, name='api_me'),
    path('auth/login/', api_login_view, name='api_login'),
    path('auth/logout/', api_logout_view, name='api_logout'),
    path('auth/register/', api_register_view, name='api_register'),

    # CRUD viewsets
    path('', include(router.urls)),
]
