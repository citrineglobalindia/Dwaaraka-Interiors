// Live Google reviews for the home page, through Google's Places API.
// Needs one setting in Vercel (Project → Settings → Environment Variables):
//   GOOGLE_MAPS_API_KEY  = a Google Cloud API key with "Places API (New)" enabled
// Optional: GOOGLE_PLACE_ID (otherwise the listing is found by name and address).
// Google returns at most 5 reviews per listing. Results are cached for a day.
const QUERY = "Dwaaraka interiors, 18th Main Rd, Padmanabhanagar, Bengaluru 560070";
const FIELDS = ["id", "displayName", "rating", "userRatingCount", "googleMapsUri", "reviews"];
module.exports = async (req, res) => {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) { res.status(503).json({ error: "not_configured" }); return; }
  try {
    let place;
    if (process.env.GOOGLE_PLACE_ID) {
      const r = await fetch("https://places.googleapis.com/v1/places/" + encodeURIComponent(process.env.GOOGLE_PLACE_ID) + "?languageCode=en",
        { headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS.join(",") } });
      if (!r.ok) throw new Error("places " + r.status);
      place = await r.json();
    } else {
      const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS.map(f => "places." + f).join(",") },
        body: JSON.stringify({ textQuery: QUERY, languageCode: "en", maxResultCount: 1 })
      });
      if (!r.ok) throw new Error("places " + r.status);
      place = ((await r.json()).places || [])[0];
    }
    if (!place) { res.status(404).json({ error: "not_found" }); return; }
    const reviews = (place.reviews || []).map(v => ({
      rating: v.rating,
      text: (v.text && v.text.text) || (v.originalText && v.originalText.text) || "",
      author: (v.authorAttribution && v.authorAttribution.displayName) || "",
      authorUrl: (v.authorAttribution && v.authorAttribution.uri) || "",
      photo: (v.authorAttribution && v.authorAttribution.photoUri) || "",
      when: v.relativePublishTimeDescription || ""
    })).filter(v => v.text);
    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate=604800");
    res.status(200).json({ name: place.displayName && place.displayName.text, rating: place.rating, count: place.userRatingCount, url: place.googleMapsUri, placeId: place.id, reviews });
  } catch (e) { res.status(502).json({ error: "upstream" }); }
};
