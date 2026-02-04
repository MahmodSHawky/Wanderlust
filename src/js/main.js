
const countrySelect = document.querySelector("#global-country");
const citySelect = document.querySelector("#global-city");
const year = document.getElementById("global-year").value;

const selectedCountryName = document.querySelector("#selected-country-name");
const selectedCityName = document.querySelector("#selected-city-name");
const selectedFlagImg = document.querySelector("#selected-country-flag");
const countryFlagBig = document.querySelector(".dashboard-country-flag");

const continents = document.querySelector(".region");
const countryNameTitle = document.querySelector(".dashboard-country-title h3");
const officialName = document.querySelector(".official-name");

const gridItems = document.querySelectorAll(".dashboard-country-detail");
const currencyTag = document.querySelector(".dashboard-country-extra:nth-child(1) .extra-tags");
const languagesTag = document.querySelector(".dashboard-country-extra:nth-child(2) .extra-tags");
const neighborsTag = document.querySelector(".dashboard-country-extra:nth-child(3) .extra-tags");

const localTimeValue = document.querySelector("#country-local-time");
const localTimeZone = document.querySelector(".local-time-zone");

const exploreBtn = document.querySelector("#global-search-btn");
const mapBtn = document.querySelector(".btn-map-link"); 

const dashboardBtn = document.querySelector("#dashboard");
const holidaysBtn = document.querySelector("#holidays");
const eventsBtn = document.querySelector("#events");

const dashboardView = document.querySelector("#dashboard-view");
const holidaysView = document.querySelector("#holidays-view");
const holidaysContent = document.querySelector("#holidays-content");

const eventsView = document.querySelector("#events-view");
const eventsContent = document.querySelector("#events-content");

const weatherCity = document.querySelector(".weather-location span");
const weatherDate = document.querySelector(".weather-time");
const tempValue = document.querySelector(".temp-value");
const weatherCondition = document.querySelector(".weather-condition");
const weatherFeels = document.querySelector(".weather-feels");

const humidityValue = document.querySelector(".detail-icon.humidity + .detail-info .detail-value");
const windValue = document.querySelector(".detail-icon.wind + .detail-info .detail-value");
const uvValue = document.querySelector(".detail-icon.uv + .detail-info .detail-value");

const forecastList = document.querySelector(".forecast-list");

const longWeekendsBtn = document.querySelector("#longWeekends");
const longWeekendsView = document.querySelector("#long-weekends-view");
const lwContent = document.querySelector("#lw-content");


let clockInterval = null;



document.addEventListener("DOMContentLoaded", function () {
  startLiveDateTime();
});


function startLiveDateTime() {
  const dateTimeEl = document.getElementById("current-datetime");
  if (!dateTimeEl) return;

  function update() {
    const now = new Date();

    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const egyptTime = new Date(utc + 2 * 3600000);


    dateTimeEl.textContent = egyptTime.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  }

  update();                 
  setInterval(update, 1000); 
}





function hideAllViews() {
  const views = document.querySelectorAll(".view");
  for (let i = 0; i < views.length; i++) {
    views[i].style.display = "none";
  }
}


async function loadCountries() {
  const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
  const countries = await res.json();

  let html = `<option value="">Select Country</option>`;

  for (let i = 0; i < countries.length; i++) {
    html += `
      <option value="${countries[i].countryCode}">
        ${countries[i].name}
      </option>
    `;
  }

  countrySelect.innerHTML = html;
}

loadCountries();

countrySelect.addEventListener("change", async function () {
  const code = countrySelect.value;
  if (!code) return; 

  const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
  const country = (await res.json())[0];

  const capital = country.capital ? country.capital[0] : "N/A";
  citySelect.innerHTML = `<option>${capital}</option>`;

  selectedCityName.innerHTML = `• ${capital}`;
  selectedCountryName.innerHTML = country.name.common;
  selectedFlagImg.src = country.flags.png;
  continents.innerHTML = country.region;
  
  localStorage.setItem("year", year);
});



