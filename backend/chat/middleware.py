from django.utils import timezone
from .models import User
from rest_framework_simplejwt.authentication import JWTAuthentication

class ActiveUserMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user = request.user
        if not user.is_authenticated:
            try:
                # Django's AuthenticationMiddleware doesn't see JWTs.
                # We manually try to authenticate to get the user for activity tracking.
                auth = JWTAuthentication()
                result = auth.authenticate(request)
                if result:
                    user, _ = result
            except Exception:
                pass
        
        if user and user.is_authenticated:
            # Update last_activity efficiently
            User.objects.filter(id=user.id).update(last_activity=timezone.now())
        
        response = self.get_response(request)
        return response
