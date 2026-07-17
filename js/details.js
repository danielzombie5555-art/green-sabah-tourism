const params = new URLSearchParams(window.location.search);
const id = params.get("id");

fetch("data/destinations.json")
.then(response => response.json())
.then(data => {

    const place = data.find(item => item.id == id);

    if (!place) {
        document.getElementById("destination-details").innerHTML =
        "<h1>Destination not found.</h1>";
        return;
    }

    document.getElementById("destination-details").innerHTML = `

        <img class="detail-image" src="${place.image}" data-destination-name="${place.name}" alt="${place.name}">

        <h1>${place.name}</h1>

        <h3>📍 ${place.location}</h3>

        <h3>Category: ${place.category}</h3>

        <p>${place.description}</p>

        <h3>🌱 Sustainability Score</h3>

        <div class="eco-score">

            <h2>${place.ecoScore}/100</h2>

            <p>${getEcoBadge(place.ecoScore)}</p>

        </div>

        <h3>Interesting Facts</h3>

        <p>${place.facts}</p>

        <h3>Activities</h3>

        <p>${place.activities}</p>

        <h3>Travel Tips</h3>

        <p>${place.tips}</p>

        <button id="favBtn">❤️ Add to Favourite</button>

    `;

    // =========================
    // LEAFLET MAP
    // =========================

    const map = L.map("map").setView(
        [place.latitude, place.longitude],
        11
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

    L.marker([place.latitude, place.longitude])
        .addTo(map)
        .bindPopup(place.name)
        .openPopup();

    // =========================
    // FAVOURITE
    // =========================

    const favBtn = document.getElementById("favBtn");

    let favourites =
        JSON.parse(localStorage.getItem("favourites")) || [];

    if (favourites.includes(place.id)) {
        favBtn.innerHTML = "❤️ Saved";
    }

    favBtn.addEventListener("click", () => {

        if (!favourites.includes(place.id)) {

            favourites.push(place.id);

            localStorage.setItem(
                "favourites",
                JSON.stringify(favourites)
            );

            favBtn.innerHTML = "❤️ Saved";

            alert("Destination added to favourites!");

        } else {

            favourites = favourites.filter(
                item => item !== place.id
            );

            localStorage.setItem(
                "favourites",
                JSON.stringify(favourites)
            );

            favBtn.innerHTML = "❤️ Add to Favourite";

            alert("Destination removed from favourites!");

        }

    });

});

function getEcoBadge(score){

    if(score >= 90){
        return "🏆 Eco Champion - Excellent Sustainable Destination";
    }

    else if(score >= 75){
        return "🌿 Green Destination - Good Sustainability";
    }

    else{
        return "🌱 Developing Sustainable Practices";
    }

}/* =========================================
   GREEN SABAH - DETAILS.JS
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    loadDestinationDetails
);


/* =========================================
   LOAD DESTINATION DETAILS
========================================= */

async function loadDestinationDetails() {
    const container =
        document.getElementById(
            "details-container"
        );

    if (!container) {
        return;
    }

    const parameters =
        new URLSearchParams(
            window.location.search
        );

    const destinationId =
        parameters.get("id");

    if (!destinationId) {
        displayError(
            "No destination was selected."
        );

        return;
    }

    try {
        const response = await fetch(
            "data/destinations.json"
        );

        if (!response.ok) {
            throw new Error(
                "Unable to load destination data."
            );
        }

        const destinations =
            await response.json();

        const destination =
            destinations.find(
                function (item) {
                    return String(item.id) ===
                        String(destinationId);
                }
            );

        if (!destination) {
            displayError(
                "Destination not found."
            );

            return;
        }

        displayDestination(destination);

    } catch (error) {
        console.error(error);

        displayError(
            "Unable to load destination details. " +
            "Please use Live Server and check destinations.json."
        );
    }
}


/* =========================================
   DISPLAY DESTINATION
========================================= */

function displayDestination(destination) {
    const container =
        document.getElementById(
            "details-container"
        );

    const isFavourite =
        checkFavourite(destination.id);

    document.title =
        `${destination.name} | Green Sabah Explorer`;

    container.innerHTML = `
        <article class="details-container">

            <div class="details-image-wrapper">

                <img
                    class="detail-image"
                    src="${escapeHTML(destination.image)}"
                    data-destination-name="${escapeHTML(destination.name)}"
                    alt="${escapeHTML(destination.name)}"
                    onerror="
                        this.onerror=null;
                        this.src='images/placeholder.jpg';
                    "
                >

                <div class="details-overlay">

                    <h1>
                        ${escapeHTML(destination.name)}
                    </h1>

                    <p>
                        📍 ${escapeHTML(destination.location)}
                    </p>

                </div>

            </div>

            <div class="details-content">

                <div class="details-top-info">

                    <div class="details-badges">

                        <span class="detail-badge">
                            🧭 ${escapeHTML(destination.category)}
                        </span>

                        <span class="detail-badge">
                            🌿 Eco Score:
                            ${escapeHTML(destination.ecoScore)}
                        </span>

                    </div>

                    <button
                        type="button"
                        id="detailsFavouriteButton"
                        class="details-favourite-btn"
                    >
                        ${
                            isFavourite
                                ? "❤️ Saved to Favourite"
                                : "🤍 Add to Favourite"
                        }
                    </button>

                </div>

                <section class="details-description">

                    <h2>About This Destination</h2>

                    <p>
                        ${escapeHTML(destination.description)}
                    </p>

                </section>

                <div class="details-grid">

                    <section class="detail-section">

                        <h2>💡 Interesting Facts</h2>

                        <p>
                            ${escapeHTML(destination.facts)}
                        </p>

                    </section>

                    <section class="detail-section">

                        <h2>🎒 Activities</h2>

                        ${createList(destination.activities)}

                    </section>

                    <section class="detail-section">

                        <h2>♻️ Sustainable Tips</h2>

                        ${createList(destination.tips)}

                    </section>

                </div>

                <section class="details-map-box">

                    <h2>📍 Destination Location</h2>

                    <p>
                        Use these coordinates to find the
                        destination on your preferred map application.
                    </p>

                    <div class="coordinates">

                        <div class="coordinate-box">
                            Latitude:
                            ${escapeHTML(destination.latitude)}
                        </div>

                        <div class="coordinate-box">
                            Longitude:
                            ${escapeHTML(destination.longitude)}
                        </div>

                    </div>

                    <a
                        class="back-button"
                        href="https://www.google.com/maps?q=${encodeURIComponent(
                            destination.latitude +
                            "," +
                            destination.longitude
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                        style="margin-top:20px;"
                    >
                        Open Location
                    </a>

                </section>

                <div class="back-button-wrapper">

                    <a
                        href="destinations.html"
                        class="back-button"
                    >
                        ← Back to Destinations
                    </a>

                </div>

            </div>

        </article>
    `;

    const favouriteButton =
        document.getElementById(
            "detailsFavouriteButton"
        );

    favouriteButton.addEventListener(
        "click",
        function () {
            toggleFavourite(
                destination,
                favouriteButton
            );
        }
    );
}


/* =========================================
   CREATE LIST FROM TEXT
========================================= */

function createList(text) {
    if (!text) {
        return "<p>Information is not available.</p>";
    }

    const items = text
        .split(",")
        .map(function (item) {
            return item.trim();
        })
        .filter(Boolean);

    if (items.length <= 1) {
        return `
            <p>${escapeHTML(text)}</p>
        `;
    }

    return `
        <ul>
            ${items
                .map(function (item) {
                    return `
                        <li>${escapeHTML(item)}</li>
                    `;
                })
                .join("")}
        </ul>
    `;
}


/* =========================================
   FAVOURITE SYSTEM
========================================= */

function getFavourites() {
    try {
        const saved =
            localStorage.getItem(
                "greenSabahFavourites"
            );

        return saved
            ? JSON.parse(saved)
            : [];

    } catch (error) {
        return [];
    }
}


function saveFavourites(favourites) {
    localStorage.setItem(
        "greenSabahFavourites",
        JSON.stringify(favourites)
    );
}


function checkFavourite(destinationId) {
    return getFavourites().some(
        function (item) {
            return String(item.id) ===
                String(destinationId);
        }
    );
}


function toggleFavourite(
    destination,
    button
) {
    let favourites = getFavourites();

    const existingIndex =
        favourites.findIndex(
            function (item) {
                return String(item.id) ===
                    String(destination.id);
            }
        );

    if (existingIndex >= 0) {
        favourites.splice(existingIndex, 1);

        button.textContent =
            "🤍 Add to Favourite";

    } else {
        favourites.push(destination);

        button.textContent =
            "❤️ Saved to Favourite";
    }

    saveFavourites(favourites);
}


/* =========================================
   ERROR MESSAGE
========================================= */

function displayError(message) {
    const container =
        document.getElementById(
            "details-container"
        );

    container.innerHTML = `
        <div class="error-message">
            <h2>Destination Error</h2>

            <p>${escapeHTML(message)}</p>

            <a
                href="destinations.html"
                class="back-button"
            >
                Back to Destinations
            </a>
        </div>
    `;
}


/* =========================================
   ESCAPE HTML
========================================= */

function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}