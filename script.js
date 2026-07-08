/* ----------------------------------------------------
   PARKEASE - SMART PARKING SLOT BOOKING SYSTEM
   Core JavaScript Application Logic
   ---------------------------------------------------- */

// --- Global App State ---
const SLOTS_CONFIG = {
    // Row A: Cars
    'A1': { id: 'A1', type: 'Car', rate: 50, icon: '🚗' },
    'A2': { id: 'A2', type: 'Car', rate: 50, icon: '🚗' },
    'A3': { id: 'A3', type: 'Car', rate: 50, icon: '🚗' },
    'A4': { id: 'A4', type: 'Car', rate: 50, icon: '🚗' },
    'A5': { id: 'A5', type: 'Car', rate: 50, icon: '🚗' },
    // Row B: Bikes
    'B1': { id: 'B1', type: 'Bike', rate: 20, icon: '🏍️' },
    'B2': { id: 'B2', type: 'Bike', rate: 20, icon: '🏍️' },
    'B3': { id: 'B3', type: 'Bike', rate: 20, icon: '🏍️' },
    'B4': { id: 'B4', type: 'Bike', rate: 20, icon: '🏍️' },
    'B5': { id: 'B5', type: 'Bike', rate: 20, icon: '🏍️' },
    // Row C: SUV & EV
    'C1': { id: 'C1', type: 'SUV', rate: 80, icon: '🚙' },
    'C2': { id: 'C2', type: 'SUV', rate: 80, icon: '🚙' },
    'C3': { id: 'C3', type: 'SUV', rate: 80, icon: '🚙' },
    'C4': { id: 'C4', type: 'EV', rate: 120, icon: '⚡' },
    'C5': { id: 'C5', type: 'EV', rate: 120, icon: '⚡' }
};

let currentSelectedSlot = null;
let parkingBookings = {};

// --- Initial Booked State Seed Data (For realistic demo purposes) ---
const SEED_BOOKINGS = {
    'A2': {
        bookingId: 'PE-10482',
        slotId: 'A2',
        name: 'Rahul Sharma',
        phone: '9876543210',
        vehicleNumber: 'DL-3C-AS-9876',
        vehicleType: 'Car',
        arrivalDate: '2026-07-09',
        arrivalTime: '10:00',
        duration: 3,
        paymentMethod: 'UPI',
        cost: 150,
        timestamp: new Date().toLocaleString()
    },
    'B4': {
        bookingId: 'PE-39281',
        slotId: 'B4',
        name: 'Vikram Singh',
        phone: '9988776655',
        vehicleNumber: 'HR-26-Z-1122',
        vehicleType: 'Bike',
        arrivalDate: '2026-07-09',
        arrivalTime: '14:30',
        duration: 2,
        paymentMethod: 'Card',
        cost: 40,
        timestamp: new Date().toLocaleString()
    },
    'C4': {
        bookingId: 'PE-88421',
        slotId: 'C4',
        name: 'Priyanka Sen',
        phone: '9560123456',
        vehicleNumber: 'UP-16-EV-5544',
        vehicleType: 'EV',
        arrivalDate: '2026-07-09',
        arrivalTime: '11:15',
        duration: 4,
        paymentMethod: 'Wallet',
        cost: 480,
        timestamp: new Date().toLocaleString()
    }
};

// --- DOM elements ---
const loaderEl = document.getElementById('loader');
const scrollProgressEl = document.getElementById('scroll-progress');
const backToTopBtn = document.getElementById('back-to-top');
const themeToggleBtn = document.getElementById('theme-toggle');
const sunIcon = themeToggleBtn.querySelector('.sun-icon');
const moonIcon = themeToggleBtn.querySelector('.moon-icon');
const mobileToggleBtn = document.getElementById('mobile-toggle');
const navMenuEl = document.getElementById('nav-menu');
const headerEl = document.querySelector('.header');
const heroClockEl = document.getElementById('hero-clock');

// Dashboard Counters
const statTotalEl = document.getElementById('stat-total');
const statAvailableEl = document.getElementById('stat-available');
const statBookedEl = document.getElementById('stat-booked');
const occupancyValEl = document.getElementById('occupancy-val');
const radialProgressEl = document.getElementById('radial-progress');

