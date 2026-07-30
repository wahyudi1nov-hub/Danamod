let state = {
    saldo: 0,
    showSaldo: true,
    activeMerchant: '',
    activeLayanan: '',
    currentUserPhone: '',
    transaksi: []
};

let mediaStream = null;

function formatRupiah(angka) {
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function prosesLogin() {
    const noHp = document.getElementById('input-login-hp').value;
    const pin = document.getElementById('input-login-pin').value;

    if (!noHp || pin.length < 6) {
        alert('Masukkan nomor HP dan 6 digit PIN dengan benar!');
        return;
    }

    state.currentUserPhone = "+62 " + noHp;
    document.getElementById('profile-phone').innerText = state.currentUserPhone;

    document.getElementById('page-login').classList.add('hidden');
    document.getElementById('page-beranda').classList.remove('hidden');
    document.getElementById('bottom-nav').classList.remove('hidden');
    
    updateUI();
}

function keluarAkun() {
    if (confirm("Keluar dari akun Anda?")) {
        closeQRISScanner();
        document.getElementById('bottom-nav').classList.add('hidden');
        ['beranda', 'histori', 'dompet', 'saya'].forEach(p => {
            document.getElementById(`page-${p}`).classList.add('hidden');
        });
        document.getElementById('page-login').classList.remove('hidden');
    }
}

function updateUI() {
    document.getElementById('saldo-text').innerText = state.showSaldo ? formatRupiah(state.saldo) : "Rp •••••••";
    document.getElementById('dompet-total-saldo').innerText = state.showSaldo ? formatRupiah(state.saldo) : "Rp •••••••";
    document.getElementById('dompet-cash-text').innerText = "DANA Cash: " + (state.showSaldo ? formatRupiah(state.saldo) : "Rp •••••••");
    document.getElementById('dompet-balance-sub').innerText = state.showSaldo ? formatRupiah(state.saldo) : "Rp •••••••";

    let totalMasuk = 0, totalKeluar = 0;
    state.transaksi.forEach(tx => {
        if (tx.tipe === 'in') totalMasuk += tx.jumlah;
        else if (tx.tipe === 'out') totalKeluar += tx.jumlah;
    });
    document.getElementById('uang-masuk-text').innerText = formatRupiah(totalMasuk);
    document.getElementById('uang-keluar-text').innerText = formatRupiah(totalKeluar);
    renderTransactions();
}

function triggerGantiFoto() {
    document.getElementById('input-ganti-foto').click();
}

function prosesGantiFoto(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('avatar-beranda').src = e.target.result;
            document.getElementById('avatar-saya').src = e.target.result;
            alert("Foto profil diperbarui!");
        };
        reader.readAsDataURL(file);
    }
}

function toggleSaldo() {
    state.showSaldo = !state.showSaldo;
    updateUI();
}

function renderTransactions() {
    const homeList = document.getElementById('home-transaction-list');
    const fullList = document.getElementById('full-transaction-list');
    let htmlHome = '', htmlFull = '';

    state.transaksi.slice(0, 3).forEach((tx, idx) => { htmlHome += createTxCard(tx, idx); });
    state.transaksi.forEach((tx, idx) => { htmlFull += createTxCard(tx, idx); });

    homeList.innerHTML = htmlHome || '<p class="text-xs text-slate-400 text-center py-4">Belum ada transaksi.</p>';
    fullList.innerHTML = htmlFull || '<p class="text-xs text-slate-400 text-center py-6">Belum ada riwayat.</p>';
}

function createTxCard(tx, index) {
    const isIn = tx.tipe === 'in';
    return `
        <div onclick="bukaStruk(${index})" class="flex justify-between items-center bg-slate-50 hover:bg-blue-50/50 border border-slate-100 p-3 rounded-2xl cursor-pointer transition shadow-sm">
            <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl ${isIn ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-[#118EEA]'} flex items-center justify-center text-xs">
                    <i class="fa-solid ${isIn ? 'fa-arrow-down' : 'fa-paper-plane'}"></i>
                </div>
                <div>
                    <p class="font-semibold text-xs text-slate-800">${tx.ket}</p>
                    <p class="text-[10px] text-slate-400">${tx.waktu}</p>
                </div>
            </div>
            <span class="font-bold text-xs ${isIn ? 'text-emerald-600' : 'text-slate-800'}">${isIn ? '+ ' : '- '}${formatRupiah(tx.jumlah)}</span>
        </div>
    `;
}

