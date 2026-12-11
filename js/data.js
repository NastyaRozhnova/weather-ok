const weatherCodes = {
    0: { description: "Ясно", type: "sunny" },
    1: { description: "Преимущественно ясно", type: "sunny" },
    2: { description: "Переменная облачность", type: "cloudy" },
    3: { description: "Пасмурно", type: "cloudy" },

    45: { description: "Туман", type: "cloudy" },
    48: { description: "Изморозь", type: "cloudy" },

    51: { description: "Лёгкая морось", type: "rainy" },
    53: { description: "Морось", type: "rainy" },
    55: { description: "Сильная морось", type: "rainy" },
    56: { description: "Ледяная морось", type: "rainy" },
    57: { description: "Сильная ледяная морось", type: "rainy" },

    61: { description: "Небольшой дождь", type: "rainy" },
    63: { description: "Дождь", type: "rainy" },
    65: { description: "Сильный дождь", type: "rainy" },
    66: { description: "Ледяной дождь", type: "rainy" },
    67: { description: "Сильный ледяной дождь", type: "rainy" },

    71: { description: "Небольшой снег", type: "snowy" },
    73: { description: "Снег", type: "snowy" },
    75: { description: "Сильный снег", type: "snowy" },
    77: { description: "Снежные зёрна", type: "snowy" },

    80: { description: "Небольшой ливень", type: "rainy" },
    81: { description: "Ливень", type: "rainy" },
    82: { description: "Сильный ливень", type: "rainy" },
    85: { description: "Снежный заряд", type: "snowy" },
    86: { description: "Сильный снежный заряд", type: "snowy" },

    95: { description: "Гроза", type: "stormy" },
    96: { description: "Гроза с градом", type: "stormy" },
    97: { description: "Сильная гроза", type: "stormy" },
    99: { description: "Гроза с сильным градом", type: "stormy" }
};
