document.addEventListener('DOMContentLoaded', () => {
    // 1. Lee el pedido completo desde localStorage
    const pedido = JSON.parse(localStorage.getItem('miPedido')) || { items: [], total: 0 };
    const orderSummaryContainer = document.getElementById('order-summary');
    const totalPriceElement = document.getElementById('total-price');
    const confirmButton = document.querySelector('.confirm-order-button');

    // Si no hay pedido o está vacío, muestra un mensaje
    if (!pedido || pedido.items.length === 0) {
        orderSummaryContainer.innerHTML = '<p>Tu carrito de compras está vacío.</p>';
        totalPriceElement.textContent = 'Q0.00';
        if (confirmButton) confirmButton.disabled = true;
        return;
    }

    // Limpiar el contenido existente
    orderSummaryContainer.innerHTML = ''; 
    let totalCalculado = 0; // Usaremos una variable para recalcular el total por seguridad

    // 2. Muestra cada producto en el resumen
    pedido.items.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.classList.add('order-item');
        
        // Calculamos el subtotal para este grupo de items (precio * cantidad)
        const subtotal = item.price * item.quantity;
        totalCalculado += subtotal;

        // Estructura HTML para el item del pedido
        // Ahora muestra la cantidad y el precio individual
        itemElement.innerHTML = `
            <img src="${item.image_url}" alt="${item.name}">
            <div class="order-item-details">
                <h4>${item.quantity} x ${item.name}</h4>
                <p>Q${parseFloat(item.price).toFixed(2)} c/u</p>
                </div>
            <div class="order-item-price">Q${subtotal.toFixed(2)}</div>
        `;
        orderSummaryContainer.appendChild(itemElement);
    });

    // 3. Muestra el total recalculado. Es más seguro que usar el total guardado.
    totalPriceElement.textContent = `Q${totalCalculado.toFixed(2)}`;
    
    // Lógica para el botón de confirmar 
    if (confirmButton) {
        confirmButton.addEventListener('click', () => {
            // Cuando envíes al backend, ahora puedes enviar el objeto 'pedido' completo
            // que ya incluye las cantidades correctas.
            fetch('api/save_order.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(pedido) // Envía el pedido completo
            })
            .then(response => response.json())
            .then(data => {
                if(data.success) {
                    alert('¡Pedido confirmado! Gracias por tu compra.');
                    localStorage.removeItem('miPedido'); // Limpia el carrito
                    window.location.href = 'index.html'; // Vuelve al inicio
                } else {
                    alert('Hubo un error al procesar tu pedido.');
                }
            })
            .catch(error => console.error('Error:', error));
        });
    }
});