// Grid slots containers
const slotsAContainer = document.getElementById('slots-A');
const slotsBContainer = document.getElementById('slots-B');
const slotsCContainer = document.getElementById('slots-C');

// Booking Form & Estimate Elements
const bookingPanel = document.getElementById('booking-panel');
const targetSlotDisplay = document.getElementById('target-slot-display');
const selectedSlotIdInput = document.getElementById('selected-slot-id');
const bookingForm = document.getElementById('booking-form');
const btnResetForm = document.getElementById('btn-reset-form');
const btnCancelSelect = document.getElementById('btn-cancel-select');

// Receipt Estimate Preview
const receiptSlotEl = document.getElementById('receipt-slot');
const receiptTypeEl = document.getElementById('receipt-type');
const receiptRateEl = document.getElementById('receipt-rate');
const receiptDurEl = document.getElementById('receipt-dur');
const receiptTotalEl = document.getElementById('receipt-total');

// Form Fields
const fieldName = document.getElementById('cust-name');
const fieldPhone = document.getElementById('cust-phone');
const fieldVehNumber = document.getElementById('veh-number');
const fieldVehType = document.getElementById('veh-type');
const fieldArrDate = document.getElementById('arr-date');
const fieldArrTime = document.getElementById('arr-time');
const fieldDuration = document.getElementById('book-duration');
const fieldPayment = document.getElementById('payment-method');

// Confirmation Modal & Login Modal
const bookingModal = document.getElementById('booking-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelResModal = document.getElementById('btn-cancel-reservation');
const btnLoginModal = document.getElementById('btn-login-modal');
const loginModal = document.getElementById('login-modal');
const btnCloseLoginX = document.getElementById('btn-close-login-x');

// Confirmation Receipt displays
const mBookingId = document.getElementById('m-booking-id');
const mSlotNumber = document.getElementById('m-slot-number');
const mVehicleNumber = document.getElementById('m-vehicle-number');
const mTime = document.getElementById('m-time');
const mDuration = document.getElementById('m-duration');

// Search Panel
const searchQuery = document.getElementById('search-query');
const btnSearch = document.getElementById('btn-search');
const btnClearSearch = document.getElementById('btn-clear-search');
const searchResultsEl = document.getElementById('search-results');


// --- Application Initialization ---
window.addEventListener('load', () => {
    // Fade out Loader
    setTimeout(() => {
        loaderEl.style.opacity = '0';
        loaderEl.style.visibility = 'hidden';
    }, 600);

    // Initialize Active Date field to today
    const today = new Date().toISOString().split('T')[0];
    fieldArrDate.value = today;
    fieldArrDate.min = today;

    // Load theme setting
    initTheme();

    // Load slot bookings from LocalStorage
    initBookings();

    // Render slots onto page
    renderParkingMap();

    // Update real-time capacity and dashboard values
    updateDashboard();

    // Start Live Clock
    startLiveClock();
});


// --- Helper: Live Clock ---
function startLiveClock() {
    setInterval(() => {
        const now = new Date();
        heroClockEl.textContent = now.toLocaleTimeString();
    }, 1000);
}


// --- Helper: Local Storage & Seeding ---
function initBookings() {
    const saved = localStorage.getItem('parkease_bookings');
    if (saved) {
        parkingBookings = JSON.parse(saved);
    } else {
        // Seed default bookings for nice live presentation
        parkingBookings = { ...SEED_BOOKINGS };
        localStorage.setItem('parkease_bookings', JSON.stringify(parkingBookings));
    }
}

function saveBookingsToLocalStorage() {
    localStorage.setItem('parkease_bookings', JSON.stringify(parkingBookings));
}


// --- Theme Management (Dark Mode) ---
function initTheme() {
    const activeTheme = localStorage.getItem('parkease_theme');
    if (activeTheme === 'dark') {
        document.body.classList.add('dark-mode');
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    } else {
        document.body.classList.remove('dark-mode');
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
    }
}

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    
    if (isDark) {
        localStorage.setItem('parkease_theme', 'dark');
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
        showToast('🌙 Dark Mode Enabled', 'info');
    } else {
        localStorage.setItem('parkease_theme', 'light');
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
        showToast('☀️ Light Mode Enabled', 'info');
    }
});


