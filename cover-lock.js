const coverRoot = document.documentElement;
const coverOpenLink = document.querySelector('.open-link');
const LOCK_CLASS = 'is-cover-locked';

/**
 * Scroll dikunci sejak awal lewat class `is-cover-locked` di <html>.
 * Script ini hanya bertugas melepasnya saat tamu membuka undangan.
 */
function unlockCover() {
  coverRoot.classList.remove(LOCK_CLASS);
}

if (coverOpenLink) {
  const hash = window.location.hash;
  const hasDeepLink = Boolean(hash) && hash !== '#beranda';

  if (hasDeepLink) {
    // Tamu datang lewat link yang menunjuk section tertentu (mis. dari
    // WhatsApp). Jangan jebak mereka di cover.
    unlockCover();

    // Hash-scroll bawaan browser sering jalan sebelum font & gambar selesai
    // dimuat, sehingga tamu berakhir di atas halaman. Ulangi setelah load.
    const scrollToHash = () => {
      const target = document.querySelector(hash);
      if (target) target.scrollIntoView({ block: 'start' });
    };

    if (document.readyState === 'complete') {
      scrollToHash();
    } else {
      window.addEventListener('load', scrollToHash, { once: true });
    }
  } else {
    // Pastikan mulai dari atas, kalau browser memulihkan posisi scroll lama.
    window.scrollTo(0, 0);

    coverOpenLink.addEventListener('click', unlockCover, { once: true });

    // Jaring pengaman: navigasi apa pun juga melepas kunci.
    window.addEventListener('hashchange', unlockCover);
    window.addEventListener('pagehide', unlockCover);
  }
} else {
  // Tanpa tombol pembuka, kunci tidak ada gunanya.
  unlockCover();
}
