document.addEventListener('DOMContentLoaded', () => {
    // --- VARIABLES GLOBALES ---
    // Obtenemos el estado del pedido desde el almacenamiento local o creamos uno nuevo.
    let pedido = JSON.parse(localStorage.getItem('miPedido')) || { items: [], total: 0 };
    
    // Elementos del DOM que usaremos varias veces
    const pizzaGrid = document.querySelector('.pizza-grid');
    const additivesSection = document.querySelector('.additives');
    const cartCount = document.getElementById('cart-count');
    const categoryCards = document.querySelectorAll('.category-card');

    // Estado de la aplicación
    let pizzaSeleccionada = null; // Para saber a qué pizza se le agregan ingredientes

    // --- DATOS (Simulando una API para bebidas) ---
    const bebidas = [
        { id: 101, name: 'Coca-Cola', price: '15.00', image_url: 'images/coca-cola.png' },
        { id: 102, name: 'Té Frío', price: '12.00', image_url: 'images/ice-tea.png' }
    ];

    // --- FUNCIONES PRINCIPALES ---

    /**
     * Actualiza el contador del carrito en la UI y guarda el pedido en localStorage.
     */
    function actualizarVistaCarrito() {
        const totalItems = pedido.items.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        localStorage.setItem('miPedido', JSON.stringify(pedido));
    }

    /**
     * Muestra los productos (pizzas o bebidas) en la pantalla.
     * @param {string} categoria - Puede ser 'pizza' o 'bebidas'.
     */
    function mostrarProductos(categoria) {
        pizzaGrid.innerHTML = ''; // Limpiamos la vista actual
        additivesSection.style.display = (categoria === 'pizza') ? 'block' : 'none'; // Ocultamos ingredientes si no son pizzas

        if (categoria === 'pizza') {
            // Cargar pizzas desde la API
            fetch('api/get_pizzas.php')
                .then(response => response.json())
                .then(pizzas => {
                    pizzas.forEach(pizza => {
                        const card = crearTarjetaProducto(pizza, 'pizza');
                        pizzaGrid.appendChild(card);
                    });
                })
                .catch(error => console.error('Error al cargar las pizzas:', error));
        } else if (categoria === 'bebidas') {
            // Cargar bebidas desde nuestro array local
            bebidas.forEach(bebida => {
                const card = crearTarjetaProducto(bebida, 'bebida');
                pizzaGrid.appendChild(card);
            });
        }
    }

    /**
     * Crea la tarjeta HTML para un producto (pizza o bebida).
     * @param {object} producto - El objeto del producto.
     * @param {string} tipo - 'pizza' o 'bebida'.
     * @returns {HTMLElement} El elemento de la tarjeta.
     */
    function crearTarjetaProducto(producto, tipo) {
        const card = document.createElement('div');
        card.className = 'pizza-card';
        card.dataset.id = producto.id;
        
        card.innerHTML = `
            <div class="add-button">+</div>
            <img src="${producto.image_url}" alt="${producto.name}" class="pizza-img">
            <h3>${producto.name}</h3>
            <p class="price" data-base-price="${producto.price}">Q${parseFloat(producto.price).toFixed(2)}</p>
        `;

        card.querySelector('.add-button').addEventListener('click', (e) => {
            e.stopPropagation();
            agregarAlPedido(producto, tipo === 'pizza'); // Le decimos si es una pizza
        });

        if (tipo === 'pizza') {
            card.addEventListener('click', () => {
                if (pizzaSeleccionada) {
                    pizzaSeleccionada.classList.remove('selected');
                }
                card.classList.add('selected');
                pizzaSeleccionada = card;
                additivesSection.style.transform = 'scale(1.02)';
                setTimeout(() => additivesSection.style.transform = 'scale(1)', 150);
            });
        }
        
        return card;
    }
    
    /**
     * Agrega un producto al objeto 'pedido'.
     * @param {object} producto - El producto a añadir.
     * @param {boolean} esPizza - True si el producto es una pizza.
     */
    function agregarAlPedido(producto, esPizza) {
        const nuevoItem = {
            id: producto.id,
            name: producto.name,
            price: parseFloat(producto.price), // Precio base, se actualizará si hay ingredientes
            image_url: producto.image_url,
            quantity: 1,
            customizations: []
        };

        if (esPizza && pizzaSeleccionada && pizzaSeleccionada.dataset.id == producto.id) {
            const additiveItems = document.querySelectorAll('.additive-item.selected');
            
            additiveItems.forEach(ingredienteDOM => {
                const nombre = ingredienteDOM.querySelector('.additive-details p').textContent;
                const precio = parseFloat(ingredienteDOM.querySelector('.additive-price').textContent.replace('Q', ''));
                
                nuevoItem.customizations.push({ name: nombre, price: precio });
                nuevoItem.price += precio; // Sumamos el precio del ingrediente al precio total del item
            });
        }

        const itemExistente = pedido.items.find(item => 
            item.id === nuevoItem.id && 
            JSON.stringify(item.customizations) === JSON.stringify(nuevoItem.customizations)
        );
        
        if (itemExistente) {
            itemExistente.quantity++;
        } else {
            pedido.items.push(nuevoItem);
        }

        pedido.total += nuevoItem.price;
        actualizarVistaCarrito();
        
        alert(`${producto.name} ha sido añadido al pedido.`);
        
        // Limpiar selección de ingredientes y precios para la próxima pizza
        document.querySelectorAll('.additive-item.selected').forEach(el => el.classList.remove('selected'));
        if(pizzaSeleccionada) {
            const basePrice = pizzaSeleccionada.querySelector('.price').dataset.basePrice;
            pizzaSeleccionada.querySelector('.price').textContent = `Q${parseFloat(basePrice).toFixed(2)}`;
            pizzaSeleccionada.classList.remove('selected');
            pizzaSeleccionada = null;
        }
    }

    // --- LÓGICA DE INGREDIENTES ---
    const additiveItems = document.querySelectorAll('.additive-item');
    additiveItems.forEach(item => {
        item.addEventListener('click', () => {
            if (!pizzaSeleccionada) {
                alert("Por favor, selecciona una pizza primero.");
                return;
            }

            const precioIngrediente = parseFloat(item.querySelector('.additive-price').textContent.replace('Q', ''));
            const precioActualPizzaEl = pizzaSeleccionada.querySelector('.price');
            let precioActualPizza = parseFloat(precioActualPizzaEl.textContent.replace('Q', ''));

            item.classList.toggle('selected');

            if (item.classList.contains('selected')) {
                precioActualPizza += precioIngrediente;
            } else {
                precioActualPizza -= precioIngrediente;
            }
            precioActualPizzaEl.textContent = `Q${precioActualPizza.toFixed(2)}`;
        });
    });

    // --- EVENT LISTENERS PARA CATEGORÍAS ---
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            categoryCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            
            // Leemos el texto, lo pasamos a minúsculas y manejamos el caso "bebidas"
            let categoriaSeleccionada = card.querySelector('span').textContent.toLowerCase();
            if (categoriaSeleccionada.includes('bebidas')) {
                categoriaSeleccionada = 'bebidas';
            }
            
            mostrarProductos(categoriaSeleccionada);
        });
    });

    // --- INICIALIZACIÓN ---
    actualizarVistaCarrito();
    mostrarProductos('pizza'); // Mostrar pizzas al cargar la página por defecto
});