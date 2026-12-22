// Site details. Fill these in once; every section reads from here.
window.DW_CONFIG = {
  phone: "+91 99454 12512",            // e.g. "+91 98xxxxxxxx"  (shown in Contact, used for the Call button)
  whatsapp: "",         // digits only with country code, e.g. "9198xxxxxxxx" (enquiry form opens WhatsApp when set)
  email: "info@dwaarakainteriors.com",            // enquiry form falls back to email when WhatsApp is empty
  address: "2nd Floor, No-14, 18th Main Rd, near Maharaja Agrasen Hospital, Revenue Layout, Praghathi Pura, Padmanabhanagar, Bengaluru, Karnataka 560070",
  mapsUrl: "https://share.google/njV46HT7q9fkdJi9k",          // Google Maps link to the studio
  googleReviewsUrl: "https://share.google/njV46HT7q9fkdJi9k", // link to the Google Business listing; the reviews block stays hidden until this is set
  // Rating shown on the site. Read from the Google listing on the date below; replaced by live figures once api/reviews.js is configured.
  googleRating: 4.9,
  googleReviewCount: 61,
  googleAsOf: "22 December 2026",
  instagram: "https://www.instagram.com/dwaarakainteriors_/",
  facebook: "https://www.facebook.com/profile.php?id=61550339926012",
  youtube: "https://www.youtube.com/channel/UC1Doo7NAKjnDZKaJkS7RbQg"
};
// Reviews shown as cards. Real ones only, e.g. pasted from the Google listing:
// { quote: "...", name: "...", rating: 5, detail: "Google review" }
// The Testimonials section stays hidden while this list is empty.
window.DW_TESTIMONIALS = [];
