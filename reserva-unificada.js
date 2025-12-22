// reserva-unificada.js - SISTEMA COMPLETO Y FUNCIONAL

console.log('🔧 Sistema de reservas cargado');

// Datos de tours
const TOURS = {
    snorkeling: {
        id: 'snorkeling',
        title: 'Snorkeling en Arrecifes',
        description: 'Explora la vida marina en aguas cristalinas',
        price: 75,
        duration: '4 horas',
        maxPeople: 8,
        difficulty: 'Fácil',
        includes: ['Equipo de snorkel', 'Guía certificado', 'Snacks y bebidas'],
        times: ['09:00', '13:00'],
        image: 'assets/images/tour-snorkel.jpg'
    },
    playas: {
        id: 'playas',
        title: 'Tour de Playas Vírgenes',
        description: 'Descubre playas exclusivas y solitarias',
        price: 120,
        duration: '6-8 horas',
        maxPeople: 4,
        difficulty: 'Fácil',
        includes: ['Transporte privado', 'Almuerzo criollo', 'Guía local'],
        times: ['08:00'],
        image: 'assets/images/tour-playas.jpg'
    },
    catamaran: {
        id: 'catamaran',
        title: 'Puesta de Sol en Catamarán',
        description: 'Atardecer romántico con champagne',
        price: 95,
        duration: '3 horas',
        maxPeople: 10,
        difficulty: 'Fácil',
        includes: ['Paseo en catamarán', 'Champagne y canapés', 'Música ambiental'],
        times: ['17:00', '17:30'],
        image: 'assets/images/tour-catamaran.jpg'
    }
};

// Estado global SIMPLIFICADO
let reservation = {
    step: 1,
    tour: null,
    date: null,
    time: null,
    people: 1,
    customer: {},
    payment: null,
    id: null,
    created: null
};

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Iniciando sistema de reservas...');
    initSystem();
    loadReservation();
});

// FUNCIONES PRINCIPALES
function initSystem() {
    console.log('⚙️ Configurando sistema...');
    
    // 1. Configurar selección de tours
    setupTourSelection();
    
    // 2. Configurar calendario
    setupCalendar();
    
    // 3. Configurar horarios
    setupTimeSlots();
    
    // 4. Configurar personas
    setupPeopleCounter();
    
    // 5. Configurar métodos de pago
    setupPaymentMethods();
    
    // 6. Configurar navegación
    setupNavigation();
    
    console.log('✅ Sistema configurado correctamente');
}

// 1. SELECCIÓN DE TOUR
function setupTourSelection() {
    console.log('🎯 Configurando selección de tours...');
    
    const tourCards = document.querySelectorAll('.tour-card-step');
    if (!tourCards.length) {
        console.warn('⚠️ No se encontraron tarjetas de tour');
        return;
    }
    
    tourCards.forEach(card => {
        card.addEventListener('click', function() {
            console.log('👉 Tour clickeado:', this.dataset.tour);
            
            // Quitar selección anterior
            tourCards.forEach(c => c.classList.remove('selected'));
            
            // Seleccionar actual
            this.classList.add('selected');
            
            // Guardar tour seleccionado
            const tourId = this.dataset.tour;
            reservation.tour = TOURS[tourId];
            
            console.log('✅ Tour seleccionado:', reservation.tour?.title);
            
            // Actualizar sidebar
            updateSidebar();
            // Actualizar horarios disponibles
            updateTimeSlotsDisplay();
            
            // Guardar en localStorage
            saveReservation();
        });
    });
    
    // Seleccionar primer tour por defecto
    if (tourCards.length > 0 && !reservation.tour) {
        const firstTour = tourCards[0].dataset.tour;
        reservation.tour = TOURS[firstTour];
        tourCards[0].classList.add('selected');
        console.log('🔍 Tour por defecto seleccionado:', reservation.tour?.title);
    }
}

