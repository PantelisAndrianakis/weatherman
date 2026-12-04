const FORECAST_DAYS = 16; // Open-Meteo forecast maximum
const MODEL_COMPARISON_DAYS = 7;
const STRIP_DAYS = 30; // days past the forecast come from last year
const MATCH_DAYS = 7; // last forecast days compared against last year
const MATCH_WINDOW = 30; // search this many days either side of the same dates last year
const SAVE_KEY = 'weatherman_place';
const ARCHIVE_DELAY_DAYS = 6; // archive API lags real time by about 5 days
const MINUTES_PER_DAY = 1440;
const MILLISECONDS_PER_MINUTE = 60000;
const LOCATION_PERMISSION_DENIED = 1;
const LOCATION_TIMEOUT = 3;
const DAILY_WEATHER_FIELDS = 'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,relative_humidity_2m_mean,wind_speed_10m_max,precipitation_sum';
const WMO =
{
	0: ['Clear', '☀️', 'clear'], 1: ['Mainly clear', '🌤️', 'partly-cloudy'], 2: ['Partly cloudy', '⛅', 'partly-cloudy'], 3: ['Overcast', '☁️', 'cloudy'],
	45: ['Fog', '🌫️', 'fog'], 48: ['Rime fog', '🌫️', 'fog'],
	51: ['Light drizzle', '🌦️', 'rain'], 53: ['Drizzle', '🌦️', 'rain'], 55: ['Heavy drizzle', '🌧️', 'rain'], 56: ['Freezing drizzle', '🌧️', 'rain'], 57: ['Freezing drizzle', '🌧️', 'rain'],
	61: ['Light rain', '🌦️', 'rain'], 63: ['Rain', '🌧️', 'rain'], 65: ['Heavy rain', '🌧️', 'rain'], 66: ['Freezing rain', '🌧️', 'rain'], 67: ['Freezing rain', '🌧️', 'rain'],
	71: ['Light snow', '🌨️', 'snow'], 73: ['Snow', '🌨️', 'snow'], 75: ['Heavy snow', '❄️', 'snow'], 77: ['Snow grains', '🌨️', 'snow'],
	80: ['Light showers', '🌦️', 'rain'], 81: ['Showers', '🌧️', 'rain'], 82: ['Violent showers', '⛈️', 'rain'], 85: ['Snow showers', '🌨️', 'snow'], 86: ['Heavy snow showers', '❄️', 'snow'],
	95: ['Thunderstorm', '⛈️', 'storm'], 96: ['Thunderstorm with hail', '⛈️', 'storm'], 99: ['Thunderstorm with hail', '⛈️', 'storm']
};

const $ = (id) => document.getElementById(id);
let place = null; // { lat, lon, today, forecast }
let showToken = 0;
let stripToken = 0;
let locationToken = 0;
let statusMessage = 'Finding your location...';
let statusDetails = [];

function wmo(code)
{
	return WMO[code] || ['Unknown', '❔', 'unknown'];
}

function addDays(iso, n)
{
	const d = new Date(iso + 'T00:00:00Z');
	d.setUTCDate(d.getUTCDate() + n);
	return d.toISOString().slice(0, 10);
}

// Same calendar day, stepped back a year at a time until the archive has it. Feb 29 falls back to Feb 28.
function pastSameDay(iso, today)
{
	const newest = addDays(today, -ARCHIVE_DELAY_DAYS);
	let year = Number(iso.slice(0, 4));
	let md = iso.slice(5);
	if (md === '02-29')
	{
		md = '02-28';
	}
	let past = iso;
	do
	{
		year--;
		past = year + '-' + md;
	}
	while (past > newest);
	return past;
}

// Analog forecast: slides the forecast's last MATCH_DAYS days over last year's daily data and returns
// the index in past of the day that best matches the last forecast day, or -1. Days after it become the prediction.
// ponytail: squared error on highs, lows and capped rain; add humidity, wind or pressure if matches look off
function findAnalog(forecast, past)
{
	const last = forecast.time.length - 1;
	const ahead = STRIP_DAYS - FORECAST_DAYS;
	let best = -1;
	let bestScore = Infinity;
	for (let e = MATCH_DAYS - 1; e + ahead < past.time.length; e++)
	{
		let score = 0;
		for (let k = 0; k < MATCH_DAYS; k++)
		{
			const f = last - k;
			const p = e - k;
			const dMax = forecast.temperature_2m_max[f] - past.temperature_2m_max[p];
			const dMin = forecast.temperature_2m_min[f] - past.temperature_2m_min[p];
			const dRain = Math.min(forecast.precipitation_sum[f], 10) - Math.min(past.precipitation_sum[p], 10);
			score += dMax * dMax + dMin * dMin + 0.5 * dRain * dRain;
		}
		if (score < bestScore)
		{
			bestScore = score;
			best = e;
		}
	}
	return best;
}

