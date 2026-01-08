from django.db import models
from django.contrib.auth.models import User

class Project(models.Model):
    name = models.CharField(max_length=100)
    region = models.CharField(max_length=50)
    def __str__(self):
        return self.name

class KnowledgeArtifact(models.Model):
    title = models.CharField(max_length=200)
    file = models.FileField(upload_to='artifacts/' ,max_length=1000)
    metadata = models.JSONField()
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.title

class CollaborationSpace(models.Model):
    name = models.CharField(max_length=100)
    participants = models.ManyToManyField(User)
    def __str__(self):
        return self.name
