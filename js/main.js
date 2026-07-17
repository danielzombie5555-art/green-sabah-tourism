/* =========================================
   GREEN SABAH EXPLORER - MAIN.JS
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    loadFeaturedDestinations();
    initializeStatisticsCounter();
    initializeScrollAnimation();
    initializeSabahMap();
});


/* =========================================
   SEARCH DESTINATION
========================================= */

function searchDestination() {
    const searchInput = document.getElementById("homeSearch");

    if (!searchInput) {
        return;
    }

    const searchValue = searchInput.value.trim();

    if (searchValue === "") {
        alert("Please enter a destination name.");
        searchInput.focus();
        return;
    }

    window.location.href =
        "destinations.html?search=" +
        encodeURIComponent(searchValue);
}


/* Search when Enter key is pressed */

const homeSearchInput = document.getElementById("homeSearch");

if (homeSearchInput) {
    homeSearchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            searchDestination();
        }
    });
}


/* =========================================
   LOAD FEATURED DESTINATIONS
========================================= */

async function loadFeaturedDestinations() {
    const featuredContainer =
        document.getElementById("featured-container");

    if (!featuredContainer) {
        return;
    }

    featuredContainer.innerHTML = `
        <div class="loading">
            Loading featured destinations...
        </div>
    `;

    try {
        const response = await fetch("data/destinations.json");

        if (!response.ok) {
            throw new Error(
                "Unable to load destinations.json"
            );
        }

        const destinations = await response.json();

        if (!Array.isArray(destinations)) {
            throw new Error(
                "Destination data must be an array."
            );
        }

        const featuredNames = [
            "Mount Kinabalu",
            "Sipadan Island",
            "Danum Valley",
            "Kundasang",
            "Sepilok Orangutan Rehabilitation Centre",
            "Mari Mari Cultural Village"
        ];

        let featuredDestinations = destinations.filter(
            function (destination) {
                return featuredNames.some(function (name) {
                    return destination.name
                        .toLowerCase()
                        .includes(name.toLowerCase());
                });
            }
        );

        /*
        If the named destinations are not found,
        use the first six destinations.
        */

        if (featuredDestinations.length < 6) {
            featuredDestinations = destinations.slice(0, 6);
        } else {
            featuredDestinations =
                featuredDestinations.slice(0, 6);
        }

        displayFeaturedDestinations(
            featuredDestinations,
            featuredContainer
        );

    } catch (error) {
        console.error(error);

        featuredContainer.innerHTML = `
            <div class="error-message">
                <h3>Unable to load destinations</h3>
                <p>
                    Please check that
                    <strong>data/destinations.json</strong>
                    exists and run the website using Live Server.
                </p>
            </div>
        `;
    }
}


/* =========================================
   DISPLAY FEATURED CARDS
========================================= */