// 2. CALENDARIO
function setupCalendar() {
    console.log('📅 Configurando calendario...');
    
    const today = new Date();
    const calendarGrid = document.getElementById('calendarGrid');
    
    if (!calendarGrid) {
        console.warn('⚠️ No se encontró el calendario');
        return;
    }
    
    // Generar próximos 30 días
    for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        // Marcar fecha seleccionada
        const dateString = date.toISOString().split('T')[0];
        if (reservation.date === dateString) {
            dayElement.classList.add('selected');
        }
        
        // Formatear fecha
        const day = date.getDate();
        const month = date.getMonth() + 1;
        const dayName = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][date.getDay()];
        
        dayElement.innerHTML = `
            <div style="font-size: 0.8rem;">${dayName}</div>
            <div style="font-size: 1.2rem; font-weight: bold;">${day}</div>
            <div style="font-size: 0.7rem;">${month}/${date.getFullYear().toString().slice(-2)}</div>
        `;
        
        // Evento click
        dayElement.addEventListener('click', function() {
            console.log('📅 Fecha seleccionada:', dateString);
            
            // Quitar selección anterior
            document.querySelectorAll('.calendar-day.selected').forEach(d => {
                d.classList.remove('selected');
            });
            
            // Seleccionar actual
            this.classList.add('selected');
            
            // Guardar fecha
            reservation.date = dateString;
            
            // Actualizar sidebar
            updateSidebar();
            
            // Guardar en localStorage
            saveReservation();
        });
        
        calendarGrid.appendChild(dayElement);
    }
    
    console.log('✅ Calendario configurado');
}

// 3. HORARIOS
function setupTimeSlots() {
    console.log('⏰ Configurando horarios...');
    updateTimeSlotsDisplay();
}

function updateTimeSlotsDisplay() {
    const timeSlotsContainer = document.getElementById('timeSlots');
    if (!timeSlotsContainer) return;
    
    timeSlotsContainer.innerHTML = '';
    
    if (!reservation.tour) {
        timeSlotsContainer.innerHTML = '<p style="color: #666; text-align: center;">Selecciona un tour primero</p>';
        return;
    }
    
    const tour = reservation.tour;
    
    tour.times.forEach(time => {
        const timeSlot = document.createElement('div');
        timeSlot.className = 'time-slot';
        timeSlot.textContent = time;
        
        // Marcar como seleccionado
        if (reservation.time === time) {
            timeSlot.classList.add('selected');
        }
        
        // Evento click
        timeSlot.addEventListener('click', function() {
            console.log('⏰ Hora seleccionada:', time);
            
            // Quitar selección anterior
            document.querySelectorAll('.time-slot.selected').forEach(t => {
                t.classList.remove('selected');
            });
            
            // Seleccionar actual
            this.classList.add('selected');
            
            // Guardar hora
            reservation.time = time;
            
            // Actualizar sidebar
            updateSidebar();
            
            // Guardar en localStorage
            saveReservation();
        });
        
        timeSlotsContainer.appendChild(timeSlot);
    });
    
    // Seleccionar primer horario por defecto
    const firstTimeSlot = timeSlotsContainer.querySelector('.time-slot');
    if (firstTimeSlot && !reservation.time) {
        reservation.time = tour.times[0];
        firstTimeSlot.classList.add('selected');
        saveReservation();
    }
}

// 4. CONTADOR DE PERSONAS
function setupPeopleCounter() {
    console.log('👥 Configurando contador de personas...');
    
    window.changePeople = function(delta) {
        const current = reservation.people || 1;
        const max = reservation.tour?.maxPeople || 8;
        const newCount = current + delta;
        
        if (newCount >= 1 && newCount <= max) {
            reservation.people = newCount;
            document.getElementById('peopleCount').textContent = newCount;
            
            // Actualizar sidebar
            updateSidebar();
            
            // Guardar en localStorage
            saveReservation();
            
            console.log('👥 Personas actualizadas:', newCount);
        }
    };
    
    // Inicializar contador
    if (document.getElementById('peopleCount')) {
        document.getElementById('peopleCount').textContent = reservation.people || 1;
    }
}

// 5. MÉTODOS DE PAGO
function setupPaymentMethods() {
    console.log('💳 Configurando métodos de pago...');
    
    const paymentMethods = document.querySelectorAll('.payment-method-card');
    
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            console.log('💳 Método seleccionado:', this.dataset.method);
            
            // Quitar selección anterior
            paymentMethods.forEach(m => m.classList.remove('selected'));
            
            // Seleccionar actual
            this.classList.add('selected');
            
            // Guardar método
            reservation.payment = this.dataset.method;
            
            // Mostrar detalles del método
            showPaymentDetails(reservation.payment);
            
            // Actualizar sidebar
            updateSidebar();
            
            // Guardar en localStorage
            saveReservation();
        });
    });
}

