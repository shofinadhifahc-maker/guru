
import {
    db,
    auth,
    ref,
    get,
    set,
    onValue,
    signInWithEmailAndPassword,
    signOut
} from "./firebase.js";

/* =========================
   AKUN GURU FIREBASE
========================= */

const akunFirebase = {
    "shofi": "shofinadhifahc@gmail.com"
};

let guruLogin = null;
let siswa = [];
let absensi = {};
let pembayaran = [];

let hentikanListener = [];

/* =========================
   DATA AWAL
   Hanya digunakan jika database kosong
========================= */

const dataAwal = [
    {
        id: 1,
        name: "Alya Putri",
        className: "B1",
        parent: "Ibu Siti",
        username: "ortu"
    },
    {
        id: 2,
        name: "Bima Pratama",
        className: "B1",
        parent: "Bapak Andi",
        username: "ortu2"
    },
    {
        id: 3,
        name: "Citra Lestari",
        className: "B2",
        parent: "Ibu Rina",
        username: "ortu3"
    },
    {
        id: 4,
        name: "Dafa Ramadhan",
        className: "B2",
        parent: "Bapak Rudi",
        username: "ortu4"
    }
];

/* =========================
   UTILITAS
========================= */

function tanggalHariIni() {
    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function rupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(angka) || 0);
}

