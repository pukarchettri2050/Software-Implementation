from rest_framework import serializers
from .models import KnowledgeArtifact, Project, CollaborationSpace
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id','username','email']

class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = '__all__'

class KnowledgeArtifactSerializer(serializers.ModelSerializer):
    project_name = serializers.CharField(source='project.name', read_only=True)
    uploaded_by_username = serializers.CharField(source='uploaded_by.username', read_only=True)

    class Meta:
        model = KnowledgeArtifact
        fields = [
            'id',
            'title',
            'file',
            'metadata',
            'project',
            'project_name',
            'uploaded_by',
            'uploaded_by_username',
            'created_at',
        ]

        # These are set server-side or should not be client-editable.
        read_only_fields = ['uploaded_by', 'metadata', 'created_at']

        # Allow create requests that omit server-filled fields.
        extra_kwargs = {
            'metadata': {'required': False},
            'uploaded_by': {'required': False},
            'created_at': {'required': False},
        }

class CollaborationSpaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = CollaborationSpace
        fields = '__all__'
