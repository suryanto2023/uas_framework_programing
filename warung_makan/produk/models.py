from django.db import models

class Kategori(models.Model):
    nama = models.CharField(max_length=50)

    def __str__(self):
        return self.nama

    class Meta:
        verbose_name_plural = "Kategori"

class Menu(models.Model):
    kategori = models.ForeignKey(Kategori, on_delete=models.CASCADE)
    nama_makanan = models.CharField(max_length=100)
    harga = models.IntegerField()
    stok = models.IntegerField()

    def __str__(self):
        return self.nama_makanan
class Pesanan(models.Model):
    menu = models.ForeignKey(Menu, on_delete=models.CASCADE)
    jumlah = models.PositiveIntegerField()
    tanggal_pesan = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.menu.nama_makanan} - {self.jumlah}"