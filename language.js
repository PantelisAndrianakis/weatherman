const LANGUAGE_COOKIE = 'weatherman_language';
const GREEK =
{
	'Browser default': 'Αυτόματα (περιηγητής)',
	'Language': 'Γλώσσα',
	'Search': 'Αναζήτηση',
	'Search a city': 'Αναζητήστε μια πόλη',
	'City': 'Πόλη',
	'Use my location': 'Χρήση της τοποθεσίας μου',
	'Current weather': 'Τρέχων καιρός',
	'Daylight': 'Φως ημέρας',
	'Sunrise': 'Ανατολή',
	'Sunset': 'Δύση',
	'The sun stays above the horizon.': 'Ο ήλιος παραμένει πάνω από τον ορίζοντα.',
	'The sun stays below the horizon.': 'Ο ήλιος παραμένει κάτω από τον ορίζοντα.',
	'Forecast': 'Πρόγνωση',
	'Historical estimate': 'Εκτίμηση από ιστορικά δεδομένα',
	'Feels like': 'Αισθητή θερμοκρασία',
	'Humidity': 'Υγρασία',
	'Wind': 'Άνεμος',
	'Precipitation': 'Υετός',
	'Local time': 'Τοπική ώρα',
	'High': 'Μέγιστη',
	'Daily low temperature': 'Ελάχιστη θερμοκρασία',
	'Maximum apparent temperature': 'Μέγιστη αισθητή θερμοκρασία',
	'Average humidity': 'Μέση υγρασία',
	'Max wind': 'Μέγιστος άνεμος',
	'Total precipitation': 'Συνολικός υετός',
	'Rain chance': 'Πιθανότητα βροχής',
	'Based on': 'Πηγή',
	'Next 30 days': 'Επόμενες 30 ημέρες',
	'30 days from {0}': '30 ημέρες από {0}',
	"(dashed: from last year's weather)": '(διακεκομμένο περίγραμμα: περσινός καιρός)',
	'or pick any date': 'ή επιλέξτε ημερομηνία',
	'Data:': 'Δεδομένα:',
	'Days 17 to 30 continue the stretch of last year that best matches the end of the forecast. Later dates show the same calendar day last year.': 'Οι ημέρες 17 έως 30 βασίζονται στη συνέχεια της περσινής περιόδου που ταιριάζει καλύτερα με το τέλος της πρόγνωσης. Για μεταγενέστερες ημερομηνίες εμφανίζεται ο καιρός της ίδιας ημέρας πέρσι.',
	'Today': 'Σήμερα',
	'Last year': 'Πέρσι',
	'like {0}': 'όπως στις {0}',
	'as in {0}': 'όπως το {0}',
	'{0} (matched to last year)': '{0} (με βάση αντίστοιχη περσινή περίοδο)',
	'{0} (same day last year)': '{0} (ίδια ημέρα πέρσι)',
	'{0} to {1}': '{0} έως {1}',
	'Today, hour by hour.': 'Σήμερα, ανά ώρα.',
	'Forecast, hour by hour.': 'Πρόγνωση ανά ώρα.',
	'ECMWF shows possible rain around {0}.': 'Το ECMWF δείχνει πιθανή βροχή γύρω στις {0}.',
	"Beyond the 16-day forecast. The forecast's last week best matches {0}, so this prediction follows what came next: {1}.": 'Πέρα από την πρόγνωση 16 ημερών. Η τελευταία εβδομάδα της πρόγνωσης ταιριάζει περισσότερο με την περίοδο {0}, οπότε η εκτίμηση βασίζεται στον καιρό που ακολούθησε στις {1}.',
	'Too far ahead to match against the forecast. Prediction based on the actual weather of {0}.': 'Η ημερομηνία είναι πολύ μακριά για σύγκριση με την πρόγνωση. Η εκτίμηση βασίζεται στον καταγεγραμμένο καιρό στις {0}.',
	'No data for this day.': 'Δεν υπάρχουν δεδομένα για αυτή την ημέρα.',
	'Loading weather...': 'Φόρτωση δεδομένων καιρού…',
	'Loading {0}...': 'Φόρτωση δεδομένων για {0}…',
	'Could not load weather: {0}': 'Αποτυχία φόρτωσης δεδομένων καιρού: {0}',
	'Could not load past weather: {0}': 'Αποτυχία φόρτωσης ιστορικών δεδομένων καιρού: {0}',
	'Weather service returned HTTP {0}': 'Η υπηρεσία καιρού επέστρεψε κωδικό HTTP {0}',
	'Your browser cannot share location. Search a city instead.': 'Το πρόγραμμα περιήγησης δεν μπορεί να κοινοποιήσει την τοποθεσία σας. Αναζητήστε μια πόλη.',
	'Finding your location...': 'Εντοπισμός της τοποθεσίας σας…',
	'Search for a city to see the weather.': 'Αναζητήστε μια πόλη για να δείτε τον καιρό.',
	'Location access is blocked. Check your browser’s location permissions.': 'Η πρόσβαση στην τοποθεσία έχει αποκλειστεί. Ελέγξτε τις άδειες τοποθεσίας του προγράμματος περιήγησης.',
	'The location request timed out. Try again or search for a city.': 'Το αίτημα εντοπισμού έληξε. Δοκιμάστε ξανά ή αναζητήστε μια πόλη.',
	'Your location ({0}, {1})': 'Η τοποθεσία σας ({0}, {1})',
	'Location not available. Search a city instead.': 'Η τοποθεσία σας δεν είναι διαθέσιμη. Αναζητήστε μια πόλη.',
	'Could not get your location. The selected forecast is still shown.': 'Δεν ήταν δυνατός ο εντοπισμός σας. Εμφανίζεται η επιλεγμένη πρόγνωση.',
	'Searching {0}...': 'Αναζήτηση για {0}…',
	'No place called "{0}" found.': 'Δεν βρέθηκε τοποθεσία με το όνομα «{0}».',
	'Search failed: {0}': 'Η αναζήτηση απέτυχε: {0}',
	'Clear': 'Αίθριος',
	'Mainly clear': 'Κυρίως αίθριος',
	'Partly cloudy': 'Μερική συννεφιά',
	'Overcast': 'Συννεφιά',
	'Fog': 'Ομίχλη',
	'Rime fog': 'Παγωμένη ομίχλη',
	'Light drizzle': 'Ασθενές ψιλόβροχο',
	'Drizzle': 'Ψιλόβροχο',
	'Heavy drizzle': 'Έντονο ψιλόβροχο',
	'Freezing drizzle': 'Παγωμένο ψιλόβροχο',
	'Light rain': 'Ασθενής βροχή',
	'Rain': 'Βροχή',
	'Heavy rain': 'Έντονη βροχή',
	'Freezing rain': 'Παγωμένη βροχή',
	'Light snow': 'Ασθενής χιονόπτωση',
	'Snow': 'Χιονόπτωση',
	'Heavy snow': 'Έντονη χιονόπτωση',
	'Snow grains': 'Κόκκοι χιονιού',
	'Light showers': 'Ασθενείς μπόρες',
	'Showers': 'Μπόρες',
	'Violent showers': 'Ισχυρές μπόρες',
	'Snow showers': 'Παροδική χιονόπτωση',
	'Heavy snow showers': 'Έντονη παροδική χιονόπτωση',
	'Thunderstorm': 'Καταιγίδα',
	'Thunderstorm with hail': 'Καταιγίδα με χαλάζι',
	'Unknown': 'Άγνωστες συνθήκες'
};

