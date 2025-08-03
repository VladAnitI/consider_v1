const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

// Конфигурация
const TOKEN = 'YOUR_TELEGRAM_BOT_TOKEN';
const bot = new TelegramBot(TOKEN, {polling: true});

// Данные в памяти (вместо БД)
const userData = new Map();
const quotes = [
  "Код — как поэзия. Он должен быть красивым.",
  "Программирование — это искусство создавать миры внутри компьютера.",
  "Один баг — и ты на темной стороне.",
  "Лучший способ предсказать будущее — создать его.",
  "Прежде чем удалить рабочий код, посмотри на него дважды."
];

// Функция генерации случайного числа
const getRandom = (max) => Math.floor(Math.random() * max);

// Обработчики команд
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const name = msg.from.first_name;
  
  bot.sendMessage(chatId, `Привет ${name}! Я креативный бот без БД! 😊`, {
    reply_markup: {
      keyboard: [
        ["🎲 Случайное число", "🐱 Случайный котик"],
        ["💬 Мудрая цитата", "🎯 Угадай число"]
      ],
      resize_keyboard: true
    }
  });
});

// Обработчик кнопки "Случайное число"
bot.onText(/🎲 Случайное число/, (msg) => {
  const chatId = msg.chat.id;
  const randomNum = getRandom(100) + 1;
  bot.sendMessage(chatId, `Твое число: <b>${randomNum}</b>`, {parse_mode: 'HTML'});
});

// Обработчик кнопки "Мудрая цитата"
bot.onText(/💬 Мудрая цитата/, (msg) => {
  const chatId = msg.chat.id;
  const quote = quotes[getRandom(quotes.length)];
  bot.sendMessage(chatId, `📜 Цитата дня:\n\n"${quote}"`);
});

// Обработчик кнопки "Случайный котик"
bot.onText(/🐱 Случайный котик/, async (msg) => {
  const chatId = msg.chat.id;
  try {
    const response = await axios.get('https://api.thecatapi.com/v1/images/search');
    bot.sendPhoto(chatId, response.data[0].url);
  } catch (error) {
    bot.sendMessage(chatId, 'Котики сбежали! Попробуй позже 😿');
  }
});

// Игра "Угадай число"
bot.onText(/🎯 Угадай число/, (msg) => {
  const chatId = msg.chat.id;
  const secretNumber = getRandom(100) + 1;
  userData.set(chatId, {gameActive: true, secretNumber});
  
  bot.sendMessage(chatId, 'Я загадал число от 1 до 100! Попробуй угадать:', {
    reply_markup: {remove_keyboard: true}
  });
});

// Обработчик числовых ответов для игры
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  if (!userData.has(chatId) || !userData.get(chatId).gameActive) return;
  
  const guess = parseInt(msg.text);
  if (isNaN(guess)) return;
  
  const {secretNumber} = userData.get(chatId);
  if (guess === secretNumber) {
    bot.sendMessage(chatId, `🎉 Правильно! Это было число ${secretNumber}!`);
    userData.delete(chatId);
  } else {
    const hint = guess > secretNumber ? 'Меньше' : 'Больше';
    bot.sendMessage(chatId, `Не угадал! Подсказка: нужно число ${hint}`);
  }
});

console.log('Бот запущен!');