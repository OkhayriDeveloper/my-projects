import { useState, useEffect, useCallback, type FormEvent } from "react";
type WeatherDeta = {
  name: string;
  country?: string;
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
};
function getWeatherDescription(code: number): string {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55].includes(code)) return "Drizzle";
  if ([56, 57].includes(code)) return "Freezing drizzle";
  if ([61, 63, 65].includes(code)) return "Rain";
  if ([66, 67].includes(code)) return "Freezing rain";
  if ([71, 73, 75, 77].includes(code)) return "Snow";
  if ([80, 81, 82].includes(code)) return "Rain showers";
  if ([85, 86].includes(code)) return "Snow showers";
  if (code === 95) return "Thunderstorm";
  if ([96, 99].includes(code)) return "Thunderstorm with hail";

  return "Unknown weather";
}

function getWeatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if ([1, 2].includes(code)) return "🌤️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";

  return "🌤️";
}


function WaetharApp() {
 const[sity,setsity] =useState("Tehran")
 const[weather,setweather] = useState <  WeatherDeta |null>(null) 
 const[loding,setloding] = useState(false)
 const[error,seterror] = useState("")
 

const getweather = useCallback(async (cityName: string, signal?: AbortSignal) => {
  try {
    setloding(true);
    seterror("");

    // مرحله اول: پیدا کردن مختصات شهر
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`,
      { signal }
    );

    if (!geoResponse.ok) {
      throw new Error("Unable to search for city");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found");
    }

    const location = geoData.results[0];

    // مرحله دوم: دریافت اطلاعات آب‌وهوا
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,
      { signal }
    );

    if (!weatherResponse.ok) {
      throw new Error("Unable to get weather information");
    }

    const weatherData: Omit<WeatherDeta, "name" | "country"> =
      await weatherResponse.json();

    setweather({
      ...weatherData,
      name: location.name,
      country: location.country,
    });

 } catch (error) {
  if (error instanceof Error && error.name === "AbortError") {
    return;
  }

  console.error("Weather API Error:", error);

  if (error instanceof Error) {
    seterror(error.message);
  } else {
    seterror(String(error));
  }

  setweather(null);
} finally {
    if (!signal?.aborted) {
      setloding(false);
    }
  }
}, []);

useEffect(() => {
  const controller = new AbortController();

  const loadWeather = async () => {
    await getweather("Tehran", controller.signal);
  };

  loadWeather();

  return () => {
    controller.abort();
  };
}, [getweather]);
function handelSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (!sity.trim()) {
    return;
  }

  getweather(sity);
}

return(
    <div className=" min-h-screen bg-linear-to-br from-sky-400 via-blue-500 to-indigo-700 px-4 py-8 text-white">
      <div className=" mx-auto max-w-6xl">
        <header className=" mb-8 flex items-center justify-between">
          <div>
            <h1 className=" text-xl font-bold">
            Skycast⛅
           </h1>
          </div>
          <div className=" text-5xl ">
            {weather ? getWeatherIcon(weather.current.weather_code) : "⛅"}
          </div>
        </header>
        <form 
        onSubmit={handelSubmit}
        className=" mb-8 flex gap-3">
          
          <input 
          value={sity}
          onChange={(event)=> setsity(event.target.value)}
          placeholder=" search city....."
          className=" flex-1 rounded-full border border-white/30 bg-white/20 outline-0 backdrop-blur-xl focus:ring-2 focus:ring-white px-5 py-4 duration-500"
          type="text" />
          <button 
          type="submit"
          disabled = {loding}
          className=" rounded-full bg-white px-6 font-bold text-blue-600 transition hover:scale-105 disabled:opacity-50"
          >
            {loding ? "Looding...." : "Search"}
          </button>
        </form> 
        {loding && (
          <div className=" flex flex-col items-center justify-center py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-white"></div>
             <p className="mt-5 text-lg">loding weather .....</p>
          </div>
        )}
        {!loding && error &&(
          <div className=" rounded-3xl border border-red-300/30 bg-red-500/20 p-8 text-center backdrop-blur-xl">
            <div className=" mb-2 text-white/80">
                 ❌
            </div>
            <h2 className=" text-2xl font-semibold">somerhing went worng</h2>
            <p className=" mt-2 text-white/80">{error}</p>
            <button
            onClick={()=>{
              getweather(sity)
            }}
            className=" mt-6 rounded-xl bg-white px-6 py-3 font-semibold text-red-600">
              try agin
            </button>
          </div>
        )}
        {/* weather */}
        {!loding && !error && weather &&(
          <div className=" space-y-6 ">
            <div className=" rounded-lg border border-white/20 bg-white/15 p-6 shadow-2xl backdrop-blur-2xl sm:p-10">
            <div className=" flex flex-col items-center justify-between gap-8 md:flex-row">
              {/* location */}
              <div className=" ">
                <p className="text-white/60">
                current weather
                </p>
                <h2 className=" mt-2 text-5xl font-bold">
                  {weather.name}
                </h2>
                <p className=" mt-1 text-white/70">
                {weather.country}
                </p>
                <p className=" mt-4 text-white/70">
                {getWeatherDescription(weather.current.weather_code)}
                </p>
              </div>
              {/* temp */}
              <div className=" flex items-center gap-4">
                <div className="text-7xl">
  {getWeatherIcon(weather.current.weather_code)}
</div>

<div>
  <p className="text-7xl font-bold">
    {Math.round(weather.current.temperature_2m)}°
  </p>
</div>
              </div>
            </div>
            {/* temp range */}
            <div className=" mt-8 flex gap-4 text-lg">
             <span>
                ⬆️
                {Math.round(weather.daily.temperature_2m_max[0] ?? 0)}
              </span>

              <span>
                ⬇️
               {Math.round(weather.daily.temperature_2m_min[0] ?? 0)} 
              </span>
            </div>
            </div>
            <div className=" grid grid-cols-2 gap-4 md:grid-cols-4">
              <div className=" rounded-3xl border border-white/20 bg-white/15 p-6 backdrop-blur-xl">
              <p className=" text-white/60">
              Humidity
              </p>
              <p>
               {weather.current.relative_humidity_2m}% 
              </p>
              <p>
                💧 Moinsture
              </p>
              </div>
              <div className="rounded-3xl border border-white/20 bg-white/15 p-6 backdrop-blur-2xl">
              <p className=" text-white/60">
              Wind 
              </p>
              <p>
                {weather.current.wind_speed_10m.toFixed(1)} km/h
              </p>
              <p>
                💨 Speed
              </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
)

}
export default WaetharApp