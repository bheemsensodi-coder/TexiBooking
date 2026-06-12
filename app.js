const places = [
  "Dantewada Bus Stand",
  "Dantewada Town",
  "Danteshwari Mandir",
  "Dantewada Railway Station",
  "Collectorate Dantewada",
  "Chitalanka",
  "Balpet",
  "Teknar",
  "Kumharras",
  "Gadapal",
  "Geedam",
  "Haram",
  "Javanga",
  "Kasoli",
  "Kodenar",
  "Karli",
  "Palnar",
  "Katekalyan",
  "Kuwakonda",
  "Mokhpal",
  "Nakuldongri",
  "Sameli",
  "Bacheli",
  "Kirandul",
  "NMDC Checkpost",
  "Barsur",
  "Bhansi",
  "Faraspal",
  "Metapal",
  "Bhairamgarh",
  "Bijapur",
  "Jagdalpur",
];

const rideTypes = [
  { id: "sedan", name: "Sedan", detail: "Swift Dzire type", base: 120, perKm: 17 },
  { id: "suv", name: "SUV", detail: "Bolero / Neo type", base: 160, perKm: 22 },
  { id: "family", name: "Family", detail: "Ertiga 6 seater", base: 190, perKm: 25 },
];

const distances = {
  "Dantewada Bus Stand-Danteshwari Mandir": 3,
  "Dantewada Bus Stand-Dantewada Railway Station": 4,
  "Dantewada Bus Stand-Collectorate Dantewada": 2,
  "Dantewada Bus Stand-Geedam": 14,
  "Dantewada Bus Stand-Bacheli": 31,
  "Dantewada Bus Stand-Kirandul": 42,
  "Dantewada Bus Stand-NMDC Checkpost": 30,
  "Dantewada Bus Stand-Barsur": 32,
  "Dantewada Bus Stand-Jagdalpur": 82,
};

const fixedFares = {
  "Geedam-Dantewada Bus Stand": { fare: 30, km: 15 },
  "Geedam-Dantewada Town": { fare: 30, km: 15 },
  "Geedam-Danteshwari Mandir": { fare: 30, km: 15 },
  "Geedam-Bacheli": { fare: 80, km: 45 },
  "Gadapal-Dantewada Bus Stand": { fare: 50, km: 18 },
  "Gadapal-Dantewada Town": { fare: 50, km: 18 },
  "Dantewada Bus Stand-Katekalyan": { fare: 70, km: 38 },
  "Dantewada Town-Katekalyan": { fare: 70, km: 38 },
  "Dantewada Bus Stand-Barsur": { fare: 60, km: 32 },
  "Dantewada Town-Barsur": { fare: 60, km: 32 },
  "Dantewada Bus Stand-Geedam": { fare: 140, km: 15 },
  "Dantewada Town-Geedam": { fare: 140, km: 15 },
  "Dantewada Bus Stand-Bijapur": { fare: 150, km: 85 },
  "Dantewada Town-Bijapur": { fare: 150, km: 85 },
};

const routeIdeas = [
  ["Fixed fare", "Geedam to Dantewada", "Rs 30 as shared by operator."],
  ["Fixed fare", "Geedam to Bacheli", "Rs 80 as shared by operator."],
  ["Fixed fare", "Gadapal to Dantewada", "Rs 50 as shared by operator."],
  ["Fixed fare", "Dantewada to Katekalyan", "Rs 70 as shared by operator."],
  ["Fixed fare", "Dantewada to Barsur", "Rs 60 as shared by operator."],
  ["Fixed fare", "Dantewada to Geedam", "Rs 140 as shared by operator."],
  ["Fixed fare", "Dantewada to Bijapur", "Rs 150 as shared by operator."],
];

let selectedRide = rideTypes[0];
let currentFare = 0;

const pickup = document.querySelector("#pickup");
const drop = document.querySelector("#drop");
const rideTypesEl = document.querySelector("#rideTypes");
const fareText = document.querySelector("#fareText");
const etaText = document.querySelector("#etaText");
const form = document.querySelector("#bookingForm");
const message = document.querySelector("#formMessage");
const recentBookings = document.querySelector("#recentBookings");

function init() {
  fillPlaces();
  fillRideTypes();
  fillRouteIdeas();
  setDefaultDate();
  updateEstimate();
  loadBookings();
  loadDrivers();

  ["change", "input"].forEach((eventName) => {
    form.addEventListener(eventName, updateEstimate);
  });

  form.addEventListener("submit", submitBooking);
}

function fillPlaces() {
  places.forEach((place) => {
    pickup.add(new Option(place, place));
    drop.add(new Option(place, place));
  });
  drop.value = "Danteshwari Mandir";
}

