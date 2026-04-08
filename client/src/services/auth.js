const USERS_KEY = 'moodlens_users';
const CURRENT_USER_KEY = 'moodlens_currentUser';

export const signup = (userData) => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const userExists = users.find(u => u.email === userData.email);
    
    if (userExists) {
        throw new Error('User already exists with this email');
    }

    const newUser = {
        ...userData,
        id: Date.now().toString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return newUser;
};

export const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        throw new Error('Invalid email or password');
    }

    const sessionUser = { id: user.id, name: user.name, email: user.email };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
    return sessionUser;
};

export const logout = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
};

export const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
};

export const isAuthenticated = () => {
    return !!localStorage.getItem(CURRENT_USER_KEY);
};
