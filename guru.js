
/* =========================
   AKUN 2 GURU
========================= */

const akunGuru = [
    { username: "zulfah", password: "2342", nama: "Zulfah" },
    { username: "shofi", password: "5679", nama: "Shofi" }
];

let guruLogin = null;

/* =========================
   DATA SISWA B1 DAN B2
========================= */

const dataAwal = [
    {id: 1, name: "Alya Putri", className: "B1", parent: "Ibu Siti", username: "ortu", password: "1234"},
    {id: 2, name: "Bima Pratama", className: "B1", parent: "Bapak Andi", username: "ortu2", password: "1234"},
    {id: 3, name: "Citra Lestari", className: "B2", parent: "Ibu Rina", username: "ortu3", password: "1234"},
    {id: 4, name: "Dafa Ramadhan", className: "B2", parent: "Bapak Rudi", username: "ortu4", password: "1234"}
];

function ambilData(kunci, nilaiAwal) {
    const data = localStorage.getItem(kunci);
    return data ? JSON.parse(data) : nilaiAwal;
}

let siswa = ambilData("tk_siswa", dataAwal);
let absensi = ambilData("tk_absensi", {});
let pembayaran = ambilData("tk_pembayaran", []);

/* =========================
   SIMPAN DATA
========================= */

function simpanSemua() {
    localStorage.setItem("tk_siswa", JSON.stringify(siswa));
    localStorage.setItem("tk_absensi", JSON.stringify(absensi));
    localStorage.setItem("tk_pembayaran", JSON.stringify(pembayaran));
}

/* =========================
   UTILITAS
========================= */

function tanggalHariIni() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function rupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}

function aman(teks) {
    return String(teks).replace(/[&<>"']/g, c => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[c]);
}

/* =========================
   LOGIN GURU
========================= */

document.getElementById("formLoginGuru").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("usernameGuru").value.trim();
    const password = document.getElementById("passwordGuru").value;

    const akun = akunGuru.find(item =>
        item.username === username && item.password === password
    );

    if (akun) {
        guruLogin = akun;

        document.getElementById("loginGuru").classList.add("hidden");
        document.getElementById("websiteGuru").classList.remove("hidden");

        const info = document.getElementById("infoGuru");
        if (info) {
            info.textContent = "👤 " + guruLogin.nama;
        }

        document.getElementById("tanggalAbsensi").value = tanggalHariIni();

        perbaruiDashboard();
        bukaHalaman("dashboard");

    } else {
        alert("Username atau password Guru salah!");
    }
});

function logoutGuru() {
    guruLogin = null;

    document.getElementById("websiteGuru").classList.add("hidden");
    document.getElementById("loginGuru").classList.remove("hidden");
    document.getElementById("formLoginGuru").reset();
}

/* =========================
   NAVIGASI
========================= */

function bukaHalaman(nama) {
    document.querySelectorAll("#websiteGuru .halaman").forEach(el => {
        el.classList.add("hidden");
    });

    document.getElementById(nama).classList.remove("hidden");

    document.querySelectorAll("#websiteGuru .menu button").forEach(el => {
        el.classList.remove("active");
    });

    const tombol = document.querySelector(
        `#websiteGuru .menu button[onclick="bukaHalaman('${nama}')"]`
    );

    if (tombol) tombol.classList.add("active");

    const judul = {
        dashboard: "Dashboard",
        siswa: "Data Siswa",
        absensi: "Absensi Siswa",
        keuangan: "Keuangan Sekolah",
        laporan: "Laporan"
    };

    document.getElementById("judulHalaman").textContent = judul[nama];

    if (nama === "dashboard") perbaruiDashboard();
    if (nama === "siswa") tampilkanSiswa();
    if (nama === "absensi") tampilkanAbsensi();
    if (nama === "keuangan") tampilkanKeuangan();
    if (nama === "laporan") tampilkanLaporan();
}

/* =========================
   DASHBOARD
========================= */

function perbaruiDashboard() {
    const hariIni = absensi[tanggalHariIni()] || {};
    const hadir = Object.values(hariIni).filter(x => x === "Hadir").length;
    const total = pembayaran.reduce((sum, item) => sum + Number(item.jumlah), 0);

    document.getElementById("jumlahSiswa").textContent = siswa.length;
    document.getElementById("jumlahHadir").textContent = hadir;
    document.getElementById("jumlahUang").textContent = rupiah(total);
}

