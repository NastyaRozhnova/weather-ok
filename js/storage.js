const STORAGE_KEY = "weather-ok-state";

function saveState(locations, activeLocation) {
    const state = {
        locations: locations,
        activeId: activeLocation?.id ?? null
    };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
        console.warn("Не удалось сохранить состояние", error);
    }
}

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return null;
        }

        const state = JSON.parse(saved);

        if (!Array.isArray(state?.locations)) {
            return null;
        }

        return state;
    } catch {
        return null;
    }
}
