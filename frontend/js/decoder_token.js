/**
 * Парсить JWT токен, згенерований через ASP.NET JwtSecurityTokenHandler
 * @param {string} storageKey - Ключ у localStorage (за замовчуванням 'token')
 * @returns {object|null}
 */
export function getUserDataFromToken(storageKey = 'token') {
  let token = localStorage.getItem(storageKey);
  if (!token) return null;

  // Прибираємо можливі зайві лапки, якщо токен зберігали через JSON.stringify
  token = token.replace(/^"|"$/g, '').trim();

  try {
    // ✅ Беремо саме другий елемент масиву [1]
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const base64Url = parts[1];

    // Конвертуємо Base64Url у стандартний Base64
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    const payload = JSON.parse(jsonPayload);

    // Константи ключів, у які ASP.NET перетворює ClaimTypes
    const CLAIM_KEYS = {
      id: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
      name: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
      email: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
      role: 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
    };

    // Обробка ролей:
    // Коли в C# додається 1 Claim(ClaimTypes.Role, ...), у JSON це рядок: "role": "Admin".
    // Коли додається кілька через foreach, бібліотека автоматично робить масив: "role": ["Admin", "User"].
    const rawRoles = payload[CLAIM_KEYS.role];
    const roles = Array.isArray(rawRoles) ? rawRoles : rawRoles ? [rawRoles] : [];

    return {
      id: payload[CLAIM_KEYS.id] || null,
      login: payload[CLAIM_KEYS.name] || null,
      email: payload[CLAIM_KEYS.email] || null,
      roles, // Завжди повертає масив рядків, навіть якщо роль одна
      isExpired: payload.exp ? Date.now() >= payload.exp * 1000 : false
    };
  } catch (error) {
    console.error('Не вдалося розпарсити JWT токен:', error);
    return null;
  }
}
