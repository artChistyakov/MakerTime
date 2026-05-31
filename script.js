const apiKey = 'edba81bce6b149f08f660221263105'; 

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const citySelect = document.getElementById('city-select');
const errorBox = document.getElementById('error-box');
const errorText = document.getElementById('error-text');
const appBg = document.getElementById('app-bg');

const cityName = document.getElementById('city-name');
const localTime = document.getElementById('local-time');
const currentTemp = document.getElementById('current-temp');
const weatherIcon = document.getElementById('weather-icon');
const weatherStatus = document.getElementById('weather-status');
const windSpeed = document.getElementById('wind-speed');
const cloudCover = document.getElementById('cloud-cover');
const humidity = document.getElementById('humidity');

const forecastContainer = document.getElementById('forecast-container');

const starsContainer = document.getElementById('stars-container');
const celestialBody = document.getElementById('celestial-body');
const cloudBack = document.getElementById('cloud-back');
const cloudFront = document.getElementById('cloud-front');

function getDayName(dateString) {
    const date = new Date(dateString);
    const days = ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П\'ятниця', 'Субота'];
    return days[date.getDay()];
}

function updateBackground(conditionCode) {
    appBg.classList.remove('bg-default', 'bg-sunny', 'bg-cloudy', 'bg-rainy');
    if (conditionCode === 1000) {
        appBg.classList.add('bg-sunny');
    } else if ([1003, 1006, 1009, 1030, 1135].includes(conditionCode)) {
        appBg.classList.add('bg-cloudy');
    } else if (conditionCode >= 1063) {
        appBg.classList.add('bg-rainy');
    } else {
        appBg.classList.add('bg-default');
    }
}


function fetchWeather(city) {
    const xhr = new XMLHttpRequest();
    
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=3&lang=uk`;

    xhr.open('GET', url);
    xhr.responseType = 'json';
    xhr.send();

    xhr.onload = function() {
        if (xhr.status === 200) {
            errorBox.classList.add('hidden');
            
            const data = xhr.response;
            
            renderCurrentWeather(data);
            
            renderForecast(data.forecast.forecastday);
            
            updateBackground(data.current.condition.code);
        } else {
            showError("Місто не знайдено. Будь ласка, перевірте правильність написання!");
        }
    };

    xhr.onerror = function() {
        showError("Помилка мережі. Перевірте підключення до Інтернету.");
    };
}

function renderCurrentWeather(data) {
    cityName.textContent = `${data.location.name}, ${data.location.country}`;
    
    const datePart = data.current.last_updated.split(' ')[0];
    const dayName = getDayName(datePart);
    const timePart = data.current.last_updated.split(' ')[1];
    localTime.textContent = `${dayName}, ${timePart}`;

    currentTemp.textContent = Math.round(data.current.temp_c);
    weatherStatus.textContent = data.current.condition.text;
    
    windSpeed.textContent = `${data.current.wind_kph} км/год`;
    cloudCover.textContent = `${data.current.cloud}%`;
    humidity.textContent = `${data.current.humidity}%`;

    const isDay = data.current.is_day; 
    const cloud = data.current.cloud; 
    const moonPhase = data.forecast.forecastday[0].astro.moon_phase; 
    celestialBody.className = 'celestial-body';

    if (isDay === 1) {
        celestialBody.classList.add('sun');
        starsContainer.classList.add('hidden'); 
    } else {
        celestialBody.classList.add('moon');
        starsContainer.classList.remove('hidden'); 

        if (moonPhase.includes('New Moon')) {
            celestialBody.classList.add('phase-new');
        } else if (moonPhase.includes('Crescent')) {
            celestialBody.classList.add('phase-crescent');
        } else if (moonPhase.includes('Quarter')) {
            celestialBody.classList.add('phase-quarter');
        } else if (moonPhase.includes('Gibbous')) {
            celestialBody.classList.add('phase-gibbous');
        } else {
            celestialBody.classList.add('phase-full'); 
        }
    }

    if (cloud < 20) {
        cloudBack.classList.remove('show-back');
        cloudFront.classList.remove('show-front');
    } else if (cloud >= 20 && cloud < 60) {
        cloudBack.classList.add('show-back');
        cloudFront.classList.remove('show-front');
    } else {
        cloudBack.classList.add('show-back');
        cloudFront.classList.add('show-front');
    }
}

function renderForecast(forecastDays) {
    forecastContainer.innerHTML = ''; 

    forecastDays.forEach((dayData, index) => {
        let dayTitle = '';
        if (index === 0) {
            dayTitle = 'Сьогодні';
        } else {
            dayTitle = getDayName(dayData.date);
        }

        const cardHTML = `
            <div class="forecast-card glass-panel">
                <h4>${dayTitle}</h4>
                <img src="https:${dayData.day.condition.icon}" alt="forecast icon"> <!-- Додали https: перед доларом -->
                <p class="forecast-desc">${dayData.day.condition.text}</p>
                <div class="forecast-temp">
                    <span class="max-temp">+${Math.round(dayData.day.maxtemp_c)}°C</span>
                    <span class="min-temp">+${Math.round(dayData.day.mintemp_c)}°C</span>
                </div>
            </div>
        `;
        
        forecastContainer.innerHTML += cardHTML;
    });
}

function showError(message) {
    errorText.textContent = message;
    errorBox.classList.remove('hidden');
}


searchForm.addEventListener('submit', function (event) {
    event.preventDefault(); 
    const query = searchInput.value.trim();
    if (query) {
        fetchWeather(query);
        searchInput.value = ''; 
        citySelect.value = '';  
    }
});

citySelect.addEventListener('change', function (event) {
    const selectedCity = event.target.value;
    if (selectedCity) {
        fetchWeather(selectedCity);
    }
});

fetchWeather('Kyiv');