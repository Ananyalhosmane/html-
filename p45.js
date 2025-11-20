// Replace with your free API key
const API_KEY = "47007eee321c4ec386c41459250111";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const cardsContainer = document.getElementById("cards");
const tempChartCanvas = document.getElementById("tempChart");
const chartSection = document.getElementById("chartSection");
const unitToggle = document.getElementById("unitToggle");
const unitLabel = document.getElementById("unitLabel");

let chartInstance = null;
let useFahrenheit = false;

unitToggle.addEventListener("change", () => {
  useFahrenheit = unitToggle.checked;
  unitLabel.textContent = useFahrenheit ? "°F" : "°C";
});

searchBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (!city) return alert("Enter a city name!");
  const data = await fetchWeather(city);
  if (data) renderWeatherCard(data);
});

async function fetchWeather(city) {
  try {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=5&aqi=no`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("API error");
    return await res.json();
  } catch (err) {
    alert("Error fetching data! Check API key or network.");
    console.error(err);
    return null;
  }
}

function renderWeatherCard(data) {
  cardsContainer.innerHTML = "";

  const card = document.createElement("div");
  card.className = "card";

  const cityName = document.createElement("h2");
  cityName.textContent = `${data.location.name}, ${data.location.country}`;

  const icon = document.createElement("img");
  icon.src = "https:" + data.current.condition.icon;

  const temp = document.createElement("p");
  const t = useFahrenheit ? data.current.temp_f : data.current.temp_c;
  temp.textContent = `🌡️ ${t}° ${useFahrenheit ? "F" : "C"}`;

  const cond = document.createElement("p");
  cond.textContent = `☁️ ${data.current.condition.text}`;

  const wind = document.createElement("p");
  wind.textContent = `💨 Wind: ${data.current.wind_kph} kph`;

  const humidity = document.createElement("p");
  humidity.textContent = `💧 Humidity: ${data.current.humidity}%`;

  const forecastBtn = document.createElement("button");
  forecastBtn.textContent = "Show Forecast 📈";
  forecastBtn.style.marginTop = "10px";
  forecastBtn.style.padding = "6px 12px";
  forecastBtn.style.border = "none";
  forecastBtn.style.borderRadius = "8px";
  forecastBtn.style.background = "#FFD166";
  forecastBtn.style.cursor = "pointer";
  forecastBtn.addEventListener("click", () => showForecast(data));

  card.append(cityName, icon, temp, cond, wind, humidity, forecastBtn);
  cardsContainer.appendChild(card);
}

function showForecast(data) {
  const forecast = data.forecast.forecastday;
  const labels = forecast.map(f => f.date);
  const temps = forecast.map(f => useFahrenheit ? f.day.avgtemp_f : f.day.avgtemp_c);

  chartSection.classList.remove("hidden");
  const ctx = tempChartCanvas.getContext("2d");
  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Avg Temperature",
        data: temps,
        borderColor: "#FFD166",
        backgroundColor: "rgba(255,209,102,0.3)",
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      plugins: { legend: { labels: { color: "#fff" } } },
      scales: {
        x: { ticks: { color: "#fff" } },
        y: { ticks: { color: "#fff" } }
      }
    }
  });
  document.getElementById("chartTitle").textContent = `5-Day Forecast for ${data.location.name}`;
}