const languagePicker = document.getElementById('language');
const googleTranslation = document.getElementById('google-translate');
const localLanguages = new Map([['en', 'en'], ['el', 'el']]);
const googleLanguages = new Map([['en', 'en']]);
const languageAliases = { he: 'iw', fil: 'tl', jv: 'jw', nb: 'no', nn: 'no' };
let pageLanguage = 'en';
let preference = 'auto';
let googlePending = true;

function tr(message, ...values)
{
	const text = pageLanguage === 'el' && Object.hasOwn(GREEK, message) ? GREEK[message] : message;
	return text.replace(/\{(\d+)\}/g, (match, index) => values[index] ?? match);
}

function preferredLanguage(selection, languages)
{
	if (selection !== 'auto')
	{
		return languages.get(selection.toLowerCase()) ?? 'en';
	}
	const browserLanguages = navigator.languages.length > 0 ? navigator.languages : [navigator.language];
	for (const locale of browserLanguages)
	{
		const tag = locale.toLowerCase();
		const primary = tag.split('-')[0];
		const chinese = /-(hant|tw|hk|mo)(-|$)/.test(tag) ? 'zh-tw' : 'zh-cn';
		const match = languages.get(tag) ?? languages.get(primary) ?? languages.get(languageAliases[primary]) ?? (primary === 'zh' ? languages.get(chinese) : undefined);
		if (match)
		{
			return match;
		}
	}
	return 'en';
}

