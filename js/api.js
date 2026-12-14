async function getWeather(latitude, longitude) {
    const params = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: "temperature_2m,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min",
        timezone: "auto",
        forecast_days: 7
    });

    const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params}`
    );

    if (!response.ok) {
        throw new Error("Не удалось получить прогноз погоды");
    }

    return await response.json();
}

async function searchCities(query) {
    const name = query.trim();

    if (name.length < 2) {
        return [];
    }

    const params = new URLSearchParams({
        name: name,
        count: 10,
        language: "ru",
        format: "json"
    });

    const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?${params}`
    );

    if (!response.ok) {
        throw new Error("Не удалось выполнить поиск городов");
    }

    const data = await response.json();

    return data.results ?? [];
}