function resetRiwayat() {
    if (confirm("Hapus semua riwayat transaksi?")) {
        state.transaksi = [];
        updateUI();
    }
}

function bukaNotifikasi() {
    alert("Notifikasi: Akun Anda aman dan aktif.");
}

function bukaStruk(index) {
    const tx = state.transaksi[index];
    if (!tx) return;
    document.getElementById('struk-title').innerText = tx.tipe === 'in' ? 'Top Up Berhasil' : 'Transaksi Berhasil';
    document.getElementById('struk-amount').innerText = (tx.tipe === 'in' ? '+ ' : '- ') + formatRupiah(tx.jumlah);
    document.getElementById('struk-waktu').innerText = tx.waktu;
    document.getElementById('struk-ket').innerText = tx.ket;
    document.getElementById('modal-struk').classList.replace('hidden', 'flex');
}

function closeStrukModal() {
    document.getElementById('modal-struk').classList.replace('flex', 'hidden');
}

function switchTab(tabName) {
    ['beranda', 'histori', 'dompet', 'saya'].forEach(p => {
        document.getElementById(`page-${p}`).classList.add('hidden');
        const navBtn = document.getElementById(`nav-${p}`);
        if (navBtn) {
            navBtn.className = "flex flex-col items-center text-slate-400 transition-all duration-300 w-1/5 group";
            navBtn.querySelector('span').className = "text-[10px] font-medium";
        }
    });
    document.getElementById(`page-${tabName}`).classList.remove('hidden');
    const activeNav = document.getElementById(`nav-${tabName}`);
    if (activeNav) {
        activeNav.className = "flex flex-col items-center text-[#118EEA] transition-all duration-300 w-1/5 group";
        activeNav.querySelector('span').className = "text-[10px] font-bold";
    }
}

function openModal(type) {
    if (type === 'topup') {
        document.getElementById('input-topup-nominal').value = '';
        document.getElementById('select-metode-topup').value = 'QRIS';
        gantiMetodeTopup();
        document.getElementById('modal-topup').classList.replace('hidden', 'flex');
    }
}

function closeTopupModal() {
    document.getElementById('modal-topup').classList.replace('flex', 'hidden');
}

function gantiMetodeTopup() {
    const metode = document.getElementById('select-metode-topup').value;
    const containerQris = document.getElementById('container-qris-topup');
    const containerVa = document.getElementById('container-va-topup');
    const vaText = document.getElementById('va-instruction-text');
    const vaNum = document.getElementById('va-number-display');

    if (metode === 'QRIS') {
        containerQris.classList.remove('hidden');
        containerVa.classList.add('hidden');
    } else {
        containerQris.classList.add('hidden');
        containerVa.classList.remove('hidden');
        vaText.innerText = `Nomor Virtual Account ${metode}`;
        let prefix = '8881';
        if (metode === 'BCA') prefix = '39358';
        else if (metode === 'BRI') prefix = '88668';
        else if (metode === 'Mandiri') prefix = '89508';
        else if (metode === 'BNI') prefix = '8810';
        else if (metode === 'Alfamart') prefix = '12345';
        else if (metode === 'Indomaret') prefix = '67890';
        vaNum.innerText = prefix + "083133482867";
    }
}

function prosesPilihFile(event) {
    const file = event.target.files[0];
    if (file) {
        document.getElementById('label-nama-file').innerText = "File terpilih: " + file.name;
        document.getElementById('label-nama-file').classList.add('text-[#118EEA]', 'font-bold');
    }
}

function pilihNominalCepat(nominal, btnElement) {
    document.getElementById('input-topup-nominal').value = nominal;
    document.querySelectorAll('.btn-nominal').forEach(b => {
        b.classList.remove('border-[#118EEA]', 'bg-blue-50', 'text-[#118EEA]');
    });
    btnElement.classList.add('border-[#118EEA]', 'bg-blue-50', 'text-[#118EEA]');
}

function salinVA() {
    const va = document.getElementById('va-number-display').innerText;
    navigator.clipboard.writeText(va);
    alert('Nomor Virtual Account disalin!');
}

