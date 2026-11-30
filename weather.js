// Запуск: node weather.js [город]
// Ключ берётся из переменной OWM_API_KEY или из файла .env (OWM_API_KEY=...)
try { process.loadEnvFile(); } catch {} // .env может не быть — тогда берём ключ из окружения

const API_KEY = process.env.OWM_API_KEY;
const city = process.argv[2] || 'Moscow';

async function getWeather(city) {
  if (!API_KEY) {
    throw new Error('Не задан API-ключ. Добавьте OWM_API_KEY в файл .env');
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=ru`;
  const res = await fetch(url);

  if (res.status === 401) {
    throw new Error('Ошибка 401: API-ключ неверный или ещё не активирован/просрочен. Проверьте ключ в личном кабинете OpenWeather (новый ключ начинает работать примерно через 10 минут–2 часа после регистрации).');
  }
  if (res.status === 404) {
    throw new Error(`Город "${city}" не найден`);
  }
  if (!res.ok) {
    throw new Error(`Ошибка сервера: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

try {
  const data = await getWeather(city);
  console.log('Полный ответ API:');
  console.log(data);
  console.log(`\nПогода в городе ${data.name}: ${data.weather[0].description}`);
  console.log(`Температура: ${data.main.temp}°C (ощущается как ${data.main.feels_like}°C)`);
  console.log(`Влажность: ${data.main.humidity}%, ветер: ${data.wind.speed} м/с`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
