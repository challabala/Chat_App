from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from .models import ChatRoom, Message
from .serializers import UserSerializer, ChatRoomSerializer, MessageSerializer

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    # AllowAny for registration
    permission_classes = [permissions.AllowAny]
    serializer_class = UserSerializer

    def create(self, request, *args, **kwargs):
        username = request.data.get('username')
        password = request.data.get('password')
        email = request.data.get('email', '')
        if not username or not password:
            return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)
        
        user = User.objects.create_user(username=username, email=email, password=password)
        serializer = self.get_serializer(user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Annotate each user with the count of unread messages SENT by them
        # targeting the current user (via shared rooms)
        # This is slightly complex.
        
        # Simpler approach: 
        # For each user, count messages where sender=user, is_read=False, 
        # and they belong to a room where the current user is a participant.
        
        return User.objects.exclude(id=self.request.user.id).annotate(
            unread_count=Count(
                'messages', 
                filter=Q(messages__is_read=False, messages__room__participants=self.request.user),
                distinct=True
            )
        )

class ChatRoomView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user_id = request.data.get('user_id')
        if not user_id:
            return Response({'error': 'user_id required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            other_user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        rooms = ChatRoom.objects.filter(participants=request.user).filter(participants=other_user)
        if rooms.exists():
            room = rooms.first()
        else:
            room = ChatRoom.objects.create()
            room.participants.add(request.user, other_user)
        
        # Mark messages in this room as read if they are from the OTHER user
        room.messages.filter(sender=other_user, is_read=False).update(is_read=True)

        serializer = ChatRoomSerializer(room)
        return Response(serializer.data)

class MessageListView(generics.ListCreateAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        
        # When fetching messages, we can mark them as read for the current user
        # IF they were sent by someone else.
        # However, GET requests shouldn't technically modify state (idempotency).
        # But for a simple chat app, this is convenient.
        # Let's do it in the View, but maybe separate.
        # Actually, let's keep it simple: Messages are marked read when "Entering" the room (ChatRoomView POST).
        # We can also mark them read here just in case.
        
        room = get_object_or_404(ChatRoom, id=room_id)
        
        # Mark incoming messages as read
        room.messages.exclude(sender=self.request.user).filter(is_read=False).update(is_read=True)

        return Message.objects.filter(room_id=room_id).order_by('timestamp')

    def perform_create(self, serializer):
        room_id = self.kwargs.get('room_id')
        room = get_object_or_404(ChatRoom, id=room_id)
        serializer.save(sender=self.request.user, room=room)

class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user