function formatDay(iso, opts)
{
	return new Date(iso + 'T12:00:00Z').toLocaleDateString(pageLanguage, Object.assign({ timeZone: 'UTC' }, opts));
}

function formatDailyReading(value, unit, decimals = 0)
{
	return Number.isFinite(value) ? value.toLocaleString(pageLanguage, { maximumFractionDigits: decimals, useGrouping: false }) + unit : '—';
}

function el(tag, cls, text)
{
	const node = document.createElement(tag);
	if (cls)
	{
		node.className = cls;
	}
	if (text !== undefined)
	{
		node.textContent = text;
	}
	return node;
}

function status(message, isError, ...details)
{
	statusMessage = message;
	statusDetails = details;
	$('status').textContent = tr(message, ...details);
	$('status').className = isError ? 'error' : 'muted';
}

async function getJson(url)
{
	const res = await fetch(url);
	if (!res.ok)
	{
		throw new Error(tr('Weather service returned HTTP {0}', res.status));
	}
	return res.json();
}

async function load(lat, lon, name, localizedId)
{
	const request = locationToken;
	status('Loading weather...');
	try
	{
		const forecastUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&timezone=auto';
		const url = forecastUrl + '&forecast_days=' + FORECAST_DAYS
			+ '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation,weather_code'
			+ '&hourly=temperature_2m,weather_code,precipitation_probability'
			+ '&daily=' + DAILY_WEATHER_FIELDS + ',precipitation_probability_max';
		const data = await getJson(url);
		if (request !== locationToken)
		{
			return;
		}
		let displayName = name;
		try
		{
			if (!localizedId && name && /\p{Script=Greek}/u.test(name))
			{
				const savedCity = name.split(',')[0];
				const lookup = await getJson('https://geocoding-api.open-meteo.com/v1/search?count=10&language=el&name=' + encodeURIComponent(savedCity));
				for (const match of lookup.results ?? [])
				{
					if (match.latitude === lat && match.longitude === lon)
					{
						localizedId = match.id;
						break;
					}
				}
			}
			if (localizedId && request === locationToken)
			{
				const english = await getJson('https://geocoding-api.open-meteo.com/v1/get?language=en&id=' + localizedId);
				if (english.name)
				{
					displayName = english.name + (english.country ? ', ' + english.country : '');
				}
			}
		}
		catch (err)
		{
			// The original place name remains available if the English lookup fails.
		}
		if (request !== locationToken)
		{
			return;
		}
		showToken++;
		stripToken++;
		place = { lat: lat, lon: lon, name: displayName, today: data.current.time.slice(0, 10), forecast: data, summaries: new Map() };
		place.possibleRain = getJson(forecastUrl + '&forecast_days=' + MODEL_COMPARISON_DAYS + '&models=ecmwf_ifs&hourly=weather_code').then(comparison =>
		{
			const primaryCodes = new Map();
			const currentHour = data.current.time.slice(0, 13);
			for (let i = 0; i < data.hourly.time.length; i++)
			{
				primaryCodes.set(data.hourly.time[i], data.hourly.weather_code[i]);
			}
			const possibleRain = new Map();
			for (let i = 0; i < comparison.hourly.time.length; i++)
			{
				const time = comparison.hourly.time[i];
				if (time.slice(0, 13) < currentHour || WMO[comparison.hourly.weather_code[i]]?.[2] !== 'rain')
				{
					continue;
				}
				const primaryCode = primaryCodes.get(time);
				if (Number.isInteger(primaryCode) && ((primaryCode >= 0 && primaryCode <= 3) || primaryCode === 45 || primaryCode === 48))
				{
					const day = time.slice(0, 10);
					if (!possibleRain.has(day))
					{
						possibleRain.set(day, time.slice(11, 16));
					}
				}
			}
			return possibleRain;
		}).catch(() => null);
		try
		{
			const savedPlace = JSON.stringify({ lat: lat, lon: lon, name: displayName });
			if (location.protocol === 'file:')
			{
				localStorage.setItem(SAVE_KEY, savedPlace);
			}
			else
			{
				document.cookie = SAVE_KEY + '=' + encodeURIComponent(savedPlace)
					+ '; max-age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
			}
		}
		catch (err)
		{
			// Forecasts remain available when the browser blocks storage.
		}
		$('place').textContent = displayName ?? tr('Your location ({0}, {1})', lat, lon);
		renderCurrent(data.current, data.current_units);
		renderDaylight(place.today);
		place.analog = {}; // strip date -> index in place.past it is predicted from
		const pastStart = addDays(pastSameDay(addDays(place.today, FORECAST_DAYS - MATCH_DAYS), place.today), -MATCH_WINDOW);
		const pastEnd = addDays(pastSameDay(addDays(place.today, STRIP_DAYS - 1), place.today), MATCH_WINDOW);
		try
		{
			const archive = await getJson('https://archive-api.open-meteo.com/v1/archive?latitude=' + lat + '&longitude=' + lon
				+ '&timezone=auto&start_date=' + pastStart + '&end_date=' + pastEnd
				+ '&daily=' + DAILY_WEATHER_FIELDS);
			if (request !== locationToken)
			{
				return;
			}
			place.past = archive.daily;
			const best = findAnalog(data.daily, place.past);
			if (best >= 0)
			{
				place.matchStart = place.past.time[best - MATCH_DAYS + 1];
				place.matchEnd = place.past.time[best];
				for (let n = FORECAST_DAYS; n < STRIP_DAYS; n++)
				{
					place.analog[addDays(place.today, n)] = best + n - (FORECAST_DAYS - 1);
				}
			}
		}
		catch (err)
		{
			// ponytail: strip falls back to the 16 forecast days when the archive is down
		}
		if (request !== locationToken)
		{
			return;
		}
		await renderDays(place.today);
		if (request !== locationToken)
		{
			return;
		}
		$('picker').min = place.today;
		status('');
		await showDay(place.today);
	}
	catch (err)
	{
		if (request === locationToken)
		{
			status('Could not load weather: {0}', true, err.message);
		}
	}
}

