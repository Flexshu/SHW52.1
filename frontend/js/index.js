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

    if (session && session.isAuthenticated) {
        session_div.innerHTML = `
            <span class="session-info">
                ${session.login} (${session.email}) [${session.roles.join(', ')}]
            </span>
        `;
        logout_link.style.display = 'inline';
    } else {
        session_div.innerHTML = `<span class="session-guest">Гість</span>`;
        logout_link.style.display = 'none';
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
    });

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
  const div_products = document.getElementById("products");
  if (!Array.isArray(products) || products.length === 0) {
    div_products.innerHTML = `<p class="empty-message">Товари не знайдено або не вдалося отримати дані з сервера.</p>`;
    return;
  }
  let html = '';
  products.forEach(product => {
    html += `
      <section class="card" style="max-width: 320px">
      <img src="./img/${product.productImages && product.productImages.length > 0 ? product.productImages[0].imageUrl : "default.png"}" class="card-img-top" alt="...">
      <div class="card-body">
        <h4 class="card-title">${product.name}</h4>
        <p class="card-text">${product.description}</p>
        <p class="card-text">${product.price}</p>
        <p class="card-text">${product.quantity}</p>
        <a href="#" class="btn-solid theme-success">Buy</a>
      </div>
    </section>
    `;
  });
  div_products.innerHTML = html;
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
