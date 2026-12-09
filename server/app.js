const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const cookies = require('cookie-parser');
const { initDb, getDb } = require('./db/db');
const { addUser, getUserByLogin } = require('./db/users');
const authRouter = require('./routes/auth');
const userRouter = require('./routes/users');
const serviceRouter = require('./routes/service');
const usersServiceRouter = require('./routes/usersService');

const app = express();
const port = process.env.PORT || 3001;
app.use(express.json({ limit: '15mb' }));
app.use(cookies());

const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'capacitor://localhost', 'http://localhost', 'https://localhost'];
const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
    : defaultOrigins;
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin is not allowed by CORS'));
    },
    credentials: true
}));

const frontendDist = path.resolve(__dirname, '../frontend/dist');
const hasFrontendBuild = fs.existsSync(path.join(frontendDist, 'index.html'));
if (hasFrontendBuild) app.use(express.static(frontendDist));

app.use('/auth', authRouter);
app.use('/user', userRouter);
app.use('/service', serviceRouter);
app.use('/usersservice', usersServiceRouter);
app.get(/^\/(?!auth(?:\/|$)|user(?:\/|$)|service(?:\/|$)|usersservice(?:\/|$)).*/, (req, res, next) => {
    if (hasFrontendBuild) return res.sendFile(path.join(frontendDist, 'index.html'));
    return next();
});
app.get('/', (req, res) => res.json({ message: 'API сервера работает. Соберите frontend, чтобы открыть интерфейс.' }));

(async () => {
    try {
        await initDb();
        const db = getDb();
        
const testUsers = [
    {
        login: 'admin',
        password: 'admin',
        name: 'Админ',
        surname: 'Админов',
        roomNumber: 1,
        contact: 'admin@example.local',
        role: 'admin'
    },
    {
        login: 'worker',
        password: 'worker',
        name: 'Пётр',
        surname: 'Сотрудников',
        roomNumber: 0,
        contact: 'worker@example.local',
        role: 'worker'
    },
    {
        login: 'user',
        password: 'user',
        name: 'Иван',
        surname: 'Иванов',
        roomNumber: 101,
        contact: 'user@example.local',
        role: 'user'
    }
];

// Создаём тестовых пользователей, если их ещё нет
for (const user of testUsers) {
    const existingUser = await getUserByLogin(user.login);

    if (!existingUser) {
        await addUser(
            user.login,
            user.password,
            user.name,
            user.surname,
            user.roomNumber,
            user.contact,
            user.role
        );

        console.log(`Создан пользователь: ${user.login}`);
    } else {
        console.log(`Пользователь ${user.login} уже существует`);
    }
}

        const servicesCount = await db.get('SELECT COUNT(*) AS count FROM services');
        if (servicesCount.count === 0) {
            const samples = [
                ['Русская баня на дровах', 2500, 120],
                ['Спа-программа для лица', 4000, 60],
                ['Массаж спины', 3000, 45],
                ['Финская сауна', 1500, 90],
                ['Джакузи с шампанским', 5000, 60]
            ];
            for (const [name, price, duration] of samples) {
                await db.run('INSERT INTO services (services, price, image, duration) VALUES (?, ?, NULL, ?)', name, price, duration);
            }
        }
        app.listen(port, '0.0.0.0', () => console.log(`Сервер запущен на порту ${port}`));
    } catch (error) {
        console.error('Не удалось запустить сервер:', error);
        process.exit(1);
    }
})();
