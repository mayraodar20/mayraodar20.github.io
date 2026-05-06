document.addEventListener('DOMContentLoaded', () => {
    console.log('Script cargado - Tech Zone');

    /* ===== CARRUSEL DE IMÁGENES ===== */
    const slider = document.querySelector('.slider');
    const slides = document.querySelector('.slides');
    const slideElements = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    
    if (slider && slides && slideElements.length > 0) {
        let currentSlide = 0;
        const totalSlides = slideElements.length;
        let slideInterval;
        
        // Inicializar primer slide
        slideElements[0].classList.add('active');
        
        function goToSlide(n) {
            // Remover clase active de todos los slides
            slideElements.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            
            // Calcular índice correcto
            if (n >= totalSlides) {
                currentSlide = 0;
            } else if (n < 0) {
                currentSlide = totalSlides - 1;
            } else {
                currentSlide = n;
            }
            
            // Mover slides
            slides.style.transform = `translateX(-${currentSlide * 100}%)`;
            
            // Agregar clase active al slide actual
            slideElements[currentSlide].classList.add('active');
            dots[currentSlide].classList.add('active');
        }
        
        function nextSlide() {
            goToSlide(currentSlide + 1);
        }
        
        function prevSlide() {
            goToSlide(currentSlide - 1);
        }
        
        // Event listeners para botones
        if (nextBtn) {
            nextBtn.addEventListener('click', nextSlide);
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', prevSlide);
        }
        
        // Event listeners para dots
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                goToSlide(index);
                resetInterval();
            });
        });
        
        // Auto-slide
        function startInterval() {
            slideInterval = setInterval(nextSlide, 5000);
        }
        
        function resetInterval() {
            clearInterval(slideInterval);
            startInterval();
        }
        
        // Pausar al pasar el mouse
        slider.addEventListener('mouseenter', () => {
            clearInterval(slideInterval);
        });
        
        slider.addEventListener('mouseleave', startInterval);
        
        // Touch para móviles
        let startX = 0;
        let endX = 0;
        
        slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            clearInterval(slideInterval);
        });
        
        slider.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            if (startX - endX > 50) {
                nextSlide(); // Deslizar izquierda
            } else if (endX - startX > 50) {
                prevSlide(); // Deslizar derecha
            }
            startInterval();
        });
        
        // Iniciar auto-slide
        startInterval();
    }

    /* ===== MENÚ HAMBURGUESA ===== */
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", () => {
            navMenu.classList.toggle("active");
            menuToggle.classList.toggle("active");
            
            // Bloquear scroll en móviles
            if (navMenu.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        // Cerrar menú al hacer clic en enlace
        const menuLinks = navMenu.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove("active");
                menuToggle.classList.remove("active");
                document.body.style.overflow = '';
            });
        });
    }

    /* ===== SUBMENÚ RESPONSIVE ===== */
    const submenus = document.querySelectorAll('.submenu');
    
    submenus.forEach(submenu => {
        const link = submenu.querySelector('a');
        const dropdown = submenu.querySelector('.dropdown');
        
        if (link && dropdown) {
            // Para móviles: activar con click
            link.addEventListener('click', function(e) {
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Cerrar otros dropdowns
                    document.querySelectorAll('.dropdown').forEach(other => {
                        if (other !== dropdown) {
                            other.style.display = 'none';
                        }
                    });
                    
                    // Toggle current dropdown
                    const isVisible = dropdown.style.display === 'block';
                    dropdown.style.display = isVisible ? 'none' : 'block';
                }
            });
        }
    });
    
    // Cerrar submenús al hacer clic fuera
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.submenu')) {
            document.querySelectorAll('.dropdown').forEach(dropdown => {
                dropdown.style.display = 'none';
            });
        }
    });

    /* ===== CARRITO DE COMPRAS ===== */
    let cart = JSON.parse(localStorage.getItem('techzone_cart')) || [];
    const cartToggle = document.getElementById('cartToggle');

    // Crear elementos del carrito
    function createCartPanel() {
        const cartPanel = document.createElement('div');
        const cartOverlay = document.createElement('div');
        
        cartPanel.className = 'cart-panel';
        cartOverlay.className = 'cart-overlay';
        
        cartPanel.innerHTML = `
            <div class="cart-header">
                <h3>🛒 Tu Carrito</h3>
                <button class="close-cart">&times;</button>
            </div>
            <div class="cart-items">
                ${cart.length === 0 ? '<div class="empty-cart">Tu carrito está vacío</div>' : ''}
            </div>
            <div class="cart-footer">
                <div class="cart-total">
                    <span>Total:</span>
                    <span>$<span id="cartTotal">0.00</span></span>
                </div>
                <div class="cart-actions">
                    <button class="btn-checkout">Finalizar Compra</button>
                    ${cart.length > 0 ? '<button class="btn-clear-cart">Vaciar Carrito</button>' : ''}
                </div>
            </div>
        `;
        
        document.body.appendChild(cartPanel);
        document.body.appendChild(cartOverlay);
        
        // Event listeners del carrito
        if (cartToggle) {
            cartToggle.addEventListener('click', toggleCart);
        }
        
        cartOverlay.addEventListener('click', closeCart);
        cartPanel.querySelector('.close-cart').addEventListener('click', closeCart);
        
        const checkoutBtn = cartPanel.querySelector('.btn-checkout');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', checkout);
        }
        
        if (cart.length > 0) {
            const clearBtn = cartPanel.querySelector('.btn-clear-cart');
            if (clearBtn) {
                clearBtn.addEventListener('click', clearCart);
            }
        }
        
        updateCartDisplay();
        
        // Guardar referencias globales
        window.cartPanel = cartPanel;
        window.cartOverlay = cartOverlay;
    }

    function toggleCart() {
        if (window.cartPanel && window.cartOverlay) {
            window.cartPanel.classList.toggle('active');
            window.cartOverlay.classList.toggle('active');
        }
    }

    function closeCart() {
        if (window.cartPanel && window.cartOverlay) {
            window.cartPanel.classList.remove('active');
            window.cartOverlay.classList.remove('active');
        }
    }

    function addToCart(product) {
        const existingItem = cart.find(item => item.id == product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
        
        localStorage.setItem('techzone_cart', JSON.stringify(cart));
        updateCartDisplay();
        showCartNotification('✓ Producto agregado al carrito');
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item.id != productId);
        localStorage.setItem('techzone_cart', JSON.stringify(cart));
        updateCartDisplay();
        showCartNotification('🗑️ Producto eliminado');
    }

    function clearCart() {
        cart = [];
        localStorage.setItem('techzone_cart', JSON.stringify(cart));
        updateCartDisplay();
        closeCart();
        showCartNotification('🧹 Carrito vaciado');
    }

    function updateCartDisplay() {
        const cartCount = document.querySelector('.cart-count');
        const cartTotal = document.getElementById('cartTotal');
        
        // Actualizar contador
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
        }
        
        // Actualizar items en el panel
        if (window.cartPanel) {
            const cartItems = window.cartPanel.querySelector('.cart-items');
            if (cartItems) {
                if (cart.length === 0) {
                    cartItems.innerHTML = '<div class="empty-cart">Tu carrito está vacío</div>';
                    
                    // Remover botón de vaciar carrito si existe
                    const clearBtn = window.cartPanel.querySelector('.btn-clear-cart');
                    if (clearBtn) clearBtn.remove();
                } else {
                    cartItems.innerHTML = cart.map(item => `
                        <div class="cart-item">
                            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                            <div class="cart-item-details">
                                <div class="cart-item-title">${item.name}</div>
                                <div class="cart-item-price">$${item.price} x ${item.quantity}</div>
                            </div>
                            <button class="cart-item-remove" onclick="window.removeFromCart(${item.id})">🗑️</button>
                        </div>
                    `).join('');
                    
                    // Asegurar que el botón de vaciar carrito existe
                    const cartActions = window.cartPanel.querySelector('.cart-actions');
                    if (cartActions && !cartActions.querySelector('.btn-clear-cart')) {
                        const clearBtn = document.createElement('button');
                        clearBtn.className = 'btn-clear-cart';
                        clearBtn.textContent = 'Vaciar Carrito';
                        clearBtn.addEventListener('click', clearCart);
                        cartActions.appendChild(clearBtn);
                    }
                }
            }
        }
        
        // Actualizar total
        const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
        if (cartTotal) {
            cartTotal.textContent = total.toFixed(2);
        }
    }

    function showCartNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Mostrar con animación
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Ocultar y eliminar después de 3 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    function checkout() {
        if (cart.length === 0) {
            alert('Tu carrito está vacío');
            return;
        }
        
        // Crear pedido si el usuario está logueado
        if (currentUser) {
            createOrderFromCart();
        } else {
            // Si no está logueado, pedir que inicie sesión
            alert('Para guardar tu pedido, por favor inicia sesión primero.');
            showUserModal();
            return;
        }
        
        alert('¡Gracias por tu compra! Serás redirigido al proceso de pago.');
        clearCart();
    }

    // Hacer funciones globales para los botones remove
    window.removeFromCart = removeFromCart;
    window.addToCartGlobal = function(productData) {
        addToCart(productData);
    };

    /* ===== CONFIGURAR BOTONES AGREGAR AL CARRITO - UNIVERSAL ===== */
    function setupCartButtonsUniversal() {
        // Buscar TODOS los botones en TODAS las páginas
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            // Si ya tiene un event listener, quitarlo primero
            btn.replaceWith(btn.cloneNode(true));
        });
        
        // Ahora agregar nuevos event listeners
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Intentar obtener la información del producto de diferentes maneras
                let productCard = this.closest('.product-card');
                let productName, productImage, productPrice, productId;
                
                if (productCard) {
                    // Método 1: Producto en tarjeta estándar
                    const titleElement = productCard.querySelector('.product-title') || 
                                        productCard.querySelector('h3') || 
                                        productCard.querySelector('h4');
                    productName = titleElement ? titleElement.textContent : 'Producto sin nombre';
                    
                    const imgElement = productCard.querySelector('img');
                    productImage = imgElement ? imgElement.src : 'img/default-product.jpg';
                    
                    productPrice = this.getAttribute('data-price') || 
                                  this.getAttribute('data-product-price') ||
                                  '0.00';
                    
                    productId = productCard.getAttribute('data-id-product') ||
                               this.getAttribute('data-id') ||
                               Date.now().toString();
                } else {
                    // Método 2: Producto en lista simple
                    productName = this.getAttribute('data-name') || 'Producto';
                    productImage = this.getAttribute('data-image') || 'img/default-product.jpg';
                    productPrice = this.getAttribute('data-price') || '0.00';
                    productId = this.getAttribute('data-id') || Date.now().toString();
                }
                
                const product = {
                    id: productId,
                    name: productName,
                    price: productPrice,
                    image: productImage
                };
                
                console.log('Agregando producto desde página:', product);
                addToCart(product);
                
                // Efecto visual en el botón
                const originalText = this.textContent;
                const originalHTML = this.innerHTML;
                this.textContent = "✓ Agregado";
                this.disabled = true;
                this.style.background = 'var(--success)';
                this.style.color = 'white';
                this.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    this.innerHTML = originalHTML;
                    this.textContent = originalText;
                    this.disabled = false;
                    this.style.background = '';
                    this.style.color = '';
                    this.style.transform = '';
                }, 2000);
            });
        });
        
        // También configurar botones de lista de deseos si existen
        document.querySelectorAll('.add-to-wishlist').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                
                const productId = this.getAttribute('data-id');
                const productName = this.getAttribute('data-name') || 'Producto';
                const productPrice = this.getAttribute('data-price') || '0.00';
                const productImage = this.getAttribute('data-image') || 'img/default-product.jpg';
                
                const product = {
                    id: productId,
                    name: productName,
                    price: productPrice,
                    image: productImage
                };
                
                addToWishlist(product);
                
                // Efecto visual en el botón
                this.classList.add('active');
                const originalText = this.textContent;
                this.textContent = "❤️ Agregado";
                this.disabled = true;
                
                setTimeout(() => {
                    this.textContent = originalText;
                    this.disabled = false;
                    this.classList.remove('active');
                }, 2000);
            });
        });
    }

    /* ===== LISTA DE DESEOS ===== */
    function setupWishlistButtons() {
        document.querySelectorAll('.add-to-wishlist').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                
                const productId = this.getAttribute('data-id');
                const productName = this.getAttribute('data-name');
                const productPrice = this.getAttribute('data-price');
                const productImage = this.getAttribute('data-image');
                
                const product = {
                    id: productId,
                    name: productName,
                    price: productPrice,
                    image: productImage
                };
                
                addToWishlist(product);
                
                // Efecto visual en el botón
                this.classList.add('active');
                const originalText = this.textContent;
                this.textContent = "❤️ Agregado";
                this.disabled = true;
                
                setTimeout(() => {
                    this.textContent = originalText;
                    this.disabled = false;
                    this.classList.remove('active');
                }, 2000);
            });
        });
    }

    /* ===== FORMULARIO DE CONTACTO ===== */
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        // Contador de caracteres
        const mensaje = document.getElementById('mensaje');
        const charCount = document.getElementById('charCount');
        
        if (mensaje && charCount) {
            mensaje.addEventListener('input', function() {
                charCount.textContent = this.value.length;
            });
        }
        
        // Validación
        function validateField(field) {
            const value = field.value.trim();
            const errorSpan = field.parentElement.querySelector('.error-message');
            
            if (!errorSpan) return true;
            
            errorSpan.textContent = '';
            
            if (field.required && !value) {
                errorSpan.textContent = 'Este campo es obligatorio';
                return false;
            }
            
            if (field.type === 'email' && value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    errorSpan.textContent = 'Ingrese un email válido';
                    return false;
                }
            }
            
            return true;
        }
        
        // Validar campos al perder foco
        const requiredFields = contactForm.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            field.addEventListener('blur', () => validateField(field));
        });
        
        // Enviar formulario
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            let isValid = true;
            
            // Validar todos los campos requeridos
            requiredFields.forEach(field => {
                if (!validateField(field)) {
                    isValid = false;
                }
            });
            
            // Validar checkbox de privacidad
            const privacidad = document.getElementById('privacidad');
            const privacyError = privacidad.closest('.form-group').querySelector('.error-message');
            
            if (!privacidad.checked) {
                if (privacyError) {
                    privacyError.textContent = 'Debe aceptar la política de privacidad';
                }
                isValid = false;
            } else if (privacyError) {
                privacyError.textContent = '';
            }
            
            if (isValid) {
                // Mostrar mensaje de éxito
                const successMsg = document.getElementById('formSuccess');
                if (successMsg) {
                    successMsg.style.display = 'block';
                    contactForm.reset();
                    
                    // Resetear contador
                    if (charCount) charCount.textContent = '0';
                    
                    // Ocultar mensaje después de 5 segundos
                    setTimeout(() => {
                        successMsg.style.display = 'none';
                    }, 5000);
                }
                
                console.log('Formulario enviado correctamente');
            }
        });
    }

    /* ===== SISTEMA DE CHAT DE SOPORTE ===== */
    const chatFloat = document.getElementById('chatFloat');
    const chatWindow = document.getElementById('chatWindow');
    const chatOverlay = document.getElementById('chatOverlay');
    const closeChat = document.getElementById('closeChat');
    const chatMessages = document.getElementById('chatMessages');
    const chatMessageInput = document.getElementById('chatMessage');
    const sendMessageBtn = document.getElementById('sendMessage');
    const quickReplies = document.querySelectorAll('.quick-reply');

    // Funciones del chat
    function openChat() {
        chatWindow.classList.add('active');
        chatOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        chatMessageInput.focus();
    }

    function closeChatWindow() {
        chatWindow.classList.remove('active');
        chatOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    function addMessage(message, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'sent' : 'received'}`;
        
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${message}</p>
            </div>
            <div class="message-time">${timeString}</div>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Simular respuesta automática si es mensaje del usuario
        if (isUser) {
            setTimeout(() => {
                const responses = [
                    "Entiendo, déjame ayudarte con eso...",
                    "Un momento, estoy revisando tu consulta...",
                    "Te voy a conectar con nuestro especialista...",
                    "Voy a buscar la información que necesitas..."
                ];
                const randomResponse = responses[Math.floor(Math.random() * responses.length)];
                addMessage(randomResponse, false);
            }, 1000);
        }
    }

    // Event listeners del chat
    if (chatFloat) {
        chatFloat.addEventListener('click', openChat);
    }

    if (closeChat) {
        closeChat.addEventListener('click', closeChatWindow);
    }

    if (chatOverlay) {
        chatOverlay.addEventListener('click', closeChatWindow);
    }

    if (sendMessageBtn) {
        sendMessageBtn.addEventListener('click', () => {
            const message = chatMessageInput.value.trim();
            if (message) {
                addMessage(message, true);
                chatMessageInput.value = '';
                chatMessageInput.focus();
            }
        });
    }

    if (chatMessageInput) {
        chatMessageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const message = chatMessageInput.value.trim();
                if (message) {
                    addMessage(message, true);
                    chatMessageInput.value = '';
                }
            }
        });
    }

    // Quick replies
    quickReplies.forEach(button => {
        button.addEventListener('click', () => {
            const message = button.getAttribute('data-message');
            addMessage(message, true);
        });
    });

    /* ===== SISTEMA DE USUARIOS ===== */
    const userToggle = document.getElementById('userToggle');
    const userModal = document.getElementById('userModal');
    const userModalOverlay = document.getElementById('userModalOverlay');
    const closeUserModal = document.getElementById('closeUserModal');
    
    // Elementos del sistema de usuarios
    const loginScreen = document.getElementById('loginScreen');
    const registerScreen = document.getElementById('registerScreen');
    const accountScreen = document.getElementById('accountScreen');
    const profileScreen = document.getElementById('profileScreen');
    const ordersScreen = document.getElementById('ordersScreen');
    const wishlistScreen = document.getElementById('wishlistScreen');
    
    // Botones de navegación
    const goToRegister = document.getElementById('goToRegister');
    const goToLogin = document.getElementById('goToLogin');
    const viewProfile = document.getElementById('viewProfile');
    const viewOrders = document.getElementById('viewOrders');
    const viewWishlist = document.getElementById('viewWishlist');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Formularios
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const profileForm = document.getElementById('profileForm');
    
    // Datos de usuario (simulación con localStorage)
    let currentUser = JSON.parse(localStorage.getItem('techzone_current_user'));
    let users = JSON.parse(localStorage.getItem('techzone_users')) || [];
    let userOrders = JSON.parse(localStorage.getItem('techzone_user_orders')) || {};
    let userWishlist = JSON.parse(localStorage.getItem('techzone_user_wishlist')) || {};

    // Funciones del sistema de usuarios
    function showUserModal() {
        userModal.classList.add('active');
        userModalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Mostrar pantalla según si hay usuario logueado
        if (currentUser) {
            showAccountScreen();
        } else {
            showLoginScreen();
        }
    }

    function closeUserModalWindow() {
        userModal.classList.remove('active');
        userModalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    function showScreen(screenId) {
        // Ocultar todas las pantallas
        document.querySelectorAll('.user-screen').forEach(screen => {
            screen.style.display = 'none';
        });
        
        // Mostrar la pantalla solicitada
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.style.display = 'block';
            
            // Actualizar título del modal
            const titleMap = {
                'loginScreen': 'Iniciar Sesión',
                'registerScreen': 'Crear Cuenta',
                'accountScreen': 'Mi Cuenta',
                'profileScreen': 'Mi Perfil',
                'ordersScreen': 'Mis Pedidos',
                'wishlistScreen': 'Lista de Deseos'
            };
            
            const modalTitle = document.getElementById('userModalTitle');
            if (modalTitle && titleMap[screenId]) {
                modalTitle.textContent = titleMap[screenId];
            }
            
            // Cargar datos si es necesario
            if (screenId === 'accountScreen') {
                loadAccountData();
            } else if (screenId === 'profileScreen') {
                loadProfileData();
            } else if (screenId === 'ordersScreen') {
                loadOrdersData();
            } else if (screenId === 'wishlistScreen') {
                loadWishlistData();
            }
        }
    }

    function showLoginScreen() {
        showScreen('loginScreen');
    }

    function showRegisterScreen() {
        showScreen('registerScreen');
    }

    function showAccountScreen() {
        showScreen('accountScreen');
    }

    function showProfileScreen() {
        showScreen('profileScreen');
    }

    function showOrdersScreen() {
        showScreen('ordersScreen');
    }

    function showWishlistScreen() {
        showScreen('wishlistScreen');
    }

    function loadAccountData() {
        if (currentUser) {
            // Actualizar información del usuario
            document.getElementById('accountUserName').textContent = currentUser.name;
            document.getElementById('accountUserEmail').textContent = currentUser.email;
            
            // Actualizar contadores
            const orders = userOrders[currentUser.email] || [];
            document.getElementById('ordersCount').textContent = orders.length;
            
            const wishlist = userWishlist[currentUser.email] || [];
            document.getElementById('wishlistCount').textContent = wishlist.length;
        }
    }

    function loadProfileData() {
        if (currentUser) {
            document.getElementById('profileName').value = currentUser.name || '';
            document.getElementById('profileEmail').value = currentUser.email;
            document.getElementById('profilePhone').value = currentUser.phone || '';
        }
    }

    function loadOrdersData() {
        const ordersList = document.getElementById('ordersList');
        if (!currentUser) {
            ordersList.innerHTML = '<div class="empty-state"><p>Debes iniciar sesión para ver tus pedidos</p></div>';
            return;
        }
        
        const orders = userOrders[currentUser.email] || [];
        
        if (orders.length === 0) {
            ordersList.innerHTML = `
                <div class="empty-state">
                    <p>No has realizado ningún pedido aún</p>
                    <a href="prueba.html" class="btn-secondary">Ver Productos</a>
                </div>
            `;
        } else {
            ordersList.innerHTML = orders.map(order => `
                <div class="order-item">
                    <div class="order-header">
                        <div>
                            <div class="order-id">Pedido #${order.id}</div>
                            <div class="order-date">${order.date}</div>
                        </div>
                        <div class="order-status ${order.status}">${getStatusText(order.status)}</div>
                    </div>
                    <div class="order-products">
                        ${order.items.map(item => `
                            <div class="order-product">
                                <img src="${item.image}" alt="${item.name}" class="order-product-image">
                                <div class="order-product-info">
                                    <div class="order-product-name">${item.name}</div>
                                    <div class="order-product-price">$${item.price}</div>
                                    <div class="order-product-quantity">Cantidad: ${item.quantity}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="order-footer">
                        <div class="order-total">Total: $${order.total}</div>
                        <div class="order-actions">
                            <button class="btn-view-order">Ver Detalles</button>
                            <button class="btn-buy-again" onclick="reorder('${order.id}')">Comprar de Nuevo</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    function loadWishlistData() {
        const wishlistItems = document.getElementById('wishlistItems');
        if (!currentUser) {
            wishlistItems.innerHTML = '<div class="empty-state"><p>Debes iniciar sesión para ver tu lista de deseos</p></div>';
            return;
        }
        
        const wishlist = userWishlist[currentUser.email] || [];
        
        if (wishlist.length === 0) {
            wishlistItems.innerHTML = `
                <div class="empty-state">
                    <p>Tu lista de deseos está vacía</p>
                    <a href="prueba.html" class="btn-secondary">Explorar Productos</a>
                </div>
            `;
        } else {
            wishlistItems.innerHTML = wishlist.map(item => `
                <div class="wishlist-item">
                    <h4>${item.name}</h4>
                    <p>Precio: $${item.price}</p>
                    <div class="wishlist-actions">
                        <button class="btn-remove-wishlist" data-id="${item.id}">Eliminar</button>
                        <button class="btn-add-cart-from-wishlist" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-image="${item.image}">Agregar al Carrito</button>
                    </div>
                </div>
            `).join('');
            
            // Agregar event listeners a los botones de eliminar
            document.querySelectorAll('.btn-remove-wishlist').forEach(btn => {
                btn.addEventListener('click', function() {
                    removeFromWishlist(this.getAttribute('data-id'));
                });
            });
            
            // Agregar event listeners a los botones de agregar al carrito
            document.querySelectorAll('.btn-add-cart-from-wishlist').forEach(btn => {
                btn.addEventListener('click', function() {
                    const product = {
                        id: this.getAttribute('data-id'),
                        name: this.getAttribute('data-name'),
                        price: this.getAttribute('data-price'),
                        image: this.getAttribute('data-image')
                    };
                    addToCart(product);
                    showUserNotification('✅ Producto agregado al carrito desde lista de deseos');
                });
            });
        }
    }

    function getStatusText(status) {
        const statusMap = {
            'completed': 'Completado',
            'pending': 'Pendiente',
            'processing': 'Procesando',
            'cancelled': 'Cancelado'
        };
        return statusMap[status] || status;
    }

    function loginUser(email, password) {
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            currentUser = {
                email: user.email,
                name: user.name,
                phone: user.phone
            };
            
            localStorage.setItem('techzone_current_user', JSON.stringify(currentUser));
            showAccountScreen();
            showUserNotification('✅ Sesión iniciada correctamente');
            updateUserMenu();
            return true;
        } else {
            showUserNotification('❌ Correo o contraseña incorrectos', 'error');
            return false;
        }
    }

    function registerUser(userData) {
        // Verificar si el usuario ya existe
        const existingUser = users.find(u => u.email === userData.email);
        if (existingUser) {
            showUserNotification('❌ Este correo ya está registrado', 'error');
            return false;
        }
        
        // Verificar que las contraseñas coincidan
        if (userData.password !== userData.confirmPassword) {
            showUserNotification('❌ Las contraseñas no coinciden', 'error');
            return false;
        }
        
        // Crear nuevo usuario
        const newUser = {
            email: userData.email,
            name: userData.name,
            phone: userData.phone,
            password: userData.password,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('techzone_users', JSON.stringify(users));
        
        // Iniciar sesión automáticamente
        currentUser = {
            email: newUser.email,
            name: newUser.name,
            phone: newUser.phone
        };
        
        localStorage.setItem('techzone_current_user', JSON.stringify(currentUser));
        showAccountScreen();
        showUserNotification('✅ Cuenta creada exitosamente');
        updateUserMenu();
        return true;
    }

    function logoutUser() {
        currentUser = null;
        localStorage.removeItem('techzone_current_user');
        showLoginScreen();
        showUserNotification('👋 Sesión cerrada correctamente');
        updateUserMenu();
    }

    function updateProfile(profileData) {
        if (!currentUser) return false;
        
        // Actualizar usuario en localStorage
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex].name = profileData.name;
            users[userIndex].phone = profileData.phone;
            
            localStorage.setItem('techzone_users', JSON.stringify(users));
        }
        
        // Actualizar usuario actual
        currentUser.name = profileData.name;
        currentUser.phone = profileData.phone;
        localStorage.setItem('techzone_current_user', JSON.stringify(currentUser));
        
        showUserNotification('✅ Perfil actualizado correctamente');
        return true;
    }

    function addToWishlist(product) {
        if (!currentUser) {
            showUserNotification('🔒 Inicia sesión para agregar a lista de deseos');
            showUserModal();
            return;
        }
        
        if (!userWishlist[currentUser.email]) {
            userWishlist[currentUser.email] = [];
        }
        
        // Verificar si ya está en la lista
        const exists = userWishlist[currentUser.email].some(item => item.id === product.id);
        if (!exists) {
            userWishlist[currentUser.email].push(product);
            localStorage.setItem('techzone_user_wishlist', JSON.stringify(userWishlist));
            showUserNotification('❤️ Agregado a lista de deseos');
            loadAccountData();
        } else {
            showUserNotification('ℹ️ Ya está en tu lista de deseos');
        }
    }

    function removeFromWishlist(productId) {
        if (!currentUser) return;
        
        if (userWishlist[currentUser.email]) {
            userWishlist[currentUser.email] = userWishlist[currentUser.email].filter(item => item.id !== productId);
            localStorage.setItem('techzone_user_wishlist', JSON.stringify(userWishlist));
            loadWishlistData();
            loadAccountData();
            showUserNotification('🗑️ Eliminado de lista de deseos');
        }
    }

    function createOrderFromCart() {
        if (!currentUser || cart.length === 0) return;
        
        if (!userOrders[currentUser.email]) {
            userOrders[currentUser.email] = [];
        }
        
        const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
        
        const order = {
            id: 'ORD-' + Date.now(),
            date: new Date().toLocaleDateString('es-ES') + ' ' + new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}),
            items: JSON.parse(JSON.stringify(cart)), // Copia profunda del carrito
            total: total.toFixed(2),
            status: 'processing'
        };
        
        userOrders[currentUser.email].unshift(order);
        localStorage.setItem('techzone_user_orders', JSON.stringify(userOrders));
        
        // Mostrar notificación
        showUserNotification('📦 Pedido creado correctamente - #' + order.id);
        
        // Actualizar la cuenta si está abierta
        if (userModal.classList.contains('active')) {
            loadAccountData();
        }
        
        return order;
    }

    function updateUserMenu() {
        const userToggle = document.getElementById('userToggle');
        if (currentUser) {
            userToggle.innerHTML = `<span class="user-icon">👤</span>`;
            userToggle.title = `Hola, ${currentUser.name}`;
        } else {
            userToggle.innerHTML = `<span class="user-icon">👤</span>`;
            userToggle.title = 'Mi cuenta';
        }
    }

    function showUserNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `user-notification ${type === 'error' ? 'error' : ''}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Mostrar con animación
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Ocultar y eliminar después de 3 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Función para reordenar
    window.reorder = function(orderId) {
        if (!currentUser) {
            showUserNotification('🔒 Inicia sesión para reordenar');
            showUserModal();
            return;
        }
        
        const orders = userOrders[currentUser.email] || [];
        const order = orders.find(o => o.id === orderId);
        
        if (order) {
            // Agregar todos los items del pedido al carrito
            order.items.forEach(item => {
                addToCart(item);
            });
            
            showUserNotification('✅ Productos agregados al carrito para reordenar');
        }
    };

    // Event listeners del sistema de usuarios
    if (userToggle) {
        userToggle.addEventListener('click', showUserModal);
    }

    if (closeUserModal) {
        closeUserModal.addEventListener('click', closeUserModalWindow);
    }

    if (userModalOverlay) {
        userModalOverlay.addEventListener('click', closeUserModalWindow);
    }

    // Navegación entre pantallas
    if (goToRegister) {
        goToRegister.addEventListener('click', (e) => {
            e.preventDefault();
            showRegisterScreen();
        });
    }

    if (goToLogin) {
        goToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            showLoginScreen();
        });
    }

    if (viewProfile) {
        viewProfile.addEventListener('click', (e) => {
            e.preventDefault();
            showProfileScreen();
        });
    }

    if (viewOrders) {
        viewOrders.addEventListener('click', (e) => {
            e.preventDefault();
            showOrdersScreen();
        });
    }

    if (viewWishlist) {
        viewWishlist.addEventListener('click', (e) => {
            e.preventDefault();
            showWishlistScreen();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', logoutUser);
    }

    // Botones de volver
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const targetScreen = this.getAttribute('data-screen');
            showScreen(targetScreen);
        });
    });

    // Formulario de login
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            if (email && password) {
                loginUser(email, password);
            }
        });
    }

    // Formulario de registro
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const userData = {
                name: document.getElementById('registerName').value,
                email: document.getElementById('registerEmail').value,
                phone: document.getElementById('registerPhone').value,
                password: document.getElementById('registerPassword').value,
                confirmPassword: document.getElementById('registerConfirmPassword').value
            };
            
            if (userData.name && userData.email && userData.password && userData.confirmPassword) {
                registerUser(userData);
            }
        });
    }

    // Formulario de perfil
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const profileData = {
                name: document.getElementById('profileName').value,
                phone: document.getElementById('profilePhone').value
            };
            
            updateProfile(profileData);
        });
    }

    // Inicializar menú de usuario
    updateUserMenu();

    /* ===== INICIALIZAR TODO ===== */
    createCartPanel();
    setupCartButtonsUniversal();
    
    // Ajustar al redimensionar ventana
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            // Cerrar menú hamburguesa en desktop
            if (navMenu) {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
                document.body.style.overflow = '';
            }
            
            // Cerrar dropdowns
            document.querySelectorAll('.dropdown').forEach(dropdown => {
                dropdown.style.display = '';
            });
        }
    });
    
    console.log('Sistema inicializado correctamente');
});