// --- Sticky Navigation & Scroll Features ---
window.addEventListener('scroll', () => {
    // Sticky Header
    if (window.scrollY > 50) {
        headerEl.classList.add('sticky');
    } else {
        headerEl.classList.remove('sticky');
    }

    // Scroll Progress bar
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = (window.scrollY / windowHeight) * 100;
    scrollProgressEl.style.width = scrollPercent + '%';

    // Back to Top button
    if (window.scrollY > 400) {
        backToTopBtn.classList.add('visible');
    } else {
        backToTopBtn.classList.remove('visible');
    }

    // Dynamic Navigation Highlighting on scroll
    updateActiveNavLink();
});

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    let scrollY = window.pageYOffset;

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 100;
        const sectionId = current.getAttribute('id');
        const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

        if (navLink) {
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
                navLink.classList.add('active');
            }
        }
    });
}

// Back to Top click action
backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Mobile Navbar Toggle Menu
mobileToggleBtn.addEventListener('click', () => {
    navMenuEl.classList.toggle('open');
    mobileToggleBtn.classList.toggle('active');
});

// Close mobile navbar when link clicked
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenuEl.classList.remove('open');
        mobileToggleBtn.classList.remove('active');
    });
});


// --- Render Parking Slots Map ---
function renderParkingMap() {
    slotsAContainer.innerHTML = '';
    slotsBContainer.innerHTML = '';
    slotsCContainer.innerHTML = '';

    Object.values(SLOTS_CONFIG).forEach(slot => {
        const slotEl = document.createElement('div');
        slotEl.className = 'parking-slot-card';
        slotEl.id = `slot-${slot.id}`;

        // Get status
        let status = 'available';
        if (parkingBookings[slot.id]) {
            status = 'booked';
        } else if (currentSelectedSlot === slot.id) {
            status = 'selected';
        }
        
        slotEl.classList.add(status);
        
        // Add content
        slotEl.innerHTML = `
            <span>${slot.id}</span>
            <div class="slot-sub-info">${slot.icon} ${slot.type}</div>
        `;

        // Click Handler
        slotEl.addEventListener('click', () => handleSlotClick(slot.id, status));

        // Inject to correct row
        if (slot.id.startsWith('A')) {
            slotsAContainer.appendChild(slotEl);
        } else if (slot.id.startsWith('B')) {
            slotsBContainer.appendChild(slotEl);
        } else if (slot.id.startsWith('C')) {
            slotsCContainer.appendChild(slotEl);
        }
    });
}


// --- Slot Click Handler ---
function handleSlotClick(slotId, status) {
    if (status === 'booked') {
        const booking = parkingBookings[slotId];
        showToast(`🔒 Slot ${slotId} is already booked by ${booking.name}`, 'warning');
        displayBookingDetailsModal(booking);
        return;
    }

    // Toggle selected slot
    if (currentSelectedSlot === slotId) {
        // Deselect
        currentSelectedSlot = null;
        bookingPanel.style.display = 'none';
        showToast(`Deselected slot ${slotId}`, 'info');
    } else {
        // Select new
        currentSelectedSlot = slotId;
        bookingPanel.style.display = 'block';
        
        // Pre-fill / Setup Form
        targetSlotDisplay.textContent = slotId;
        selectedSlotIdInput.value = slotId;
        
        // Match vehicle dropdown selector to slot category
        const slotConfig = SLOTS_CONFIG[slotId];
        fieldVehType.value = slotConfig.type;

        // Reset form errors
        clearFormErrors();
        
        // Calculate/update receipt
        updateEstimateReceipt();

        // Scroll to booking form smoothly
        setTimeout(() => {
            document.getElementById('booking-form-anchor').scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }, 100);

        showToast(`👉 Selected slot ${slotId}. Fill form to complete booking.`, 'success');
    }

    renderParkingMap();
}


