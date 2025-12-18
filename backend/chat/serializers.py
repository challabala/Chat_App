from rest_framework import serializers
from .models import User, ChatRoom, Message
from django.utils import timezone
from datetime import timedelta

class UserSerializer(serializers.ModelSerializer):
    unread_count = serializers.IntegerField(read_only=True)
    is_online = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'avatar', 'unread_count', 'is_online']

    def get_is_online(self, obj):
        if not obj.last_activity:
            return False
        # Consider online if active in last 5 minutes
        return (timezone.now() - obj.last_activity) < timedelta(minutes=5)

class ChatRoomSerializer(serializers.ModelSerializer):
    participants = UserSerializer(many=True, read_only=True)
    class Meta:
        model = ChatRoom
        fields = ['id', 'participants']

class MessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.username', read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'room', 'sender', 'sender_username', 'text', 'timestamp', 'is_read']
        read_only_fields = ['sender', 'timestamp', 'room', 'is_read']
