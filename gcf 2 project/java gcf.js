
        const apiKey = "fb10b1c39ec1b49d1d2e55d41b4a1511";
        const weatherIcons = {
            "01d": "fas fa-sun",
            "01n": "fas fa-moon",
            "02d": "fas fa-cloud-sun",
            "02n": "fas fa-cloud-moon",
            "03d": "fas fa-cloud",
            "03n": "fas fa-cloud",
            "04d": "fas fa-cloud",
            "04n": "fas fa-cloud",
            "09d": "fas fa-cloud-showers-heavy",
            "09n": "fas fa-cloud-showers-heavy",
            "10d": "fas fa-cloud-sun-rain",
            "10n": "fas fa-cloud-moon-rain",
            "11d": "fas fa-bolt",
            "11n": "fas fa-bolt",
            "13d": "fas fa-snowflake",
            "13n": "fas fa-snowflake",
            "50d": "fas fa-smog",
            "50n": "fas fa-smog"
        };

        function toggleMode() {
            document.body.classList.toggle("dark");
            const icon = document.querySelector('.toggle i');
            icon.classList.toggle('fa-moon');
            icon.classList.toggle('fa-sun');
            
            if (document.body.classList.contains("dark")) {
                localStorage.setItem("theme", "dark");
            } else {
                localStorage.setItem("theme", "light");
            }
        }

        window.onload = () => {
            const saved = localStorage.getItem("theme");
            if (saved === "dark") {
                document.body.classList.add("dark");
                document.querySelector('.toggle i').classList.remove('fa-moon');
                document.querySelector('.toggle i').classList.add('fa-sun');
            }
            
            // Get user's location
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    position => {
                        const lat = position.coords.latitude;
                        const lon = position.coords.longitude;
                        getWeatherByCoords(lat, lon);
                    },
                    error => {
                        console.error("Geolocation error:", error);
                    }
                );
            }
        }

        function handleKeyPress(event) {
            if (event.key === "Enter") {
                getWeather();
            }
        }

        function getWeatherByCoords(lat, lon) {
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
            fetchWeatherData(url);
        }

        async function getWeather() {
            const city = document.getElementById("cityInput").value.trim();
            if (!city) {
                showError("Please enter a city name");
                return;
            }

            const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
            fetchWeatherData(url);
        }

        async function fetchWeatherData(url) {
            const container = document.getElementById('weatherContainer');
            const loading = document.getElementById('loading');
            const content = document.getElementById('weatherContent');
            
            container.classList.remove('show');
            content.innerHTML = '';
            loading.style.display = 'block';

            try {
                const res = await fetch(url);
                const data = await res.json();

                if (data.cod !== 200) {
                    showError(data.message || "City not found");
                    return;
                }

                displayWeather(data);
                setWeatherBackground(data.weather[0].icon);
                loading.style.display = 'none';
                container.classList.add('show');

            } catch (err) {
                showError("Network error. Please try again later.");
                loading.style.display = 'none';
            }
        }

        function displayWeather(data) {
            const content = document.getElementById('weatherContent');
            const iconCode = data.weather[0].icon;
            const iconClass = weatherIcons[iconCode] || "fas fa-cloud";
            
            content.innerHTML = `
                <div class="location-info">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${data.name}, ${data.sys.country}</span>
                </div>
                
                <div class="weather-icon">
                    <i class="${iconClass}"></i>
                </div>
                
                <div class="temperature">${Math.round(data.main.temp)}°C</div>
                <div class="description">${data.weather[0].description}</div>
                
                <div class="weather-details">
                    <div class="detail-box">
                        <i class="fas fa-tint"></i>
                        <div class="detail-label">Humidity</div>
                        <div class="detail-value">${data.main.humidity}%</div>
                    </div>
                    <div class="detail-box">
                        <i class="fas fa-wind"></i>
                        <div class="detail-label">Wind</div>
                        <div class="detail-value">${data.wind.speed} m/s</div>
                    </div>
                    <div class="detail-box">
                        <i class="fas fa-thermometer-half"></i>
                        <div class="detail-label">Feels Like</div>
                        <div class="detail-value">${Math.round(data.main.feels_like)}°C</div>
                    </div>
                    <div class="detail-box">
                        <i class="fas fa-compress-arrows-alt"></i>
                        <div class="detail-label">Pressure</div>
                        <div class="detail-value">${data.main.pressure} hPa</div>
                    </div>
                    <div class="detail-box">
                        <i class="fas fa-eye"></i>
                        <div class="detail-label">Visibility</div>
                        <div class="detail-value">${(data.visibility / 1000).toFixed(1)} km</div>
                    </div>
                    <div class="detail-box">
                        <i class="fas fa-sun"></i>
                        <div class="detail-label">UV Index</div>
                        <div class="detail-value">Low</div>
                    </div>
                </div>
            `;
        }

        function setWeatherBackground(iconCode) {
            // Remove all weather-specific classes
            document.body.classList.remove('sunny', 'cloudy', 'rainy', 'stormy', 'snowy');
            
            // Set background based on weather condition
            if (iconCode.includes('01')) { // Clear sky
                document.body.classList.add('sunny');
            } else if (iconCode.includes('02') || iconCode.includes('03') || iconCode.includes('04')) { // Clouds
                document.body.classList.add('cloudy');
            } else if (iconCode.includes('09') || iconCode.includes('10')) { // Rain
                document.body.classList.add('rainy');
            } else if (iconCode.includes('11')) { // Thunderstorm
                document.body.classList.add('stormy');
            } else if (iconCode.includes('13')) { // Snow
                document.body.classList.add('snowy');
            }
        }

        function showError(message) {
            const content = document.getElementById('weatherContent');
            content.innerHTML = `<div class="error"><i class="fas fa-exclamation-circle"></i> ${message}</div>`;
            document.getElementById('weatherContainer').classList.add('show');
        }
    