/* === RULETA DE LA SUERTE - JAVASCRIPT === */

// Configuración de la ruleta - ACTUALIZADA CON EMOJIS
const WHEEL_CONFIG = {
    segments: ['🎭', '🌟', '🎨', '🔥', '💎'], // Emojis como identificadores
    colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57'], // Los mismos colores
    // Enlaces para cada emoji (EDITAR AQUÍ SEGÚN NECESITES)
    discountLinks: {
        '🎭': 'https://mpago.li/11jaEUR',     // Sin descuento (0%)
        '🌟': 'https://mpago.li/2iJjSHA',     // 10% descuento
        '🎨': 'https://mpago.li/2TS5xz1',     // 20% descuento  
        '🔥': 'https://mpago.li/1uRsBZH',     // 30% descuento
        '💎': 'https://mpago.li/1bfhqnR'      // 50% descuento
    },
    // Textos personalizables - REVELANDO EL DESCUENTO
    messages: {
        '🎭': '¡Uy! Esta vez no hubo descuento, pero tu transformación no tiene precio.',
        '🌟': '¡Excelente! Tienes un 10% de descuento para empezar tu cambio.',
        '🎨': '¡Increíble! Conseguiste un 20% de descuento. Tu calma te está esperando.',
        '🔥': '¡Genial! Obtuviste un 30% de descuento en tu método anti-ansiedad.',
        '💎': '¡FELICIDADES! Obtuviste el descuento máximo del 50%. Es tu momento.'
    }
};

// Estado global de la aplicación
let wheelState = {
    isSpinning: false,
    currentRotation: 0,
    finalRotation: 0,
    selectedSegment: '',
    userPhone: '',
    hasSpun: false
};

/* === INICIALIZACIÓN === */
document.addEventListener('DOMContentLoaded', function() {
    initializeWheel();
    attachEventListeners();
});

/* === FUNCIONES PRINCIPALES === */

/**
 * Inicializa la ruleta y verifica si el usuario ya jugó
 */
function initializeWheel() {
    console.log('Inicializando ruleta...');
    
    // Verificar si el usuario ya jugó
    const playedPhones = getPlayedPhones();
    console.log('Teléfonos que ya jugaron:', playedPhones);
    
    createWheelHTML();
    setupWheelSegments();
}

/**
 * Obtiene la lista de teléfonos que ya jugaron desde localStorage
 */
function getPlayedPhones() {
    const played = localStorage.getItem('wheelPlayedPhones');
    return played ? JSON.parse(played) : [];
}

/**
 * Guarda un teléfono como ya jugado
 */
function savePlayedPhone(phone) {
    const played = getPlayedPhones();
    const cleanPhone = cleanPhoneNumber(phone);
    if (!played.includes(cleanPhone)) {
        played.push(cleanPhone);
        localStorage.setItem('wheelPlayedPhones', JSON.stringify(played));
    }
}

/**
 * Verifica si un teléfono ya jugó
 */
function hasPhonePlayed(phone) {
    const played = getPlayedPhones();
    const cleanPhone = cleanPhoneNumber(phone);
    return played.includes(cleanPhone);
}

/**
 * Limpia el número de teléfono para comparaciones
 */
function cleanPhoneNumber(phone) {
    return phone.replace(/\D/g, ''); // Elimina todo excepto dígitos
}

/**
 * Adjunta todos los event listeners
 */
