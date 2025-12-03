// Dashboard Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Load pet data and display dashboard
    loadDashboardData();
    setupDashboardEvents();
    
    // Auto-refresh dashboard every 30 seconds
    setInterval(loadDashboardData, 30000);
});

function loadDashboardData() {
    const savedProfile = localStorage.getItem('happyTailsPetProfile');
    const bookings = JSON.parse(localStorage.getItem('happyTailsBookings') || '[]');
    
    if (!savedProfile) {
        showNoPetMessage();
        return;
    }
    
    const petData = JSON.parse(savedProfile);
    displayPetInfo(petData);
    updateDashboardStats(petData, bookings);
    displayUpcomingAppointments(bookings);
    displayVisitHistory(petData);
}

function showNoPetMessage() {
    const container = document.getElementById('pet-info-container');
    if (!container) return;
    
    container.innerHTML = `
        <div class="no-data">
            <i class="fas fa-paw"></i>
            <h3>No Pet Registered Yet</h3>
            <p>Register your pet to access the dashboard features.</p>
            <a href="register.html" class="cta-button primary mt-2">
                <i class="fas fa-user-plus"></i> Register Your Pet
            </a>
        </div>
    `;
    
    // Hide other dashboard sections
    document.querySelectorAll('.dashboard-grid, .quick-actions, .dashboard-card').forEach(el => {
        el.style.display = 'none';
    });
}

function displayPetInfo(petData) {
    const container = document.getElementById('pet-info-container');
    if (!container || !petData.pets || petData.pets.length === 0) return;
    
    const pet = petData.pets[0];
    const firstLetter = pet.name ? pet.name.charAt(0).toUpperCase() : 'P';
    
    container.innerHTML = `
        <div class="pet-info-display">
            <div class="pet-avatar-large">${firstLetter}</div>
            <div class="pet-details">
                <h2>${pet.name || 'Unnamed Pet'}</h2>
                <p class="pet-breed">${pet.breed || 'Unknown Breed'}</p>
                <div class="pet-meta">
                    <span class="meta-item"><i class="fas fa-venus-mars"></i> ${pet.gender || 'Unknown'}</span>
                    <span class="meta-item"><i class="fas fa-weight-hanging"></i> ${pet.weight || '?'} kg</span>
                    <span class="meta-item"><i class="fas fa-birthday-cake"></i> ${pet.age || '?'}</span>
                </div>
            </div>
            <div class="pet-actions">
                <button class="cta-button outline" id="view-qr-btn">
                    <i class="fas fa-qrcode"></i> View QR Code
                </button>
                <button class="cta-button secondary" id="edit-profile-btn">
                    <i class="fas fa-edit"></i> Edit Profile
                </button>
            </div>
        </div>
    `;
    
    // Setup event listeners for the new buttons
    document.getElementById('view-qr-btn')?.addEventListener('click', showQRModal);
    document.getElementById('edit-profile-btn')?.addEventListener('click', () => {
        window.location.href = 'register.html';
    });
}

function updateDashboardStats(petData, bookings) {
    // Total visits
    const totalVisits = petData.total_visits || 0;
    document.getElementById('total-visits').textContent = totalVisits;
    
    // Loyalty points
    const loyaltyPoints = petData.loyalty_points || 0;
    document.getElementById('loyalty-points').textContent = loyaltyPoints;
    
    // Total spent
    const totalSpent = calculateTotalSpent(bookings);
    document.getElementById('total-spent').textContent = `₱${totalSpent.toLocaleString()}`;
    
    // Next appointment
    const nextAppointment = getNextAppointment(bookings);
    const nextAppointmentEl = document.getElementById('next-appointment');
    
    if (nextAppointment) {
        const appointmentDate = new Date(nextAppointment.date);
        const formattedDate = appointmentDate.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
        
        nextAppointmentEl.innerHTML = `
            <div class="stat-large">${formattedDate}</div>
            <div class="stat-label">${nextAppointment.service.name}</div>
            <div class="appointment-time">
                <i class="fas fa-clock"></i> ${formatTime(nextAppointment.time)}
            </div>
        `;
    } else {
        nextAppointmentEl.innerHTML = `
            <div class="no-data" style="padding: 1rem;">
                <p>No upcoming appointments</p>
                <a href="booking.html" class="cta-button outline mt-1" style="padding: 0.5rem 1rem;">
                    Book Now
                </a>
            </div>
        `;
    }
}

function calculateTotalSpent(bookings) {
    return bookings.reduce((total, booking) => {
        return total + (booking.service?.price || 0);
    }, 0);
}

function getNextAppointment(bookings) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const upcomingBookings = bookings.filter(booking => {
        const bookingDate = new Date(booking.date);
        return bookingDate >= today && booking.status !== 'cancelled';
    });
    
    // Sort by date (earliest first)
    upcomingBookings.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    return upcomingBookings[0];
}

