const { getUserIdByToken } = require('../db/tokens');

module.exports = async function auth(req, res, next) {
    try {
        const token = req.cookies?.token;
        const userId = await getUserIdByToken(token);
        
        if (!userId) {
            return res.status(401).json({ message: 'Пользователь не авторизован' });
        }
        
        // Сохраняем ID пользователя в запрос, чтобы роуты могли его использовать
        req.userId = userId;
        next();
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Ошибка сервера при проверке токена' });
    }
};