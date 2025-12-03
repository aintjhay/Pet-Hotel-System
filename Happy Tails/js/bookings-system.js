// Booking System Logic
let selectedService = null;
let selectedDate = null;
let selectedTime = null;
let bookingCalendar = null;

const SERVICES = {
    'basic-grooming': {
        name: 'Basic Grooming',
        price: 500,
        duration: '1-2 hours',
        description: 'Bath, brush, nail trim, ear cleaning'
    },
    'full-grooming': {
        name: 'Full Grooming',
        price: 800,
        duration: '2-3 hours',
        description: 'Haircut, bath, nail trim, ear cleaning, anal gland expression'
    },
    'deluxe-spa': {
        name: 'Deluxe Spa Package',
        price: 1200,
        duration: '3-4 hours',
        description: 'Everything in Full Grooming plus teeth brushing, paw treatment, and aromatherapy'
    },
    'pet-hotel': {
        name: 'Pet Hotel (24hrs)',
        price: 1500,
        duration: '24 hours',
        description: 'Overnight stay with meals, playtime, and basic grooming'
    }
};

const TIME_SLOTS = [
    '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'
];

// Sample booked slots for demonstration
const BOOKED_SLOTS = {
    '2024-03-20': ['10:00', '14:00'],
    '2024-03-21': ['09:00', '13:00'],
    '2024-03-22': ['11:00', '15:00']
};

function initBookingSystem() {
    // Service selection
    document.querySelectorAll('.select-service-btn').forEach(button => {
        button.addEventListener('click', function() {
            const serviceCard = this.closest('.service-card');
            const serviceId = serviceCard.dataset.service;
            
            selectedService = SERVICES[serviceId];
            
            // Update UI
            document.querySelectorAll('.service-card').forEach(card => {
                card.classList.remove('selected');
            });
            serviceCard.classList.add('selected');
            
            updateBookingSummary();
        });
    });
    
    // Wizard navigation
    document.querySelectorAll('.next-step').forEach(button => {
        button.addEventListener('click', function() {
            const nextStep = this.dataset.next;
            navigateToStep(nextStep);
        });
    });
    
    document.querySelectorAll('.prev-step').forEach(button => {
        button.addEventListener('click', function() {
            const prevStep = this.dataset.prev;
            navigateToStep(prevStep);
        });
    });
    
    // Initialize calendar
    initBookingCalendar();
    
    // Confirm booking
    document.getElementById('confirm-booking')?.addEventListener('click', confirmBooking);
    
    // New booking
    document.getElementById('new-booking')?.addEventListener('click', resetBooking);
    
    // Load pets for selection
    loadRegisteredPets();
}

function initBookingCalendar() {
    const calendarEl = document.getElementById('booking-calendar');
    if (!calendarEl) return;
    
    const today = new Date();
    
    bookingCalendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek'
        },
        businessHours: {
            daysOfWeek: [1, 2, 3, 4, 5], // Monday-Friday
            startTime: '09:00',
            endTime: '17:00',
        },
        selectable: true,
        selectAllow: function(selectInfo) {
            const day = selectInfo.start.getDay();
            return day !== 0 && day !== 6; // Disable weekends
        },
        select: function(info) {
            const selectedDateStr = info.startStr.split('T')[0];
            
            // Don't allow past dates
            if (info.start < today) {
                alert('Cannot select past dates');
                bookingCalendar.unselect();
                return;
            }
            
            selectedDate = selectedDateStr;
            updateSelectedDateDisplay();
            generateTimeSlots();
            bookingCalendar.unselect();
        },
        dateClick: function(info) {
            const clickedDate = info.dateStr;
            
            // Don't allow past dates
            if (info.date < today) {
                alert('Cannot select past dates');
                return;
            }
            
            selectedDate = clickedDate;
            updateSelectedDateDisplay();
            generateTimeSlots();
        },
        eventDidMount: function(info) {
            info.el.style.borderRadius = '6px';
            info.el.style.padding = '2px 5px';
            info.el.style.fontSize = '0.85rem';
        },
        events: generateBookedEvents()
    });
    
    bookingCalendar.render();
}

function generateBookedEvents() {
    const events = [];
    const today = new Date();
    
    for (const [date, times] of Object.entries(BOOKED_SLOTS)) {
        const eventDate = new Date(date);
        if (eventDate < today) continue;
        
        times.forEach(time => {
            events.push({
                title: 'Booked',
                start: `${date}T${time}:00`,
                end: `${date}T${parseInt(time.split(':')[0]) + 1}:00:00`,
                color: 'var(--accent-warning)',
                display: 'background',
                textColor: 'white'
            });
        });
    }
    
    return events;
}

function generateTimeSlots() {
    const timeSlotsContainer = document.getElementById('time-slots');
    if (!timeSlotsContainer || !selectedDate) return;
    
    const bookedSlots = BOOKED_SLOTS[selectedDate] || [];
    
    timeSlotsContainer.innerHTML = TIME_SLOTS.map(time => {
        const isBooked = bookedSlots.includes(time);
        const isSelected = selectedTime === time;
        
        return `
            <div class="time-slot ${isBooked ? 'booked' : 'available'} ${isSelected ? 'selected' : ''}" 
                 data-time="${time}" 
                 ${isBooked ? 'disabled' : ''}>
                ${formatTime(time)}
                ${isBooked ? '<br><small>Booked</small>' : ''}
            </div>
        `;
    }).join('');
    
    // Add click event listeners
    document.querySelectorAll('.time-slot:not(.booked)').forEach(slot => {
        slot.addEventListener('click', function() {
            selectedTime = this.dataset.time;
            
            // Update UI
            document.querySelectorAll('.time-slot').forEach(s => {
                s.classList.remove('selected');
            });
            this.classList.add('selected');
            
            updateBookingSummary();
        });
    });
}