exploreBtn.addEventListener("click", async function () {
  const code = countrySelect.value;
  const year = document.getElementById("global-year").value; 

  if (!code || !year) return; 

  const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
  const country = (await res.json())[0];

  const capital = country.capital ? country.capital[0] : "N/A";
  const currencyCode = Object.keys(country.currencies)[0];

  localStorage.setItem("countryCode", code);
  localStorage.setItem("countryName", country.name.common);
  localStorage.setItem("city", capital);
  localStorage.setItem("countryFlag", country.flags.png);
  localStorage.setItem("year", year); 
  localStorage.setItem("lat", country.latlng[0]);
  localStorage.setItem("lon", country.latlng[1]);
  localStorage.setItem("timezone", country.timezones[0]);
  localStorage.setItem("countryCurrency", currencyCode);


  selectedCountryName.innerHTML = country.name.common;
  selectedCityName.innerHTML = `• ${capital}`;
  selectedFlagImg.src = country.flags.png;
  countryFlagBig.src = country.flags.png;

  countryNameTitle.innerHTML = country.name.common;
  officialName.innerHTML = country.name.official;

  gridItems[0].querySelector(".value").innerHTML = capital;
  gridItems[1].querySelector(".value").innerHTML = country.population.toLocaleString();
  gridItems[2].querySelector(".value").innerHTML = country.area.toLocaleString();
  gridItems[3].querySelector(".value").innerHTML = country.region;
  gridItems[4].querySelector(".value").innerHTML = country.idd.suffixes || "";

  let neighborsHtml = "";
  if (country.borders && country.borders.length > 0) {
    for (let i = 0; i < country.borders.length; i++) {
      neighborsHtml += `<span class="extra-tag border-tag">${country.borders[i]}</span>`;
    }
  } else {
    neighborsHtml = `<span class="extra-tag">None</span>`;
  }
  neighborsTag.innerHTML = neighborsHtml;

  let curHtml = "";
  for (let key in country.currencies) {
    curHtml += `<span class="extra-tag">${country.currencies[key].name}</span>`;
  }
  currencyTag.innerHTML = curHtml;

  let langHtml = "";
  for (let key in country.languages) {
    langHtml += `<span class="extra-tag">${country.languages[key]}</span>`;
  }
  languagesTag.innerHTML = langHtml;

  const tz = country.timezones[0];
  localTimeZone.innerHTML = tz;
  startClock(tz);
  
});


function startClock(tz) {
  if (clockInterval) clearInterval(clockInterval);

  let offset = 0;
  if (tz.startsWith("UTC")) {
    const sign = tz[3] === "-" ? -1 : 1;
    const parts = tz.slice(4).split(":");
    offset = sign * (parseInt(parts[0]) + (parseInt(parts[1] || 0) / 60));
  }

  function update() {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const local = new Date(utc + offset * 3600000);
    localTimeValue.textContent = local.toLocaleTimeString("en-US");
  }

  update();
  clockInterval = setInterval(update, 1000);
}

mapBtn.addEventListener("click", function () {
  const countryName = localStorage.getItem("countryName");
  window.open(`https://www.google.com/maps?q=${countryName}`, "_blank");
});


dashboardBtn.addEventListener("click", function () {
  hideAllViews();
  dashboardView.style.display = "block";
});

holidaysBtn.addEventListener("click", async function () {
  hideAllViews();
  holidaysView.style.display = "block";

  const countryCode = localStorage.getItem("countryCode");
  const year = localStorage.getItem("year");

  if (!countryCode || !year) {
    holidaysContent.innerHTML = `<div id="events-content" class="events-grid-layout">
            <div class="empty-state">
              <div class="empty-icon"><i class="fa-solid fa-ticket"></i></div>
              <h3>No City Selected</h3>
              <p>Select a country and city from the dashboard to discover events</p>
              <button class="btn btn-primary" onclick="navigateTo('dashboard')">
                <i class="fa-solid fa-globe"></i>
                Go to Dashboard
              </button>
            </div>
          </div>`;
    return;
  }

  const res = await fetch(
    `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`
  );
  const data = await res.json();

  holidaysContent.innerHTML = "";

  for (let i = 0; i < data.length; i++) {
    const h = data[i];
    const d = new Date(h.date);

    holidaysContent.innerHTML += `
      <div class="holiday-card">
        <div class="holiday-date-box">
          <span class="day">${d.getDate()}</span>
          <span class="month">${d.toLocaleString("en-US", { month: "short" })}</span>
        </div>
        <h3>${h.localName}</h3>
        <p>${h.name}</p>
      </div>
    `;
  }
});


