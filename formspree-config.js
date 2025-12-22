// formspree-config.js - Configuración para sistema unificado

const FORMSPREE_CONFIG = {
    RESERVA_UNIFICADA_URL: 'https://formspree.io/f/mojajnye' // ← CAMBIAR ESTO
};

// Función para enviar reserva unificada
async function enviarReservaUnificada(reservaData) {
    const formData = {
        _subject: `🎯 Reserva Completa: ${reservaData.tour.title}`,
        _replyto: reservaData.customer.email,
        _cc: reservaData.customer.email,
        _template: 'table',
        
        // Información de la reserva
        '🆔 ID Reserva': reservaData.reservationId,
        '📅 Fecha Reserva': new Date(reservaData.timestamp).toLocaleDateString('es-ES'),
        '⏰ Hora Reserva': new Date(reservaData.timestamp).toLocaleTimeString('es-ES'),
        
        // Detalles del tour
        '🎯 Tour': reservaData.tour.title,
        '📅 Fecha Tour': formatDate(reservaData.date),
        '⏰ Hora Tour': reservaData.time,
        '👥 Personas': reservaData.people,
        '💰 Precio Unitario': `$${reservaData.tour.price} USD`,
        '💰 Total': `$${reservaData.total} USD`,
        
        // Datos del cliente
        '👤 Cliente': `${reservaData.customer.firstName} ${reservaData.customer.lastName}`,
        '📧 Email': reservaData.customer.email,
        '📱 Teléfono': reservaData.customer.phone,
        '🇺🇳 País': reservaData.customer.country,
        '🏨 Hotel': reservaData.customer.hotel,
        
        // Método de pago
        '💳 Método Pago': getPaymentMethodText(reservaData.paymentMethod),
        
        // Detalles de pago
        '🏦 Banco': reservaData.paymentDetails.bank || 'No aplica',
        '📞 Referencia': reservaData.paymentDetails.reference || 'No aplica',
        
        '📝 Peticiones Especiales': reservaData.customer.specialRequests || 'Ninguna',
        '🔗 Enlace Reserva': `${window.location.origin}/confirmacion.html?id=${reservaData.reservationId}`
    };
    
    try {
        const response = await fetch(FORMSPREE_CONFIG.RESERVA_UNIFICADA_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        return {
            success: response.ok,
            status: response.status
        };
    } catch (error) {
        console.error('Error enviando reserva:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

function getPaymentMethodText(method) {
    const methods = {
        transferencia: 'Transferencia Bancaria',
        qr: 'Pago con Código QR',
        efectivo: 'Efectivo al llegar',
        tarjeta: 'Tarjeta de Crédito'
    };
    return methods[method] || 'Por definir';
}

// Exportar para uso global
window.FORMSPREE_CONFIG = FORMSPREE_CONFIG;
window.enviarReserva = enviarReservaUnificada;
window.formatDate = formatDate;

// Función auxiliar
function formatDate(dateString) {
    if (!dateString) return '--/--/----';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}