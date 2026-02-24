// ===== Configuration =====
const API_KEY = "6887b62ce7544e31823121107260802";
const FORECAST_URL = "https://api.weatherapi.com/v1/forecast.json";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ===== DOM Elements =====
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const forecastGrid = document.getElementById("forecastGrid");
const currentCard = document.getElementById("currentCard");
const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");
const navbar = document.getElementById("navbar");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

// Current weather elements
const locationName = document.getElementById("locationName");
const locationDate = document.getElementById("locationDate");
const currentIcon = document.getElementById("currentIcon");
const currentTemp = document.getElementById("currentTemp");
const currentCondition = document.getElementById("currentCondition");
const currentWind = document.getElementById("currentWind");
const currentHumidity = document.getElementById("currentHumidity");
const currentVisibility = document.getElementById("currentVisibility");
const currentPressure = document.getElementById("currentPressure");

// ===== Fetch Weather Data =====
async function fetchWeather(city) {
    try {
        showLoading();
        const response = await fetch(
            `${FORECAST_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&days=3`
        );
        
        if (!response.ok) {
            const errData = await response.json().catch(() => null);
            if (response.status === 400) {
                throw new Error("City not found. Please check the name and try again.");
            }
            throw new Error(errData?.error?.message || "Failed to fetch weather data.");
        }

        const data = await response.json();
        updateCurrentWeather(data);
        updateForecast(data.forecast.forecastday);
    } catch (error) {
        showToast(error.message);
        console.error("Weather fetch error:", error);
    }
}

// ===== Update Current Weather =====
function updateCurrentWeather(data) {
    const { location, current } = data;

    const now = new Date(location.localtime);
    const dayName = DAYS[now.getDay()];
    const dateStr = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

    locationName.textContent = `${location.name}, ${location.country}`;
    locationDate.textContent = `${dayName}, ${dateStr}`;
    currentIcon.src = `https:${current.condition.icon.replace("64x64", "128x128")}`;
    currentIcon.alt = current.condition.text;
    currentTemp.textContent = `${Math.round(current.temp_c)}°C`;
    currentCondition.textContent = current.condition.text;
    currentWind.textContent = `${current.wind_kph} km/h`;
    currentHumidity.textContent = `${current.humidity}%`;
    currentVisibility.textContent = `${current.vis_km} km`;
    currentPressure.textContent = `${current.pressure_mb} mb`;

    currentCard.classList.add("visible");
}

// ===== Update 3-Day Forecast =====
function updateForecast(forecastDays) {
    forecastGrid.innerHTML = "";

    forecastDays.forEach((day, index) => {
        const date = new Date(day.date + "T00:00:00");
        const dayName = DAYS[date.getDay()];
        const dateStr = `${date.getDate()} ${MONTHS[date.getMonth()]}`;

        const card = document.createElement("div");
        card.className = "forecast-card";
        card.style.animationDelay = `${index * 0.12}s`;

        card.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-date">${dateStr}</div>
            <img 
                class="forecast-icon" 
                src="https:${day.day.condition.icon.replace("64x64", "128x128")}" 
                alt="${day.day.condition.text}"
            >
            <div class="forecast-temp">
                <span class="temp-max">${Math.round(day.day.maxtemp_c)}°</span>
                <span class="temp-min">${Math.round(day.day.mintemp_c)}°</span>
            </div>
            <div class="forecast-condition">${day.day.condition.text}</div>
            <div class="forecast-details">
                <div class="forecast-detail">
                    <i class="fas fa-wind"></i>
                    <span class="fd-value">${day.day.maxwind_kph} km/h</span>
                    <span class="fd-label">Wind</span>
                </div>
                <div class="forecast-detail">
                    <i class="fas fa-droplet"></i>
                    <span class="fd-value">${day.day.avghumidity}%</span>
                    <span class="fd-label">Humidity</span>
                </div>
            </div>
        `;

        forecastGrid.appendChild(card);

        // Trigger animation
        requestAnimationFrame(() => {
            card.classList.add("animate");
        });
    });
}

// ===== Loading State =====
function showLoading() {
    forecastGrid.innerHTML = `
        <div class="forecast-card skeleton-card">
            <div class="skeleton skeleton-day"></div>
            <div class="skeleton skeleton-icon"></div>
            <div class="skeleton skeleton-temp"></div>
            <div class="skeleton skeleton-text"></div>
        </div>
        <div class="forecast-card skeleton-card">
            <div class="skeleton skeleton-day"></div>
            <div class="skeleton skeleton-icon"></div>
            <div class="skeleton skeleton-temp"></div>
            <div class="skeleton skeleton-text"></div>
        </div>
        <div class="forecast-card skeleton-card">
            <div class="skeleton skeleton-day"></div>
            <div class="skeleton skeleton-icon"></div>
            <div class="skeleton skeleton-temp"></div>
            <div class="skeleton skeleton-text"></div>
        </div>
    `;
    currentCard.classList.remove("visible");
}

// ===== Toast Notification =====
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 4000);
}

// ===== Format Date Helper =====
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

// ===== Event Listeners =====
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    } else {
        showToast("Please enter a city name.");
    }
});

cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeather(city);
        } else {
            showToast("Please enter a city name.");
        }
    }
});

// Navbar scroll effect
window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
        navbar.classList.add("scrolled");
    } else {
        navbar.classList.remove("scrolled");
    }
});

// Mobile nav toggle
navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
});

// Close mobile nav when clicking a link
navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
    });
});

// Close mobile nav when clicking outside
document.addEventListener("click", (e) => {
    if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove("open");
    }
});

// ===== Geolocation: Auto-detect user city =====
function getUserLocation() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetchWeather(`${latitude},${longitude}`);
            },
            (error) => {
                console.log("Geolocation denied or unavailable, defaulting to Cairo.");
                fetchWeather("Cairo");
            },
            { timeout: 5000 }
        );
    } else {
        fetchWeather("Cairo");
    }
}

// ===== Init =====
getUserLocation();