function showPaymentDetails(method) {
    const detailsContainer = document.getElementById('paymentDetails');
    if (!detailsContainer) return;
    
    let html = '';
    
    switch(method) {
        case 'transferencia':
            html = `
                <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 10px; margin-top: 1rem;">
                    <h4><i class="fas fa-university"></i> Transferencia Bancaria</h4>
                    <p>Realiza la transferencia a:</p>
                    <div style="background: white; padding: 1rem; border-radius: 5px; margin: 1rem 0;">
                        <p><strong>Banco:</strong> BANDEC</p>
                        <p><strong>Cuenta:</strong> 1234-5678-9012</p>
                        <p><strong>Titular:</strong> Paraíso Cayo Largo S.A.</p>
                        <p><strong>Cédula:</strong> 12345678901</p>
                    </div>
                    <p><small>Envía el comprobante por WhatsApp al +53 123 456 7890</small></p>
                </div>
            `;
            break;
            
        case 'qr':
            html = `
                <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 10px; margin-top: 1rem; text-align: center;">
                    <h4><i class="fas fa-qrcode"></i> Pago con QR</h4>
                    <div style="background: white; padding: 1rem; border-radius: 5px; margin: 1rem auto; max-width: 300px;">
                        <div style="width: 200px; height: 200px; background: #f0f0f0; margin: 0 auto; display: flex; align-items: center; justify-content: center; border-radius: 10px;">
                            <i class="fas fa-qrcode" style="font-size: 4rem; color: #666;"></i>
                        </div>
                    </div>
                    <p>Escanea este código con la app de tu banco</p>
                </div>
            `;
            break;
            
        case 'efectivo':
            html = `
                <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 10px; margin-top: 1rem;">
                    <h4><i class="fas fa-money-bill-wave"></i> Efectivo</h4>
                    <p>Paga al llegar al punto de encuentro.</p>
                    <p><strong>Aceptamos:</strong> USD, EUR, CUP</p>
                    <p><small>Trae el monto exacto en efectivo</small></p>
                </div>
            `;
            break;
            
        case 'tarjeta':
            html = `
                <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 10px; margin-top: 1rem;">
                    <h4><i class="fas fa-credit-card"></i> Tarjeta</h4>
                    <div style="background: white; padding: 1rem; border-radius: 5px; margin: 1rem 0;">
                        <input type="text" placeholder="Número de tarjeta" style="width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 5px;">
                        <input type="text" placeholder="Nombre en la tarjeta" style="width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 5px;">
                        <div style="display: flex; gap: 10px;">
                            <input type="text" placeholder="MM/AA" style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                            <input type="text" placeholder="CVV" style="width: 80px; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                        </div>
                    </div>
                </div>
            `;
            break;
    }
    
    detailsContainer.innerHTML = html;
}

// 6. NAVEGACIÓN
function setupNavigation() {
    console.log('🧭 Configurando navegación...');
    
    window.nextStep = function() {
        console.log('➡️ Avanzando al paso', reservation.step + 1);
        
        if (!validateStep()) {
            console.warn('⚠️ Validación falló en paso', reservation.step);
            return;
        }
        
        // Guardar datos del formulario si estamos en paso 3
        if (reservation.step === 3) {
            saveFormData();
        }
        
        // Cambiar paso
        changeStep(reservation.step + 1);
    };
    
    window.prevStep = function() {
        console.log('⬅️ Retrocediendo al paso', reservation.step - 1);
        changeStep(reservation.step - 1);
    };
}

function validateStep() {
    switch(reservation.step) {
        case 1:
            if (!reservation.tour) {
                alert('Por favor, selecciona un tour.');
                return false;
            }
            break;
            
        case 2:
            if (!reservation.date) {
                alert('Por favor, selecciona una fecha.');
                return false;
            }
            if (!reservation.time) {
                alert('Por favor, selecciona un horario.');
                return false;
            }
            break;
            
        case 3:
            const form = document.getElementById('personalDataForm');
            if (!form.checkValidity()) {
                alert('Por favor, completa todos los campos obligatorios.');
                form.reportValidity();
                return false;
            }
            break;
            
        case 4:
            if (!reservation.payment) {
                alert('Por favor, selecciona un método de pago.');
                return false;
            }
            const terms = document.getElementById('terms');
            if (terms && !terms.checked) {
                alert('Debes aceptar los términos y condiciones.');
                return false;
            }
            break;
    }
    
    return true;
}