function attachEventListeners() {
    console.log('🔗 Configurando event listeners...');
    
    // Botones para abrir la ruleta
    const openButtons = document.querySelectorAll('[onclick="openLuckyWheel()"]');
    console.log('Botones de ruleta encontrados:', openButtons.length);
    
    // Event listeners del popup
    const overlay = document.getElementById('wheelOverlay');
    if (overlay) {
        console.log('✅ Overlay encontrado, configurando listeners...');
        
        // Cerrar popup
        const closeBtn = overlay.querySelector('.wheel-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeWheelPopup);
            console.log('✅ Botón cerrar configurado');
        }

        // Cerrar al hacer clic fuera del popup
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                closeWheelPopup();
            }
        });

        // Formulario de teléfono
        const phoneForm = overlay.querySelector('#phoneForm');
        if (phoneForm) {
            phoneForm.addEventListener('submit', handlePhoneSubmit);
            console.log('✅ Formulario de teléfono configurado');
        }

        // Botón de acción de la ruleta
        const actionBtn = overlay.querySelector('.wheel-action-btn');
        if (actionBtn) {
            actionBtn.addEventListener('click', handleWheelAction);
            console.log('✅ Botón de acción configurado');
        }
        
        console.log('🎯 Todos los event listeners configurados correctamente');
    } else {
        console.error('❌ No se encontró el overlay para configurar listeners');
    }
}

/**
 * Función para abrir la ruleta (llamada desde HTML)
 */
function openLuckyWheel() {
    console.log('🎯 Abriendo Ruleta de la Suerte...');
    openWheelPopup();
}

/**
 * Abre el popup de la ruleta
 */
function openWheelPopup() {
    console.log('Abriendo popup de la ruleta...');
    const overlay = document.getElementById('wheelOverlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevenir scroll
        console.log('✅ Popup abierto correctamente');
    } else {
        console.error('❌ No se encontró el elemento wheelOverlay');
        // Si no existe, crear la estructura HTML
        createWheelHTML();
        // Intentar abrir nuevamente
        setTimeout(() => {
            const newOverlay = document.getElementById('wheelOverlay');
            if (newOverlay) {
                newOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
                console.log('✅ Popup creado y abierto');
            }
        }, 100);
    }
}

/**
 * Cierra el popup de la ruleta
 */
function closeWheelPopup() {
    console.log('Cerrando popup de la ruleta...');
    const overlay = document.getElementById('wheelOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = ''; // Restaurar scroll
        
        // Reset del estado
        resetWheelState();
    }
}

/**
 * Resetea el estado de la ruleta
 */
function resetWheelState() {
    wheelState.isSpinning = false;
    wheelState.currentRotation = 0;
    wheelState.finalRotation = 0;
    wheelState.selectedSegment = '';
    wheelState.hasSpun = false;
    
    // Mostrar formulario de teléfono y ocultar ruleta
    const phoneForm = document.querySelector('.phone-form');
    const wheelContainer = document.querySelector('.wheel-container');
    const resultDiv = document.querySelector('.wheel-result');
    
    if (phoneForm) phoneForm.style.display = 'block';
    if (wheelContainer) wheelContainer.classList.remove('active');
    if (resultDiv) resultDiv.classList.remove('show');
    
    // Limpiar formulario
    const phoneInput = document.getElementById('phoneInput');
    const errorMessage = document.querySelector('.error-message');
    if (phoneInput) phoneInput.value = '';
    if (errorMessage) errorMessage.classList.remove('show');
}

/**
 * Crea la estructura HTML de la ruleta
 */
