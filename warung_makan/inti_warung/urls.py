from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from produk.views import (
    home, login_view, MenuViewSet, 
    KategoriViewSet, PesananViewSet, CustomAuthToken # Tambahkan CustomAuthToken di sini
)

router = DefaultRouter()
router.register('menu', MenuViewSet)
router.register('kategori', KategoriViewSet)
router.register('pesanan', PesananViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    
    # Gunakan view custom untuk token
    path('api-token-auth/', CustomAuthToken.as_view()),
    
    path('home/', home, name='home'),
    path('', login_view, name='login'),
]