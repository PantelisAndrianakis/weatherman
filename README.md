# WeatherMan

WeatherMan is a static weather dashboard with an illustrated forecast, a weather presenter and an orange tabby that reacts to the selected conditions.

## Features

- Search for a city or use your device location. WeatherMan remembers the last place you loaded.
- Check current conditions, browse the 30-day strip or jump to a date. Select a day to see its high and low, feels-like high, average humidity, maximum wind, total precipitation and hourly outlook. Forecast days also show rain chance.
- See estimated local sunrise and sunset for the selected date. On Today, the daylight arc shows the sun’s progress during daylight.
- Choose a language from Google Translate’s website language list. WeatherMan follows your browser preference by default and remembers manual selections. English and Greek are available when the Google widget cannot load.
- The layout adapts to phones, tablets and desktops. It follows your light or dark theme and respects reduced-motion settings when switching artwork.

## Forecast and historical estimates

Open-Meteo supplies current conditions, forecasts and historical data. For the first 16 days, each daily icon shows the most severe condition in the main forecast. The hourly cards show the condition at each hour. [Open-Meteo](https://open-meteo.com/)

For the first seven days, including today, WeatherMan compares the main forecast with ECMWF for any location. If ECMWF predicts rain during an hour that the main forecast keeps dry, a note above the hourly cards shows the first time the models disagree that day. The daily icon follows the main forecast.

Dashed cards mark historical estimates. Days 17 to 30 follow the historical period that best matches the forecast’s final week. Dates farther ahead use the same calendar day from an earlier year.

## Screenshots

The screenshots show sample weather data.

![Desktop dashboard with the presenter, tabby and daylight arc](images/readme-desktop.webp)

![Phone layout with weather details and forecast cards](images/readme-phone.webp)
