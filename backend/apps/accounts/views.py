from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import CurrentUserSerializer, LoginSerializer
from .services import login_user


# Retourner les informations de l'utilisateur connecté.
class CurrentUserView(RetrieveAPIView):
    serializer_class = CurrentUserSerializer
    def get_object(self):
        return self.request.user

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

        user = login_user(
            request=request,
            username=serializer.validated_data["username"],
            password=serializer.validated_data["password"],
        )

        if user is None:
            return Response(
                {"detail": "Identifiant ou mot de passe incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user_serializer = CurrentUserSerializer(user)
        return Response(
            user_serializer.data,
            status=status.HTTP_200_OK,
        )