function renderCurrent(c, units)
{
	$('weather-label').textContent = tr('Current weather');
	const rows =
	[
		['Feels like', Math.round(c.apparent_temperature) + '°'],
		['Humidity', c.relative_humidity_2m + '%'],
		['Wind', Math.round(c.wind_speed_10m) + ' ' + units.wind_speed_10m],
		['Precipitation', c.precipitation + ' ' + units.precipitation],
		['Local time', c.time.slice(11)]
	];
	renderWeather(c.weather_code, Math.round(c.temperature_2m) + '°', '', rows);
}

function renderDaylight(iso)
{
	const panel = $('daylight');
	const timeZone = place.forecast.timezone;
	const midnight = Date.parse(iso + 'T00:00:00Z');
	if (!timeZone || !Number.isFinite(midnight))
	{
		panel.hidden = true;
		return;
	}
	const year = iso.slice(0, 4);
	const yearStart = Date.parse(year + '-01-01T00:00:00Z');
	const yearEnd = Date.parse(year + '-12-31T00:00:00Z');
	const dayLength = MINUTES_PER_DAY * MILLISECONDS_PER_MINUTE;
	const daysInYear = (yearEnd - yearStart) / dayLength + 1;
	const radians = Math.PI / 180;

	// NOAA's solar position equations use the fractional year at noon and an apparent horizon of 90.833 degrees.
	const yearAngle = 2 * Math.PI * (midnight - yearStart) / (dayLength * daysInYear);
	const equationOfTime = 229.18 * (0.000075 + 0.001868 * Math.cos(yearAngle) - 0.032077 * Math.sin(yearAngle) - 0.014615 * Math.cos(2 * yearAngle) - 0.040849 * Math.sin(2 * yearAngle));
	const declination = 0.006918 - 0.399912 * Math.cos(yearAngle) + 0.070257 * Math.sin(yearAngle) - 0.006758 * Math.cos(2 * yearAngle) + 0.000907 * Math.sin(2 * yearAngle) - 0.002697 * Math.cos(3 * yearAngle) + 0.00148 * Math.sin(3 * yearAngle);
	const latitude = Number(place.lat) * radians;
	const horizon = (Math.cos(90.833 * radians) - Math.sin(latitude) * Math.sin(declination)) / (Math.cos(latitude) * Math.cos(declination));
	const polarDay = Math.abs(horizon) >= 1;
	$('daylight-track').hidden = polarDay;
	$('daylight-times').hidden = polarDay;
	const note = $('daylight-note');
	note.hidden = !polarDay;
	panel.hidden = false;
	if (polarDay)
	{
		note.textContent = tr(horizon < 0 ? 'The sun stays above the horizon.' : 'The sun stays below the horizon.');
		return;
	}

	const noon = MINUTES_PER_DAY / 2 - 4 * Number(place.lon) - equationOfTime;
	const offset = (place.forecast.utc_offset_seconds ?? 0) / 60;
	// At the date line, solar noon can fall on a different UTC date than the selected local date.
	const localDateNoon = noon - MINUTES_PER_DAY * Math.floor((noon + offset) / MINUTES_PER_DAY);
	const halfDaylight = 4 * Math.acos(horizon) / radians;
	const sunrise = midnight + Math.round(localDateNoon - halfDaylight) * MILLISECONDS_PER_MINUTE;
	const sunset = midnight + Math.round(localDateNoon + halfDaylight) * MILLISECONDS_PER_MINUTE;
	const formatter = new Intl.DateTimeFormat(pageLanguage, { timeZone: timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
	for (const [id, timestamp] of [['sunrise', sunrise], ['sunset', sunset]])
	{
		const time = $(id);
		time.dateTime = new Date(timestamp).toISOString();
		time.textContent = formatter.format(timestamp);
	}

	const sun = $('daylight-sun');
	const progress = (Date.now() - sunrise) / (sunset - sunrise);
	sun.hidden = iso !== place.today || progress < 0 || progress > 1;
	if (!sun.hidden)
	{
		const angle = Math.PI * progress;
		sun.style.left = (1 - Math.cos(angle)) * 50 + '%';
		sun.style.bottom = Math.sin(angle) * 100 + '%';
	}
}

function renderWeather(code, reading, prefix, rows)
{
	const [label, icon, weather] = wmo(code);
	const box = $('current');
	let artwork = box.querySelector('.weather-art');
	if (!artwork)
	{
		artwork = el('div', 'weather-art');
		artwork.setAttribute('aria-hidden', 'true');
		artwork.append(el('div', 'weather-mascot'), el('div', 'icon'));
	}
	artwork.lastElementChild.textContent = icon;
	const main = el('div', 'weather-reading');
	main.append(el('div', 'temp', reading), el('div', null, prefix + tr(label)));
	box.replaceChildren(main, artwork);
	if (rows.length > 0)
	{
		const dl = el('dl');
		for (const [key, value] of rows)
		{
			dl.append(el('dt', 'muted', tr(key)), el('dd', null, value));
		}
		box.append(dl);
	}
	$('now-card').hidden = false;
	const layout = $('weather-layout');
	if (layout.dataset.weather === weather)
	{
		return;
	}

	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const animate = layout.dataset.weather !== undefined && !reducedMotion.matches && typeof layout.animate === 'function';
	const snapshots = [];
	for (const art of layout.querySelectorAll('.sky, .weather-mascot, .weather-mascot-wide, .weather-cat'))
	{
		if (animate && art.clientWidth > 0)
		{
			let visible = art;
			if (art.classList.contains('weather-art-crossfading'))
			{
				const incoming = art.lastElementChild;
				visible = Number(getComputedStyle(incoming).opacity) >= .5 ? incoming : art.firstElementChild;
			}
			snapshots.push({ art: art, background: getComputedStyle(visible).background, height: visible.getBoundingClientRect().height });
		}
		art.replaceChildren();
		art.classList.remove('weather-art-crossfading');
	}
	layout.dataset.weather = weather;
	const artworkLoads = [];
	const incomingLayers = [];
	for (const snapshot of snapshots)
	{
		const art = snapshot.art;
		const style = getComputedStyle(art);
		const background = style.background;
		if (background === snapshot.background && Math.abs(art.getBoundingClientRect().height - snapshot.height) < 1)
		{
			continue;
		}
		// Keep the previous artwork visible until the incoming image can be drawn.
		const url = style.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
		if (url)
		{
			const image = new Image();
			image.src = url;
			artworkLoads.push(image.decode());
		}
		const outgoing = el('div', 'weather-art-layer');
		outgoing.style.background = snapshot.background;
		if (!art.classList.contains('sky'))
		{
			outgoing.style.height = snapshot.height + 'px';
		}
		const incoming = el('div', 'weather-art-layer');
		incoming.style.background = background;
		incoming.style.opacity = '0';
		art.append(outgoing, incoming);
		art.classList.add('weather-art-crossfading');
		incomingLayers.push(incoming);
	}
	if (incomingLayers.length === 0)
	{
		return;
	}
	Promise.allSettled(artworkLoads).then(() =>
	{
		for (const incoming of incomingLayers)
		{
			const art = incoming.parentElement;
			if (!art)
			{
				continue;
			}
			const duration = reducedMotion.matches ? 0 : 300;
			incoming.previousElementSibling.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration, fill: 'forwards' });
			const animation = incoming.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration, fill: 'forwards' });
			animation.onfinish = () =>
			{
				if (incoming.parentElement === art)
				{
					art.replaceChildren();
					art.classList.remove('weather-art-crossfading');
				}
			};
		}
	});
}

