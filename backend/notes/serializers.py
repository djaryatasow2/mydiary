from rest_framework import serializers

from .models import Folder, Note


class FolderSerializer(serializers.ModelSerializer):
    notes_count = serializers.IntegerField(source="notes.count", read_only=True)

    class Meta:
        model = Folder
        fields = ("id", "name", "color", "notes_count", "created_at")
        read_only_fields = ("id", "created_at")


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = (
            "id", "folder", "title", "content", "color",
            "is_pinned", "created_at", "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_folder(self, folder):
        # empêche d'utiliser le dossier d'un autre utilisateur
        if folder and folder.user != self.context["request"].user:
            raise serializers.ValidationError("Dossier introuvable.")
        return folder
