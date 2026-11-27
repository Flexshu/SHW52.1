import { getUserDataFromToken } from './decoder_token.js';

const server_url = `http://localhost:5089/`;

// =========================
// СЕСІЯ КОРИСТУВАЧА
// =========================
// Беремо актуальний токен з localStorage (якщо користувач пройшов
// авторизацію на сторінці user.html) та створюємо сесію на основі
// даних, зашифрованих у JWT.

function create_session() {
    const user = getUserDataFromToken();

    // Токен відсутній або прострочений — сесію не створюємо
    if (!user || user.isExpired) {
        if (user?.isExpired) {
            localStorage.removeItem('token');
            console.warn('Токен прострочений, сесію не створено.');
        }
        return null;
    }

    // Об'єкт сесії — дані користувача, отримані з токена
    const session = {
        id: user.id,
        login: user.login,
        email: user.email,
        roles: user.roles,
        isAuthenticated: true,
        createdAt: new Date()
    };

    console.log('Сесію користувача створено:', session);
    return session;
}

function render_session(session) {
    const session_div = document.getElementById('session');
    const logout_link = document.getElementById('logout');
    const auth_link = document.getElementById('auth-link');

    if (session && session.isAuthenticated) {
        session_div.textContent = `${session.login} [${session.roles.join(', ')}]`;
        logout_link.style.display = 'inline';
        auth_link.style.display = 'none';
    } else {
        session_div.textContent = 'Гість';
        logout_link.style.display = 'none';
        auth_link.style.display = 'inline';
    }
}

document.getElementById('logout').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    location.reload();
});

// =========================
// ЗАПУСК API
// =========================

// Резервний логін адміністратора — використовується, тільки якщо
// користувач ще не авторизовався на user.html (немає токена в localStorage)
async function get_admin_token() {
    try {
        const res = await fetch(server_url + 'api/apiuser/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                "email": "admin@gmail.com",
                "password": "0000"
            })
        });

        if (!res.ok) throw new Error(`Status: ${res.status}`);

        const data = await res.json();
        return data.token;
    } catch (err) {
        console.error("Помилка авторизації адміністратора:", err);
        return null;
    }
}

async function get_products(token) {
    try {
        const response = await fetch(
            server_url + 'api/apiproducts',
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        return data.value;
    } catch (error) {
        console.error('Помилка запиту товарів:', error);
        return null;
    }
}

function add_products(products) {
    const container = document.getElementById('products');

    if (!Array.isArray(products) || products.length === 0) {
        container.innerHTML = `<p class="empty-message">Товари не знайдено або не вдалося отримати дані з сервера.</p>`;
        return;
    }

    container.innerHTML = '';

    products.forEach(product => {
        const image = product.productImages && product.productImages.length > 0
            ? product.productImages[0].imageUrl
            : null;
        const imageUrl = image ? `./img/${image}` : './img/default.png';

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image-wrapper">
                <img src="${imageUrl}" class="product-image" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">
                    ${product.description || 'No description available.'}
                </p>
                <div class="product-bottom">
                    <span class="product-price">${product.price} грн</span>
                    <button class="buy-button" type="button" data-product-id="${product.id}">
                        Buy now
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Головна асинхронна функція для запуску коду
async function main() {
    // 1. Створюємо сесію з токена користувача (якщо є)
    const session = create_session();
    render_session(session);

    // 2. Токен для API: свій (з сесії) або резервний адміністративний
    let token = localStorage.getItem('token');
    if (!token) {
        token = await get_admin_token();
    }

    // 3. Отримуємо та показуємо товари
    const products = token ? await get_products(token) : null;
    add_products(products);
}

main();
