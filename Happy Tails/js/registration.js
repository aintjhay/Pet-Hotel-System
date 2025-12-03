// Registration Form Wizard
document.addEventListener('DOMContentLoaded', function() {
    // Form sections and steps
    const sections = ['owner-section', 'pet-section', 'medical-section', 'confirm-section'];
    const steps = ['step-owner', 'step-pet', 'step-medical', 'step-confirm'];
    let currentStep = 0;
    
    // Form elements
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');
    
    // Initialize form
    updateFormDisplay();
    setupEventListeners();
    calculatePetAge();
    
    // Navigation functions
    function goToStep(stepIndex) {
        if (stepIndex >= 0 && stepIndex < sections.length) {
            currentStep = stepIndex;
            updateFormDisplay();
            updateProgressSteps();
            scrollToTop();
        }
    }
    
    function nextStep() {
        if (validateCurrentStep()) {
            if (currentStep < sections.length - 1) {
                goToStep(currentStep + 1);
            }
        }
    }
    
    function prevStep() {
        if (currentStep > 0) {
            goToStep(currentStep - 1);
        }
    }
    
    function updateFormDisplay() {
        // Show/hide sections
        sections.forEach((sectionId, index) => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.style.display = index === currentStep ? 'block' : 'none';
            }
        });
        
        // Update button visibility
        prevBtn.style.display = currentStep > 0 ? 'flex' : 'none';
        nextBtn.style.display = currentStep < sections.length - 1 ? 'flex' : 'none';
        submitBtn.style.display = currentStep === sections.length - 1 ? 'flex' : 'none';
        
        // Update review section if on last step
        if (currentStep === sections.length - 1) {
            updateReviewSection();
        }
    }
    
    function updateProgressSteps() {
        steps.forEach((stepId, index) => {
            const step = document.getElementById(stepId);
            if (step) {
                if (index <= currentStep) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            }
        });
    }
    
    function validateCurrentStep() {
        const currentSection = document.getElementById(sections[currentStep]);
        const requiredFields = currentSection.querySelectorAll('[required]');
        
        for (const field of requiredFields) {
            if (!field.value.trim()) {
                field.focus();
                showValidationError(field, 'This field is required');
                return false;
            }
            
            // Email validation
            if (field.type === 'email' && !isValidEmail(field.value)) {
                field.focus();
                showValidationError(field, 'Please enter a valid email address');
                return false;
            }
            
            // Phone validation
            if (field.type === 'tel' && !isValidPhone(field.value)) {
                field.focus();
                showValidationError(field, 'Please enter a valid phone number');
                return false;
            }
        }
        
        return true;
    }
    
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    function isValidPhone(phone) {
        // Simple validation for Philippine numbers
        const re = /^(\+63|0)?[9]\d{9}$/;
        return re.test(phone.replace(/\D/g, ''));
    }
    
    function showValidationError(field, message) {
        // Remove any existing error message
        const existingError = field.parentElement.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Add error styling
        field.style.borderColor = 'var(--accent-warning)';
        
        // Create error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = 'var(--accent-warning)';
        errorDiv.style.fontSize = '0.85rem';
        errorDiv.style.marginTop = '0.25rem';
        errorDiv.textContent = message;
        
        field.parentElement.appendChild(errorDiv);
        
        // Remove error styling on input
        field.addEventListener('input', function() {
            field.style.borderColor = '';
            if (errorDiv) errorDiv.remove();
        }, { once: true });
    }
    
    function setupEventListeners() {
        // Navigation buttons
        prevBtn.addEventListener('click', prevStep);
        nextBtn.addEventListener('click', nextStep);
        
        // Form submission
        document.getElementById('registration-form').addEventListener('submit', function(e) {
            e.preventDefault();
            if (validateCurrentStep()) {
                saveRegistrationData();
                window.location.href = 'qr-display.html';
            }
        });
        
        // Breed selection - show other field
        document.getElementById('pet-breed').addEventListener('change', function() {
            const otherField = document.getElementById('pet-breed-other');
            if (this.value === 'other') {
                otherField.style.display = 'block';
                otherField.required = true;
            } else {
                otherField.style.display = 'none';
                otherField.required = false;
                otherField.value = '';
            }
        });
        
        // Date of birth - calculate age
        document.getElementById('pet-dob').addEventListener('change', calculatePetAge);
        
        // Photo upload
        document.getElementById('photo-upload').addEventListener('click', function() {
            document.getElementById('pet-photo').click();
        });
        
        document.getElementById('pet-photo').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const preview = document.getElementById('photo-preview');
                    const cameraIcon = document.getElementById('camera-icon');
                    
                    preview.src = event.target.result;
                    preview.style.display = 'block';
                    cameraIcon.style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
        
        // Step click navigation
        steps.forEach((stepId, index) => {
            document.getElementById(stepId).addEventListener('click', function() {
                if (index < currentStep) {
                    goToStep(index);
                }
            });
        });
    }
    
    function calculatePetAge() {
        const dobInput = document.getElementById('pet-dob');
        const ageInput = document.getElementById('pet-age');
        
        if (dobInput.value) {
            const dob = new Date(dobInput.value);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const monthDiff = today.getMonth() - dob.getMonth();
            
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                age--;
            }
            
            if (age === 0) {
                // Calculate months for pets less than 1 year
                const months = Math.max(0, (today.getMonth() - dob.getMonth()) + (12 * (today.getFullYear() - dob.getFullYear())));
                ageInput.value = `${months} month${months !== 1 ? 's' : ''}`;
            } else {
                ageInput.value = `${age} year${age !== 1 ? 's' : ''}`;
            }
        } else {
            ageInput.value = '';
        }
    }
    
    function updateReviewSection() {
        // Owner information
        document.getElementById('review-owner-name').textContent = 
            document.getElementById('owner-name').value || '-';
        document.getElementById('review-owner-email').textContent = 
            document.getElementById('owner-email').value || '-';
        document.getElementById('review-owner-phone').textContent = 
            document.getElementById('owner-phone').value || '-';
        
        // Pet information
        document.getElementById('review-pet-name').textContent = 
            document.getElementById('pet-name').value || '-';
        
        const petType = document.getElementById('pet-type').value;
        const breed = document.getElementById('pet-breed').value;
        const breedOther = document.getElementById('pet-breed-other').value;
        const breedDisplay = breed === 'other' ? breedOther : breed;
        document.getElementById('review-pet-breed').textContent = 
            `${petType ? petType.charAt(0).toUpperCase() + petType.slice(1) : '-'}${breedDisplay ? `, ${breedDisplay}` : ''}`;
        
        document.getElementById('review-pet-age').textContent = 
            document.getElementById('pet-age').value || '-';
        
        // Medical information
        document.getElementById('review-medical-conditions').textContent = 
            document.getElementById('medical-conditions').value || 'None specified';
        document.getElementById('review-allergies').textContent = 
            document.getElementById('allergies').value || 'None specified';
    }
    
    function saveRegistrationData() {
        // Collect all form data
        const petData = {
            owner_id: generatePetID(),
            registration_date: new Date().toISOString(),
            owner: {
                name: document.getElementById('owner-name').value,
                email: document.getElementById('owner-email').value,
                phone: document.getElementById('owner-phone').value,
                address: document.getElementById('owner-address').value,
                emergency_contact: {
                    name: document.getElementById('emergency-name').value,
                    phone: document.getElementById('emergency-phone').value
                }
            },
            pets: [{
                name: document.getElementById('pet-name').value,
                type: document.getElementById('pet-type').value,
                breed: document.getElementById('pet-breed').value === 'other' 
                    ? document.getElementById('pet-breed-other').value 
                    : document.getElementById('pet-breed').value,
                gender: document.getElementById('pet-gender').value,
                dob: document.getElementById('pet-dob').value,
                age: document.getElementById('pet-age').value,
                weight: document.getElementById('pet-weight').value,
                color: document.getElementById('pet-color').value,
                microchip_id: document.getElementById('microchip-id').value,
                // Medical information
                veterinarian: {
                    name: document.getElementById('vet-name').value,
                    contact: document.getElementById('vet-contact').value
                },
                medical_conditions: document.getElementById('medical-conditions').value,
                allergies: document.getElementById('allergies').value,
                medications: document.getElementById('medications').value,
                vaccinations: document.getElementById('vaccinations').value,
                dietary_restrictions: document.getElementById('dietary-restrictions').value,
                behavior_notes: document.getElementById('behavior-notes').value,
                grooming_preferences: document.getElementById('grooming-preferences').value
            }],
            // Initialize statistics
            total_visits: 0,
            loyalty_points: 0,
            total_spent: 0,
            visits: []
        };
        
        // Save photo if uploaded
        const photoInput = document.getElementById('pet-photo');
        if (photoInput.files && photoInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(event) {
                petData.pets[0].photo = event.target.result;
                localStorage.setItem('happyTailsPetProfile', JSON.stringify(petData));
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            localStorage.setItem('happyTailsPetProfile', JSON.stringify(petData));
        }
        
        // Also save as current pet for immediate use
        localStorage.setItem('currentPetProfile', JSON.stringify(petData));
    }
    
    function generatePetID() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        return `HT-${year}${month}${day}-${randomNum}`;
    }
    
    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
    
    // Load existing data if returning to form
    loadExistingData();
    
    function loadExistingData() {
        const savedProfile = localStorage.getItem('happyTailsPetProfile');
        if (savedProfile) {
            const petData = JSON.parse(savedProfile);
            
            // Load owner information
            if (petData.owner) {
                document.getElementById('owner-name').value = petData.owner.name || '';
                document.getElementById('owner-email').value = petData.owner.email || '';
                document.getElementById('owner-phone').value = petData.owner.phone || '';
                document.getElementById('owner-address').value = petData.owner.address || '';
                
                if (petData.owner.emergency_contact) {
                    document.getElementById('emergency-name').value = petData.owner.emergency_contact.name || '';
                    document.getElementById('emergency-phone').value = petData.owner.emergency_contact.phone || '';
                }
            }
            
            // Load pet information
            if (petData.pets && petData.pets.length > 0) {
                const pet = petData.pets[0];
                document.getElementById('pet-name').value = pet.name || '';
                document.getElementById('pet-type').value = pet.type || '';
                document.getElementById('pet-breed').value = pet.breed || '';
                document.getElementById('pet-gender').value = pet.gender || '';
                document.getElementById('pet-dob').value = pet.dob || '';
                document.getElementById('pet-weight').value = pet.weight || '';
                document.getElementById('pet-color').value = pet.color || '';
                document.getElementById('microchip-id').value = pet.microchip_id || '';
                
                // Calculate age from DOB
                if (pet.dob) {
                    calculatePetAge();
                }
                
                // Load medical information
                document.getElementById('vet-name').value = pet.veterinarian?.name || '';
                document.getElementById('vet-contact').value = pet.veterinarian?.contact || '';
                document.getElementById('medical-conditions').value = pet.medical_conditions || '';
                document.getElementById('allergies').value = pet.allergies || '';
                document.getElementById('medications').value = pet.medications || '';
                document.getElementById('vaccinations').value = pet.vaccinations || '';
                document.getElementById('dietary-restrictions').value = pet.dietary_restrictions || '';
                document.getElementById('behavior-notes').value = pet.behavior_notes || '';
                document.getElementById('grooming-preferences').value = pet.grooming_preferences || '';
            }
        }
    }
});