function updateSelectedDateDisplay() {
    const display = document.getElementById('selected-date-display');
    if (display && selectedDate) {
        const date = new Date(selectedDate);
        display.textContent = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

function updateBookingSummary() {
    if (selectedService) {
        document.getElementById('summary-service').textContent = selectedService.name;
        document.getElementById('summary-price').textContent = `₱${selectedService.price}`;
        document.getElementById('summary-duration').textContent = selectedService.duration;
    }
    
    if (selectedDate) {
        const date = new Date(selectedDate);
        document.getElementById('summary-date').textContent = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    if (selectedTime) {
        document.getElementById('summary-time').textContent = formatTime(selectedTime);
    }
    
    const total = selectedService ? selectedService.price : 0;
    document.getElementById('summary-total').textContent = `₱${total}`;
}

function formatTime(timeStr) {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
}

function navigateToStep(stepId) {
    // Validate step 1 -> step 2
    if (stepId === 'step-2' && !selectedService) {
        alert('Please select a service first');
        return;
    }
    
    // Validate step 2 -> step 3
    if (stepId === 'step-3' && (!selectedDate || !selectedTime)) {
        alert('Please select both date and time');
        return;
    }
    
    // Hide all steps
    document.querySelectorAll('.wizard-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Show target step
    document.getElementById(stepId).classList.add('active');
    
    // If going to step 3, update summary
    if (stepId === 'step-3') {
        updateBookingSummary();
    }
    
    // Scroll to top of step
    document.getElementById(stepId).scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function loadRegisteredPets() {
    const petsList = document.getElementById('pet-selection-list');
    if (!petsList) return;
    
    const savedProfile = localStorage.getItem('happyTailsPetProfile');
    
    if (savedProfile) {
        const petData = JSON.parse(savedProfile);
        
        if (petData.pets && petData.pets.length > 0) {
            petsList.innerHTML = petData.pets.map((pet, index) => `
                <div class="pet-option" data-pet-index="${index}">
                    <div class="pet-avatar">${pet.name.charAt(0)}</div>
                    <div class="pet-info">
                        <h4>${pet.name}</h4>
                        <p>${pet.breed}</p>
                    </div>
                    <input type="radio" name="selected-pet" value="${index}">
                </div>
            `).join('');
        }
    }
}

function confirmBooking() {
    if (!selectedService || !selectedDate || !selectedTime) {
        alert('Please complete all booking details');
        return;
    }
    
    // Get selected pet
    const selectedPet = document.querySelector('input[name="selected-pet"]:checked');
    if (!selectedPet) {
        alert('Please select a pet for this appointment');
        return;
    }
    
    // Generate booking ID
    const bookingId = `HT-BK-${Date.now().toString().slice(-6)}`;
    
    // Create booking object
    const booking = {
        id: bookingId,
        service: selectedService,
        date: selectedDate,
        time: selectedTime,
        formattedDate: new Date(selectedDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }),
        formattedTime: formatTime(selectedTime),
        specialInstructions: document.getElementById('special-instructions').value || '',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        petIndex: parseInt(selectedPet.value)
    };
    
    // Save to localStorage
    let bookings = JSON.parse(localStorage.getItem('happyTailsBookings') || '[]');
    bookings.push(booking);
    localStorage.setItem('happyTailsBookings', JSON.stringify(bookings));
    
    // Update pet's visit history
    updatePetVisitHistory(booking);
    
    // Update confirmation display
    document.getElementById('booking-id').textContent = bookingId;
    document.getElementById('confirmation-datetime').textContent = 
        `${booking.formattedDate} at ${booking.formattedTime}`;
    document.getElementById('confirmation-service').textContent = booking.service.name;
    document.getElementById('confirmation-total').textContent = `₱${booking.service.price}`;
    
    // Navigate to confirmation step
    navigateToStep('step-4');
}

function updatePetVisitHistory(booking) {
    const savedProfile = localStorage.getItem('happyTailsPetProfile');
    if (!savedProfile) return;
    
    const petData = JSON.parse(savedProfile);
    
    // Increment total visits
    petData.total_visits = (petData.total_visits || 0) + 1;
    
    // Add loyalty points
    petData.loyalty_points = (petData.loyalty_points || 0) + 50;
    
    // Add to visit history
    if (!petData.visits) petData.visits = [];
    petData.visits.unshift({
        date: booking.date,
        service: booking.service.name,
        price: booking.service.price,
        bookingId: booking.id
    });
    
    // Keep only last 10 visits
    petData.visits = petData.visits.slice(0, 10);
    
    // Save updated profile
    localStorage.setItem('happyTailsPetProfile', JSON.stringify(petData));
}

function resetBooking() {
    // Reset all selections
    selectedService = null;
    selectedDate = null;
    selectedTime = null;
    
    // Reset UI
    document.querySelectorAll('.service-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
    
    document.getElementById('special-instructions').value = '';
    document.querySelectorAll('input[name="selected-pet"]').forEach(radio => {
        radio.checked = false;
    });
    
    // Go back to step 1
    navigateToStep('step-1');
}

// Export functions if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initBookingSystem,
        formatTime
    };
}