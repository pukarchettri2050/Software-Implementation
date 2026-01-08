from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import UserCreationForm
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.views.decorators.csrf import ensure_csrf_cookie

from .models import KnowledgeArtifact, Project, CollaborationSpace
from .serializers import (
    KnowledgeArtifactSerializer,
    ProjectSerializer,
    CollaborationSpaceSerializer,
)


# --------------------
# DRF ViewSets (API)
# --------------------


class KnowledgeArtifactViewSet(viewsets.ModelViewSet):
    queryset = KnowledgeArtifact.objects.all().order_by('-created_at')
    serializer_class = KnowledgeArtifactSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        # Server-trust fields only (prevents client tampering)
        serializer.save(
            uploaded_by=self.request.user,
            metadata={
                'uploaded_by': self.request.user.username,
                'upload_date': timezone.now().isoformat(),
            },
        )


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all().order_by('id')
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]


class CollaborationSpaceViewSet(viewsets.ModelViewSet):
    queryset = CollaborationSpace.objects.all().order_by('id')
    serializer_class = CollaborationSpaceSerializer
    permission_classes = [IsAuthenticated]


# --------------------
# Session Auth helpers
# --------------------


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def csrf_view(request):
    """Sets the CSRF cookie.

    React should call this once on app load (and before first POST) so that
    subsequent POST/PUT/PATCH/DELETE requests can send X-CSRFToken.
    """

    return Response({'detail': 'CSRF cookie set'})


@api_view(['GET'])
def me_view(request):
    """Return current user for session-based auth."""
    user = request.user
    return Response({'id': user.id, 'username': user.username, 'email': user.email})


@api_view(['POST'])
@permission_classes([AllowAny])
def api_login_view(request):
    """Username/password login using Django sessions (CSRF-protected)."""
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'detail': 'username and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, username=username, password=password)
    if user is None:
        return Response({'detail': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)

    login(request, user)
    return Response(
        {
            'detail': 'Logged in',
            'user': {'id': user.id, 'username': user.username, 'email': user.email},
        }
    )


@api_view(['POST'])
def api_logout_view(request):
    """Logout current session (CSRF-protected)."""
    logout(request)
    return Response({'detail': 'Logged out'})


@api_view(['POST'])
@permission_classes([AllowAny])
def api_register_view(request):
    """Register and immediately log in (session-based)."""
    username = request.data.get('username')
    email = request.data.get('email')
    password1 = request.data.get('password1')
    password2 = request.data.get('password2')

    if not username or not password1:
        return Response({'detail': 'Username and password are required'}, status=status.HTTP_400_BAD_REQUEST)
    if password1 != password2:
        return Response({'detail': 'Passwords do not match'}, status=status.HTTP_400_BAD_REQUEST)

    form = UserCreationForm({'username': username, 'password1': password1, 'password2': password2})
    if not form.is_valid():
        return Response(
            {'detail': 'Invalid registration data', 'errors': form.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = form.save()
    if email:
        user.email = email
        user.save(update_fields=['email'])

    login(request, user)
    return Response(
        {
            'detail': 'Registered',
            'user': {'id': user.id, 'username': user.username, 'email': user.email},
        }
    )