// --- Dynamic Receipt Calculation ---
function updateEstimateReceipt() {
    if (!currentSelectedSlot) {
        receiptSlotEl.textContent = 'None';
        receiptTypeEl.textContent = '-';
        receiptRateEl.textContent = '-';
        receiptDurEl.textContent = '-';
        receiptTotalEl.textContent = '₹0.00';
        return;
    }

    const slotConfig = SLOTS_CONFIG[currentSelectedSlot];
    const duration = parseInt(fieldDuration.value) || 1;

    receiptSlotEl.textContent = currentSelectedSlot;
    receiptTypeEl.textContent = slotConfig.type;
    receiptRateEl.textContent = `₹${slotConfig.rate}/hr`;
    receiptDurEl.textContent = `${duration} Hour(s)`;

    const total = slotConfig.rate * duration;
    receiptTotalEl.textContent = `₹${total.toFixed(2)}`;
}

// Attach change listeners to estimate inputs
fieldDuration.addEventListener('input', updateEstimateReceipt);
fieldVehType.addEventListener('change', () => {
    // If vehicle type doesn't match slot capacity, warn user gently but proceed
    if (currentSelectedSlot) {
        const slotConfig = SLOTS_CONFIG[currentSelectedSlot];
        if (fieldVehType.value !== slotConfig.type) {
            showToast(`⚠️ Note: Selected slot is designed for ${slotConfig.type}s`, 'warning');
        }
    }
    updateEstimateReceipt();
});


// --- Form Error Handling Helpers ---
function clearFormErrors() {
    document.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('has-error');
    });
}

function displayFieldError(fieldId, errorElementId) {
    const field = document.getElementById(fieldId);
    field.parentElement.classList.add('has-error');
}


// --- Validate Booking Form ---
function validateForm() {
    let isValid = true;
    clearFormErrors();

    // Customer Name Validation
    if (fieldName.value.trim() === '') {
        displayFieldError('cust-name');
        isValid = false;
    }

    // Phone Validation (10 digit format)
    const phonePattern = /^[6-9]\d{9}$/;
    if (!phonePattern.test(fieldPhone.value.trim())) {
        displayFieldError('cust-phone');
        isValid = false;
    }

    // Vehicle Number Validation
    if (fieldVehNumber.value.trim() === '') {
        displayFieldError('veh-number');
        isValid = false;
    }

    // Vehicle Type
    if (fieldVehType.value === '') {
        displayFieldError('veh-type');
        isValid = false;
    }

    // Arrival Date
    if (fieldArrDate.value === '') {
        displayFieldError('arr-date');
        isValid = false;
    }

    // Arrival Time
    if (fieldArrTime.value === '') {
        displayFieldError('arr-time');
        isValid = false;
    }

    // Duration validation
    const duration = parseInt(fieldDuration.value);
    if (isNaN(duration) || duration < 1 || duration > 24) {
        displayFieldError('book-duration');
        isValid = false;
    }

    // Payment Method
    if (fieldPayment.value === '') {
        displayFieldError('payment-method');
        isValid = false;
    }

    return isValid;
}


// --- Handle Booking Form Submission ---
bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateForm()) {
        showToast('❌ Please check highlighting errors in form fields.', 'error');
        return;
    }

    const slotId = selectedSlotIdInput.value;
    const rate = SLOTS_CONFIG[slotId].rate;
    const duration = parseInt(fieldDuration.value);
    const totalCost = rate * duration;
    
    // Generate Booking Details Object
    const newBooking = {
        bookingId: 'PE-' + Math.floor(10000 + Math.random() * 90000),
        slotId: slotId,
        name: fieldName.value.trim(),
        phone: fieldPhone.value.trim(),
        vehicleNumber: fieldVehNumber.value.trim().toUpperCase(),
        vehicleType: fieldVehType.value,
        arrivalDate: fieldArrDate.value,
        arrivalTime: fieldArrTime.value,
        duration: duration,
        paymentMethod: fieldPayment.value,
        cost: totalCost,
        timestamp: new Date().toLocaleString()
    };

    // Save booking state
    parkingBookings[slotId] = newBooking;
    saveBookingsToLocalStorage();

    // Reset selection and close panel
    currentSelectedSlot = null;
    bookingPanel.style.display = 'none';
    bookingForm.reset();
    
    // Re-fill date to default today
    fieldArrDate.value = new Date().toISOString().split('T')[0];

    // Refresh layout, counters, dashboard
    renderParkingMap();
    updateDashboard();

    // Open Success confirmation modal
    showBookingConfirmationModal(newBooking);
    
    // Show visual checkmark animation reload
    resetCheckmarkAnimation();

    showToast(`✅ Slot ${slotId} successfully reserved!`, 'success');
});