/* =========================
   FORM SISWA
========================= */

function tampilkanFormSiswa() {
    document.getElementById("formSiswa").classList.remove("hidden");
    document.getElementById("judulFormSiswa").textContent = "Tambah Siswa";
    document.getElementById("idSiswa").value = "";
    document.getElementById("namaSiswa").value = "";
    document.getElementById("kelasSiswa").value = "B1";
    document.getElementById("namaOrtu").value = "";
    document.getElementById("usernameOrtu").value = "";
    document.getElementById("passwordOrtu").value = "";
}

function tutupFormSiswa() {
    document.getElementById("formSiswa").classList.add("hidden");
}

/* =========================
   TAMBAH DAN EDIT SISWA
========================= */

function simpanSiswa() {
    const id = document.getElementById("idSiswa").value;
    const nama = document.getElementById("namaSiswa").value.trim();
    const kelas = document.getElementById("kelasSiswa").value;
    const ortu = document.getElementById("namaOrtu").value.trim();
    const username = document.getElementById("usernameOrtu").value.trim();
    const password = document.getElementById("passwordOrtu").value.trim();

    if (!nama || !ortu || !username || !password) {
        alert("Semua kolom wajib diisi!");
        return;
    }

    const usernameDipakai = siswa.some(item =>
        item.username.toLowerCase() === username.toLowerCase() &&
        String(item.id) !== id
    );

    if (usernameDipakai) {
        alert("Username orang tua sudah digunakan!");
        return;
    }

    if (id) {
        const data = siswa.find(item => String(item.id) === id);
        if (!data) return;

        data.name = nama;
        data.className = kelas;
        data.parent = ortu;
        data.username = username;
        data.password = password;

        pembayaran.forEach(item => {
            if (item.siswaId === data.id) item.nama = nama;
        });

        alert("Data siswa berhasil diubah!");

    } else {
        siswa.push({
            id: Date.now(),
            name: nama,
            className: kelas,
            parent: ortu,
            username,
            password
        });

        alert("Siswa berhasil ditambahkan!");
    }

    simpanSemua();
    tampilkanSiswa();
    tutupFormSiswa();
    perbaruiDashboard();
}