// Strip of STRIP_DAYS days from start: forecast days, then analog-matched days, then the same days last year.
async function renderDays(start)
{
	const token = ++stripToken;
	const daily = place.forecast.daily;
	const keys = []; // past dates for days beyond the forecast and analog range
	for (let n = 0; n < STRIP_DAYS; n++)
	{
		const iso = addDays(start, n);
		if (daily.time.indexOf(iso) < 0 && place.analog[iso] === undefined)
		{
			keys.push(pastSameDay(iso, place.today));
		}
	}
	let far = null;
	if (keys.length > 0)
	{
		let from = keys[0];
		let to = keys[0];
		for (const k of keys)
		{
			from = k < from ? k : from;
			to = k > to ? k : to;
		}
		status('Loading {0}...', false, formatDay(start, { day: 'numeric', month: 'short', year: 'numeric' }));
		try
		{
			far = (await getJson('https://archive-api.open-meteo.com/v1/archive?latitude=' + place.lat + '&longitude=' + place.lon
				+ '&timezone=auto&start_date=' + from + '&end_date=' + to + '&daily=' + DAILY_WEATHER_FIELDS)).daily;
			status('');
		}
		catch (err)
		{
			status('Could not load past weather: {0}', true, err.message); // strip shows the days it has
		}
	}
	if (token !== stripToken)
	{
		return; // a newer pick won the race
	}
	place.start = start;
	place.far = far;
	renderDayStrip();
}

