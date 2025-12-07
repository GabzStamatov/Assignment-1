// app/api/weather/route.js

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get('q') || 'Dublin'; // default city

    // WeatherAPI key:
    const apiKey = '88de544dedc340d2866175259250712';

    if (!apiKey) {
      return Response.json(
        { error: 'Missing API key' },
        { status: 500 }
      );
    }

    const apiUrl = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(
      q
    )}&aqi=no`;

    const res = await fetch(apiUrl);
    const data = await res.json();

    if (!res.ok || data.error) {
      console.error('Weather API error:', data.error);
      return Response.json(
        { error: data.error?.message || 'Failed to fetch weather' },
        { status: 500 }
      );
    }

    // Live data only
    return Response.json({
      location: data.location?.name,
      country: data.location?.country,
      temp_c: data.current?.temp_c,
      condition: data.current?.condition?.text,
      icon: data.current?.condition?.icon,
      source: 'live',
    });
  } catch (err) {
    console.error('Weather API route error:', err);
    return Response.json(
      { error: 'Unexpected weather API error' },
      { status: 500 }
    );
  }
}