eventsBtn.addEventListener("click", async function () {
  hideAllViews();
  eventsView.style.display = "block";

  const city = localStorage.getItem("city");
  const countryCode = localStorage.getItem("countryCode");

  if (!city || !countryCode) {
    eventsContent.innerHTML = `<div id="events-content" class="events-grid-layout">
            <div class="empty-state">
              <div class="empty-icon"><i class="fa-solid fa-ticket"></i></div>
              <h3>No City Selected</h3>
              <p>Select a country and city from the dashboard to discover events</p>
              <button class="btn btn-primary" onclick="navigateTo('dashboard')">
                <i class="fa-solid fa-globe"></i>
                Go to Dashboard
              </button>
            </div>
          </div>`;
    return;
  }

  const res = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&city=${city}&countryCode=${countryCode}&size=20`);

  const data = await res.json();

  if (!data._embedded || !data._embedded.events) {
    eventsContent.innerHTML = `<div id="events-content" class="events-grid-layout">
            <div class="empty-state">
              <div class="empty-icon"><i class="fa-solid fa-ticket"></i></div>
              <h3>No Events Found</h3>
              <p>No events found for this location</p>
              <button class="btn btn-primary" onclick="navigateTo('dashboard')">
                <i class="fa-solid fa-globe"></i>
                Go to Dashboard
              </button>
            </div>
          </div>`;
    return;
  }

  const events = data._embedded.events;
  eventsContent.innerHTML = "";

  for (let i = 0; i < events.length; i++) {
    const e = events[i];

    const image = e.images && e.images.length > 0 ? e.images[0].url : "";
    const category =
      e.classifications &&
      e.classifications[0] &&
      e.classifications[0].segment
        ? e.classifications[0].segment.name
        : "Event";

    const date = e.dates.start.localDate;
    const time = e.dates.start.localTime || "";
    const venue =
      e._embedded &&
      e._embedded.venues &&
      e._embedded.venues[0]
        ? e._embedded.venues[0].name
        : "";

    eventsContent.innerHTML += `
      <div class="event-card">
        <div class="event-card-image">
          <img src="${image}" alt="${e.name}">
          <span class="event-card-category">${category}</span>
        </div>

        <div class="event-card-body">
          <h3>${e.name}</h3>

          <div class="event-card-info">
            <div>
              <i class="fa-regular fa-calendar"></i>
              ${date} ${time}
            </div>
            <div>
              <i class="fa-solid fa-location-dot"></i>
              ${venue}, ${city}
            </div>
          </div>

          <div class="event-card-footer">
            <a href="${e.url}" target="_blank" class="btn-buy-ticket">
              <i class="fa-solid fa-ticket"></i> Buy Tickets
            </a>
          </div>
        </div>
      </div>
    `;
  }
});



const weatherBtn = document.querySelector("#weather");
const weatherView = document.querySelector("#weather-view");
const weatherHeroCard = document.querySelector(".weather-hero-card");

function setWeatherHeroStyle(code) {
  if (!weatherHeroCard) return;

  weatherHeroCard.classList.remove(
    "weather-sunny",
    "weather-cloudy",
    "weather-rainy",
    "weather-snowy",
    "weather-stormy",
    "weather-foggy",
    "weather-default"
  );

  if (code === 0) {
    weatherHeroCard.classList.add("weather-sunny");
  } else if (code <= 3) {
    weatherHeroCard.classList.add("weather-cloudy");
  } else if (code <= 48) {
    weatherHeroCard.classList.add("weather-foggy");
  } else if (code <= 67) {
    weatherHeroCard.classList.add("weather-rainy");
  } else if (code <= 77) {
    weatherHeroCard.classList.add("weather-snowy");
  } else if (code <= 99) {
    weatherHeroCard.classList.add("weather-stormy");
  } else {
    weatherHeroCard.classList.add("weather-default");
  }
}


weatherBtn.addEventListener("click", function () {
  hideAllViews();
  weatherView.style.display = "block";

  const lat = localStorage.getItem("lat");
  const lon = localStorage.getItem("lon");
  const city = localStorage.getItem("city");

  if (!lat || !lon) {
    weatherCity.innerHTML = "Select a country first";
    return;
  }

  loadWeather(lat, lon, city);
});

async function loadWeather(lat, lon, cityName) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast
?latitude=${lat}&longitude=${lon}
&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index
&hourly=temperature_2m,weather_code
&daily=weather_code,temperature_2m_max,temperature_2m_min
&timezone=auto`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data.current || !data.daily || !data.hourly) return;

    weatherCity.innerHTML = cityName;
    const now = new Date(data.current.time);
    weatherDate.innerHTML = now.toDateString();

    const temp = Math.round(data.current.temperature_2m);
    tempValue.innerHTML = temp;
    weatherFeels.innerHTML = `Feels like ${Math.round(data.current.apparent_temperature)}°C`;

    humidityValue.innerHTML = data.current.relative_humidity_2m + "%";
    windValue.innerHTML = Math.round(data.current.wind_speed_10m) + " km/h";
    uvValue.innerHTML = data.current.uv_index ?? "-";
    weatherCondition.innerHTML = getWeatherText(data.current.weather_code);
    setWeatherHeroStyle(data.current.weather_code);


    if (temp >= 25) tempValue.style.color = "#fbbf24"; 
    else if (temp <= 15) tempValue.style.color = "#93c5fd"; 
    else tempValue.style.color = "#ffffff"; 

    const hourlyContainer = document.querySelector(".hourly-scroll");
    hourlyContainer.innerHTML = "";
    for (let i = 0; i < data.hourly.time.length && i < 8; i++) {
      const hTime = new Date(data.hourly.time[i]);
      const hTemp = Math.round(data.hourly.temperature_2m[i]);
      hourlyContainer.innerHTML += `
        <div class="hourly-item ${i === 0 ? "now" : ""}">
          <span class="hourly-time">${i === 0 ? "Now" : hTime.getHours() + ":00"}</span>
          <div class="hourly-icon"><i class="fa-solid ${getWeatherIcon(data.hourly.weather_code[i])}"></i></div>
          <span class="hourly-temp">${hTemp}°</span>
        </div>
      `;
    }

    forecastList.innerHTML = "";
    for (let i = 0; i < data.daily.time.length; i++) {
      const d = new Date(data.daily.time[i]);
      const maxTemp = Math.round(data.daily.temperature_2m_max[i]);
      const minTemp = Math.round(data.daily.temperature_2m_min[i]);

      forecastList.innerHTML += `
        <div class="forecast-day ${i === 0 ? "today" : ""}">
          <div class="forecast-day-name">
            <span class="day-label">${i === 0 ? "Today" : d.toLocaleDateString("en-US",{ weekday:"short" })}</span>
            <span class="day-date">${d.getDate()} ${d.toLocaleString("en-US",{ month:"short" })}</span>
          </div>
          <div class="forecast-icon"><i class="fa-solid ${getWeatherIcon(data.daily.weather_code[i])}"></i></div>
          <div class="forecast-temps">
            <span class="temp-max" style="color:${maxTemp>=25?"#fbbf24":maxTemp<=15?"#93c5fd":"#fff"}">${maxTemp}°</span>
            <span class="temp-min" style="color:${minTemp>=25?"#fbbf24":minTemp<=15?"#93c5fd":"#fff"}">${minTemp}°</span>
          </div>
        </div>
      `;
    }

  } catch (err) {
    console.log("Error loading weather:", err);
  }
}