// Reset Form handler
btnResetForm.addEventListener('click', () => {
    bookingForm.reset();
    fieldArrDate.value = new Date().toISOString().split('T')[0];
    clearFormErrors();
    updateEstimateReceipt();
    showToast('🧹 Booking form cleared', 'info');
});

// Cancel Selection handler
btnCancelSelect.addEventListener('click', () => {
    currentSelectedSlot = null;
    bookingPanel.style.display = 'none';
    bookingForm.reset();
    fieldArrDate.value = new Date().toISOString().split('T')[0];
    clearFormErrors();
    renderParkingMap();
    showToast('Deselected slot.', 'info');
});


// --- Manage Dashboard counters ---
function updateDashboard() {
    const totalSlots = Object.keys(SLOTS_CONFIG).length;
    const bookedSlots = Object.keys(parkingBookings).length;
    const availableSlots = totalSlots - bookedSlots;
    const occupancyPercentage = Math.round((bookedSlots / totalSlots) * 100);

    // Update Counters DOM
    statTotalEl.textContent = totalSlots;
    statAvailableEl.textContent = availableSlots;
    statBookedEl.textContent = bookedSlots;

    // Update Radial occupancy radial progress gauge
    occupancyValEl.textContent = `${occupancyPercentage}%`;
    
    // Radial gauge circumference is 2 * pi * radius = 2 * 3.14159 * 15.9155 ≈ 100
    // So the stroke-dasharray maps directly to 0-100 percentage values
    radialProgressEl.setAttribute('stroke-dasharray', `${occupancyPercentage}, 100`);
}


// --- Booking Success Modal Dialog ---
function showBookingConfirmationModal(booking) {
    mBookingId.textContent = booking.bookingId;
    mSlotNumber.textContent = booking.slotId;
    mVehicleNumber.textContent = booking.vehicleNumber;
    mTime.textContent = `${booking.arrivalDate} @ ${booking.arrivalTime}`;
    mDuration.textContent = `${booking.duration} Hour(s)`;

    // Attach slot ID back to modal cancel button data-attribute for cancellation action
    btnCancelResModal.setAttribute('data-slot-id', booking.slotId);

    // Open modal view
    bookingModal.style.display = 'flex';
}

function displayBookingDetailsModal(booking) {
    // Show existing booked details in read-only modal overlay
    mBookingId.textContent = booking.bookingId;
    mSlotNumber.textContent = booking.slotId;
    mVehicleNumber.textContent = booking.vehicleNumber;
    mTime.textContent = `${booking.arrivalDate} @ ${booking.arrivalTime}`;
    mDuration.textContent = `${booking.duration} Hour(s)`;

    btnCancelResModal.setAttribute('data-slot-id', booking.slotId);
    bookingModal.style.display = 'flex';
}

btnCloseModal.addEventListener('click', () => {
    bookingModal.style.display = 'none';
});

// Cancel active reservation modal action button
btnCancelResModal.addEventListener('click', () => {
    const slotId = btnCancelResModal.getAttribute('data-slot-id');
    if (slotId && parkingBookings[slotId]) {
        if (confirm(`Are you sure you want to cancel the booking for slot ${slotId}?`)) {
            // Cancel booking
            cancelReservation(slotId);
            bookingModal.style.display = 'none';
        }
    }
});

// Close modal if user clicks outside content card
window.addEventListener('click', (e) => {
    if (e.target === bookingModal) {
        bookingModal.style.display = 'none';
    }
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
    }
});

function resetCheckmarkAnimation() {
    const circle = document.querySelector('.checkmark-circle');
    const kick = document.querySelector('.checkmark-kick');
    
    circle.style.animation = 'none';
    kick.style.animation = 'none';
    
    // Force DOM reflow to restart css animation
    circle.offsetHeight; 
    kick.offsetHeight;

    circle.style.animation = 'stroke-circle 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards';
    kick.style.animation = 'stroke-kick 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.6s forwards';
}


