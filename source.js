const form = document.querySelector('.top-banner form');
const input = form.querySelector('input');
const msg = form.querySelector('.msg');
const citiesList = document.querySelector('.ajax-section .cities');

const WEATHER_CODES = {
  0: { label: 'Clear sky', icon: '☀️' },
  1: { label: 'Mainly clear', icon: '🌤️' },
  2: { label: 'Partly cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Fog', icon: '🌫️' },
  48: { label: 'Fog', icon: '🌫️' },
  51: { label: 'Light drizzle', icon: '🌦️' },
  53: { label: 'Drizzle', icon: '🌦️' },
  55: { label: 'Heavy drizzle', icon: '🌦️' },
  61: { label: 'Light rain', icon: '🌧️' },
  63: { label: 'Rain', icon: '🌧️' },
  65: { label: 'Heavy rain', icon: '🌧️' },
  71: { label: 'Light snow', icon: '🌨️' },
  73: { label: 'Snow', icon: '🌨️' },
  75: { label: 'Heavy snow', icon: '🌨️' },
  80: { label: 'Rain showers', icon: '🌧️' },
  81: { label: 'Rain showers', icon: '🌧️' },
  82: { label: 'Violent rain showers', icon: '🌧️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm', icon: '⛈️' },
  99: { label: 'Thunderstorm', icon: '⛈️' },
};

async function getWeather(city) {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );
  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new Error(`Couldn't find "${city}"`);
  }

  const { latitude, longitude, name, country_code } = geoData.results[0];

  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=fahrenheit`
  );
  const weatherData = await weatherRes.json();
  const { temperature, weathercode } = weatherData.current_weather;

  return {
    name,
    country: country_code,
    temp: Math.round(temperature),
    condition: WEATHER_CODES[weathercode] ?? { label: 'Unknown', icon: '❓' },
  };
}

function renderCity({ name, country, temp, condition }) {
  const li = document.createElement('li');
  li.className = 'city';
  li.innerHTML = `
    <h2 class="city-name" data-name="${name}">
      <span>${name}</span>
      <sup>${country}</sup>
    </h2>
    <span class="city-temp">${temp}<sup>°F</sup></span>
    <figure>
      <div class="city-icon">${condition.icon}</div>
      <figcaption>${condition.label}</figcaption>
    </figure>
  `;
  citiesList.prepend(li);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = input.value.trim();
  if (!city) return;

  msg.textContent = 'Loading...';

  try {
    const weather = await getWeather(city);
    renderCity(weather);
    msg.textContent = '';
    input.value = '';
  } catch (err) {
    msg.textContent = err.message || 'Something went wrong.';
  }
});
