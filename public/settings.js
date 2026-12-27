// Replace demo content, verify each listing, then set demo to false.
window.property = {
  demo: true,
  name: "Paresh Holiday Resort",
  whatsapp: "", // international number, digits only
  phone: "",
  email: "",
  links: {
    instagram: "",
    google: "",
    booking: "",
    airbnb: "",
    write: "",
    mmtListing: "",
    mmtReviews: "",
    goibiboListing: "",
    goibiboReviews: "",
    maps: "https://www.google.com/maps/search/?api=1&query=Mulshi%20Maharashtra%20India",
  },
  tour: "", // locally hosted video file
  reels: [], // up to five direct links to approved Instagram videos
};

// Demo scores are never used with demo disabled. Set score, total and a verified
// listing URL for each live entry. Use the platform's original scoring scale.
window.reviewPlatforms = [
  {
    name: "MakeMyTrip",
    key: "mmtListing",
    domain: "makemytrip.com",
    scale: 5,
    sample: [4.6, 218],
  },
  {
    name: "Booking.com",
    key: "booking",
    domain: "booking.com",
    scale: 10,
    sample: [9.2, 146],
  },
  {
    name: "Goibibo",
    key: "goibiboListing",
    domain: "goibibo.com",
    scale: 5,
    sample: [4.7, 185],
  },
  {
    name: "Airbnb",
    key: "airbnb",
    domain: "airbnb.com",
    scale: 5,
    sample: [4.8, 94],
  },
  {
    name: "Google",
    key: "google",
    domain: "google.com",
    scale: 5,
    sample: [4.5, 362],
  },
];
