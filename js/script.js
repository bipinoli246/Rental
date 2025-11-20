// Mobile menu toggle
var menuBtn = document.getElementById('menuBtn');
var mobileMenu = document.getElementById('mobileMenu');
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', function () {
    mobileMenu.classList.toggle('open');
    var expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!expanded));
  });
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () { mobileMenu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
  });
}

// Scroll reveal animations using IntersectionObserver
var revealElements = document.querySelectorAll('.animate-fade, .animate-up');
if ('IntersectionObserver' in window && revealElements.length) {
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  revealElements.forEach(function (el) { observer.observe(el); });
} else {
  // Fallback: show immediately
  revealElements.forEach(function (el) { el.classList.add('is-visible'); });
}

// Simple bookings storage using localStorage
var bookingsKey = 'ridenow_bookings_v1';
function readBookings() {
  try { return JSON.parse(localStorage.getItem(bookingsKey) || '[]'); } catch (_) { return []; }
}
function writeBookings(items) { localStorage.setItem(bookingsKey, JSON.stringify(items)); }
function renderBookings() {
  var list = document.getElementById('bookingsList');
  var empty = document.getElementById('bookingsEmpty');
  var tableBody = document.getElementById('bookingsTableBody');
  var tableEmpty = document.getElementById('bookingsTableEmpty');
  var count = document.getElementById('bookingsCount');
  var items = readBookings();

  if (list && empty) {
    list.innerHTML = '';
    if (items.length === 0) {
      empty.style.display = 'block';
    } else {
      empty.style.display = 'none';
      items.forEach(function (item, idx) {
        var card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = '<strong>' + item.name + '</strong>' +
          '<p class="muted" style="margin:6px 0">' + (item.price || '') + '</p>' +
          '<div><button class="btn" data-remove-index="' + idx + '">Remove</button></div>';
        list.appendChild(card);
      });
    }
  }

  if (tableBody && tableEmpty) {
    tableBody.innerHTML = '';
    if (items.length === 0) {
      tableEmpty.style.display = 'block';
    } else {
      tableEmpty.style.display = 'none';
      items.forEach(function (item, idx) {
        var row = document.createElement('tr');
        var imgHtml = item.image
          ? '<img src="' + item.image + '" alt="' + item.name + ' photo">'
          : '<div class="placeholder">No photo</div>';
        row.innerHTML =
          '<td><div class="booking-vehicle">' + imgHtml + '<div><strong>' + item.name + '</strong></div></div></td>' +
          '<td>' + (item.specs || 'Specs unavailable') + '</td>' +
          '<td>' + (item.price || '—') + '</td>' +
          '<td>' + formatBookingDate(item.ts) + '</td>' +
          '<td class="booking-actions"><button class="btn ghost small" data-remove-index="' + idx + '">Remove</button></td>';
        tableBody.appendChild(row);
      });
    }
  }

  document.querySelectorAll('[data-remove-index]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var idx = parseInt(e.currentTarget.getAttribute('data-remove-index'), 10);
      var items = readBookings();
      items.splice(idx, 1);
      writeBookings(items);
      renderBookings();
    });
  });

  if (count) {
    count.textContent = items.length > 0 ? String(items.length) : '';
  }
}

function formatBookingDate(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch (_) {
    return '—';
  }
}

function handleBookClick(e) {
  e.preventDefault();
  var btn = e.currentTarget;
  var name = btn.getAttribute('data-name');
  var price = btn.getAttribute('data-price');
  var image = btn.getAttribute('data-image') || '';
  var specs = btn.getAttribute('data-specs') || '';
  var target = btn.getAttribute('href') || 'bookings.html';
  var items = readBookings();
  items.push({ name: name, price: price, image: image, specs: specs, ts: Date.now() });
  writeBookings(items);
  renderBookings();
  window.location.href = target;
}

