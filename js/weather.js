const weatherContainer =
document.getElementById("weather");

if(weatherContainer){

loadWeather();

}

async function loadWeather(){

try{

const response =
await fetch(
"https://api.open-meteo.com/v1/forecast?latitude=5.9804&longitude=116.0735&current=temperature_2m,weather_code,windspeed_10m"
);

const data =
await response.json();

const current =
data.current;

weatherContainer.innerHTML=`

<div class="weather-card">

<h3>🌤 Kota Kinabalu Weather</h3>

<h2>${current.temperature_2m}°C</h2>

<p>

Wind Speed:
${current.windspeed_10m} km/h

</p>

</div>

`;

}

catch(error){

weatherContainer.innerHTML=`

<div class="weather-card">

Unable to load weather.

</div>

`;

}

}