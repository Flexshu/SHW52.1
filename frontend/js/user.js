const server_url = `http://localhost:5089/`;

const btn_login = document.getElementById("login");
const btn_register = document.getElementById("register");

function get_user_data() {
    return {
        username: document.getElementById('username').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value
    };
}

function show_message(message, success = false) {
    const element = document.getElementById('message');
    element.textContent = message;
    element.style.color = success ? '#187a43' : '#d32f2f';
}

async function login() {
    const user = get_user_data();

    if (!user.email || !user.password) {
        show_message("Please enter your email and password.");
        return;
    }

    try {
        const response = await fetch(server_url + 'api/apiuser/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: user.email, password: user.password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Login failed.");
        }

        // Зберігаємо JWT токен — з нього фронтенд створюватиме сесію
        localStorage.setItem('token', data.token);

        show_message(`Login successful! Welcome, ${data.username}`, true);
        setTimeout(() => { window.location.href = "../index.html"; }, 600);

    } catch (error) {
        console.error("Login error:", error);
        show_message(error.message);
    }
}

async function register() {
    const user = get_user_data();

    if (!user.username || !user.email || !user.password) {
        show_message("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch(server_url + 'api/apiuser/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(user)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Registration failed.");
        }

        show_message("Registration successful! You can now log in.", true);

    } catch (error) {
        console.error("Registration error:", error);
        show_message(error.message);
    }
}

btn_login.addEventListener('click', login);
btn_register.addEventListener('click', register);