document.querySelectorAll('.book-btn').forEach(button => {
  button.addEventListener('click', () => {
    const vehicle = JSON.parse(button.getAttribute('data-vehicle'));
    
    // Get existing bookings
    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    
    // Add new booking
    bookings.push({...vehicle, added: new Date().toLocaleString()});
    
    // Save back to localStorage
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    alert(`${vehicle.name} added to bookings!`);
  });
});
// Initial render
renderBookings();

// Settings persistence
var settingsKey = 'ridenow_settings_v1';
var defaultCopy = {
  tagline: 'From daily commutes to destination escapes, RentNow combines a premium fleet, concierge logistics, and transparent pricing so you can stay focused on the journey, not the paperwork.',
  currency: 'Currency: NPR (रू)',
  popular: 'Popular: Kathmandu • Pokhara • Lalitpur',
  support: 'Support: +977 980-000000'
};
function readSettings() {
  try { return JSON.parse(localStorage.getItem(settingsKey) || '{}'); } catch (_) { return {}; }
}
function writeSettings(data) { localStorage.setItem(settingsKey, JSON.stringify(data)); }
function applySettings() {
  var s = readSettings();
  if (s.brand) {
    var brandEl = document.querySelector('.brand');
    if (brandEl) brandEl.textContent = s.brand;
  }
  if (s.color) {
    document.documentElement.style.setProperty('--primary', s.color);
  }
  var copy = Object.assign({}, defaultCopy, s.copy || {});
  var heroTagline = document.getElementById('heroTagline');
  if (heroTagline) {
    heroTagline.textContent = copy.tagline;
  }
  var metaCurrency = document.getElementById('metaCurrency');
  if (metaCurrency) {
    metaCurrency.textContent = copy.currency;
  }
  var metaPopular = document.getElementById('metaPopular');
  if (metaPopular) {
    metaPopular.textContent = copy.popular;
  }
  var metaSupport = document.getElementById('metaSupport');
  if (metaSupport) {
    metaSupport.textContent = copy.support;
  }
  var priceMap = s.prices || {};
  Object.keys(priceMap).forEach(function (key) {
    document.querySelectorAll('.price-value[data-vehicle="' + key + '"]').forEach(function (el) {
      el.textContent = priceMap[key];
    });
    // Also update book button data-price
    document.querySelectorAll('.book-btn[data-name]').forEach(function (btn) {
      var name = btn.getAttribute('data-name');
      if ((key === 'sedan' && name === 'Suzuki Baleno') ||
          (key === 'suv' && name === 'Hyundai Creta') ||
          (key === 'bike' && name === 'Yamaha FZ-S') ||
          (key === 'scooter' && name === 'Honda Dio')) {
        btn.setAttribute('data-price', priceMap[key]);
      }
    });
  });
}

function initSettingsForm() {
  var form = document.getElementById('settingsForm');
  if (!form) return;
  var s = readSettings();
  if (s.brand) form.brand.value = s.brand;
  if (s.color) form.color.value = s.color;
  if (s.prices) {
    if (s.prices.sedan) form.priceSedan.value = s.prices.sedan;
    if (s.prices.suv) form.priceSuv.value = s.prices.suv;
    if (s.prices.bike) form.priceBike.value = s.prices.bike;
    if (s.prices.scooter) form.priceScooter.value = s.prices.scooter;
  }
  if (s.copy) {
    if (s.copy.tagline) form.tagline.value = s.copy.tagline;
    if (s.copy.currency) form.currency.value = s.copy.currency;
    if (s.copy.popular) form.popular.value = s.copy.popular;
    if (s.copy.support) form.support.value = s.copy.support;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = readSettings();
    data.brand = form.brand.value || 'RideNow';
    data.color = form.color.value || '#2563eb';
    data.prices = {
      sedan: form.priceSedan.value || 'Rs.19500/day',
      suv: form.priceSuv.value || 'Rs.20000/day',
      bike: form.priceBike.value || 'Rs.15000/day',
      scooter: form.priceScooter.value || 'Rs.10000/day'
    };
    data.copy = {
      tagline: form.tagline.value || defaultCopy.tagline,
      currency: form.currency.value || defaultCopy.currency,
      popular: form.popular.value || defaultCopy.popular,
      support: form.support.value || defaultCopy.support
    };
    writeSettings(data);
    applySettings();
    alert('Settings saved.');
  });
  var resetBtn = document.getElementById('resetSettings');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      localStorage.removeItem(settingsKey);
      form.reset();
      applySettings();
      alert('Settings reset.');
    });
  }
}