function aman(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

/* =========================
   SIAPKAN DATABASE
========================= */

async function siapkanDatabase() {
    const lokasiSiswa = ref(db, "sekolah/siswa");
    const lokasiAbsensi = ref(db, "sekolah/absensi");
    const lokasiPembayaran = ref(db, "sekolah/pembayaran");

    const hasil = await Promise.all([
        get(lokasiSiswa),
        get(lokasiAbsensi),
        get(lokasiPembayaran)
    ]);

    if (!hasil[0].exists()) {
        await set(lokasiSiswa, dataAwal);
    }

    if (!hasil[1].exists()) {
        await set(lokasiAbsensi, {});
    }

    if (!hasil[2].exists()) {
        await set(lokasiPembayaran, []);
    }
}

/* =========================
   AMBIL DATA REALTIME
========================= */

function mulaiRealtime() {
    hentikanRealtime();

    const listenerSiswa = onValue(
        ref(db, "sekolah/siswa"),
        snapshot => {
            siswa = snapshot.val() || [];

            tampilkanSiswa();
            perbaruiDashboard();
        }
    );

    const listenerAbsensi = onValue(
        ref(db, "sekolah/absensi"),
        snapshot => {
            absensi = snapshot.val() || {};

            tampilkanAbsensi();
            perbaruiDashboard();
        }
    );

    const listenerPembayaran = onValue(
        ref(db, "sekolah/pembayaran"),
        snapshot => {
            pembayaran = snapshot.val() || [];

            tampilkanKeuangan();
            tampilkanLaporan();
            perbaruiDashboard();
        }
    );

    hentikanListener.push(
        listenerSiswa,
        listenerAbsensi,
        listenerPembayaran
    );
}

function hentikanRealtime() {
    hentikanListener.forEach(unsubscribe => unsubscribe());
    hentikanListener = [];
}

/* =========================
   SIMPAN DATA KE FIREBASE
========================= */

async function simpanSemua() {
    try {
        await Promise.all([
            set(ref(db, "sekolah/siswa"), siswa),
            set(ref(db, "sekolah/absensi"), absensi),
            set(ref(db, "sekolah/pembayaran"), pembayaran)
        ]);
    } catch (error) {
        console.error(error);
        alert("Gagal menyimpan data ke Firebase.");
    }
}

/* =========================
   LOGIN GURU
========================= */

document.getElementById("formLoginGuru").addEventListener("submit", async function(e) {
    e.preventDefault();

    const username = document
        .getElementById("usernameGuru")
        .value.trim().toLowerCase();

    const password = document.getElementById("passwordGuru").value;

    const email = akunFirebase[username];
    console.log("Username:", username);
    console.log("Email:", email);

    if (!email) {
        alert("Username guru tidak ditemukan!");
        return;
    }

    try {
        await signInWithEmailAndPassword(auth, email, password);

        guruLogin = {
            username: "shofi",
            nama: "Shofi"
        };

        await siapkanDatabase();

        document.getElementById("loginGuru").classList.add("hidden");
        document.getElementById("websiteGuru").classList.remove("hidden");

        document.getElementById("infoGuru").textContent = "👤 Shofi";
        document.getElementById("tanggalAbsensi").value = tanggalHariIni();

        mulaiRealtime();

        bukaHalaman("dashboard");

    } catch (error) {
        console.error(error);
        alert("Login gagal. Periksa password akun Firebase.");
    }
});

async function logoutGuru() {
    hentikanRealtime();

    try {
        await signOut(auth);
    } catch (error) {
        console.error(error);
    }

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

    const halaman = document.getElementById(nama);

    if (!halaman) return;

    halaman.classList.remove("hidden");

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

    document.getElementById("judulHalaman").textContent =
        judul[nama] || "Dashboard";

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

    const hadir = Object.values(hariIni)
        .filter(status => status === "Hadir").length;

    const total = pembayaran.reduce(
        (sum, item) => sum + Number(item.jumlah || 0),
        0
    );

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

async function simpanSiswa() {
    const id = document.getElementById("idSiswa").value;
    const nama = document.getElementById("namaSiswa").value.trim();
    const kelas = document.getElementById("kelasSiswa").value;
    const ortu = document.getElementById("namaOrtu").value.trim();
    const username = document.getElementById("usernameOrtu").value.trim();

    if (!nama || !ortu || !username) {
        alert("Nama siswa, kelas, dan data orang tua harus diisi!");
        return;
    }

    const usernameDipakai = siswa.some(item =>
        item.username?.toLowerCase() === username.toLowerCase() &&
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

        pembayaran.forEach(item => {
            if (String(item.siswaId) === String(data.id)) {
                item.nama = nama;
            }
        });

        alert("Data siswa berhasil diubah!");

    } else {
        siswa.push({
            id: Date.now(),
            name: nama,
            className: kelas,
            parent: ortu,
            username
        });

        alert("Siswa berhasil ditambahkan!");
    }

    await simpanSemua();

    tampilkanSiswa();
    tampilkanKeuangan();
    tutupFormSiswa();
    perbaruiDashboard();
}

function tampilkanSiswa() {
    const tabel = document.getElementById("tabelSiswa");
    const pilihan = document.getElementById("pilihSiswa");

    if (!tabel || !pilihan) return;

    tabel.innerHTML = siswa.map((item, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${aman(item.name)}</td>
            <td>${aman(item.className)}</td>
            <td>${aman(item.parent)}</td>
            <td>${aman(item.username)}</td>
            <td>
                <button class="edit-btn" onclick="editSiswa(${Number(item.id)})">Edit</button>
                <button onclick="hapusSiswa(${Number(item.id)})">Hapus</button>
            </td>
        </tr>
    `).join("");

    pilihan.innerHTML = siswa.map(item => `
        <option value="${item.id}">
            ${aman(item.name)} - ${aman(item.className)}
        </option>
    `).join("");
}

function editSiswa(id) {
    const item = siswa.find(s => String(s.id) === String(id));

    if (!item) return;

    document.getElementById("formSiswa").classList.remove("hidden");
    document.getElementById("judulFormSiswa").textContent = "Edit Data Siswa";

    document.getElementById("idSiswa").value = item.id;
    document.getElementById("namaSiswa").value = item.name;
    document.getElementById("kelasSiswa").value = item.className;
    document.getElementById("namaOrtu").value = item.parent;
    document.getElementById("usernameOrtu").value = item.username || "";
    document.getElementById("passwordOrtu").value = "";
}

async function hapusSiswa(id) {
    if (!confirm("Yakin ingin menghapus siswa ini?")) return;

    siswa = siswa.filter(item => String(item.id) !== String(id));

    pembayaran = pembayaran.filter(
        item => String(item.siswaId) !== String(id)
    );

    Object.keys(absensi).forEach(tanggal => {
        if (absensi[tanggal]) {
            delete absensi[tanggal][id];
        }
    });

    await simpanSemua();

    tampilkanSiswa();
    tampilkanKeuangan();
    perbaruiDashboard();
}

/* =========================
   ABSENSI
========================= */

document.getElementById("tanggalAbsensi")
    .addEventListener("change", tampilkanAbsensi);

function tampilkanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;
    const dataHariIni = absensi[tanggal] || {};

    const filterElement = document.getElementById("filterKelasAbsensi");
    const filterKelas = filterElement ? filterElement.value : "semua";

    const siswaDitampilkan = siswa.filter(item =>
        filterKelas === "semua" || item.className === filterKelas
    );

    document.getElementById("tabelAbsensi").innerHTML =
        siswaDitampilkan.map((item, i) => {
            const status = dataHariIni[item.id] || "Belum Diisi";

            return `
                <tr>
                    <td>${i + 1}</td>
                    <td>${aman(item.name)}</td>
                    <td>${aman(item.className)}</td>
                    <td>
                        <select id="status-${item.id}">
                            <option value="Hadir" ${status === "Hadir" ? "selected" : ""}>Hadir</option>
                            <option value="Izin" ${status === "Izin" ? "selected" : ""}>Izin</option>
                            <option value="Sakit" ${status === "Sakit" ? "selected" : ""}>Sakit</option>
                            <option value="Alfa" ${status === "Alfa" ? "selected" : ""}>Alfa</option>
                            <option value="Belum Diisi" ${status === "Belum Diisi" ? "selected" : ""}>Belum Diisi</option>
                        </select>
                    </td>
                </tr>
            `;
        }).join("");
}

async function simpanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;

    if (!tanggal) {
        alert("Pilih tanggal terlebih dahulu!");
        return;
    }

    if (!absensi[tanggal]) {
        absensi[tanggal] = {};
    }

    const filterElement = document.getElementById("filterKelasAbsensi");
    const filterKelas = filterElement ? filterElement.value : "semua";

    const siswaDitampilkan = siswa.filter(item =>
        filterKelas === "semua" || item.className === filterKelas
    );

    siswaDitampilkan.forEach(item => {
        const elemen = document.getElementById(`status-${item.id}`);

        if (!elemen) return;

        if (elemen.value === "Belum Diisi") {
            delete absensi[tanggal][item.id];
        } else {
            absensi[tanggal][item.id] = elemen.value;
        }
    });

    await set(ref(db, "sekolah/absensi"), absensi);

    perbaruiDashboard();
    alert("Absensi berhasil disimpan!");
}

/* =========================
   KEUANGAN
========================= */

async function simpanPembayaran() {
    const siswaId = Number(document.getElementById("pilihSiswa").value);
    const keterangan = document.getElementById("keteranganBayar").value.trim();
    const jumlah = Number(document.getElementById("jumlahBayar").value);

    const anak = siswa.find(item => Number(item.id) === siswaId);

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

    await set(ref(db, "sekolah/pembayaran"), pembayaran);

    document.getElementById("keteranganBayar").value = "";
    document.getElementById("jumlahBayar").value = "";

    tampilkanKeuangan();
    perbaruiDashboard();

    alert("Pembayaran berhasil disimpan!");
}

function tampilkanKeuangan() {
    const tabel = document.getElementById("tabelKeuangan");

    if (!tabel) return;

    tabel.innerHTML = pembayaran.map((item, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${aman(item.nama)}</td>
            <td>${aman(item.keterangan)}</td>
            <td>${rupiah(item.jumlah)}</td>
            <td>${aman(item.tanggal)}</td>
            <td>
                <button onclick="hapusPembayaran(${Number(item.id)})">Hapus</button>
            </td>
        </tr>
    `).join("");
}

async function hapusPembayaran(id) {
    if (!confirm("Hapus catatan pembayaran ini?")) return;

    pembayaran = pembayaran.filter(
        item => String(item.id) !== String(id)
    );

    await set(ref(db, "sekolah/pembayaran"), pembayaran);

    tampilkanKeuangan();
    perbaruiDashboard();
}

/* =========================
   LAPORAN
========================= */

function tampilkanLaporan() {
    const hadir = Object.values(absensi[tanggalHariIni()] || {})
        .filter(status => status === "Hadir").length;

    const total = pembayaran.reduce(
        (sum, item) => sum + Number(item.jumlah || 0),
        0
    );

    document.getElementById("laporanSiswa").textContent = siswa.length;
    document.getElementById("laporanHadir").textContent = hadir;
    document.getElementById("laporanUang").textContent = rupiah(total);

    document.getElementById("tabelLaporan").innerHTML =
        pembayaran.map((item, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${aman(item.nama)}</td>
                <td>${aman(item.keterangan)}</td>
                <td>${rupiah(item.jumlah)}</td>
                <td>${aman(item.tanggal)}</td>
            </tr>
        `).join("");
}

/* =========================
   HUBUNGKAN FUNGSI KE HTML
========================= */

Object.assign(window, {
    logoutGuru,
    bukaHalaman,
    tampilkanFormSiswa,
    tutupFormSiswa,
    simpanSiswa,
    editSiswa,
    hapusSiswa,
    tampilkanAbsensi,
    simpanAbsensi,
    simpanPembayaran,
    hapusPembayaran
});
