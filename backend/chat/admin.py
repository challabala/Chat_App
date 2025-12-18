from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, ChatRoom, Message

class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'is_staff', 'last_activity')
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('last_activity',)}),
    )

class ChatRoomAdmin(admin.ModelAdmin):
    list_display = ('id', 'get_participants')
    
    def get_participants(self, obj):
        return ", ".join([user.username for user in obj.participants.all()])

class MessageAdmin(admin.ModelAdmin):
    list_display = ('sender', 'room', 'timestamp', 'is_read', 'text')
    list_filter = ('is_read', 'timestamp')

admin.site.register(User, CustomUserAdmin)
admin.site.register(ChatRoom, ChatRoomAdmin)
admin.site.register(Message, MessageAdmin)