function renderDayStrip()
{
	const start = place.start;
	const daily = place.forecast.daily;
	const past = place.past;
	const far = place.far;
	const box = $('days');
	box.replaceChildren();
	place.summaries.clear();
	for (let n = 0; n < STRIP_DAYS; n++)
	{
		const iso = addDays(start, n);
		const i = daily.time.indexOf(iso);
		const a = place.analog[iso];
		if (i >= 0)
		{
			addDay(box, iso, daily, i, 'forecast');
		}
		else if (a !== undefined)
		{
			addDay(box, iso, past, a, 'analog');
		}
		else if (far)
		{
			const key = pastSameDay(iso, place.today);
			const j = far.time.indexOf(key);
			if (j >= 0)
			{
				addDay(box, iso, far, j, 'far');
			}
		}
	}
	$('days-title').textContent = start === place.today ? tr('Next 30 days') : tr('30 days from {0}', formatDay(start, { day: 'numeric', month: 'short', year: 'numeric' }));
	$('days-card').hidden = false;
	updateStripEdges(box);
}

// kind: 'forecast', 'analog' (matched to last year) or 'far' (same day last year, already the main reading)
function addDay(box, iso, daily, index, kind)
{
	const code = daily.weather_code[index];
	const [label, icon] = wmo(code);
	const max = daily.temperature_2m_max[index];
	const min = daily.temperature_2m_min[index];
	const detail = kind === 'forecast' ? daily.precipitation_probability_max[index] : daily.time[index];
	const high = Number.isFinite(max) ? Math.round(max) + '°' : '—';
	const low = Number.isFinite(min) ? Math.round(min) + '°' : '—';
	const chance = Number.isFinite(detail) ? detail + '%' : '—';
	let footnote;
	switch (kind)
	{
		case 'forecast':
		{
			footnote = '💧 ' + chance;
			break;
		}
		case 'analog':
		{
			footnote = tr('like {0}', formatDay(detail, { day: 'numeric', month: 'short' }));
			break;
		}
		default:
		{
			footnote = tr('as in {0}', detail.slice(0, 4));
			break;
		}
	}
	place.summaries.set(iso, { code: code, high: high, low: low, detail: kind === 'forecast' ? chance : detail, kind: kind, daily: daily, index: index });
	const btn = el('button', kind === 'forecast' ? 'cell day' : 'cell day past');
	btn.dataset.date = iso;
	const description = tr(label);
	btn.title = kind === 'analog' ? tr('{0} (matched to last year)', description) : kind === 'far' ? tr('{0} (same day last year)', description) : description;
	btn.append(
		el('div', 'muted', iso === place.today ? tr('Today') : formatDay(iso, { weekday: 'short', day: 'numeric' })),
		el('div', 'icon', icon),
		el('div', 't', high + ' / ' + low),
		el('div', 'muted', footnote));
	const j = place.past && kind !== 'far' ? place.past.time.indexOf(pastSameDay(iso, place.today)) : -1;
	if (j >= 0)
	{
		const ly = el('div', 'ly', tr('Last year'));
		ly.append(el('div', null, wmo(place.past.weather_code[j])[1] + ' ' + Math.round(place.past.temperature_2m_max[j]) + '° / ' + Math.round(place.past.temperature_2m_min[j]) + '°'));
		btn.append(ly);
	}
	btn.addEventListener('click', () => showDay(iso));
	box.append(btn);
}

