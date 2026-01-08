from django.contrib import admin
from . models import KnowledgeArtifact,CollaborationSpace,Project

# Register your models here.
admin.site.register(KnowledgeArtifact)
admin.site.register(CollaborationSpace)
admin.site.register(Project)