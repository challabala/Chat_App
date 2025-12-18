from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    last_activity = models.DateTimeField(null=True, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)

class ChatRoom(models.Model):
    participants = models.ManyToManyField(User, related_name='chat_rooms')

    def __str__(self):
        return f"ChatRoom-{self.id}"

class Message(models.Model):
    room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='messages')
    text = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.sender.username}: {self.text[:20]}"