function tampilkanSiswa() {
    document.getElementById("tabelSiswa").innerHTML = siswa.map((item, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${aman(item.name)}</td>
            <td>${aman(item.className)}</td>
            <td>${aman(item.parent)}</td>
            <td>${aman(item.username)}</td>
            <td>
                <button class="edit-btn" onclick="editSiswa(${item.id})">Edit</button>
                <button onclick="hapusSiswa(${item.id})">Hapus</button>
            </td>
        </tr>
    `).join("");

    document.getElementById("pilihSiswa").innerHTML = siswa.map(item => `
        <option value="${item.id}">${aman(item.name)} - ${aman(item.className)}</option>
    `).join("");
}

function editSiswa(id) {
    const item = siswa.find(s => s.id === id);
    if (!item) return;

    document.getElementById("formSiswa").classList.remove("hidden");
    document.getElementById("judulFormSiswa").textContent = "Edit Data Siswa";
    document.getElementById("idSiswa").value = item.id;
    document.getElementById("namaSiswa").value = item.name;
    document.getElementById("kelasSiswa").value = item.className;
    document.getElementById("namaOrtu").value = item.parent;
    document.getElementById("usernameOrtu").value = item.username;
    document.getElementById("passwordOrtu").value = item.password;
}

function hapusSiswa(id) {
    if (!confirm("Yakin ingin menghapus siswa ini?")) return;

    siswa = siswa.filter(item => item.id !== id);
    pembayaran = pembayaran.filter(item => item.siswaId !== id);

    Object.keys(absensi).forEach(tanggal => {
        delete absensi[tanggal][id];
    });

    simpanSemua();
    tampilkanSiswa();
    perbaruiDashboard();
}

/* =========================
   ABSENSI B1 DAN B2
========================= */

document.getElementById("tanggalAbsensi").addEventListener("change", tampilkanAbsensi);

function tampilkanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;
    const dataHariIni = absensi[tanggal] || {};

    const filterElement = document.getElementById("filterKelasAbsensi");
    const filterKelas = filterElement ? filterElement.value : "semua";

    const siswaDitampilkan = siswa.filter(item =>
        filterKelas === "semua" || item.className === filterKelas
    );

    document.getElementById("tabelAbsensi").innerHTML = siswaDitampilkan.map((item, i) => {
        const status = dataHariIni[item.id] || "Belum Diisi";

        return `
            <tr>
                <td>${i+1}</td>
                <td>${aman(item.name)}</td>
                <td>${aman(item.className)}</td>
                <td>
                    <select id="status-${item.id}">
                        <option value="Hadir" ${status==="Hadir"?"selected":""}>Hadir</option>
                        <option value="Izin" ${status==="Izin"?"selected":""}>Izin</option>
                        <option value="Sakit" ${status==="Sakit"?"selected":""}>Sakit</option>
                        <option value="Alfa" ${status==="Alfa"?"selected":""}>Alfa</option>
                        <option value="Belum Diisi" ${status==="Belum Diisi"?"selected":""}>Belum Diisi</option>
                    </select>
                </td>
            </tr>
        `;
    }).join("");
}

function simpanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;

    if (!tanggal) return alert("Pilih tanggal terlebih dahulu!");

    if (!absensi[tanggal]) {
        absensi[tanggal] = {};
    }

    const filterElement = document.getElementById("filterKelasAbsensi");
    const filterKelas = filterElement ? filterElement.value : "semua";

    const siswaDitampilkan = siswa.filter(item =>
        filterKelas === "semua" || item.className === filterKelas
    );

    siswaDitampilkan.forEach(item => {
        const elemenStatus = document.getElementById(`status-${item.id}`);

        if (!elemenStatus) return;

        const status = elemenStatus.value;

        if (status === "Belum Diisi") {
            delete absensi[tanggal][item.id];
        } else {
            absensi[tanggal][item.id] = status;
        }
    });

    simpanSemua();
    perbaruiDashboard();
    alert("Absensi berhasil disimpan!");
}

/* =========================
   KEUANGAN
========================= */

function simpanPembayaran() {
    const siswaId = Number(document.getElementById("pilihSiswa").value);
    const keterangan = document.getElementById("keteranganBayar").value.trim();
    const jumlah = Number(document.getElementById("jumlahBayar").value);
    const anak = siswa.find(item => item.id === siswaId);

    if (!anak || !keterangan || !Number.isFinite(jumlah) || jumlah <= 0) {
        alert("Isi data pembayaran dengan benar!");
        return;
    }

    pembayaran.push({
        id: Date.now(),
        siswaId,
        nama: anak.name,
        keterangan,
        jumlah,
        tanggal: tanggalHariIni()
    });

    simpanSemua();
    tampilkanKeuangan();
    perbaruiDashboard();

    document.getElementById("keteranganBayar").value = "";
    document.getElementById("jumlahBayar").value = "";

    alert("Pembayaran berhasil disimpan!");
}

function tampilkanKeuangan() {
    document.getElementById("tabelKeuangan").innerHTML = pembayaran.map((item, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${aman(item.nama)}</td>
            <td>${aman(item.keterangan)}</td>
            <td>${rupiah(item.jumlah)}</td>
            <td>${aman(item.tanggal)}</td>
            <td><button onclick="hapusPembayaran(${item.id})">Hapus</button></td>
        </tr>
    `).join("");
}

function hapusPembayaran(id) {
    if (!confirm("Hapus catatan pembayaran ini?")) return;

    pembayaran = pembayaran.filter(item => item.id !== id);

    simpanSemua();
    tampilkanKeuangan();
    perbaruiDashboard();
}

/* =========================
   LAPORAN
========================= */

function tampilkanLaporan() {
    const hadir = Object.values(absensi[tanggalHariIni()] || {})
        .filter(status => status === "Hadir").length;

    const total = pembayaran.reduce((sum, item) => sum + Number(item.jumlah), 0);

    document.getElementById("laporanSiswa").textContent = siswa.length;
    document.getElementById("laporanHadir").textContent = hadir;
    document.getElementById("laporanUang").textContent = rupiah(total);

    document.getElementById("tabelLaporan").innerHTML = pembayaran.map((item, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${aman(item.nama)}</td>
            <td>${aman(item.keterangan)}</td>
            <td>${rupiah(item.jumlah)}</td>
            <td>${aman(item.tanggal)}</td>
        </tr>
    `).join("");
}
