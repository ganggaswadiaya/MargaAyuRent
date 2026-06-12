// Navbar scroll
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');

    // Active nav links
    const sections = ['home','about','motorbike','booking','testimonials'];
    sections.forEach(id => {
      const el = document.getElementById(id);
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (!el || !link) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= 80 && rect.bottom > 80) {
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');
      }
    });
  });

  // Fade-up observer
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
  }, { threshold: 0.15 });
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  // Set min date
  document.getElementById('tanggalMulai').min = new Date().toISOString().split('T')[0];

  // Filter motorbikes
  function filterMoto(cat, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.moto-card').forEach(card => {
      if (cat === 'all' || card.dataset.cat === cat) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  }

  // Open booking with pre-selected motor
  function openBooking(nama, hariPrice, mingguPrice, bulanPrice) {
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      const sel = document.getElementById('selectMotor');
      for (let i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value.startsWith(nama + '|')) {
          sel.selectedIndex = i;
          break;
        }
      }
      updateSummary();
    }, 600);
  }

  // Price data map
  const prices = {
    'Honda PCX 160': { hari: 120000, minggu: 700000, bulan: 2200000 },
    'Yamaha NMAX 155': { hari: 120000, minggu: 700000, bulan: 2000000 },
    'Honda Vario 160': { hari: 100000, minggu: 600000, bulan: 1800000 },
    'Yamaha MT-15': { hari: 150000, minggu: 900000, bulan: 2500000 },
    'Honda CB150X': { hari: 160000, minggu: 950000, bulan: 2800000 },
    'Honda Scoopy': { hari: 80000, minggu: 450000, bulan: 1500000 }
  };

  function updateSummary() {
    const motorVal = document.getElementById('selectMotor').value;
    const tanggal = document.getElementById('tanggalMulai').value;
    const durasiVal = document.getElementById('durasi').value;

    if (!motorVal || !tanggal || !durasiVal) {
      document.getElementById('bookingSummary').classList.remove('show');
      return;
    }

    const motorName = motorVal.split('|')[0];
    const [durNum, durType] = durasiVal.split('|');
    const num = parseInt(durNum);

    let total = 0;
    const p = prices[motorName];
    if (p) {
      if (durType === 'bulan') total = p.bulan * (num / 30);
      else if (num >= 7) total = p.minggu * Math.floor(num / 7) + p.hari * (num % 7);
      else total = p.hari * num;
    }

    const tDate = new Date(tanggal);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const tStr = tDate.toLocaleDateString('id-ID', options);

    const durLabel = num === 7 ? '1 Minggu' : num === 14 ? '2 Minggu' : num === 30 ? '1 Bulan' : `${num} Hari`;

    document.getElementById('sumMotor').textContent = motorName;
    document.getElementById('sumTanggal').textContent = tStr;
    document.getElementById('sumDurasi').textContent = durLabel;
    document.getElementById('sumTotal').textContent = 'IDR ' + total.toLocaleString('id-ID');
    document.getElementById('bookingSummary').classList.add('show');
  }

  function bookingWhatsApp() {
    const motorVal = document.getElementById('selectMotor').value;
    const nama = document.getElementById('namaLengkap').value.trim();
    const tanggal = document.getElementById('tanggalMulai').value;
    const durasiVal = document.getElementById('durasi').value;
    const lokasi = document.getElementById('lokasi').value.trim();
    const catatan = document.getElementById('catatan').value.trim();

    if (!motorVal) { alert('Silakan pilih motor terlebih dahulu!'); return; }
    if (!nama) { alert('Silakan isi nama lengkap!'); return; }
    if (!tanggal) { alert('Silakan pilih tanggal mulai!'); return; }
    if (!durasiVal) { alert('Silakan pilih durasi sewa!'); return; }

    const motorName = motorVal.split('|')[0];
    const [durNum, durType] = durasiVal.split('|');
    const num = parseInt(durNum);
    const durLabel = num === 7 ? '1 Minggu' : num === 14 ? '2 Minggu' : num === 30 ? '1 Bulan' : `${num} Hari`;

    const p = prices[motorName];
    let total = 0;
    if (p) {
      if (durType === 'bulan') total = p.bulan;
      else if (num >= 7) total = p.minggu * Math.floor(num / 7) + p.hari * (num % 7);
      else total = p.hari * num;
    }

    const tDate = new Date(tanggal);
    const tStr = tDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    const lokasiTxt = lokasi ? `\n📍 Lokasi: ${lokasi}` : '';
    const catatanTxt = catatan ? `\n📝 Catatan: ${catatan}` : '';

    const msg = `Halo Marga Ayu Rentbike! 🏍️

Saya ingin melakukan *BOOKING MOTOR*:

👤 Nama: ${nama}
🏍️ Motor: *${motorName}*
📅 Tanggal Mulai: ${tStr}
⏱️ Durasi: ${durLabel}
💰 Estimasi Harga: IDR ${total.toLocaleString('id-ID')}${lokasiTxt}${catatanTxt}

Mohon konfirmasinya, terima kasih! 🙏`;

    const waNumber = '6281234567890'; // Ganti dengan nomor WhatsApp asli
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  }

  function toggleMenu() {
    // Simple mobile menu toggle - you can expand this
    alert('Menu mobile: Home | About Us | Motorbike | Booking');
  }