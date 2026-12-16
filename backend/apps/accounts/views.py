from rest_framework.generics import RetrieveAPIView
from .serializers import CurrentUserSerializer



# Retourner les informations de l'utilisateur connecté.
class CurrentUserView(RetrieveAPIView):
    serializer_class = CurrentUserSerializer
    def get_object(self):
        return self.request.user