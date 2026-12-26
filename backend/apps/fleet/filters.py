import django_filters

from apps.fleet.models import Carrier, Vehicle

#============================
# VEHICLES
#============================

class VehicleFilter(django_filters.FilterSet):
    class Meta:
        model = Vehicle
        fields = {
            "id": ["exact","in"], #?id=ecdo-4856-rts ou id__in=edsc-4589-edolu
            "carrier": ["exact"],#?id=ecdo-4856-rts ou id__in=edsc-4589-edolu
            "display_registration" : ["exact","icontains"]    #?display_registration__icontains=ecdo-4856-rtsj-4873 
            #En cas de plusieurs filtres    #?id=ecdo-4856-rts&carrier=edsc-4589-edolu    
          
        }
        

class CarrierFilter(django_filters.FilterSet):
    class Meta:
        model = Carrier
        fields = {
            "name": ["icontains"],
            "status": ["exact"],
        }       