// --- Cancel Reservation Engine ---
function cancelReservation(slotId) {
    if (parkingBookings[slotId]) {
        const id = parkingBookings[slotId].bookingId;
        delete parkingBookings[slotId];
        saveBookingsToLocalStorage();

        renderParkingMap();
        updateDashboard();
        
        // Hide panel if selecting active slot is cancelled
        if (currentSelectedSlot === slotId) {
            currentSelectedSlot = null;
            bookingPanel.style.display = 'none';
        }

        showToast(`💥 Booking ${id} for Slot ${slotId} is cancelled.`, 'error');
    }
}


// --- Search Panel Logic ---
btnSearch.addEventListener('click', () => {
    const query = searchQuery.value.trim().toUpperCase();

    if (query === '') {
        showToast('Please type a search query first.', 'warning');
        return;
    }

    // Try finding by slot number directly
    if (SLOTS_CONFIG[query]) {
        const booking = parkingBookings[query];
        if (booking) {
            displaySearchResults(true, `Slot ${query} is BOOKED. Booking ID: ${booking.bookingId} (${booking.name} - ${booking.vehicleNumber})`, query);
        } else {
            displaySearchResults(true, `Slot ${query} is AVAILABLE. You can select it in the interactive grid map above.`, null);
        }
        return;
    }

    // Search through booking lists by vehicle number
    let foundSlot = null;
    let foundBooking = null;

    Object.keys(parkingBookings).forEach(slotId => {
        const b = parkingBookings[slotId];
        if (b.vehicleNumber.includes(query) || b.name.toUpperCase().includes(query) || b.bookingId.toUpperCase().includes(query)) {
            foundSlot = slotId;
            foundBooking = b;
        }
    });

    if (foundBooking) {
        displaySearchResults(true, `Reservation Found! Slot ${foundSlot}: ${foundBooking.vehicleNumber} (${foundBooking.name}). Booking ID: ${foundBooking.bookingId}`, foundSlot);
    } else {
        displaySearchResults(false, `No active reservation matches "${query}" in our records.`, null);
    }
});

function displaySearchResults(isSuccess, message, slotId) {
    searchResultsEl.innerHTML = '';
    searchResultsEl.style.display = 'block';
    btnClearSearch.style.display = 'inline-block';

    const p = document.createElement('p');
    p.textContent = message;
    searchResultsEl.appendChild(p);

    if (isSuccess) {
        searchResultsEl.className = 'search-results-alert success';
        if (slotId) {
            const btnCancel = document.createElement('button');
            btnCancel.className = 'btn btn-danger btn-small';
            btnCancel.style.marginTop = '12px';
            btnCancel.style.padding = '8px 16px';
            btnCancel.style.fontSize = '0.85rem';
            btnCancel.textContent = 'Cancel Reservation';
            btnCancel.addEventListener('click', () => {
                if (confirm(`Cancel reservation for slot ${slotId}?`)) {
                    cancelReservation(slotId);
                    clearSearchPanel();
                }
            });
            searchResultsEl.appendChild(btnCancel);
        }
    } else {
        searchResultsEl.className = 'search-results-alert error';
    }
}

btnClearSearch.addEventListener('click', clearSearchPanel);

function clearSearchPanel() {
    searchQuery.value = '';
    searchResultsEl.style.display = 'none';
    btnClearSearch.style.display = 'none';
}


// --- FAQ Accordion Interactivity ---
document.querySelectorAll('.faq-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
        const faqItem = trigger.parentElement;
        const isActive = faqItem.classList.contains('active');

        // Close all accordion panels
        document.querySelectorAll('.faq-item').forEach(item => {
            item.classList.remove('active');
        });

        // Toggle selected
        if (!isActive) {
            faqItem.classList.add('active');
        }
    });
});


// --- Simulated Login Modal Events ---
btnLoginModal.addEventListener('click', () => {
    loginModal.style.display = 'flex';
});

btnCloseLoginX.addEventListener('click', () => {
    loginModal.style.display = 'none';
});


// --- Toast Notifications System ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '💥';
    if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `
        <span>${icon} &nbsp;${message}</span>
        <button class="toast-close">&times;</button>
    `;

    // Close button event
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.style.animation = 'toast-slide 0.3s ease reverse forwards';
        setTimeout(() => toast.remove(), 300);
    });

    container.appendChild(toast);

    // Auto remove after 3.5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.animation = 'toast-slide 0.3s ease reverse forwards';
            setTimeout(() => toast.remove(), 300);
        }
    }, 3500);
}
