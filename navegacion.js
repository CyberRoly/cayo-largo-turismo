// navegacion.js - Manejo de parámetros entre páginas

// Obtener parámetros de URL
function getUrlParams() {
    const params = {};
    const queryString = window.location.search.substring(1);
    if (!queryString) return params;
    
    const pairs = queryString.split('&');
    
    pairs.forEach(pair => {
        const [key, value] = pair.split('=');
        if (key) {
            params[key] = decodeURIComponent(value || '');
        }
    });
    
    return params;
}

// Redirigir a reserva con tour seleccionado
function redirigirReserva(tourId) {
    window.location.href = `reserva.html?tour=${tourId}`;
}

// Auto-seleccionar tour en página de reservas si viene de parámetro
function autoSeleccionarTour() {
    const params = getUrlParams();
    if (params.tour && window.location.pathname.includes('reserva.html')) {
        const tourOption = document.querySelector(`.tour-option[data-tour="${params.tour}"]`);
        if (tourOption) {
            // Deseleccionar todos
            document.querySelectorAll('.tour-option').forEach(o => o.classList.remove('selected'));
            // Seleccionar el correspondiente
            tourOption.classList.add('selected');
            // Actualizar datos
            if (typeof selectedTour !== 'undefined') {
                selectedTour = params.tour;
                if (typeof updateSummary === 'function') updateSummary();
                if (typeof updateTimeSlots === 'function') updateTimeSlots();
            }
        }
    }
}

// Redirigir a página de pagos
function redirigirPagos(reservationId, amount) {
    window.location.href = `pagos.html?reserva=${reservationId}&monto=${amount}`;
}

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    autoSeleccionarTour();
    
    // Añadir eventos a todos los botones de reserva con data-reserva-tour
    document.querySelectorAll('[data-reserva-tour]').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const tourId = this.getAttribute('data-reserva-tour');
            redirigirReserva(tourId);
        });
    });
    
    // Manejar parámetros de pagos
    const params = getUrlParams();
    if (params.reserva && window.location.pathname.includes('pagos.html')) {
        document.getElementById('reservaId')?.value = params.reserva;
        document.getElementById('montoTotal')?.textContent = `$${params.monto || '0'} USD`;
    }
});

// Exportar funciones para uso global
window.getUrlParams = getUrlParams;
window.redirigirReserva = redirigirReserva;
window.redirigirPagos = redirigirPagos;