function getWeatherText(code) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snow";
  if (code <= 99) return "Stormy";
  return "Unknown";
}

function getWeatherIcon(code) {
  if (code === 0) return "fa-sun";
  if (code <= 3) return "fa-cloud-sun";
  if (code <= 48) return "fa-smog";
  if (code <= 67) return "fa-cloud-rain";
  if (code <= 77) return "fa-snowflake";
  return "fa-bolt";
}



function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function buildDays(startDate, count) {
  let html = "";

  for (let i = 0; i < count; i++) {
    let d = new Date(startDate);
    d.setDate(d.getDate() + i);

    let dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    let dayNum = d.getDate();

    let isWeekend = d.getDay() === 5 || d.getDay() === 6; 

    html += `
      <div class="lw-day ${isWeekend ? "weekend" : ""}">
        <span class="name">${dayName}</span>
        <span class="num">${dayNum}</span>
      </div>
    `;
  }

  return html;
}

async function loadLongWeekends() {
  let countryCode = localStorage.getItem("countryCode");
  let year = localStorage.getItem("year");

  if (!countryCode || !year) {
    lwContent.innerHTML = "<p>Please select country and year first</p>";
    return;
  }

  let response = await fetch(
    `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`
  );

  let data = await response.json();

  lwContent.innerHTML = "";

  data.forEach((lw, index) => {
    let start = new Date(lw.startDate);
    let end = new Date(lw.endDate);

    lwContent.innerHTML += `
      <div class="lw-card">
        <div class="lw-card-header">
          <span class="lw-badge">
            <i class="fa-solid fa-calendar-days"></i>
            ${lw.dayCount} Days
          </span>

          <button class="holiday-action-btn"
            data-start="${lw.startDate}"
            data-end="${lw.endDate}"
            data-days="${lw.dayCount}">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>

        <h3>Long Weekend #${index + 1}</h3>

        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i>
          ${formatDate(start)} - ${formatDate(end)}, ${year}
        </div>

        <div class="lw-info-box ${lw.needBridgeDay ? "warning" : "success"}">
          <i class="fa-solid fa-info-circle"></i>
          ${lw.needBridgeDay
            ? "Requires taking a bridge day off"
            : "No extra days off needed!"}
        </div>

        <div class="lw-days-visual">
          ${buildDays(start, lw.dayCount)}
        </div>
      </div>
    `;
  });
}


