from django.urls import path
from .views import RegisterView, UserListView, ChatRoomView, MessageListView, ProfileView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('users/', UserListView.as_view(), name='users'),
    path('chat-room/', ChatRoomView.as_view(), name='chat-room'),
    path('chat-room/<int:room_id>/messages/', MessageListView.as_view(), name='messages'),
    path('profile/', ProfileView.as_view(), name='profile'),
]