async function showDay(iso)
{
	const token = ++showToken;
	$('picker').value = iso;
	renderDaylight(iso);
	if (iso === place.today)
	{
		renderCurrent(place.forecast.current, place.forecast.current_units);
	}
	else
	{
		const summary = place.summaries.get(iso);
		const date = formatDay(iso, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
		if (summary)
		{
			const forecast = summary.kind === 'forecast';
			$('weather-label').textContent = date + ' · ' + tr(forecast ? 'Forecast' : 'Historical estimate');
			const daily = summary.daily;
			const index = summary.index;
			const units = place.forecast.current_units;
			const rows =
			[
				['Daily low temperature', summary.low],
				['Maximum apparent temperature', formatDailyReading(daily.apparent_temperature_max?.[index], '°')],
				['Average humidity', formatDailyReading(daily.relative_humidity_2m_mean?.[index], '%')],
				['Max wind', formatDailyReading(daily.wind_speed_10m_max?.[index], ' ' + units.wind_speed_10m)],
				['Total precipitation', formatDailyReading(daily.precipitation_sum?.[index], ' ' + units.precipitation, 1)]
			];
			if (forecast)
			{
				rows.push(['Rain chance', summary.detail]);
			}
			else
			{
				rows.push(['Based on', formatDay(summary.detail, { month: 'short', day: 'numeric', year: 'numeric' })]);
			}
			renderWeather(summary.code, summary.high, tr('High') + ' · ', rows);
		}
		else
		{
			$('weather-label').textContent = date;
			renderWeather(null, '—', '', []);
		}
	}
	for (const btn of $('days').children)
	{
		btn.classList.toggle('selected', btn.dataset.date === iso);
		if (btn.dataset.date === iso)
		{
			centerStripItem(btn);
		}
	}

	let hourly = place.forecast.hourly;
	let key = iso;
	let note = tr(iso === place.today ? 'Today, hour by hour.' : 'Forecast, hour by hour.');
	if (iso > addDays(place.today, FORECAST_DAYS - 1))
	{
		const j = place.analog[iso];
		if (j !== undefined)
		{
			key = place.past.time[j];
			const match = tr('{0} to {1}', formatDay(place.matchStart, { day: 'numeric', month: 'short' }), formatDay(place.matchEnd, { day: 'numeric', month: 'short', year: 'numeric' }));
			note = tr("Beyond the 16-day forecast. The forecast's last week best matches {0}, so this prediction follows what came next: {1}.", match, formatDay(key, { day: 'numeric', month: 'long', year: 'numeric' }));
		}
		else
		{
			key = pastSameDay(iso, place.today);
			note = tr('Too far ahead to match against the forecast. Prediction based on the actual weather of {0}.', formatDay(key, { day: 'numeric', month: 'long', year: 'numeric' }));
		}
		status('Loading {0}...', false, key);
		try
		{
			const data = await getJson('https://archive-api.open-meteo.com/v1/archive?latitude=' + place.lat + '&longitude=' + place.lon
				+ '&timezone=auto&start_date=' + key + '&end_date=' + key + '&hourly=temperature_2m,weather_code');
			hourly = data.hourly;
			status('');
		}
		catch (err)
		{
			status('Could not load past weather: {0}', true, err.message);
			return;
		}
	}
	if (token !== showToken)
	{
		return; // a newer selection won the race
	}
	renderHours(iso, key, hourly, note);
	if (iso < addDays(place.today, MODEL_COMPARISON_DAYS))
	{
		const rainTime = (await place.possibleRain)?.get(iso);
		if (token === showToken && rainTime)
		{
			$('note').append(' ', tr('ECMWF shows possible rain around {0}.', rainTime));
		}
	}
}

function renderHours(iso, key, hourly, note)
{
	const box = $('hours');
	box.replaceChildren();
	const nowHour = place.forecast.current.time.slice(0, 13);
	let min = Infinity;
	let max = -Infinity;
	for (let i = 0; i < hourly.time.length; i++)
	{
		const time = hourly.time[i];
		if (!time.startsWith(key) || hourly.temperature_2m[i] === null)
		{
			continue;
		}
		const temp = hourly.temperature_2m[i];
		min = Math.min(min, temp);
		max = Math.max(max, temp);
		const [label, icon] = wmo(hourly.weather_code[i]);
		const cell = el('div', time.slice(0, 13) === nowHour ? 'cell now' : 'cell');
		cell.title = tr(label);
		cell.append(el('div', 'muted', time.slice(11, 16)), el('div', 'icon', icon), el('div', 't', Math.round(temp) + '°'));
		if (hourly.precipitation_probability && hourly.precipitation_probability[i] !== null)
		{
			cell.append(el('div', 'muted', '💧' + hourly.precipitation_probability[i] + '%'));
		}
		box.append(cell);
	}
	$('day-title').textContent = formatDay(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
		+ (min === Infinity ? '' : '  ·  ' + tr('{0} to {1}', Math.round(min) + '°', Math.round(max) + '°'));
	$('note').textContent = min === Infinity ? tr('No data for this day.') : note;
	$('day-card').hidden = false;
	const now = box.querySelector('.now');
	if (now)
	{
		centerStripItem(now);
	}
	else
	{
		box.scrollLeft = 0;
	}
	updateStripEdges(box);
}

function centerStripItem(item)
{
	const strip = item.parentElement;
	const stripBounds = strip.getBoundingClientRect();
	const itemBounds = item.getBoundingClientRect();
	strip.scrollLeft += itemBounds.left - stripBounds.left + (itemBounds.width - strip.clientWidth) / 2;
}

function updateStripEdges(strip)
{
	const frame = strip.parentElement;
	const offset = strip.scrollLeft;
	const visibleWidth = strip.clientWidth;
	frame.classList.toggle('has-left-overflow', offset > 1);
	frame.classList.toggle('has-right-overflow', strip.scrollWidth - visibleWidth - offset > 1);
	frame.style.setProperty('--strip-scrollbar-height', strip.offsetHeight - strip.clientHeight + 'px');
}

function locate(manual)
{
	const request = ++locationToken;
	if (!navigator.geolocation)
	{
		status(manual ? 'Your browser cannot share location. Search a city instead.' : 'Search for a city to see the weather.', manual);
		return;
	}
	status('Finding your location...');
	navigator.geolocation.getCurrentPosition(
		(pos) =>
		{
			if (request !== locationToken)
			{
				return;
			}
			const lat = pos.coords.latitude.toFixed(3);
			const lon = pos.coords.longitude.toFixed(3);
			load(lat, lon, null);
		},
		(error) =>
		{
			if (request !== locationToken)
			{
				return;
			}
			if (!manual)
			{
				status('Search for a city to see the weather.');
				return;
			}
			if (place)
			{
				status('Could not get your location. The selected forecast is still shown.', true);
				return;
			}
			if (error.code === LOCATION_PERMISSION_DENIED)
			{
				status('Location access is blocked. Check your browser’s location permissions.', true);
				return;
			}
			if (error.code === LOCATION_TIMEOUT)
			{
				status('The location request timed out. Try again or search for a city.', true);
				return;
			}
			status('Location not available. Search a city instead.', true);
		},
		{ timeout: 10000, maximumAge: 600000 });
}

$('search').addEventListener('submit', async (e) =>
{
	e.preventDefault();
	const request = ++locationToken;
	const name = $('city').value.trim();
	status('Searching {0}...', false, name);
	try
	{
		const availableLanguages = googleLanguages.size > 1 ? googleLanguages : localLanguages;
		const language = /\p{Script=Greek}/u.test(name) ? 'el' : preferredLanguage(preference, availableLanguages).split('-')[0].toLowerCase();
		const data = await getJson('https://geocoding-api.open-meteo.com/v1/search?count=1&language=' + language + '&name=' + encodeURIComponent(name));
		if (request !== locationToken)
		{
			return;
		}
		if (!data.results || data.results.length === 0)
		{
			status('No place called "{0}" found.', true, name);
			return;
		}
		const r = data.results[0];
		await load(r.latitude, r.longitude, r.name + (r.country ? ', ' + r.country : ''), language === 'en' ? undefined : r.id);
	}
	catch (err)
	{
		if (request === locationToken)
		{
			status('Search failed: {0}', true, err.message);
		}
	}
});

$('locate').addEventListener('click', () => locate(true));
const stripObserver = new ResizeObserver((entries) =>
{
	for (const entry of entries)
	{
		updateStripEdges(entry.target);
	}
});
for (const strip of [$('days'), $('hours')])
{
	strip.addEventListener('scroll', () => updateStripEdges(strip), { passive: true });
	stripObserver.observe(strip);
}

$('picker').addEventListener('change', async (e) =>
{
	if (place && e.target.value)
	{
		const iso = e.target.value;
		await renderDays(iso);
		await showDay(iso);
	}
});

languagePicker.addEventListener('change', () =>
{
	const selectedLanguage = languagePicker.value;
	const localTranslation = applyLanguage(selectedLanguage);
	try
	{
		if (location.protocol === 'file:')
		{
			localStorage.setItem(LANGUAGE_COOKIE, selectedLanguage);
		}
		else
		{
			const duration = selectedLanguage === 'auto' ? 0 : 31536000;
			document.cookie = LANGUAGE_COOKIE + '=' + selectedLanguage + '; max-age=' + duration + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
		}
	}
	catch (err)
	{
		// The selection still applies to the open page if preference storage is blocked.
	}
	if (localTranslation)
	{
		refreshLocalLanguage();
	}
});

languagePicker.addEventListener('weather-language-fallback', refreshLocalLanguage);

function refreshLocalLanguage()
{
	$('status').textContent = tr(statusMessage, ...statusDetails);
	if (!place)
	{
		return;
	}
	$('place').textContent = place.name ?? tr('Your location ({0}, {1})', place.lat, place.lon);
	if (!place.start)
	{
		renderCurrent(place.forecast.current, place.forecast.current_units);
		renderDaylight(place.today);
		return;
	}
	const date = $('picker').value || place.today;
	renderDayStrip();
	showDay(date);
}

setInterval(() =>
{
	if (place && $('picker').value === place.today)
	{
		renderDaylight(place.today);
	}
}, MILLISECONDS_PER_MINUTE);

let saved = null;
try
{
	if (location.protocol === 'file:')
	{
		saved = JSON.parse(localStorage.getItem(SAVE_KEY));
	}
	else
	{
		const match = document.cookie.match(new RegExp('(?:^|; )' + SAVE_KEY + '=([^;]*)'));
		saved = match ? JSON.parse(decodeURIComponent(match[1])) : null;
	}
}
catch (err)
{
	saved = null;
}
if (saved && saved.lat !== undefined && saved.lon !== undefined)
{
	load(saved.lat, saved.lon, saved.name);
}
else if ($('city').value.trim())
{
	$('search').requestSubmit();
}
else
{
	locate(false);
}
