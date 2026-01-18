from rest_framework import serializers
from .models import Menu, Kategori, Pesanan

class KategoriSerializer(serializers.ModelSerializer):
    class Meta:
        model = Kategori
        fields = '__all__'

class MenuSerializer(serializers.ModelSerializer):
    kategori_nama = serializers.CharField(source='kategori.nama', read_only=True)

    class Meta:
        model = Menu
        fields = ['id', 'nama_makanan', 'harga', 'stok', 'kategori', 'kategori_nama']

class PesananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesanan
        fields = '__all__'

    def create(self, validated_data):
        menu = validated_data['menu']
        jumlah = validated_data['jumlah']
        
        if menu.stok < jumlah:
            raise serializers.ValidationError({"error": "Stok tidak mencukupi!"})
        
        menu.stok -= jumlah
        menu.save()
        return super().create(validated_data)