longWeekendsBtn.addEventListener("click", function () {
  hideAllViews();
  longWeekendsView.style.display = "block";
  loadLongWeekends();
});
 

document.addEventListener("click", function (e) {
  let btn = e.target.closest(".holiday-action-btn");
  if (!btn) return;

  let startDate = btn.dataset.start;
  let endDate = btn.dataset.end;
  let dayCount = btn.dataset.days;

  let myPlans = JSON.parse(localStorage.getItem("myPlans")) || [];

  let id = startDate + "_" + endDate;

  let exists = myPlans.find(p => p.id === id);
  if (exists) return;

  myPlans.push({
    id: id,
    startDate: startDate,
    endDate: endDate,
    dayCount: dayCount,
    country: localStorage.getItem("countryCode"),
    year: localStorage.getItem("year")
  });

  localStorage.setItem("myPlans", JSON.stringify(myPlans));

  btn.innerHTML = `<i class="fa-solid fa-heart"></i>`;
});


const currencyBtn = document.getElementById("currency");
const convertBtn = document.getElementById("convert-btn");
const currencyView = document.getElementById("currency-view");
const allViews = document.querySelectorAll(".view");

const amountInput = document.getElementById("currency-amount");
const fromSelect = document.getElementById("currency-from");
const toSelect = document.getElementById("currency-to");