function createWheelHTML() {
    console.log('🏗️ Creando estructura HTML de la ruleta...');
    
    // Verificar si ya existe
    let overlay = document.getElementById('wheelOverlay');
    if (overlay) {
        console.log('La estructura HTML ya existe');
        return;
    }
    
    // Crear el HTML completo
    const wheelHTML = `
        <div id="wheelOverlay" class="wheel-overlay">
            <div class="wheel-popup">
                <button class="wheel-close" aria-label="Cerrar">×</button>
                
                <!-- Formulario de teléfono -->
                <div class="phone-form">
                    <h2 class="wheel-title">🎯 ¡Gira la Ruleta de la Suerte!</h2>
                    <p class="wheel-subtitle">
                        Ingresa tu número de teléfono para descubrir tu descuento especial
                    </p>
                    
                    <form id="phoneForm" class="phone-form-container">
                        <div class="phone-input-group">
                            <input 
                                type="tel" 
                                id="phoneInput" 
                                class="phone-input" 
                                placeholder="+57 300 123 4567"
                                required
                                autocomplete="tel"
                            >
                        </div>
                        <div class="error-message"></div>
                        <button type="submit" class="submit-phone-btn">
                            🎲 Participar en la Ruleta
                        </button>
                    </form>
                    
                    <p class="privacy-text">
                        * Solo una participación por número de teléfono
                    </p>
                </div>
                
                <!-- Ruleta -->
                <div class="wheel-container">
                    <h2 class="wheel-title active-title">🎯 ¡Gira y Descubre tu Descuento!</h2>
                    <p class="wheel-subtitle active-subtitle">
                        Presiona "Detener" cuando quieras para ver tu premio
                    </p>
                    
                    <div class="wheel-game">
                        <div class="wheel-wrapper">
                            <div class="wheel-pointer">▼</div>
                            <div class="wheel" id="wheelCircle">
                                <!-- Los segmentos se crean dinámicamente -->
                            </div>
                        </div>
                        
                        <button class="wheel-action-btn">Detener</button>
                    </div>
                    
                    <!-- Resultado -->
                    <div class="wheel-result">
                        <h3>Tu descuento es:</h3>
                        <div class="result-discount"></div>
                        <div class="result-message"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Agregar al body
    document.body.insertAdjacentHTML('beforeend', wheelHTML);
    
    // Configurar event listeners
    setTimeout(() => {
        attachEventListeners();
        setupWheelSegments();
        console.log('✅ Estructura HTML creada y configurada');
    }, 100);
}

/**
 * Maneja el envío del formulario de teléfono
 */
async function handlePhoneSubmit(e) {
    e.preventDefault();
    console.log('📝 Procesando envío de teléfono...');
    
    const phoneInput = document.getElementById('phoneInput');
    const errorMessage = document.querySelector('.error-message');
    const submitBtn = document.querySelector('.submit-phone-btn');
    
    if (!phoneInput || !errorMessage || !submitBtn) {
        console.error('❌ Elementos del formulario no encontrados');
        return;
    }
    
    const phone = phoneInput.value.trim();
    console.log('Teléfono ingresado:', phone);
    
    // Validar teléfono
    if (!validatePhone(phone)) {
        showError('Por favor, ingresa un número de teléfono válido (10 dígitos)');
        return;
    }
    
    // Verificar si ya jugó
    if (hasPhonePlayed(phone)) {
        showError('Este teléfono ya participó en la ruleta. ¡Solo una oportunidad por número!');
        return;
    }
    
    // Mostrar estado de carga
    submitBtn.disabled = true;
    submitBtn.textContent = 'Procesando...';
    phoneInput.disabled = true;
    
    try {
        // Guardar teléfono
        wheelState.userPhone = phone;
        await savePhoneToDatabase(phone);
        
        // Guardar en localStorage para evitar repetir
        savePlayedPhone(phone);
        
        // Tracking de Meta Ads - Lead
        if (typeof fbq !== 'undefined') {
            fbq('track', 'Lead', {
                content_name: 'Ruleta de la Suerte',
                phone: phone
            });
            console.log('📊 Meta Pixel: Lead tracked');
        }
        
        // Mostrar ruleta
        console.log('🎯 Mostrando ruleta...');
        showWheel();
        
    } catch (error) {
        console.error('❌ Error al procesar teléfono:', error);
        showError('Hubo un problema. Por favor, intenta nuevamente.');
        
        // Restaurar estado del formulario
        submitBtn.disabled = false;
        submitBtn.textContent = 'Participar en la Ruleta';
        phoneInput.disabled = false;
    }
}

/**
 * Valida formato de teléfono
 */
function validatePhone(phone) {
    // Limpiar el número (eliminar espacios, guiones, paréntesis)
    const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
    
    // Verificar que tenga entre 8 y 15 dígitos (estándar internacional)
    const phoneRegex = /^[0-9]{8,15}$/;
    const isValid = phoneRegex.test(cleanPhone);
    
    console.log('📞 Validación de teléfono:');
    console.log('Original:', phone);
    console.log('Limpio:', cleanPhone);
    console.log('Válido:', isValid ? '✅' : '❌');
    
    return isValid;
}

/**
 * Muestra mensaje de error
 */
function showError(message) {
    const errorMessage = document.querySelector('.error-message');
    const phoneInput = document.getElementById('phoneInput');
    
    if (errorMessage && phoneInput) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        phoneInput.classList.add('error');
        
        // Remover error después de 3 segundos
        setTimeout(() => {
            errorMessage.classList.remove('show');
            phoneInput.classList.remove('error');
        }, 3000);
    }
}

/**
 * Guarda teléfono en base de datos
 */
async function savePhoneToDatabase(phone) {
    console.log('💾 Guardando teléfono:', phone);
    
    try {
        const response = await fetch('php/api.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                phone: phone, 
                action: 'save_phone' // ASEGURAR QUE ESTA ACCIÓN ESTÉ PRESENTE
            })
        });
        
        const result = await response.json();
        console.log('💾 Resultado de guardar teléfono:', result);
        
        if (result.success) {
            console.log('✅ Teléfono guardado correctamente en BD');
            return result;
        } else {
            throw new Error(result.message || 'Error BD');
        }
        
    } catch (error) {
        console.log('❌ Error al guardar teléfono:', error.message);
        
        // Fallback automático
        const data = {phone, timestamp: new Date().toISOString(), id: Date.now()};
        const phones = JSON.parse(localStorage.getItem('wheelPhones') || '[]');
        phones.push(data);
        localStorage.setItem('wheelPhones', JSON.stringify(phones));
        
        return {success: true, id: data.id};
    }
}

/**
 * Actualiza el resultado en la base de datos cuando gana - CON MEJOR LOGGING
 */
async function updateWinnerInDatabase(phone, emoji, prize) {
    console.log('🏆 === ACTUALIZANDO GANADOR EN BD ===');
    console.log('📞 Teléfono:', phone);
    console.log('😊 Emoji:', emoji);
    console.log('🏆 Prize ID:', prize);
    console.log('=====================================');
    
    try {
        const requestData = {
            phone: phone,
            prize: prize,
            emoji: emoji,
            action: 'update_winner'
        };
        
        console.log('📤 Enviando a la API:', requestData);
        
        const response = await fetch('php/api.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(requestData)
        });
        
        console.log('📨 Respuesta HTTP status:', response.status);
        
        const result = await response.json();
        console.log('📨 Respuesta completa de la API:', result);
        
        if (result.success) {
            console.log('✅ Premio actualizado correctamente en la BD');
            console.log('✅ Datos actualizados:', result.data);
        } else {
            console.error('❌ Error al actualizar premio:', result.message);
            console.error('❌ Respuesta completa:', result);
        }
        
    } catch (error) {
        console.error('❌ Error de conexión al actualizar resultado:', error);
        console.error('❌ Stack trace:', error.stack);
    }
}

/**
 * Verifica si un teléfono ya existe en la base de datos
 */
async function checkPhoneExists(phone) {
    try {
        const cleanPhone = cleanPhoneNumber(phone);
        const response = await fetch(`php/api.php?action=check&phone=${encodeURIComponent(cleanPhone)}`);
        const result = await response.json();
        return result.exists || false;
    } catch (error) {
        console.error('Error verificando teléfono:', error);
        return false;
    }
}

/**
 * Muestra la ruleta después del teléfono
 */
function showWheel() {
    const phoneForm = document.querySelector('.phone-form');
    const wheelContainer = document.querySelector('.wheel-container');
    
    if (phoneForm && wheelContainer) {
        phoneForm.style.display = 'none';
        wheelContainer.classList.add('active');
        
        // Iniciar rotación automática
        startWheelAnimation();
    }
}

/**
 * Inicia la animación de rotación automática
 */
function startWheelAnimation() {
    const wheel = document.querySelector('.wheel');
    if (wheel) {
        wheel.classList.add('spinning');
        wheelState.isSpinning = true;
        console.log('Ruleta girando automáticamente...');
    }
}

/**
 * Maneja la acción del botón (detener o reclamar)
 */
function handleWheelAction() {
    const actionBtn = document.querySelector('.wheel-action-btn');
    if (!actionBtn) return;
    
    if (!wheelState.hasSpun && wheelState.isSpinning) {
        // Detener ruleta
        stopWheel();
    } else if (wheelState.hasSpun && wheelState.selectedSegment) {
        // Reclamar descuento
        claimDiscount();
    }
}

/**
 * Detiene la ruleta y muestra resultado - VERSIÓN ULTRA CORREGIDA
 */
function stopWheel() {
    if (wheelState.hasSpun) return;
    
    console.log('🛑 Deteniendo ruleta...');
    wheelState.isSpinning = false;
    wheelState.hasSpun = true;
    
    const wheel = document.querySelector('.wheel');
    const actionBtn = document.querySelector('.wheel-action-btn');
    
    if (!wheel || !actionBtn) return;
    
    // Detener animación de giro infinito
    wheel.classList.remove('spinning');
    
    // ===== NUEVA LÓGICA ULTRA SIMPLE =====
    // 1. Seleccionar segmento ganador aleatoriamente
    const winnerIndex = Math.floor(Math.random() * WHEEL_CONFIG.segments.length);
    const winnerSegment = WHEEL_CONFIG.segments[winnerIndex];
    wheelState.selectedSegment = winnerSegment;
    
    console.log('🎯 GANADOR SELECCIONADO:');
    console.log('Índice ganador:', winnerIndex);
    console.log('Segmento ganador:', winnerSegment);
    console.log('Segmentos totales:', WHEEL_CONFIG.segments);
    
    // 2. Calcular rotación exacta para que ese segmento quede en la flecha
    const degreesPerSegment = 360 / WHEEL_CONFIG.segments.length; // 72°
    
    // El segmento 0 está en la posición 0°-72°, el 1 en 72°-144°, etc.
    // Queremos que el CENTRO del segmento ganador quede exactamente en 0° (donde está la flecha)
    const segmentCenter = (winnerIndex * degreesPerSegment) + (degreesPerSegment / 2);
    
    // Como la ruleta rota en sentido horario, pero queremos que ese centro llegue a 0°:
    const targetAngle = -segmentCenter;
    
    // Agregar vueltas extra para efecto visual
    const extraRotations = (6 + Math.random() * 2) * 360; // 6-8 vueltas
    const finalRotation = extraRotations + targetAngle;
    
    console.log('📐 CÁLCULOS FINALES:');
    console.log('Grados por segmento:', degreesPerSegment + '°');
    console.log('Centro del segmento ganador:', segmentCenter + '°');
    console.log('Ángulo objetivo:', targetAngle + '°');
    console.log('Vueltas extra:', extraRotations + '°');
    console.log('Rotación final:', finalRotation + '°');
    
    // 3. Aplicar la rotación
    wheel.classList.add('decelerating');
    wheelState.finalRotation = finalRotation;
    
    setTimeout(() => {
        wheel.style.transform = `rotate(${finalRotation}deg)`;
    }, 100);
    
    // 4. Actualizar botón
    actionBtn.disabled = true;
    actionBtn.textContent = 'Girando...';
    
    // 5. Mostrar resultado después de la animación
    setTimeout(() => {
        wheel.classList.remove('decelerating');
        
        // Verificación simple
        console.log('🏆 RESULTADO FINAL CONFIRMADO:');
        console.log('Segmento ganador:', winnerSegment);
        console.log('Mensaje a mostrar:', WHEEL_CONFIG.messages[winnerSegment]);
        
        showResult(winnerSegment);
        actionBtn.disabled = false;
        actionBtn.textContent = 'Reclamar Descuento';
        
    }, 6000); // 6 segundos para la animación completa
}

/**
 * Verifica que la posición final de la ruleta sea correcta (para debugging)
 */
function verifyFinalPosition(finalRotation, expectedSegment, expectedIndex) {
    const normalizedRotation = ((finalRotation % 360) + 360) % 360;
    const segmentAngle = 360 / WHEEL_CONFIG.segments.length;
    
    console.log('🔍 === VERIFICACIÓN DE POSICIÓN ===');
    console.log('Rotación final:', finalRotation + '°');
    console.log('Rotación normalizada:', normalizedRotation + '°');
    console.log('Segmento esperado:', expectedSegment, '(índice', expectedIndex + ')');
    
    // La flecha apunta arriba (0°), calcular qué segmento está en esa posición
    // después de la rotación
    const pointerPosition = (360 - normalizedRotation) % 360;
    const calculatedIndex = Math.floor(pointerPosition / segmentAngle) % WHEEL_CONFIG.segments.length;
    const calculatedSegment = WHEEL_CONFIG.segments[calculatedIndex];
    
    console.log('Posición de la flecha:', pointerPosition + '°');
    console.log('Índice calculado:', calculatedIndex);
    console.log('Segmento calculado:', calculatedSegment);
    console.log('¿Coincide?', expectedSegment === calculatedSegment ? '✅' : '❌');
    
    if (expectedSegment !== calculatedSegment) {
        console.error('❌ ERROR: El cálculo no coincide!');
        console.error('Se esperaba:', expectedSegment);
        console.error('Se calculó:', calculatedSegment);
    } else {
        console.log('✅ PERFECTO: Los cálulos coinciden!');
    }
    console.log('===============================');
}

/**
 * Verificación mejorada de la posición final
 */
function verifyFinalPositionImproved(finalRotation, expectedSegment, expectedIndex) {
    const normalizedRotation = ((finalRotation % 360) + 360) % 360;
    const degreesPerSegment = 360 / WHEEL_CONFIG.segments.length;
    
    console.log('🔍 === VERIFICACIÓN MEJORADA ===');
    console.log('Rotación final:', finalRotation + '°');
    console.log('Rotación normalizada:', normalizedRotation + '°');
    console.log('Segmento esperado:', expectedSegment, '(índice', expectedIndex + ')');
    
    // La flecha está en 0°, calculamos qué segmento está ahí después de rotar
    // Como rotamos hacia atrás, la posición real de la flecha es:
    const fletchPosition = (360 - normalizedRotation) % 360;
    const detectedIndex = Math.floor(fletchPosition / degreesPerSegment) % WHEEL_CONFIG.segments.length;
    const detectedSegment = WHEEL_CONFIG.segments[detectedIndex];
    
    console.log('Posición de flecha después de rotar:', fletchPosition + '°');
    console.log('Índice detectado:', detectedIndex);
    console.log('Segmento detectado:', detectedSegment);
    
    // Verificar si coinciden
    const isCorrect = expectedSegment === detectedSegment;
    console.log('¿Resultado correcto?', isCorrect ? '✅ SÍ' : '❌ NO');
    
    if (!isCorrect) {
        console.error('❌ INCONSISTENCIA DETECTADA:');
        console.error('Se esperaba:', expectedSegment, '(índice', expectedIndex + ')');
        console.error('Se detectó:', detectedSegment, '(índice', detectedIndex + ')');
        console.error('Diferencia de índices:', Math.abs(expectedIndex - detectedIndex));
    } else {
        console.log('✅ VERIFICACIÓN EXITOSA: Todo coincide perfectamente');
    }
    console.log('===============================');
}

/**
 * Configura los segmentos de la ruleta - CON EMOJIS
 */
function setupWheelSegments() {
    const wheelCircle = document.getElementById('wheelCircle');
    if (!wheelCircle) return;
    
    // Limpiar segmentos existentes
    wheelCircle.innerHTML = '';
    
    // Crear segmentos en el orden correcto con emojis
    WHEEL_CONFIG.segments.forEach((segment, index) => {
        const segmentDiv = document.createElement('div');
        segmentDiv.className = `wheel-segment segment-${index}`;
        
        const segmentText = document.createElement('div');
        segmentText.className = 'segment-text emoji-segment';
        segmentText.textContent = segment; // Esto mostrará el emoji
        
        segmentDiv.appendChild(segmentText);
        wheelCircle.appendChild(segmentDiv);
        
        console.log(`Segmento ${index} creado: ${segment}`);
    });
    
    console.log('=== CONFIGURACIÓN DE SEGMENTOS CON EMOJIS ===');
    console.log('Total segmentos:', WHEEL_CONFIG.segments.length);
    console.log('Emojis en orden:', WHEEL_CONFIG.segments);
    console.log('Grados por segmento:', 360 / WHEEL_CONFIG.segments.length);
    console.log('=======================================');
}

/**
 * Función de debugging específica para el mapeo de datos
 */
function debugDataMapping(segment) {
    console.log('🔍 === DEBUG MAPEO DE DATOS ===');
    console.log('1. Emoji ganador:', segment);
    console.log('2. Teléfono usuario:', wheelState.userPhone);
    console.log('3. Prize ID mapeado:', mapEmojiToPrizeId(segment));
    console.log('4. Estructura de BD esperada:');
    console.log('   - telefono:', wheelState.userPhone);
    console.log('   - premio:', mapEmojiToPrizeId(segment));
    console.log('   - emoji:', segment);
    console.log('5. Mensaje configurado:', WHEEL_CONFIG.messages[segment]);
    console.log('================================');
}

/**
 * Muestra el resultado del giro - ACTUALIZADO CON DEBUG MEJORADO
 */
function showResult(segment) {
    // Agregar debugging específico
    debugDataMapping(segment);
    
    console.log('=== RESULTADO DEL GIRO ===');
    console.log('Emoji ganador:', segment);
    console.log('Mensaje a mostrar:', WHEEL_CONFIG.messages[segment]);
    console.log('========================');
    
    // Actualizar resultado en base de datos - COMPLETAR LA LÍNEA
    const prizeId = mapEmojiToPrizeId(segment);
    console.log('📤 ENVIANDO A BD:');
    console.log('   - Teléfono:', wheelState.userPhone);
    console.log('   - Emoji:', segment);
    console.log('   - Premio:', prizeId);
    
    // ESTA LÍNEA ESTABA INCOMPLETA - CORREGIR
    updateWinnerInDatabase(wheelState.userPhone, segment, prizeId);

    const resultDiv = document.querySelector('.wheel-result');
    const discountSpan = resultDiv?.querySelector('.result-discount');
    const messageSpan = resultDiv?.querySelector('.result-message');
    
    if (!resultDiv || !discountSpan || !messageSpan) {
        console.error('Elementos del resultado no encontrados');
        return;
    }
    
    // Mapear emoji a porcentaje para revelar el descuento
    const emojiToDiscount = {
        '🎭': '¡Sin descuento esta vez!',
        '🌟': '¡10% de descuento!', 
        '🎨': '¡20% de descuento!',
        '🔥': '¡30% de descuento!',
        '💎': '¡50% de descuento!'
    };
    
    // Actualizar contenido - mostrar emoji + descuento revelado
    discountSpan.innerHTML = `
        <div class="emoji-result">${segment}</div>
        <div class="discount-reveal">${emojiToDiscount[segment] || 'Gracias por participar'}</div>
    `;
    
    // Aplicar color del segmento al resultado
    const segmentIndex = WHEEL_CONFIG.segments.indexOf(segment);
    const segmentColor = WHEEL_CONFIG.colors[segmentIndex];
    if (segmentColor) {
        resultDiv.style.color = segmentColor;
    }
    
    // Mostrar mensaje correspondiente
    messageSpan.textContent = WHEEL_CONFIG.messages[segment];
    
    // Mostrar resultado con animación
    resultDiv.classList.add('show');
    
    // ENVIAR DATOS COMPLETOS PARA LA VISUALIZACIÓN HTML
    const formData = {
        name: 'Participante Ruleta',
        email: '',
        phone: wheelState.userPhone || 'No proporcionado',
        prize: mapEmojiToPrizeId(segment),
        emoji: segment,
        discount: emojiToDiscount[segment],
        timestamp: new Date().toISOString()
    };
    
    // Enviar datos al sistema de visualización HTML
    sendDataToDatabase(formData);
    console.log('📊 Datos enviados al sistema de visualización:', formData);
    
    // Redirigir después de 10 segundos
    setTimeout(() => {
        const link = WHEEL_CONFIG.discountLinks[segment];
        if (link) {
            window.location.href = link;
        }
    }, 10000);
}

/**
 * Mapea emojis a IDs de premio para la base de datos
 */
function mapEmojiToPrizeId(emoji) {
    const emojiToPrizeId = {
        '🎭': 'sinPremio',
        '🌟': 'descuento10',
        '🎨': 'descuento20',
        '🔥': 'descuento30',
        '💎': 'descuento50'
    };
    return emojiToPrizeId[emoji] || 'sinPremio';
}

/**
 * Reclama el descuento - redirige al link correspondiente
 */
function claimDiscount() {
    const segment = wheelState.selectedSegment;
    const link = WHEEL_CONFIG.discountLinks[segment];
    
    console.log('Reclamando descuento para emoji:', segment, link);
    
    // Tracking de Meta Ads - InitiateCheckout
    if (typeof fbq !== 'undefined') {
        // Mapear emojis a porcentajes para el tracking
        const emojiToPercentage = {
            '🎭': '0%',
            '🌟': '10%', 
            '🎨': '20%',
            '🔥': '30%',
            '💎': '50%'
        };
        
        const discountPercent = emojiToPercentage[segment] || '0%';
        
        fbq('track', 'InitiateCheckout', {
            content_name: 'Método 3R - Ruleta',
            discount: discountPercent,
            emoji: segment,
            phone: wheelState.userPhone,
            // Valores según el emoji ganador
            value: segment === '💎' ? 24500 : 
                   segment === '🔥' ? 34300 : 
                   segment === '🎨' ? 39200 : 
                   segment === '🌟' ? 44100 : 49000,
            currency: 'COP'
        });
        console.log('Meta Pixel: InitiateCheckout tracked para emoji:', segment);
    }
    
    // Actualizar estado en la base de datos al reclamar
    const claimData = {
        phone: wheelState.userPhone,
        action: 'claim_discount',
        prize: mapEmojiToPrizeId(segment),
        timestamp: new Date().toISOString(),
        redirected_to: link
    };
    
    sendDataToDatabase(claimData);
    console.log('📊 Acción de reclamar enviada a la base de datos:', claimData);
    
    // Redirigir al link de pago
    if (link) {
        window.location.href = link;
    }
}

// Agregar esta función después de que el usuario complete el formulario
function sendDataToDatabase(formData) {
    // Enviar datos a la base de datos HTML
    if (window.parent && window.parent.receiveFormData) {
        window.parent.receiveFormData(formData);
    } else if (window.receiveFormData) {
        window.receiveFormData(formData);
    } else {
        // Si la función no está disponible, guardar directamente en localStorage
        const existingData = JSON.parse(localStorage.getItem('roulette_form_data') || '[]');
        const newEntry = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            ...formData
        };
        existingData.unshift(newEntry);
        localStorage.setItem('roulette_form_data', JSON.stringify(existingData));
        console.log('💾 Datos guardados en localStorage:', newEntry);
    }
}