function fillRideTypes() {
  rideTypesEl.innerHTML = rideTypes
    .map((ride) => `
      <button class="ride-option ${ride.id === selectedRide.id ? "active" : ""}" type="button" data-ride="${ride.id}">
        <strong>${ride.name}</strong>
        <small>${ride.detail} | Rs ${ride.perKm}/km</small>
      </button>
    `)
    .join("");

  rideTypesEl.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      selectedRide = rideTypes.find((ride) => ride.id === button.dataset.ride);
      fillRideTypes();
      updateEstimate();
    });
  });
}

function fillRouteIdeas() {
  document.querySelector("#routeList").innerHTML = routeIdeas
    .map(([label, title, body]) => `
      <article>
        <span>${label}</span>
        <h3>${title}</h3>
        <p>${body}</p>
      </article>
    `)
    .join("");
}

function setDefaultDate() {
  const today = new Date();
  document.querySelector("#rideDate").value = today.toISOString().slice(0, 10);
}

function getDistance(from, to) {
  const fixedRoute = getFixedRoute(from, to);
  if (fixedRoute) return fixedRoute.km;

  if (from === to) return 0;
  const directKey = `${from}-${to}`;
  const reverseKey = `${to}-${from}`;
  if (distances[directKey]) return distances[directKey];
  if (distances[reverseKey]) return distances[reverseKey];

  const fromIndex = places.indexOf(from);
  const toIndex = places.indexOf(to);
  return Math.max(5, Math.abs(fromIndex - toIndex) * 9 + 4);
}

function updateEstimate() {
  const distance = getDistance(pickup.value, drop.value);
  const passengers = Number(document.querySelector("#passengers").value || 1);
  const fixedRoute = getFixedRoute(pickup.value, drop.value);

  currentFare = pickup.value === drop.value ? 0 : Math.round(
    fixedRoute ? fixedRoute.fare : selectedRide.base + distance * selectedRide.perKm + Math.max(0, passengers - 4) * 80
  );

  fareText.textContent = currentFare ? `Rs ${currentFare}` : "Rs 0";
  etaText.textContent = currentFare
    ? `${distance} km | ${fixedRoute ? "fixed local fare" : `approx ${Math.max(10, distance * 3)} min`}`
    : "Pickup and drop alag rakhein";
}

function getFixedRoute(from, to) {
  return fixedFares[`${from}-${to}`] || fixedFares[`${to}-${from}`];
}

async function submitBooking(event) {
  event.preventDefault();
  updateEstimate();

  const data = Object.fromEntries(new FormData(form).entries());
  data.rideType = selectedRide.name;
  data.fare = currentFare;

  message.textContent = "Booking confirm ho rahi hai...";

  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Booking failed");

    message.innerHTML = `${result.id} confirmed. Driver: ${result.driver.name}, ${result.driver.car} (${result.driver.plate}). <a href="${result.driverNotification.whatsappUrl}" target="_blank" rel="noreferrer">Driver ko WhatsApp bhejo</a>`;
    form.reset();
    selectedRide = rideTypes[0];
    fillRideTypes();
    setDefaultDate();
    pickup.value = "Dantewada Bus Stand";
    drop.value = "Danteshwari Mandir";
    updateEstimate();
    loadBookings();
  } catch (error) {
    message.textContent = error.message;
  }
}

async function loadDrivers() {
  const response = await fetch("/api/drivers");
  const drivers = await response.json();

  document.querySelector("#driverGrid").innerHTML = drivers
    .map((driver) => `
      <article>
        <span>${driver.car} | ${driver.plate}</span>
        <h3>${driver.name}</h3>
        <p>Mobile: ${driver.phone} | Rating: ${driver.rating}</p>
        <p class="driver-note">Real launch se pehle yahan asli driver name, gaadi aur mobile number daalna hai.</p>
      </article>
    `)
    .join("");
}

async function loadBookings() {
  const response = await fetch("/api/bookings");
  const bookings = await response.json();

  if (!bookings.length) {
    recentBookings.innerHTML = `<div class="empty-state">Abhi koi booking nahi hai. Pehli ride book karke dashboard dekho.</div>`;
    return;
  }

  recentBookings.innerHTML = bookings
    .map((booking) => `
      <article>
        <span>${booking.status} | ${booking.id}</span>
        <h3>${booking.pickup} to ${booking.drop}</h3>
        <p>${booking.date} at ${booking.time} | ${booking.rideType} | Rs ${booking.fare}</p>
        <p>Driver: ${booking.driver.name}, ${booking.driver.car}</p>
      </article>
    `)
    .join("");
}

init();
