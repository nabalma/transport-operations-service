from django.contrib.auth import logout
from django.http import JsonResponse
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from drf_spectacular.utils import extend_schema
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import CurrentUserSerializer, LoginSerializer
from .services import login_user


# Retourner les informations de l'utilisateur connecté.
class CurrentUserView(RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = CurrentUserSerializer

    def get_object(self):
        return self.request.user

    @extend_schema(
        responses={
            200: {
                "oneOf": [
                    {"$ref": "#/components/schemas/CurrentUser"},
                    {"type": "string", "nullable": True, "enum": [None]},
                ]
            }
        }
    )
    def get(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse(None, safe=False)

        return super().get(request, *args, **kwargs)



# Fournir le cookie CSRF au navigateur avant la connexion.
class CsrfCookieView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={204: None})
    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response(status=204)


# Connecter un utilisateur et ouvrir sa session.
@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=LoginSerializer, responses={200: CurrentUserSerializer},)
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = login_user(request=request, **serializer.validated_data)

        return Response(CurrentUserSerializer(user).data)


# Fermer la session de l'utilisateur connecté.
class LogoutView(APIView):
    @extend_schema(request=None, responses={204: None})
    def post(self, request):
        logout(request)
        return Response(status=204)