function prosesTopup() {
    const nominal = parseInt(document.getElementById('input-topup-nominal').value);
    if (!nominal || nominal <= 0) {
        alert('Masukkan atau pilih nominal valid!');
        return;
    }
    state.saldo += nominal;
    state.transaksi.unshift({ ket: 'Top Up Saldo', tipe: 'in', jumlah: nominal, waktu: 'Baru saja' });
    closeTopupModal();
    updateUI();
    alert('Top Up Berhasil!');
}

function openKirimModal() {
    document.getElementById('input-nomor-tujuan').value = '';
    document.getElementById('input-kirim-nominal').value = '';
    document.getElementById('modal-kirim').classList.replace('hidden', 'flex');
}

function closeKirimModal() {
    document.getElementById('modal-kirim').classList.replace('flex', 'hidden');
}

function prosesKirimUang() {
    const nominal = parseInt(document.getElementById('input-kirim-nominal').value);
    const nomor = document.getElementById('input-nomor-tujuan').value;
    if (!nomor || !nominal || nominal <= 0) {
        alert('Lengkapi data tujuan dan nominal!');
        return;
    }
    if (state.saldo < nominal) {
        alert('Saldo tidak cukup!');
        return;
    }
    state.saldo -= nominal;
    state.transaksi.unshift({ ket: `Kirim ke ${nomor}`, tipe: 'out', jumlah: nominal, waktu: 'Baru saja' });
    closeKirimModal();
    updateUI();
    alert('Pengiriman Berhasil!');
}

function bukaLayanan(namaLayanan) {
    state.activeLayanan = namaLayanan;
    document.getElementById('layanan-title').innerText = "Bayar / Beli " + namaLayanan;
    document.getElementById('input-layanan-tujuan').value = '';
    document.getElementById('input-layanan-nominal').value = '';
    document.getElementById('modal-layanan').classList.replace('hidden', 'flex');
}

function closeLayananModal() {
    document.getElementById('modal-layanan').classList.replace('flex', 'hidden');
}

function prosesBayarLayanan() {
    const tujuan = document.getElementById('input-layanan-tujuan').value;
    const nominal = parseInt(document.getElementById('input-layanan-nominal').value);
    if (!tujuan || !nominal || nominal <= 0) {
        alert('Lengkapi nomor tujuan dan nominal!');
        return;
    }
    if (state.saldo < nominal) {
        alert('Saldo tidak cukup!');
        return;
    }
    state.saldo -= nominal;
    state.transaksi.unshift({ ket: `${state.activeLayanan} - ${tujuan}`, tipe: 'out', jumlah: nominal, waktu: 'Baru saja' });
    closeLayananModal();
    updateUI();
    alert(`Pembayaran ${state.activeLayanan} Berhasil!`);
}

async function openQRISScanner() {
    document.getElementById('modal-qris').classList.replace('hidden', 'flex');
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        document.getElementById('camera-feed').srcObject = mediaStream;
    } catch (e) {
        console.log("Kamera tidak aktif/izin ditolak");
    }
}

function closeQRISScanner() {
    document.getElementById('modal-qris').classList.replace('flex', 'hidden');
    if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop());
        mediaStream = null;
    }
}

function simulasiScanBerhasil() {
    closeQRISScanner();
    state.activeMerchant = "Merchant Toko Lokal";
    document.getElementById('merchant-name').innerText = state.activeMerchant;
    document.getElementById('input-qris-nominal').value = '';
    document.getElementById('modal-bayar-qris').classList.replace('hidden', 'flex');
}

function closeQRISPayment() {
    document.getElementById('modal-bayar-qris').classList.replace('hidden', 'flex');
}

function prosesBayarQRIS() {
    const nominal = parseInt(document.getElementById('input-qris-nominal').value);
    if (!nominal || nominal <= 0) {
        alert('Masukkan nominal pembayaran!');
        return;
    }
    if (state.saldo < nominal) {
        alert('Saldo tidak cukup!');
        return;
    }
    state.saldo -= nominal;
    state.transaksi.unshift({ ket: `Bayar QRIS - ${state.activeMerchant}`, tipe: 'out', jumlah: nominal, waktu: 'Baru saja' });
    closeQRISPayment();
    updateUI();
    alert('Pembayaran Berhasil!');
}
