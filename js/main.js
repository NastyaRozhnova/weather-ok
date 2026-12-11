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
