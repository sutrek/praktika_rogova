class AuthService {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Проверяем, есть ли сохраненный пользователь
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUI();
        }
    }

    register(userData) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Проверяем, нет ли уже пользователя с таким email
        const existingUser = users.find(user => user.email === userData.email);
        if (existingUser) {
            throw new Error('Пользователь с таким email уже существует');
        }

        // Добавляем нового пользователя
        users.push({
            id: Date.now(),
            ...userData,
            createdAt: new Date().toISOString()
        });

        localStorage.setItem('users', JSON.stringify(users));
        
        // Автоматически входим после регистрации
        this.login(userData.email, userData.password);
    }

    login(email, password) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            throw new Error('Неверный email или пароль');
        }

        this.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.updateUI();
        
        return user;
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateUI();
        
        // Очищаем корзину при выходе
        cartService.clearCart();
        
        // Перенаправляем на главную страницу
        window.location.href = 'index.html';
    }

    updateUI() {
        const authElements = document.querySelectorAll('.auth-element');
        const userElements = document.querySelectorAll('.user-element');
        const userNames = document.querySelectorAll('.user-name');

        if (this.currentUser) {
            authElements.forEach(el => el.style.display = 'none');
            userElements.forEach(el => el.style.display = 'flex');
            userNames.forEach(el => el.textContent = this.currentUser.name);
        } else {
            authElements.forEach(el => el.style.display = 'block');
            userElements.forEach(el => el.style.display = 'none');
        }
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }
}

const authService = new AuthService();