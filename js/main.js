function createElement(tag, className, text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;

    return element;
}

function createWeatherCard(data, index) {
    const daily = data.daily;
    const isToday = index === 0;

    const code = isToday
        ? data.current.weather_code
        : daily.weather_code[index];

    const weather = weatherCodes[code] ?? {
        description: "Нет данных",
        type: "cloudy"
    };

    const temperature = isToday
        ? data.current.temperature_2m
        : daily.temperature_2m_max[index];

    const date = new Date(daily.time[index] + "T12:00:00");

    const card = createElement("article", "weather-card");

    const dateElement = createElement(
        "p",
        "weather-date",
        date.toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long"
        })
    );

    const day = createElement(
        "h3",
        "weather-day",
        isToday ? "Сегодня" : date.toLocaleDateString("ru-RU", {
            weekday: "long"
        })
    );

    const visual = createElement(
        "div",
        `weather-visual ${weather.type}`
    );

    const circle = createElement("div", "weather-circle");

    const temp = createElement(
        "span",
        "weather-temperature",
        `${Math.round(temperature)}°`
    );

    visual.append(circle, temp);

    const temperatureLabel = createElement(
        "p",
        "weather-date",
        isToday ? "Сейчас" : "Максимум за день"
    );

    const description = createElement(
        "p",
        "weather-description",
        weather.description
    );

    const details = createElement("div", "weather-details");

    const max = createElement(
        "span",
        "weather-max",
        `Макс. ${Math.round(daily.temperature_2m_max[index])}°`
    );

    const min = createElement(
        "span",
        "weather-min",
        `Мин. ${Math.round(daily.temperature_2m_min[index])}°`
    );

    details.append(max, min);

    card.append(dateElement, day, visual, temperatureLabel, description, details);

    return card;
}

function renderForecast(data) {
    const forecast = document.getElementById("forecast");

    forecast.replaceChildren();

    data.daily.time.forEach((date, index) => {
        const card = createWeatherCard(data, index);

        forecast.append(card);
    });
}

function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Геолокация недоступна"));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => resolve(position.coords),
            reject,
            { timeout: 10000 }
        );
    });
}

function setStatus(message = "", type = "") {
    const status = document.getElementById("status-message");

    status.textContent = message;
    status.className = type;
}

function openCityDialog() {
    const dialog = document.getElementById("city-dialog");

    if (dialog.open) {
        return;
    }

    document.getElementById("city-form").reset();
    document.getElementById("city-error").textContent = "";
    document.getElementById("city-suggestions").replaceChildren();

    dialog.showModal();
}

function closeCityDialog() {
    document.getElementById("city-dialog").close();
}

async function initializeWeather() {
    setStatus("Определяем местоположение...", "loading");

    let coords;

    try {
        coords = await getCurrentLocation();
    } catch {
        setStatus("Укажите город вручную", "error");
        openCityDialog();
        return;
    }

    try {
        setStatus("Загружаем прогноз...", "loading");

        const data = await getWeather(
            coords.latitude,
            coords.longitude
        );

        renderForecast(data);

        setStatus();
    } catch {
        setStatus("Не удалось загрузить прогноз погоды", "error");
    }
}

document.getElementById("add-city-button")
    .addEventListener("click", openCityDialog);

document.getElementById("cancel-button")
    .addEventListener("click", closeCityDialog);

document.getElementById("city-form")
    .addEventListener("submit", event => {
        event.preventDefault();
    });

initializeWeather();
