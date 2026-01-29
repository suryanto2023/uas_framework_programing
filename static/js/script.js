// --- 1. KONFIGURASI HEADER (TOKEN & CSRF) ---
function getHeaders() {
    const token = localStorage.getItem('token_warung');
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;
    return {
        'Content-Type': 'application/json',
        'X-CSRFToken': csrfToken,
        'Authorization': token ? 'Token ' + token : ''
    };
}

// --- 2. FUNGSI LOGIN ---
function loginUser() {
    const u = document.getElementById('username').value;
    const p = document.getElementById('password').value;
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;

    fetch('/api-token-auth/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
        body: JSON.stringify({ username: u, password: p })
    })
    .then(res => res.json())
    .then(data => {
        if (data.token) {
            localStorage.setItem('token_warung', data.token);
            localStorage.setItem('username_warung', data.username);
            localStorage.setItem('is_admin_warung', data.is_admin);
            window.location.href = "/home/";
        } else {
            alert("Login Gagal! Periksa kembali username dan password.");
        }
    })
    .catch(err => console.error("Error Login:", err));
}

// --- 3. CEK STATUS LOGIN & OTORISASI ---
function cekLogin() {
    const token = localStorage.getItem('token_warung');
    const user = localStorage.getItem('username_warung');
    const isAdmin = localStorage.getItem('is_admin_warung') === 'true';
    const formMenu = document.getElementById('form-menu');

    
    if (!token && window.location.pathname === "/home/") {
        window.location.href = "/";
        return;
    }

    if (token) {
        const displayUser = document.getElementById('display-user');
        if (displayUser) displayUser.innerText = user;
        // Hanya Admin yang bisa melihat Form Tambah/Edit
        if (formMenu) formMenu.style.display = isAdmin ? 'block' : 'none';
    }
}

// --- 4. MUAT DATA MENU (READ, SEARCH, SORT) ---
function muatMenu(urut = 'nama_makanan') {
    const searchInput = document.getElementById('search_input');
    const keyword = searchInput ? searchInput.value : '';
    const isAdmin = localStorage.getItem('is_admin_warung') === 'true';

    fetch(`/api/menu/?search=${encodeURIComponent(keyword)}&ordering=${urut}`)
        .then(res => res.json())
        .then(data => {
            const tbody = document.querySelector('#tabel-menu tbody');
            if (!tbody) return;
            
            tbody.innerHTML = '';
            const list = data.results || data;

            if (list.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Menu tidak tersedia</td></tr>';
                return;
            }

            list.forEach(item => {
                let aksiHtml = `<button onclick="beliMenu(${item.id})" class="btn-success" style="padding: 5px; width: auto;">Beli</button>`;

                if (isAdmin) {
                    aksiHtml += `
                        <button onclick="siapkanEdit(${item.id}, '${item.nama_makanan}', ${item.harga}, ${item.stok}, ${item.kategori})" class="btn-primary" style="padding: 5px; width: auto; margin-left:5px;">Edit</button>
                        <button onclick="hapusMenu(${item.id})" class="btn-danger" style="padding: 5px; width: auto; margin-left:5px;">Hapus</button>
                    `;
                }

                tbody.innerHTML += `<tr>
                    <td>${item.nama_makanan}</td>
                    <td>${item.kategori_nama || 'Umum'}</td>
                    <td>Rp ${parseInt(item.harga).toLocaleString()}</td>
                    <td>${item.stok}</td>
                    <td>${aksiHtml}</td>
                </tr>`;
            });
        });
}

// --- 5. MUAT DATA KATEGORI (UNTUK DROPDOWN) ---
function muatKategori() {
    const select = document.getElementById('kategori_id');
    if (!select) return;
    fetch('/api/kategori/').then(res => res.json()).then(data => {
        const list = data.results || data;
        select.innerHTML = '<option value="">-- Pilih Kategori --</option>';
        list.forEach(k => { select.innerHTML += `<option value="${k.id}">${k.nama}</option>`; });
    });
}

// --- 6. TAMBAH & EDIT MENU (CREATE & UPDATE) ---
document.addEventListener('DOMContentLoaded', function() {
    const formMenu = document.getElementById('form-menu');
    if (formMenu) {
        formMenu.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const menuId = document.getElementById('menu_id').value;
            const payload = {
                nama_makanan: document.getElementById('nama_makanan').value,
                harga: parseInt(document.getElementById('harga').value),
                stok: parseInt(document.getElementById('stok').value),
                kategori: parseInt(document.getElementById('kategori_id').value)
            };

            let url = '/api/menu/';
            let method = 'POST';
            
            if (menuId) { 
                url += menuId + '/'; 
                method = 'PUT'; 
            }

            fetch(url, {
                method: method,
                headers: getHeaders(),
                body: JSON.stringify(payload)
            })
            .then(async res => {
                if (res.ok) {
                    alert("Berhasil menyimpan menu!");
                    resetForm();
                    muatMenu();
                } else {
                    const err = await res.json();
                    alert("Gagal: " + JSON.stringify(err));
                }
            })
            .catch(err => alert("Terjadi kesalahan sistem."));
        });
    }
});

// --- 7. TRANSAKSI BELI (CREATE PESANAN) ---
function beliMenu(id) {
    const jml = prompt("Jumlah yang ingin dibeli?", "1");
    if (!jml || isNaN(jml)) return;
    
    fetch('/api/pesanan/', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ menu: id, jumlah: parseInt(jml) })
    }).then(async res => { 
        if(res.ok){ 
            alert("Pesanan Berhasil!"); 
            muatMenu(); 
        } else {
            const err = await res.json();
            alert("Gagal! " + (err.error || "Silahkan Cek Stok."));
        }
    });
}

// --- 8. HAPUS MENU (DELETE) ---
function hapusMenu(id) {
    if (confirm("Yakin ingin menghapus menu ini?")) {
        fetch(`/api/menu/${id}/`, { 
            method: 'DELETE', 
            headers: getHeaders() 
        }).then(res => {
            if(res.ok) muatMenu();
            else alert("Gagal menghapus menu.");
        });
    }
}

// --- 9. FUNGSI HELPER (EDIT, RESET, LOGOUT) ---
function siapkanEdit(id, nama, harga, stok, kategori) {
    document.getElementById('menu_id').value = id;
    document.getElementById('nama_makanan').value = nama;
    document.getElementById('harga').value = harga;
    document.getElementById('stok').value = stok;
    document.getElementById('kategori_id').value = kategori;
    
    document.getElementById('btn-submit').innerText = "Simpan Perubahan";
    const btnBatal = document.getElementById('btn-batal');
    if (btnBatal) btnBatal.style.display = "inline-block";
}

function resetForm() {
    const form = document.getElementById('form-menu');
    if (form) form.reset();
    document.getElementById('menu_id').value = '';
    document.getElementById('btn-submit').innerText = "Tambah Menu";
    const btnBatal = document.getElementById('btn-batal');
    if (btnBatal) btnBatal.style.display = "none";
}

function logoutUser() {
    localStorage.clear();
    alert("Logout Berhasil");
    window.location.href = "/";
}