const API_KEY = "805842951e5953ad31497176";
const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest`;

currencyBtn.addEventListener("click", async () => {
  allViews.forEach(v => v.style.display = "none");
  currencyView.style.display = "block";

  const countryCurrency = localStorage.getItem("countryCurrency") || "USD";

  if (![...toSelect.options].some(opt => opt.value === countryCurrency)) {
    const newOption = document.createElement("option");
    newOption.value = countryCurrency;
    newOption.textContent = countryCurrency;
    toSelect.appendChild(newOption);
  }
  toSelect.value = countryCurrency;

  convertCurrency();
});

convertBtn.addEventListener("click", convertCurrency);

async function convertCurrency() {
  const amount = Number(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;

  if (!amount || amount <= 0) return;

  try {
    const res = await fetch(`${BASE_URL}/${from}`);
    const data = await res.json();

    if (data.result !== "success") return;

    const rate = data.conversion_rates[to];
    if (!rate) return;

    const convertedAmount = amount * rate;

    const resultBox = document.getElementById("currency-result");
    resultBox.querySelector(".conversion-from .amount").textContent = amount.toFixed(2);
    resultBox.querySelector(".conversion-from .currency-code").textContent = from;

    resultBox.querySelector(".conversion-to .amount").textContent = convertedAmount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    resultBox.querySelector(".conversion-to .currency-code").textContent = to;

    resultBox.querySelector(".exchange-rate-info p").textContent = `1 ${from} = ${rate} ${to}`;
    resultBox.querySelector(".exchange-rate-info small").textContent = `Last updated: ${new Date().toLocaleDateString()}`;

  } catch (err) {
    console.error("Error converting currency:", err);
  }
}




const sunTimesBtn = document.getElementById("sunTimes");
const sunTimesView = document.getElementById("sun-times-view");

const sunTimesContent = document.getElementById("sun-times-content");

const dawnEl = document.querySelector(".sun-time-card.dawn .time");
const sunriseEl = document.querySelector(".sun-time-card.sunrise .time");
const noonEl = document.querySelector(".sun-time-card.noon .time");
const sunsetEl = document.querySelector(".sun-time-card.sunset .time");
const duskEl = document.querySelector(".sun-time-card.dusk .time");
const dayLengthEl = document.querySelector(".sun-time-card.daylight .time");
const dayProgressFill = document.querySelector(".day-progress-fill");


sunTimesBtn.addEventListener("click", () => {
  allViews.forEach(v => (v.style.display = "none"));
  sunTimesView.style.display = "block";

  loadSunTimes();
});


async function loadSunTimes() {
  const city = localStorage.getItem("city") || "Cairo";
  const country = localStorage.getItem("country") || "Egypt";
  const lat = Number(localStorage.getItem("lat")) || 30.0444; 
  const lng = Number(localStorage.getItem("lng")) || 31.2357; 

  sunTimesContent.querySelector(".sun-location h2").textContent = `${city}`;
  sunTimesContent.querySelector(".sun-location p").textContent = `Sun times for ${city}, ${country}`;

  const today = new Date();
  sunTimesContent.querySelector(".sun-date-display .date").textContent =
    today.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  sunTimesContent.querySelector(".sun-date-display .day").textContent =
    today.toLocaleDateString(undefined, { weekday: "long" });

  try {
    const res = await fetch(`https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&formatted=0`);
    const data = await res.json();

    if (data.status !== "OK") {
      console.error("Error fetching sun times");
      return;
    }

    const sunrise = new Date(data.results.sunrise);
    const sunset = new Date(data.results.sunset);
    const civilTwilightBegin = new Date(data.results.civil_twilight_begin);
    const civilTwilightEnd = new Date(data.results.civil_twilight_end);
    const solarNoon = new Date(data.results.solar_noon);

    const dayLengthSec = data.results.day_length;
    const dayLengthMinutes = Math.floor(dayLengthSec / 60);
    const hours = Math.floor(dayLengthMinutes / 60);
    const minutes = dayLengthMinutes % 60;

    dawnEl.textContent = formatTime(civilTwilightBegin);
    sunriseEl.textContent = formatTime(sunrise);
    noonEl.textContent = formatTime(solarNoon);
    sunsetEl.textContent = formatTime(sunset);
    duskEl.textContent = formatTime(civilTwilightEnd);
    dayLengthEl.textContent = `${hours}h ${minutes}m`;

    const dayPercent = (dayLengthMinutes / (24 * 60)) * 100;
    dayProgressFill.style.width = `${dayPercent.toFixed(1)}%`;

  } catch (err) {
    console.error("Error loading sun times:", err);
  }
}


function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}



hideAllViews();
document.querySelector("#dashboard-view").style.display = "block";
