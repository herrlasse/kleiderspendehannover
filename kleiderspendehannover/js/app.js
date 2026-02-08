/**
 * KLEIDERSPENDEN-PORTAL
 * 
 * Funktionen:
 * - Dynamische Formularanzeige (Abholung vs. Übergabe)
 * - PLZ-Validierung (Hannover 30xxx)
 * - Kleiderauswahl mit Mengenangabe
 * - Formular-Submit und Weiterleitung
 * - Header Scroll-Animation
 */

// ============================================
// GLOBALE VARIABLEN
// ============================================

let selectedDonationType = null;
const hannoverPLZPrefix = '30';

// ============================================
// HEADER SCROLL-ANIMATION
// ============================================

/**
 * Blendet Header beim Scrollen aus/ein
 */
function initHeaderScrollAnimation() {
    const header = document.getElementById('main-header');
    let lastScrollTop = 0;
    let scrollThreshold = 100;
    
    window.addEventListener('scroll', function() {
        let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > scrollThreshold && scrollTop > lastScrollTop) {
            // Runter scrollen – Header ausblenden
            header.classList.add('hidden');
        } else {
            // Hoch scrollen – Header einblenden
            header.classList.remove('hidden');
        }
        
        lastScrollTop = scrollTop;
    });
}

// ============================================
// FORMULAR-LOGIK
// ============================================

/**
 * Optionsauswahl (Abholung/Übergabe)
 */
function initOptionSelection() {
    const radioAbholung = document.getElementById('radio-abholung');
    const radioUebergabe = document.getElementById('radio-uebergabe');
    const addressSection = document.getElementById('address-section');
    const clothingSection = document.getElementById('clothing-section');
    const regionSection = document.getElementById('region-section');
    
    // Event Listener für Abholung
    if (radioAbholung) {
        radioAbholung.addEventListener('change', function() {
            if (this.checked) {
                selectedDonationType = 'abholung';
                showSection(addressSection);
                showSection(clothingSection);
                showSection(regionSection);
                setAddressFieldsRequired(true);
            }
        });
    }
    
    // Event Listener für Übergabe
    if (radioUebergabe) {
        radioUebergabe.addEventListener('change', function() {
            if (this.checked) {
                selectedDonationType = 'uebergabe';
                hideSection(addressSection);
                showSection(clothingSection);
                showSection(regionSection);
                setAddressFieldsRequired(false);
            }
        });
    }
}

/**
 * Zeigt Formular-Bereich
 */
function showSection(section) {
    if (section) {
        section.style.display = 'block';
        // Sanfte Animation
        setTimeout(() => {
            section.style.opacity = '1';
        }, 10);
    }
}

/**
 * Versteckt Formular-Bereich
 */
function hideSection(section) {
    if (section) {
        section.style.opacity = '0';
        setTimeout(() => {
            section.style.display = 'none';
        }, 300);
    }
}

/**
 * Pflichtfelder
 */
function setAddressFieldsRequired(required) {
    const addressFields = ['name', 'email', 'street', 'plz', 'city'];
    addressFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            if (required) {
                field.setAttribute('required', 'required');
            } else {
                field.removeAttribute('required');
                field.value = ''; // Felder leeren
            }
        }
    });
}

// ============================================
// PLZ-PRÜFUNG
// ============================================

/**
 * PLZ-Prüfung
 */
function initPLZValidation() {
    const plzInput = document.getElementById('plz');
    const plzFeedback = document.getElementById('plz-feedback');
    
    if (plzInput) {
        // Prüfung beim Verlassen des Feldes
        plzInput.addEventListener('blur', function() {
            validatePLZ(this.value.trim());
        });
        
        // Prüfung während der Eingabe
        plzInput.addEventListener('input', function() {
            if (this.value.length === 5) {
                validatePLZ(this.value.trim());
            }
        });
    }
    
    function validatePLZ(plz) {
        const feedback = document.getElementById('plz-feedback');
        const input = document.getElementById('plz');
        
        // Prüfe Format (5 Ziffern)
        if (!/^\d{5}$/.test(plz)) {
            showPLZError(input, feedback, 'Bitte geben Sie eine 5-stellige Postleitzahl ein.');
            return false;
        }
        
        // Prüfe Hannover (30xxx)
        const prefix = plz.substring(0, 2);
        if (prefix !== hannoverPLZPrefix) {
            showPLZError(
                input, 
                feedback, 
                'Leider können wir nur im Raum Hannover (PLZ 30xxx) abholen. Bei anderer PLZ bitte "Persönliche Übergabe" wählen.'
            );
            return false;
        }
        
        // PLZ ist gültig
        showPLZSuccess(input, feedback, 'Abholung möglich! ✓');
        return true;
    }
    
    /**
     * PLZ-Fehler anzeigen
     */
    function showPLZError(input, feedback, message) {
        input.classList.remove('is-valid');
        input.classList.add('is-invalid');
        feedback.textContent = message;
        feedback.classList.remove('valid');
        feedback.classList.add('invalid');
    }
    
    /**
     * PLZ-Erfolg anzeigen
     */
    function showPLZSuccess(input, feedback, message) {
        input.classList.remove('is-invalid');
        input.classList.add('is-valid');
        feedback.textContent = message;
        feedback.classList.remove('invalid');
        feedback.classList.add('valid');
    }
}