initSettingsForm();
applySettings();

// Floating action menu toggle
(function initFab() {
  var fab = document.getElementById('fab');
  var toggle = document.getElementById('fabToggle');
  var menu = document.getElementById('fabMenu');
  if (!fab || !toggle || !menu) return;
  toggle.addEventListener('click', function () {
    var open = fab.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
  });
  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      fab.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    });
  });
  // Close on outside click
  document.addEventListener('click', function (e) {
    if (!fab.contains(e.target)) {
      fab.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    }
  });
})();

// Simple auth using localStorage (demo only)
var authKey = 'ridenow_auth_v1';
function getUser() { try { return JSON.parse(localStorage.getItem(authKey) || 'null'); } catch(_) { return null; } }
function setUser(user) { if (user) localStorage.setItem(authKey, JSON.stringify(user)); else localStorage.removeItem(authKey); }
function renderAuthState() {
  var user = getUser();
  var status = document.getElementById('authStatus');
  var loginLink = document.getElementById('loginLink');
  var registerLink = document.getElementById('registerLink');
  if (status) {
    if (user) {
      status.textContent = 'Logged in as ' + user.name + ' (' + user.email + ')';
    } else {
      status.textContent = 'You are not logged in.';
    }
  }
  if (loginLink) loginLink.textContent = user ? 'Logout' : 'Login';
  if (registerLink) registerLink.style.display = user ? 'none' : '';
}

var registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var user = {
      name: registerForm.name.value,
      email: registerForm.email.value,
      phone: registerForm.phone ? registerForm.phone.value : '',
      password: registerForm.password.value,
      address: registerForm.address ? registerForm.address.value : ''
    };
    setUser(user);
    renderAuthState();
    alert('Account created and logged in.');
  });
}

var loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var stored = getUser();
    var emailValue = loginForm.email.value.trim();
    var passwordValue = loginForm.password.value;
    var phoneInput = loginForm.phone;
    var phoneValue = phoneInput ? phoneInput.value.trim() : '';
    var phoneMatches = !phoneInput ? true : (stored && stored.phone === phoneValue);
    if (stored &&
        stored.email === emailValue &&
        stored.password === passwordValue &&
        phoneMatches) {
      alert('Logged in successfully.');
    } else {
      alert('Invalid credentials. If you have not registered, create an account.');
    }
    renderAuthState();
  });
}

var loginLinkEl = document.getElementById('loginLink');
if (loginLinkEl) {
  loginLinkEl.addEventListener('click', function (e) {
    var user = getUser();
    if (user) {
      // Treat as logout
      e.preventDefault();
      if (confirm('Logout from your account?')) {
        setUser(null);
        renderAuthState();
      }
    }
  });
}

renderAuthState();

function loadBookings() {
  const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
  const tbody = document.getElementById('bookingsTableBody');
  const emptyMsg = document.getElementById('bookingsTableEmpty');

  tbody.innerHTML = ''; // Clear table first

  if (bookings.length === 0) {
    emptyMsg.style.display = 'block';
    return;
  } else {
    emptyMsg.style.display = 'none';
  }

  bookings.forEach((booking, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${booking.name}</td>
      <td>${booking.specs}</td>
      <td>${booking.rate}</td>
      <td>${booking.added}</td>
      <td><button class="remove-btn" data-index="${index}">Remove</button></td>
    `;
    tbody.appendChild(tr);
  });

  // Remove booking
  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = btn.getAttribute('data-index');
      bookings.splice(index, 1);
      localStorage.setItem('bookings', JSON.stringify(bookings));
      loadBookings(); // Refresh table
    });
  });
}

// Load bookings when page loads
loadBookings();


