from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter

# --- TAMBAHKAN IMPORT INI AGAR SWAGGER TIDAK ERROR ---
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
# ----------------------------------------------------

from produk.views import (
    home, login_view, MenuViewSet, 
    KategoriViewSet, PesananViewSet, CustomAuthToken
)

router = DefaultRouter()
router.register('menu', MenuViewSet)
router.register('kategori', KategoriViewSet)
router.register('pesanan', PesananViewSet)

# --- PERBAIKAN TANDA KURUNG YANG TERPOTONG ---
schema_view = get_schema_view(
   openapi.Info(
      title="API Warung Makan",
      default_version='v1',
      description="Dokumentasi API untuk UAS",
   ),
   public=True,
   permission_classes=(permissions.AllowAny,),
)
# ---------------------------------------------

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    
    
    path('api-token-auth/', CustomAuthToken.as_view()),
    
    path('home/', home, name='home'),
    path('', login_view, name='login'),

    
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]