// ============================================
// KLEIDERAUSWAHL
// ============================================

/**
 * Kleiderauswahl-Logik
 */
function initClothingSelection() {
    const checkboxes = document.querySelectorAll('.clothing-checkbox');
    
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const clothingType = this.value;
            const amountInput = document.getElementById('amount-' + this.id.replace('clothing-', ''));
            
            if (this.checked) {
                // Anzahl-Feld aktivieren
                amountInput.disabled = false;
                amountInput.focus();
            } else {
                // Anzahl-Feld deaktivieren und leeren
                amountInput.disabled = true;
                amountInput.value = '';
            }
        });
    });
}

// ============================================
// REGISTRIERUNG
// ============================================

/**
 * Formular absenden
 */
function initFormSubmit() {
    const form = document.getElementById('donation-form');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validiere Kleiderauswahl
            if (!validateClothingSelection()) {
                return false;
            }
            
            // Sammle Formulardaten
            const formData = collectFormData();
            
            // Weiterleitung zur Bestätigungsseite
            redirectToConfirmation(formData);
        });
    }
}

/**
 * Mindestens eine Kleiderart ausgewählt
 */
function validateClothingSelection() {
    const checkboxes = document.querySelectorAll('.clothing-checkbox:checked');
    const errorDiv = document.getElementById('clothing-error');
    
    if (checkboxes.length === 0) {
        errorDiv.style.display = 'block';
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
    }
    
    // Jede Checkbox mit Anzahl
    let allAmountsValid = true;
    checkboxes.forEach(checkbox => {
        const amountInput = document.getElementById('amount-' + checkbox.id.replace('clothing-', ''));
        if (!amountInput.value || amountInput.value < 1) {
            allAmountsValid = false;
            amountInput.classList.add('is-invalid');
        } else {
            amountInput.classList.remove('is-invalid');
        }
    });
    
    if (!allAmountsValid) {
        errorDiv.textContent = 'Bitte gib für jede ausgewählte Kleiderart eine Anzahl an.';
        errorDiv.style.display = 'block';
        return false;
    }
    
    errorDiv.style.display = 'none';
    return true;
}

/**
 * Formulardaten sammeln
 */
function collectFormData() {
    const data = {
        type: selectedDonationType,
        clothing: [],
        region: document.getElementById('krisengebiet').value
    };
    
    // Adressdaten (nur bei Abholung)
    if (selectedDonationType === 'abholung') {
        data.name = document.getElementById('name').value;
        data.email = document.getElementById('email').value;
        data.street = document.getElementById('street').value;
        data.plz = document.getElementById('plz').value;
        data.city = document.getElementById('city').value;
    }
    
    // Kleider-Daten
    const checkboxes = document.querySelectorAll('.clothing-checkbox:checked');
    checkboxes.forEach(checkbox => {
        const clothingType = checkbox.value;
        const amountInput = document.getElementById('amount-' + checkbox.id.replace('clothing-', ''));
        const amount = amountInput.value;
        
        data.clothing.push({
            type: clothingType,
            amount: amount
        });
    });
    
    return data;
}

/**
 * Weiterleitung Bestätigungsseite (mit URL-Parametern)
 */
function redirectToConfirmation(data) {
    const params = new URLSearchParams();
    
    params.append('type', data.type);
    params.append('region', data.region);
    
    // Adresse (nur bei Abholung)
    if (data.type === 'abholung') {
        params.append('name', data.name);
        params.append('email', data.email);
        params.append('street', data.street);
        params.append('plz', data.plz);
        params.append('city', data.city);
    }
    
    // Kleidung
    const clothingString = data.clothing
        .map(item => `${item.type}:${item.amount}`)
        .join(';');
    params.append('clothing', clothingString);
    
    // Weiterleitung
    window.location.href = 'bestaetigung.html?' + params.toString();
}

// ============================================
// INITIALISIERUNG
// ============================================

/**
 * Beim Laden der Seite
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('Kleiderspenden-Portal initialisiert...');
    
    // Header-Animation
    initHeaderScrollAnimation();
    
    // Formular-Komponenten
    initOptionSelection();
    initPLZValidation();
    initClothingSelection();
    initFormSubmit();
    
    console.log('Alle Komponenten geladen ✓');
});