function displayUpcomingAppointments(bookings) {
    const container = document.getElementById('upcoming-appointments');
    if (!container) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const upcomingBookings = bookings
        .filter(booking => {
            const bookingDate = new Date(booking.date);
            return bookingDate >= today && booking.status !== 'cancelled';
        })
        .slice(0, 5); // Show only next 5 appointments
    
    if (upcomingBookings.length === 0) {
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-calendar-times"></i>
                <p>No upcoming appointments</p>
                <a href="booking.html" class="cta-button outline mt-1">
                    Book Your First Appointment
                </a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = upcomingBookings.map(booking => {
        const appointmentDate = new Date(booking.date);
        const formattedDate = appointmentDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        return `
            <div class="appointment-item">
                <div class="appointment-info">
                    <h4>${booking.service.name}</h4>
                    <div class="appointment-date">
                        <i class="fas fa-calendar-day"></i> ${formattedDate}
                        <i class="fas fa-clock" style="margin-left: 1rem;"></i> ${formatTime(booking.time)}
                    </div>
                </div>
                <div class="appointment-status status-confirmed">
                    ${booking.status || 'Confirmed'}
                </div>
            </div>
        `;
    }).join('');
}

function displayVisitHistory(petData) {
    const container = document.getElementById('visit-history-container');
    if (!container) return;
    
    const visits = petData.visits || [];
    
    if (visits.length === 0) {
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-history"></i>
                <p>No visit history yet</p>
                <p class="mt-1" style="font-size: 0.9rem;">Book your first appointment to see history here</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <table class="history-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Service</th>
                    <th>Price</th>
                    <th>Booking ID</th>
                </tr>
            </thead>
            <tbody>
                ${visits.map(visit => {
                    const visitDate = new Date(visit.date);
                    const formattedDate = visitDate.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                    });
                    
                    return `
                        <tr>
                            <td>${formattedDate}</td>
                            <td>${visit.service}</td>
                            <td>₱${visit.price || 0}</td>
                            <td><code>${visit.bookingId || 'N/A'}</code></td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

function formatTime(timeStr) {
    if (!timeStr) return 'Not specified';
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
}

function setupDashboardEvents() {
    // Points redemption
    document.getElementById('redeem-points')?.addEventListener('click', showPointsModal);
    
    // Print profile
    document.getElementById('print-profile')?.addEventListener('click', () => {
        window.print();
    });
    
    // QR modal download button
    document.getElementById('download-dashboard-qr')?.addEventListener('click', downloadDashboardQR);
    
    // Points redemption buttons
    document.querySelectorAll('.reward-redeem').forEach(button => {
        button.addEventListener('click', function() {
            const rewardCard = this.closest('.reward-card');
            const pointsCost = parseInt(rewardCard.dataset.cost);
            const reward = rewardCard.dataset.reward;
            
            redeemPoints(pointsCost, reward);
        });
    });
}

function showQRModal() {
    const modal = document.getElementById('qr-modal');
    if (!modal) return;
    
    // Generate QR code for modal
    const savedProfile = localStorage.getItem('happyTailsPetProfile');
    if (savedProfile) {
        const petData = JSON.parse(savedProfile);
        generateDashboardQRCode(petData);
        document.getElementById('qr-pet-id').textContent = `ID: ${petData.owner_id}`;
    }
    
    modal.classList.add('active');
}

function closeQRModal() {
    document.getElementById('qr-modal').classList.remove('active');
}

function generateDashboardQRCode(petData) {
    const qrContainer = document.getElementById('dashboard-qrcode');
    if (!qrContainer) return;
    
    // Generate profile URL
    const profileUrl = `https://happytails.com/profile?id=${petData.owner_id}`;
    
    // Clear previous QR code
    qrContainer.innerHTML = '';
    
    // Generate new QR code
    QRCode.toCanvas(qrContainer, profileUrl, {
        width: 200,
        height: 200,
        margin: 1,
        color: {
            dark: '#000000',
            light: '#ffffff'
        }
    });
}

function downloadDashboardQR() {
    const canvas = document.querySelector('#dashboard-qrcode canvas');
    if (canvas) {
        const link = document.createElement('a');
        const petData = JSON.parse(localStorage.getItem('happyTailsPetProfile') || '{}');
        const petName = petData.pets?.[0]?.name || 'pet';
        link.download = `happy-tails-${petName}-qrcode.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }
}

function showPointsModal() {
    const modal = document.getElementById('points-modal');
    if (!modal) return;
    
    // Update available points
    const savedProfile = localStorage.getItem('happyTailsPetProfile');
    if (savedProfile) {
        const petData = JSON.parse(savedProfile);
        document.getElementById('available-points').textContent = petData.loyalty_points || 0;
    }
    
    modal.classList.add('active');
}

function closePointsModal() {
    document.getElementById('points-modal').classList.remove('active');
}

function redeemPoints(pointsCost, reward) {
    const savedProfile = localStorage.getItem('happyTailsPetProfile');
    if (!savedProfile) return;
    
    const petData = JSON.parse(savedProfile);
    const currentPoints = petData.loyalty_points || 0;
    
    if (currentPoints < pointsCost) {
        alert(`Insufficient points. You need ${pointsCost} points but only have ${currentPoints}.`);
        return;
    }
    
    if (confirm(`Redeem ${pointsCost} points for ${reward}?`)) {
        // Deduct points
        petData.loyalty_points = currentPoints - pointsCost;
        
        // Add redemption to history
        if (!petData.redemptions) petData.redemptions = [];
        petData.redemptions.push({
            date: new Date().toISOString(),
            points: pointsCost,
            reward: reward
        });
        
        // Save updated profile
        localStorage.setItem('happyTailsPetProfile', JSON.stringify(petData));
        
        // Update UI
        document.getElementById('available-points').textContent = petData.loyalty_points;
        document.getElementById('loyalty-points').textContent = petData.loyalty_points;
        
        // Show success message
        alert(`Successfully redeemed ${reward}! ${pointsCost} points deducted from your balance.`);
        
        // Close modal after successful redemption
        closePointsModal();
    }
}

// Close modals when clicking outside
document.addEventListener('click', function(event) {
    const qrModal = document.getElementById('qr-modal');
    const pointsModal = document.getElementById('points-modal');
    
    if (qrModal?.classList.contains('active') && event.target === qrModal) {
        closeQRModal();
    }
    
    if (pointsModal?.classList.contains('active') && event.target === pointsModal) {
        closePointsModal();
    }
});

// Close modals with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeQRModal();
        closePointsModal();
    }
});