function changeStep(newStep) {
    if (newStep < 1 || newStep > 4) return;
    
    console.log('🔄 Cambiando de paso', reservation.step, 'a', newStep);
    
    // 1. Actualizar barra de progreso
    document.querySelectorAll('.progress-step').forEach(step => {
        step.classList.remove('active');
    });
    document.querySelector(`.progress-step[data-step="${newStep}"]`).classList.add('active');
    
    // 2. Actualizar contenido
    document.querySelectorAll('.step-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`step${newStep}`).classList.add('active');
    
    // 3. Actualizar estado
    reservation.step = newStep;
    
    // 4. Guardar
    saveReservation();
    
    // 5. Actualizar sidebar
    updateSidebar();
}

// 7. GUARDAR DATOS DEL FORMULARIO
function saveFormData() {
    console.log('💾 Guardando datos del formulario...');
    
    reservation.customer = {
        firstName: document.getElementById('firstName')?.value || '',
        lastName: document.getElementById('lastName')?.value || '',
        email: document.getElementById('email')?.value || '',
        phone: document.getElementById('phone')?.value || '',
        country: document.getElementById('country')?.value || '',
        hotel: document.getElementById('hotel')?.value || '',
        requests: document.getElementById('specialRequests')?.value || ''
    };
    
    saveReservation();
}

// 8. ACTUALIZAR SIDEBAR
function updateSidebar() {
    console.log('📋 Actualizando sidebar...');
    
    // Tour
    const tourInfo = document.getElementById('selectedTourInfo');
    if (tourInfo && reservation.tour) {
        tourInfo.innerHTML = `
            <h4>${reservation.tour.title}</h4>
            <p style="color: #666; margin: 0.5rem 0;">${reservation.tour.description}</p>
            <div style="display: flex; gap: 1rem; color: #666; font-size: 0.9rem;">
                <span><i class="fas fa-clock"></i> ${reservation.tour.duration}</span>
                <span><i class="fas fa-users"></i> ${reservation.people} pers.</span>
            </div>
        `;
    }
    
    // Fecha y Hora
    const dateTimeInfo = document.getElementById('selectedDateTime');
    if (dateTimeInfo) {
        if (reservation.date && reservation.time) {
            const date = new Date(reservation.date);
            const formattedDate = date.toLocaleDateString('es-ES', {
                weekday: 'long',
                day: 'numeric',
                month: 'long'
            });
            
            dateTimeInfo.innerHTML = `
                <p><strong>Fecha:</strong> ${formattedDate}</p>
                <p><strong>Hora:</strong> ${reservation.time}</p>
                <p><strong>Personas:</strong> ${reservation.people}</p>
            `;
        }
    }
    
    // Precio
    const peopleElement = document.getElementById('summaryPeople');
    const unitPriceElement = document.getElementById('summaryUnitPrice');
    const totalElement = document.getElementById('summaryTotal');
    
    if (reservation.tour) {
        const unitPrice = reservation.tour.price;
        const total = unitPrice * reservation.people;
        
        if (peopleElement) peopleElement.textContent = reservation.people;
        if (unitPriceElement) unitPriceElement.textContent = `$${unitPrice} USD`;
        if (totalElement) totalElement.textContent = `$${total} USD`;
    }
    
    // Método de Pago
    const paymentInfo = document.getElementById('selectedPaymentMethod');
    if (paymentInfo && reservation.payment) {
        const methods = {
            transferencia: 'Transferencia Bancaria',
            qr: 'Pago con QR',
            efectivo: 'Efectivo',
            tarjeta: 'Tarjeta'
        };
        paymentInfo.innerHTML = `<p><strong>${methods[reservation.payment]}</strong></p>`;
    }
}

// 9. PROCESAR RESERVA (FINAL)
window.processPayment = async function() {
    console.log('🚀 PROCESANDO PAGO Y RESERVA...');
    
    if (!validateStep()) {
        console.warn('❌ Validación falló en paso', reservation.step);
        return;
    }
    
    // 1. Guardar datos del formulario
    if (reservation.step >= 3) {
        saveFormData();
    }
    
    // 2. Mostrar loading
    const loadingOverlay = document.getElementById('loadingOverlay');
    const processBtn = document.getElementById('processPaymentBtn');
    
    if (loadingOverlay) loadingOverlay.classList.add('active');
    if (processBtn) {
        const originalHTML = processBtn.innerHTML;
        processBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
        processBtn.disabled = true;
        
        // Guardar HTML original para restaurar después
        processBtn.dataset.originalHtml = originalHTML;
    }
    
    try {
        // 3. Generar ID único si no existe
        if (!reservation.id) {
            reservation.id = 'CL' + Date.now().toString().slice(-8);
        }
        reservation.created = new Date().toISOString();
        
        console.log('🆔 ID de reserva:', reservation.id);
        console.log('📋 Datos completos:', reservation);
        
        // 4. Guardar en localStorage (PRIMERO, esto SIEMPRE funciona)
        const saveResult = await saveCompleteReservation();
        
        if (!saveResult) {
            throw new Error('Error guardando en localStorage');
        }
        
        console.log('✅ Reserva guardada en localStorage');
        
        // 5. Intentar enviar email (esto es OPCIONAL)
        let emailResult = null;
        if (typeof window.enviarReserva === 'function') {
            try {
                console.log('📧 Intentando enviar email...');
                emailResult = await window.enviarReserva(reservation);
                console.log('📨 Resultado email:', emailResult);
            } catch (emailError) {
                console.warn('⚠️ Error enviando email (no crítico):', emailError);
                // NO mostrar error al usuario, es opcional
            }
        }
        
        // 6. Esperar 2 segundos para que el usuario vea el loading
        setTimeout(() => {
            // 7. Redireccionar SIEMPRE (aunque el email falle)
            console.log('🔀 Redirigiendo a confirmación...');
            window.location.href = `confirmacion.html?id=${reservation.id}`;
        }, 2000);
        
    } catch (error) {
        console.error('❌ ERROR CRÍTICO procesando reserva:', error);
        
        // Restaurar botón
        if (loadingOverlay) loadingOverlay.classList.remove('active');
        if (processBtn) {
            processBtn.innerHTML = processBtn.dataset.originalHtml || '<i class="fas fa-lock"></i> Completar Reserva';
            processBtn.disabled = false;
        }
        
        // Mensaje de error AMIGABLE
        let errorMessage = 'Hubo un problema técnico. ';
        
        if (error.message.includes('localStorage') || error.message.includes('almacenamiento')) {
            errorMessage += 'Tu navegador no permite guardar datos. ';
            errorMessage += 'Por favor, usa otro navegador o contáctanos por WhatsApp.';
        } else if (error.message.includes('red') || error.message.includes('conexión')) {
            errorMessage += 'Problema de conexión. ';
            errorMessage += 'Tu reserva se guardó localmente. Te contactaremos pronto.';
        } else {
            errorMessage += 'Por favor, inténtalo de nuevo o contáctanos.';
        }
        
        // Mostrar alerta
        alert(errorMessage);
        
        // Intentar redireccionar de todas formas
        setTimeout(() => {
            if (reservation.id) {
                window.location.href = `confirmacion.html?id=${reservation.id}&error=1`;
            }
        }, 3000);
    }
};

// 10. GUARDAR RESERVA COMPLETA
async function saveCompleteReservation() {
    console.log('💾 Guardando reserva completa en localStorage...');
    
    try {
        // 1. Guardar en array de reservas
        let allReservations = JSON.parse(localStorage.getItem('allReservations')) || [];
        allReservations.push(reservation);
        localStorage.setItem('allReservations', JSON.stringify(allReservations));
        
        // 2. Guardar como última reserva (para fácil acceso)
        localStorage.setItem('lastReservation', JSON.stringify(reservation));
        
        // 3. Guardar individualmente por ID
        localStorage.setItem(`reservation_${reservation.id}`, JSON.stringify(reservation));
        
        // 4. Guardar estado actual (para continuar después)
        localStorage.setItem('currentReservationState', JSON.stringify(reservation));
        
        console.log('✅ Reserva guardada con ID:', reservation.id);
        console.log('📊 Total de reservas:', allReservations.length);
        
        return true;
        
    } catch (error) {
        console.error('❌ Error guardando en localStorage:', error);
        throw error;
    }
}

// 11. CARGAR RESERVA GUARDADA
function loadReservation() {
    console.log('📂 Cargando reserva guardada...');
    
    try {
        // Intentar cargar estado actual
        const savedState = localStorage.getItem('currentReservationState');
        if (savedState) {
            const loaded = JSON.parse(savedState);
            
            // Cargar datos básicos
            if (loaded.tour) reservation.tour = loaded.tour;
            if (loaded.date) reservation.date = loaded.date;
            if (loaded.time) reservation.time = loaded.time;
            if (loaded.people) reservation.people = loaded.people;
            if (loaded.customer) reservation.customer = loaded.customer;
            if (loaded.payment) reservation.payment = loaded.payment;
            if (loaded.step) reservation.step = loaded.step;
            
            console.log('✅ Reserva cargada del localStorage');
            
            // Restaurar interfaz
            restoreInterface();
            updateSidebar();
        } else {
            console.log('ℹ️ No hay reserva guardada previa');
        }
        
    } catch (error) {
        console.warn('⚠️ Error cargando reserva:', error);
    }
}

// 12. RESTAURAR INTERFAZ
function restoreInterface() {
    console.log('🎨 Restaurando interfaz...');
    
    // Restaurar tour seleccionado
    if (reservation.tour) {
        const tourCard = document.querySelector(`.tour-card-step[data-tour="${reservation.tour.id}"]`);
        if (tourCard) {
            document.querySelectorAll('.tour-card-step').forEach(c => c.classList.remove('selected'));
            tourCard.classList.add('selected');
        }
    }
    
    // Restaurar personas
    if (document.getElementById('peopleCount') && reservation.people) {
        document.getElementById('peopleCount').textContent = reservation.people;
    }
    
    // Restaurar método de pago
    if (reservation.payment) {
        const paymentMethod = document.querySelector(`.payment-method-card[data-method="${reservation.payment}"]`);
        if (paymentMethod) {
            document.querySelectorAll('.payment-method-card').forEach(m => m.classList.remove('selected'));
            paymentMethod.classList.add('selected');
            showPaymentDetails(reservation.payment);
        }
    }
    
    // Restaurar datos del formulario
    if (reservation.customer) {
        if (document.getElementById('firstName')) document.getElementById('firstName').value = reservation.customer.firstName || '';
        if (document.getElementById('lastName')) document.getElementById('lastName').value = reservation.customer.lastName || '';
        if (document.getElementById('email')) document.getElementById('email').value = reservation.customer.email || '';
        if (document.getElementById('phone')) document.getElementById('phone').value = reservation.customer.phone || '';
        if (document.getElementById('country')) document.getElementById('country').value = reservation.customer.country || '';
        if (document.getElementById('hotel')) document.getElementById('hotel').value = reservation.customer.hotel || '';
        if (document.getElementById('specialRequests')) document.getElementById('specialRequests').value = reservation.customer.requests || '';
    }
    
    // Restaurar paso actual
    if (reservation.step) {
        changeStep(reservation.step);
    }
}

// 13. GUARDAR ESTADO (para continuar después)
function saveReservation() {
    try {
        localStorage.setItem('currentReservationState', JSON.stringify(reservation));
        console.log('💾 Estado guardado (paso', reservation.step, ')');
    } catch (error) {
        console.warn('⚠️ Error guardando estado:', error);
    }
}

// 14. FUNCIONES DE DEPURACIÓN
window.debugReservation = function() {
    console.log('🐛 DEPURACIÓN - Estado actual:', reservation);
    console.log('🐛 DEPURACIÓN - localStorage:');
    console.log('- currentReservationState:', localStorage.getItem('currentReservationState'));
    console.log('- lastReservation:', localStorage.getItem('lastReservation'));
    
    const allReservations = JSON.parse(localStorage.getItem('allReservations')) || [];
    console.log('- Total reservas:', allReservations.length);
    
    if (allReservations.length > 0) {
        console.log('- Última reserva guardada:', allReservations[allReservations.length - 1]);
    }
};

window.clearAllReservations = function() {
    if (confirm('¿Estás seguro de eliminar TODAS las reservas?')) {
        localStorage.removeItem('allReservations');
        localStorage.removeItem('lastReservation');
        localStorage.removeItem('currentReservationState');
        console.log('🧹 Todas las reservas eliminadas');
        location.reload();
    }
};

// Auto-debug al cargar
setTimeout(() => {
    console.log('🔍 Estado inicial cargado:', reservation);
}, 1000);