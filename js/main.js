let selectedCity = null;
let citySearchTimer;
let citySearchId = 0;
const locations = [];
let activeLocation = null;
let weatherRequestId = 0;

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

function scrollForecast(direction) {
    const forecast = document.getElementById("forecast");
    const card = forecast.querySelector(".weather-card");

    if (!card) {
        return;
    }

    const gap = parseFloat(
        getComputedStyle(forecast).columnGap
    );

    const distance = card.getBoundingClientRect().width + gap;

    forecast.scrollBy({
        left: distance * direction,
        behavior: "smooth"
    });
}

function updateForecastControls() {
    const forecast = document.getElementById("forecast");

    document.getElementById("prev-day").disabled =
        forecast.scrollLeft <= 1;

    document.getElementById("next-day").disabled =
        forecast.scrollLeft + forecast.clientWidth >=
        forecast.scrollWidth - 1;
}

function renderForecast(data) {
    const forecast = document.getElementById("forecast");

    forecast.replaceChildren();

    data.daily.time.forEach((_, index) => {
        const card = createWeatherCard(data, index);

        forecast.append(card);
    });

    forecast.scrollLeft = 0;
    updateForecastControls();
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

    selectedCity = null;
    clearTimeout(citySearchTimer);
    citySearchId++;

    dialog.showModal();
}

function closeCityDialog() {
    document.getElementById("city-dialog").close();
}

function renderCitySuggestions(cities) {
    const suggestions = document.getElementById("city-suggestions");
    const input = document.getElementById("city-input");

    suggestions.replaceChildren();

    cities.forEach(city => {
        const label = [...new Set([
            city.name,
            city.admin1,
            city.country
        ].filter(Boolean))].join(", ");

        const button = createElement(
            "button",
            "city-suggestion",
            label
        );

        button.type = "button";

        button.addEventListener("click", () => {
            selectedCity = city;
            input.value = label;
            suggestions.replaceChildren();
        });

        suggestions.append(button);
    });
}

function handleCityInput(event) {
    const query = event.target.value.trim();
    const suggestions = document.getElementById("city-suggestions");
    const error = document.getElementById("city-error");
    const dialog = document.getElementById("city-dialog");

    selectedCity = null;
    suggestions.replaceChildren();
    error.textContent = "";

    clearTimeout(citySearchTimer);

    const searchId = ++citySearchId;

    if (query.length < 2) {
        return;
    }

    citySearchTimer = setTimeout(async () => {
        if (!dialog.open) {
            return;
        }

        try {
            const cities = await searchCities(query);

            if (searchId !== citySearchId || !dialog.open) {
                return;
            }

            if (cities.length === 0) {
                error.textContent = "Город не найден";
                return;
            }

            renderCitySuggestions(cities);
        } catch {
            if (searchId === citySearchId && dialog.open) {
                error.textContent = "Не удалось выполнить поиск";
            }
        }
    }, 350);
}

function renderLocationList() {
    const list = document.getElementById("city-list");

    list.replaceChildren();

    locations.forEach(location => {
        const item = createElement("div", "city-item");

        const button = createElement(
            "button",
            "city-button",
            location.name
        );

        button.type = "button";

        if (activeLocation?.id === location.id) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            loadLocation(location);
        });

        const removeButton = createElement(
            "button",
            "city-remove",
            "×"
        );

        removeButton.type = "button";
        removeButton.setAttribute(
            "aria-label",
            `Удалить ${location.name}`
        );

        removeButton.addEventListener("click", () => {
            removeLocation(location.id);
        });

        item.append(button, removeButton);
        list.append(item);
    });
}

function removeLocation(id) {
    const index = locations.findIndex(location => location.id === id);

    if (index === -1) {
        return;
    }

    locations.splice(index, 1);

    if (activeLocation?.id === id) {
        if (locations.length > 0) {
            loadLocation(locations[0]);
        } else {
            activeLocation = null;
            weatherRequestId++;

            document.getElementById("forecast").replaceChildren();
            updateForecastControls();
            document.getElementById("location-title").textContent =
                "Выберите город";

            setStatus("Добавьте город для получения прогноза");
            renderLocationList();
        }
    } else {
        renderLocationList();
    }

    saveState(locations, activeLocation);
    updateForecastControls();
}

async function loadLocation(location) {
    activeLocation = location;
    renderLocationList();
    saveState(locations, activeLocation);

    const requestId = ++weatherRequestId;

    document.getElementById("location-title").textContent = location.name;
    document.getElementById("forecast").replaceChildren();

    setStatus("Загружаем прогноз...", "loading");

    try {
        const data = await getWeather(
            location.latitude,
            location.longitude
        );

        if (requestId !== weatherRequestId) {
            return;
        }

        renderForecast(data);
        setStatus();
    } catch {
        if (requestId === weatherRequestId) {
            setStatus("Не удалось загрузить прогноз погоды", "error");
        }
    }

    updateForecastControls();
}

async function initializeWeather() {
    const savedState = loadState();

    if (savedState) {
        locations.push(...savedState.locations);

        if (locations.length > 0) {
            const location = locations.find(
                city => city.id === savedState.activeId
            ) ?? locations[0];

            await loadLocation(location);
        } else {
            document.getElementById("location-title").textContent =
                "Выберите город";

            setStatus("Добавьте город для получения прогноза");
            openCityDialog();
        }

        return;
    }

    setStatus("Определяем местоположение...", "loading");

    const initialRequestId = weatherRequestId;
    let coords;

    try {
        coords = await getCurrentLocation();
    } catch {
        if (initialRequestId === weatherRequestId) {
            setStatus("Укажите город вручную", "error");
            openCityDialog();
        }

        return;
    }

    if (initialRequestId !== weatherRequestId) {
        return;
    }

    const location = {
        id: "current-location",
        name: "Текущее местоположение",
        latitude: coords.latitude,
        longitude: coords.longitude
    };

    locations.push(location);

    await loadLocation(location);
}

document.getElementById("add-city-button")
    .addEventListener("click", openCityDialog);

document.getElementById("cancel-button")
    .addEventListener("click", closeCityDialog);

document.getElementById("city-form")
    .addEventListener("submit", event => {
        event.preventDefault();

        const error = document.getElementById("city-error");

        if (!selectedCity) {
            error.textContent = "Выберите город из списка";
            return;
        }

        const location = {
            id: String(selectedCity.id),
            name: [...new Set([
                selectedCity.name,
                selectedCity.admin1,
                selectedCity.country
            ].filter(Boolean))].join(", "),
            latitude: selectedCity.latitude,
            longitude: selectedCity.longitude
        };

        if (locations.some(city => city.id === location.id)) {
            error.textContent = "Этот город уже добавлен";
            return;
        }

        locations.push(location);

        closeCityDialog();
        loadLocation(location);
    });

document.getElementById("city-input")
    .addEventListener("input", handleCityInput);

document.getElementById("refresh-button")
    .addEventListener("click", () => {
        if (activeLocation) {
            loadLocation(activeLocation);
        } else {
            openCityDialog();
        }
    });

document.getElementById("prev-day")
    .addEventListener("click", () => scrollForecast(-1));

document.getElementById("next-day")
    .addEventListener("click", () => scrollForecast(1));

document.getElementById("forecast")
    .addEventListener("scroll", updateForecastControls);

window.addEventListener("resize", updateForecastControls);

initializeWeather();
