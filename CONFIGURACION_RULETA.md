# Configuración de la Ruleta de la Suerte

## Instrucciones para personalizar la ruleta

### 1. Enlaces de pago por descuento

Para cambiar los enlaces de pago de cada descuento, edita el archivo `js/wheel.js` en la sección `WHEEL_CONFIG.discountLinks`:

```javascript
discountLinks: {
    '0%': 'https://mpago.li/11jaEUR',
    '10%': 'https://mpago.li/2iJjSHA', 
    '20%': 'https://mpago.li/2TS5xz1',
    '30%': 'https://mpago.li/1uRsBZH',
    '50%': 'https://mpago.li/1bfhqnR'
}
```

### 2. Mensajes personalizados

Para cambiar los mensajes que aparecen al ganar cada descuento, edita `WHEEL_CONFIG.messages`:

```javascript
messages: {
    '0%': 'Tu mensaje para 0% descuento',
    '10%': 'Tu mensaje para 10% descuento',
    '20%': 'Tu mensaje para 20% descuento', 
    '30%': 'Tu mensaje para 30% descuento',
    '50%': 'Tu mensaje para 50% descuento'
}
```

### 3. Colores de la ruleta

Para cambiar los colores de los segmentos, edita las variables CSS en `css/wheel.css`:

```css
:root {
    --primary-purple: #7B2FF7;
    --dark-purple: #800080;
    --segment-1: #FF6B6B;
    --segment-2: #4ECDC4;
    --segment-3: #45B7D1;
    --segment-4: #96CEB4;
    --segment-5: #FECA57;
}
```

### 4. Textos del popup

Para cambiar los textos del popup, edita la función `createWheelHTML()` en `js/wheel.js`:

```javascript
<h2>🎯 ¡Tu título aquí!</h2>
<p>Tu descripción personalizada aquí.</p>
```

### 5. Integración con Meta Ads (Facebook Pixel)

Asegúrate de que el código del Meta Pixel esté instalado en tu página. La ruleta automáticamente dispara estos eventos:

- `Lead`: Cuando el usuario envía exitosamente su número de teléfono
- `InitiateCheckout`: Cuando hace clic en "Reclamar Descuento"

### 6. Base de datos de teléfonos

Por defecto, los números de teléfono se guardan en localStorage del navegador. Para cambiar a una base de datos real, modifica la función `savePhoneToDatabase()` en `js/wheel.js`.

**Validación incluida:** La ruleta valida que el número tenga al menos 8 dígitos y acepta formatos internacionales (+57, espacios, guiones, paréntesis).

### 7. Agregar más botones de ruleta

Para agregar más botones que abran la ruleta, usa esta clase CSS:

```html
<button onclick="openLuckyWheel()" class="open-wheel-btn">
    Tu texto del botón
</button>
```

### 8. Personalizar la animación de la ruleta

La ruleta tiene una animación de desaceleración suave de 4 segundos. Para modificarla, edita en `css/wheel.css`:

```css
.wheel-container.decelerating .wheel {
    transition: transform 4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
```

## Archivos importantes

- `css/wheel.css`: Estilos de la ruleta
- `js/wheel.js`: Lógica y configuración de la ruleta  
- `index.html`: Página principal con botones integrados
- `test-wheel.html`: Página de prueba independiente
- `save-email.php`: API opcional para base de datos (no implementada por defecto)

## Funcionalidades incluidas

✅ Validación de número de teléfono (formato flexible)
✅ Prevención de múltiples participaciones por teléfono
✅ Animación suave con desaceleración realista
✅ Detección precisa del segmento ganador
✅ 100% Responsive para móviles y escritorio
✅ Integración con Meta Pixel (Lead + InitiateCheckout)
✅ Enlaces personalizables por cada descuento
✅ Guardado de teléfonos en localStorage (con opción a base de datos)
✅ Popup a pantalla completa con formulario previo
✅ Botón para cerrar el popup
✅ Sistema de debugging en consola para verificar precisión
✅ 5 segmentos de premios: 0%, 10%, 20%, 30%, 50%

## Cómo funciona

1. **Usuario hace clic en botón** → Se abre popup con formulario
2. **Usuario ingresa teléfono** → Validación automática del formato
3. **Envío exitoso** → Se dispara `fbq('track', 'Lead')` y se muestra la ruleta
4. **Ruleta gira automáticamente** → Animación infinita hasta que se detiene
5. **Usuario presiona "Detener"** → Desaceleración suave de 4 segundos
6. **Resultado preciso** → Muestra el % exacto donde se detuvo la flecha
7. **Clic en "Reclamar"** → Se dispara `fbq('track', 'InitiateCheckout')` y redirige al enlace de pago

## Depuración y testing

- Abre `test-wheel.html` para probar la ruleta independientemente
- Usa F12 → Console para ver logs detallados de la lógica de la ruleta
- Los logs muestran: segmento seleccionado, cálculos de rotación, verificación final

## Soporte técnico

Para modificaciones más avanzadas, contacta al desarrollador que implementó este componente.