function displayFeaturedDestinations(
    destinations,
    container
) {
    container.innerHTML = "";

    if (destinations.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h2>No destinations found</h2>
                <p>
                    Please add destination information
                    inside destinations.json.
                </p>
            </div>
        `;

        return;
    }

    destinations.forEach(function (destination) {
        const destinationCard =
            createDestinationCard(destination);

        container.appendChild(destinationCard);
    });
}


/* =========================================
   CREATE DESTINATION CARD
========================================= */

function createDestinationCard(destination) {
    const card = document.createElement("article");

    card.className = "card fade-up";

    const destinationId =
        destination.id || destination.name;

    const destinationImage =
        destination.image ||
        "images/destinations/placeholder.jpg";

    const destinationName =
        destination.name ||
        "Sabah Destination";

    const destinationLocation =
        destination.location ||
        "Sabah, Malaysia";

    const destinationDescription =
        destination.description ||
        "Discover this beautiful destination in Sabah.";

    const destinationCategory =
        destination.category ||
        "Attraction";

    const ecoScore =
        destination.ecoScore ||
        destination.sustainabilityScore ||
        "N/A";

    card.innerHTML = `
        <img
            src="${destinationImage}"
            data-destination-name="${destinationName}"
            alt="${destinationName}"
            loading="lazy"
            onerror="
                this.onerror=null;
                this.src='images/destinations/placeholder.jpg';
            "
        >

        <span class="category-badge">
            ${destinationCategory}
        </span>

        <h3>${destinationName}</h3>

        <p>
            <strong>📍 ${destinationLocation}</strong>
        </p>

        <p>
            ${shortenText(destinationDescription, 120)}
        </p>

        <div class="eco-badge">
            🌿 Eco Score: ${ecoScore}
        </div>

        <button
            type="button"
            onclick="openDestinationDetails(
                '${encodeURIComponent(destinationId)}'
            )"
        >
            View Details
        </button>
    `;

    return card;
}


/* =========================================
   OPEN DESTINATION DETAILS
========================================= */

function openDestinationDetails(destinationId) {
    const decodedId =
        decodeURIComponent(destinationId);

    window.location.href =
        "details.html?id=" +
        encodeURIComponent(decodedId);
}


/* =========================================
   SHORTEN DESCRIPTION
========================================= */

function shortenText(text, maximumLength) {
    if (!text) {
        return "";
    }

    if (text.length <= maximumLength) {
        return text;
    }

    return text.substring(0, maximumLength).trim() + "...";
}


/* =========================================
   STATISTICS COUNTER
========================================= */

function initializeStatisticsCounter() {
    const counters =
        document.querySelectorAll(".counter");

    if (counters.length === 0) {
        return;
    }

    let counterStarted = false;

    const statisticsSection =
        document.querySelector(".statistics");

    if (!statisticsSection) {
        startCounters(counters);
        return;
    }

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (
                    entry.isIntersecting &&
                    !counterStarted
                ) {
                    counterStarted = true;
                    startCounters(counters);
                    observer.disconnect();
                }
            });
        },
        {
            threshold: 0.25
        }
    );

    observer.observe(statisticsSection);
}


/* Start counter animation */

function startCounters(counters) {
    counters.forEach(function (counter) {
        const target =
            Number(counter.dataset.target) || 0;

        const duration = 1500;
        const frameRate = 30;
        const totalFrames =
            duration / frameRate;

        let currentFrame = 0;

        const timer = setInterval(function () {
            currentFrame++;

            const progress =
                currentFrame / totalFrames;

            const currentValue =
                Math.round(target * progress);

            counter.textContent =
                currentValue >= target
                    ? target + getCounterSymbol(target)
                    : currentValue;

            if (currentFrame >= totalFrames) {
                clearInterval(timer);

                counter.textContent =
                    target + getCounterSymbol(target);
            }

        }, frameRate);
    });
}


/* Add appropriate symbols */

function getCounterSymbol(target) {
    if (target === 95) {
        return "%";
    }

    return "+";
}


/* =========================================
   SCROLL ANIMATION
========================================= */

function initializeScrollAnimation() {
    const animatedElements =
        document.querySelectorAll(
            ".card, .stat-box, .weather-section, " +
            ".map-section, .tips"
        );

    animatedElements.forEach(function (element) {
        element.classList.add("fade-up");
    });

    const animationObserver =
        new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add(
                            "visible"
                        );

                        animationObserver.unobserve(
                            entry.target
                        );
                    }
                });
            },
            {
                threshold: 0.12
            }
        );

    animatedElements.forEach(function (element) {
        animationObserver.observe(element);
    });
}


/* =========================================
   LEAFLET SABAH MAP
========================================= */

async function initializeSabahMap() {
    const mapElement =
        document.getElementById("map");

    if (!mapElement) {
        return;
    }

    if (typeof L === "undefined") {
        mapElement.innerHTML = `
            <div class="error-message">
                Leaflet map library is not loaded.
            </div>
        `;

        return;
    }

    const sabahMap = L.map("map").setView(
        [5.9804, 116.0735],
        7
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                "&copy; OpenStreetMap contributors"
        }
    ).addTo(sabahMap);

    try {
        const response = await fetch(
            "data/destinations.json"
        );

        if (!response.ok) {
            throw new Error(
                "Unable to load map destination data."
            );
        }

        const destinations = await response.json();

        destinations.forEach(function (destination) {
            addDestinationMarker(
                sabahMap,
                destination
            );
        });

    } catch (error) {
        console.error(
            "Map destination error:",
            error
        );

        addDefaultMapMarkers(sabahMap);
    }

    /*
    Fixes map display when the section
    loads after the page layout.
    */

    setTimeout(function () {
        sabahMap.invalidateSize();
    }, 300);
}


/* =========================================
   ADD DESTINATION MARKER
========================================= */

function addDestinationMarker(
    map,
    destination
) {
    const coordinates =
        getDestinationCoordinates(destination);

    if (!coordinates) {
        return;
    }

    const latitude = coordinates.latitude;
    const longitude = coordinates.longitude;

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
    ) {
        return;
    }

    const name =
        destination.name ||
        "Sabah Destination";

    const location =
        destination.location ||
        "Sabah";

    const ecoScore =
        destination.ecoScore ||
        destination.sustainabilityScore ||
        "N/A";

    const destinationId =
        destination.id ||
        destination.name;

    const marker = L.marker([
        latitude,
        longitude
    ]).addTo(map);

    marker.bindPopup(`
        <div style="
            min-width:190px;
            text-align:center;
            font-family:Arial,sans-serif;
        ">
            <h3 style="
                color:#1b5e20;
                margin-bottom:6px;
            ">
                ${name}
            </h3>

            <p style="margin-bottom:5px;">
                📍 ${location}
            </p>

            <p style="margin-bottom:10px;">
                🌿 Eco Score: ${ecoScore}
            </p>

            <a
                href="details.html?id=${encodeURIComponent(
                    destinationId
                )}"
                style="
                    display:inline-block;
                    padding:8px 14px;
                    border-radius:20px;
                    background:#1b5e20;
                    color:white;
                    text-decoration:none;
                "
            >
                View Details
            </a>
        </div>
    `);
}


/* =========================================
   READ DIFFERENT COORDINATE FORMATS
========================================= */

function getDestinationCoordinates(destination) {
    if (
        destination.coordinates &&
        typeof destination.coordinates ===
            "object"
    ) {
        const latitude = Number(
            destination.coordinates.latitude ??
            destination.coordinates.lat
        );

        const longitude = Number(
            destination.coordinates.longitude ??
            destination.coordinates.lng ??
            destination.coordinates.lon
        );

        return {
            latitude: latitude,
            longitude: longitude
        };
    }

    const latitude = Number(
        destination.latitude ??
        destination.lat
    );

    const longitude = Number(
        destination.longitude ??
        destination.lng ??
        destination.lon
    );

    if (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude)
    ) {
        return {
            latitude: latitude,
            longitude: longitude
        };
    }

    return null;
}


/* =========================================
   DEFAULT MARKERS
   Used when destinations.json fails.
========================================= */

function addDefaultMapMarkers(map) {
    const defaultDestinations = [
        {
            name: "Mount Kinabalu",
            latitude: 6.0753,
            longitude: 116.5588
        },
        {
            name: "Kundasang",
            latitude: 6.0152,
            longitude: 116.5898
        },
        {
            name: "Sepilok",
            latitude: 5.8641,
            longitude: 117.9466
        },
        {
            name: "Danum Valley",
            latitude: 4.9625,
            longitude: 117.7959
        },
        {
            name: "Semporna",
            latitude: 4.4818,
            longitude: 118.6115
        },
        {
            name: "Tanjung Aru Beach",
            latitude: 5.9476,
            longitude: 116.0467
        }
    ];

    defaultDestinations.forEach(
        function (destination) {
            L.marker([
                destination.latitude,
                destination.longitude
            ])
                .addTo(map)
                .bindPopup(
                    `<strong>${destination.name}</strong>`
                );
        }
    );
}