function applyLanguage(selection)
{
	preference = selection;
	const googlePicker = googleTranslation.querySelector('.goog-te-combo');
	if (googlePicker && googleLanguages.size > 1)
	{
		const target = preferredLanguage(selection, googleLanguages);
		const translated = document.documentElement.lang !== 'en' || /(?:^|; )googtrans=\/en\/(?!en(?:;|$))[^;]+/.test(document.cookie);
		if (target === 'en')
		{
			if (translated || googlePicker.value)
			{
				// The banner restores the original text without resetting the forecast view.
				const banner = document.querySelector('iframe[id$=".container"]');
				banner?.contentDocument?.querySelector('button[id$=".restore"]')?.click();
			}
		}
		else if (target !== googlePicker.value || !translated)
		{
			googlePicker.value = target;
			googlePicker.dispatchEvent(new Event('change', { bubbles: true }));
		}
		return false;
	}
	if (googlePending)
	{
		return false;
	}

	pageLanguage = preferredLanguage(selection, localLanguages);
	document.documentElement.lang = pageLanguage;
	languagePicker.setAttribute('aria-label', tr('Language'));
	const city = document.getElementById('city');
	city.placeholder = tr('Search a city');
	city.setAttribute('aria-label', tr('City'));
	const locate = document.getElementById('locate');
	locate.title = tr('Use my location');
	locate.setAttribute('aria-label', locate.title);
	for (const element of document.querySelectorAll('[data-text]'))
	{
		element.textContent = tr(element.dataset.text);
	}
	return true;
}

try
{
	const cookie = document.cookie.match(new RegExp('(?:^|; )' + LANGUAGE_COOKIE + '=([^;]+)'));
	const savedLanguage = location.protocol === 'file:' ? localStorage.getItem(LANGUAGE_COOKIE) : cookie?.[1];
	if (savedLanguage && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(savedLanguage))
	{
		preference = savedLanguage;
	}
}
catch (err)
{
	// Browsers can disable cookies while still allowing a language for the visit.
}
languagePicker.value = localLanguages.has(preference) ? preference : 'auto';

const googleObserver = new MutationObserver(() =>
{
	const googlePicker = googleTranslation.querySelector('.goog-te-combo');
	if (!googlePicker || googlePicker.options.length < 2)
	{
		return;
	}
	googlePending = false;
	clearTimeout(googleTimeout);
	googleObserver.disconnect();
	const logo = googleTranslation.querySelector('.goog-te-gadget a > img');
	const branding = logo?.closest('.goog-te-gadget > span');
	const leadIn = branding?.previousSibling;
	if (leadIn?.nodeType === Node.TEXT_NODE)
	{
		// Google skips the widget controls, so the credit needs its own translatable element.
		const credit = document.createElement('span');
		credit.className = 'goog-te-gadget';
		logo.alt = 'Google';
		credit.append(leadIn, branding);
		googleTranslation.append(credit);
	}
	const options = document.createDocumentFragment();
	options.append(new Option('Browser default', 'auto'), new Option('English', 'en'));
	for (const option of googlePicker.options)
	{
		const key = option.value.toLowerCase();
		if (key && !googleLanguages.has(key))
		{
			googleLanguages.set(key, option.value);
			let name = option.textContent;
			try
			{
				name = new Intl.DisplayNames([option.value], { type: 'language', fallback: 'none' }).of(option.value) ?? name;
			}
			catch (err)
			{
				// Google also lists language codes that the browser's locale library can reject.
			}
			options.append(new Option(name, option.value));
		}
	}
	languagePicker.replaceChildren(options);
	languagePicker.value = googleLanguages.get(preference.toLowerCase()) ?? 'auto';
	new MutationObserver(() =>
	{
		if (document.documentElement.lang !== 'en' && preferredLanguage(preference, googleLanguages) === 'en')
		{
			applyLanguage(preference);
		}
	}).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
	applyLanguage(languagePicker.value);
});

function useLocalLanguages()
{
	if (!googlePending)
	{
		return;
	}
	googlePending = false;
	clearTimeout(googleTimeout);
	googleObserver.disconnect();
	googleTranslation.hidden = true;
	const selection = localLanguages.has(preference) ? preference : 'auto';
	languagePicker.value = selection;
	applyLanguage(selection);
	languagePicker.dispatchEvent(new Event('weather-language-fallback'));
}

let googleTimeout;
googleObserver.observe(googleTranslation, { childList: true, subtree: true });
window.initWeatherTranslation = () =>
{
	if (googlePending)
	{
		new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, googleTranslation.id);
	}
};
const googleScript = document.createElement('script');
googleScript.src = 'https://translate.google.com/translate_a/element.js?cb=initWeatherTranslation&hl=en';
googleScript.async = true;
googleScript.addEventListener('error', useLocalLanguages, { once: true });
document.addEventListener('DOMContentLoaded', () =>
{
	googleTimeout = setTimeout(useLocalLanguages, 8000);
	document.head.append(googleScript);
}, { once: true });
