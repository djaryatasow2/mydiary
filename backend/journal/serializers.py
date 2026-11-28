from rest_framework import serializers

from .models import JournalEntry, Tag


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ("id", "name")


class JournalEntrySerializer(serializers.ModelSerializer):
    tags = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    tag_names = serializers.ListField(
        child=serializers.CharField(max_length=30), write_only=True, required=False
    )

    class Meta:
        model = JournalEntry
        fields = (
            "id", "date", "title", "content", "mood", "tags", "tag_names",
            "is_private", "created_at", "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def _set_tags(self, entry, names):
        tags = []
        for name in names:
            name = name.strip().lower()
            if name:
                tag, _ = Tag.objects.get_or_create(user=entry.user, name=name)
                tags.append(tag)
        entry.tags.set(tags)

    def create(self, validated_data):
        names = validated_data.pop("tag_names", None)
        entry = super().create(validated_data)
        if names is not None:
            self._set_tags(entry, names)
        return entry

    def update(self, instance, validated_data):
        names = validated_data.pop("tag_names", None)
        entry = super().update(instance, validated_data)
        if names is not None:
            self._set_tags(entry, names)
        return entry
