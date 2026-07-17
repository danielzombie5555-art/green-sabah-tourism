(function () {
"use strict";

/* =========================================
   GREEN SABAH - DESTINATIONS.JS
========================================= */

let allDestinations = [];

document.addEventListener("DOMContentLoaded", function () {
    loadDestinations();

const clearSearchButton =
    document.getElementById("clearSearch");

const quickSearchButtons =
    document.querySelectorAll(
        ".quick-search-tags button"
    );

if (categoryFilter) {
    categoryFilter.addEventListener(
        "change",
        filterDestinations
    );
}

if (clearSearchButton) {
    clearSearchButton.addEventListener(
        "click",
        function () {
            searchInput.value = "";

            if (categoryFilter) {
                categoryFilter.value = "all";
            }

            filterDestinations();
            searchInput.focus();
        }
    );
}

quickSearchButtons.forEach(
    function (button) {
        button.addEventListener(
            "click",
            function () {
                searchInput.value =
                    this.dataset.search || "";

                filterDestinations();
            }
        );
    }
);

    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", filterDestinations);
    }
});


/* =========================================
   GET DESTINATION CONTAINER
========================================= */

function getDestinationContainer() {
    return (
        document.getElementById("destination-container") ||
        document.getElementById("destinations-container")
    );
}


/* =========================================
   LOAD DESTINATIONS.JSON
========================================= */

async function loadDestinations() {
    const container = getDestinationContainer();
    const resultCount = document.getElementById("result-count");

    if (!container) {
        console.error(
            'Destination container not found. Use id="destination-container" or id="destinations-container".'
        );
        return;
    }

    try {
        const response = await fetch("data/destinations.json");

        if (!response.ok) {
            throw new Error(
                `Unable to load destinations.json. HTTP status: ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Destination data must be an array.");
        }

        allDestinations = data;

        displayDestinations(allDestinations);
        updateResultCount(allDestinations.length);
        readHomepageSearch();

    } catch (error) {
        console.error("Destination loading error:", error);

        container.innerHTML = `
            <div class="error-message">
                <h2>Unable to load destinations</h2>

                <p>Make sure the file is saved as:</p>

                <strong>data/destinations.json</strong>

                <p>Open the website using Live Server.</p>
            </div>
        `;

        if (resultCount) {
            resultCount.textContent =
                "Destination data failed to load.";
        }
    }
}


/* =========================================
   DISPLAY DESTINATION CARDS
========================================= */

function displayDestinations(destinations) {
    const container = getDestinationContainer();

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (
        !Array.isArray(destinations) ||
        destinations.length === 0
    ) {
        container.innerHTML = `
            <div class="empty-state">
                <h2>No destinations found</h2>

                <p>
                    Try searching using another name,
                    location or category.
                </p>
            </div>
        `;

        return;
    }

    destinations.forEach(function (destination) {
        const card = createDestinationCard(destination);
        container.appendChild(card);
    });
}


/* =========================================
   CREATE ONE DESTINATION CARD
========================================= */

function createDestinationCard(destination) {
    const card = document.createElement("article");
    card.className = "destination-card";

    const id = destination.id ?? "";

    const name =
        destination.name ||
        "Sabah Destination";

    const category =
        destination.category ||
        "Attraction";

    const location =
        destination.location ||
        "Sabah, Malaysia";

    const image =
        destination.image ||
        "images/placeholder.jpg";

    const description =
        destination.description ||
        "Discover this destination in Sabah.";

    const ecoScore =
        destination.ecoScore ?? "N/A";

    const isFavourite =
        checkFavourite(id);

    card.innerHTML = `
        <img
            src="${escapeHTML(image)}"
            data-destination-name="${escapeHTML(name)}"
            alt="${escapeHTML(name)}"
            class="destination-card-image"
            loading="lazy"
        >

        <div class="destination-card-content">

            <span class="category-badge">
                ${escapeHTML(category)}
            </span>

            <h3>
                ${escapeHTML(name)}
            </h3>

            <p class="destination-location">
                📍 ${escapeHTML(location)}
            </p>

            <p class="destination-description">
                ${escapeHTML(shortenText(description, 180))}
            </p>

            <div class="destination-card-footer">

                <span class="eco-score-small">
                    🌿 ${escapeHTML(ecoScore)}
                </span>

                <div class="destination-card-actions">

                    <button
                        type="button"
                        class="card-favourite-button"
                        aria-label="Add ${escapeHTML(name)} to favourites"
                    >
                        ${isFavourite
                            ? "❤️ Saved"
                            : "🤍 Favourite"}
                    </button>

                    <a
                        href="details.html?id=${encodeURIComponent(id)}"
                        class="details-button"
                    >
                        View Details
                    </a>

                </div>

            </div>

        </div>
    `;

    const favouriteButton =
        card.querySelector(
            ".card-favourite-button"
        );

    if (favouriteButton) {
        favouriteButton.addEventListener(
            "click",
            function () {
                toggleFavourite(
                    destination,
                    this
                );
            }
        );
    }

    const imageElement =
        card.querySelector(
            ".destination-card-image"
        );

    if (imageElement) {
        imageElement.addEventListener(
            "error",
            function () {
                this.src =
                    "images/placeholder.jpg";
            },
            {
                once: true
            }
        );
    }

    return card;
}


/* =========================================
   SEARCH AND FILTER
========================================= */

function filterDestinations() {
    const searchInput =
        document.getElementById("searchInput");

    const categoryFilter =
        document.getElementById("categoryFilter");

    if (!searchInput) {
        return;
    }

    const searchText =
        searchInput.value
            .trim()
            .toLowerCase();

    const selectedCategory =
        categoryFilter
            ? categoryFilter.value
            : "all";

    const filteredDestinations =
        allDestinations.filter(
            function (destination) {

                const activities =
                    Array.isArray(destination.activities)
                        ? destination.activities.join(" ")
                        : destination.activities || "";

                const searchableText = `
                    ${destination.name || ""}
                    ${destination.category || ""}
                    ${destination.location || ""}
                    ${destination.description || ""}
                    ${activities}
                `.toLowerCase();

                const matchesSearch =
                    searchableText.includes(searchText);

                const matchesCategory =
                    selectedCategory === "all" ||
                    destination.category === selectedCategory;

                return (
                    matchesSearch &&
                    matchesCategory
                );
            }
        );

    displayDestinations(filteredDestinations);
    updateResultCount(filteredDestinations.length);
}


function updateResultCount(total) {
    const resultCount =
        document.getElementById(
            "result-count"
        );

    if (resultCount) {
        resultCount.textContent =
            `${total} destination${total === 1 ? "" : "s"} found`;
    }
}


/* =========================================
   READ SEARCH FROM HOMEPAGE
========================================= */

function readHomepageSearch() {
    const parameters =
        new URLSearchParams(
            window.location.search
        );

    const homepageSearch =
        parameters.get("search");

    const searchInput =
        document.getElementById(
            "searchInput"
        );

    if (
        homepageSearch &&
        searchInput
    ) {
        searchInput.value =
            homepageSearch;

        filterDestinations();
    }
}


/* =========================================
   FAVOURITE SYSTEM
========================================= */

function getFavourites() {
    try {
        const savedFavourites =
            localStorage.getItem(
                "greenSabahFavourites"
            );

        const parsedFavourites =
            savedFavourites
                ? JSON.parse(
                    savedFavourites
                )
                : [];

        return Array.isArray(
            parsedFavourites
        )
            ? parsedFavourites
            : [];

    } catch (error) {
        console.error(
            "Favourite data error:",
            error
        );

        return [];
    }
}


function saveFavourites(favourites) {
    try {
        localStorage.setItem(
            "greenSabahFavourites",
            JSON.stringify(
                favourites
            )
        );

    } catch (error) {
        console.error(
            "Unable to save favourites:",
            error
        );
    }
}


function checkFavourite(destinationId) {
    const favourites =
        getFavourites();

    return favourites.some(
        function (destination) {
            return (
                String(destination.id) ===
                String(destinationId)
            );
        }
    );
}


function toggleFavourite(
    destination,
    button
) {
    const favourites =
        getFavourites();

    const existingIndex =
        favourites.findIndex(
            function (item) {
                return (
                    String(item.id) ===
                    String(destination.id)
                );
            }
        );

    if (existingIndex >= 0) {
        favourites.splice(
            existingIndex,
            1
        );

        button.textContent =
            "🤍 Favourite";

        showMessage(
            `${destination.name || "Destination"} removed from favourites.`
        );

    } else {
        favourites.push(
            destination
        );

        button.textContent =
            "❤️ Saved";

        showMessage(
            `${destination.name || "Destination"} added to favourites.`
        );
    }

    saveFavourites(
        favourites
    );
}


/* =========================================
   SMALL NOTIFICATION
========================================= */

function showMessage(message) {
    const existingMessage =
        document.querySelector(
            ".favourite-notification"
        );

    if (existingMessage) {
        existingMessage.remove();
    }

    const notification =
        document.createElement(
            "div"
        );

    notification.className =
        "favourite-notification";

    notification.textContent =
        message;

    document.body.appendChild(
        notification
    );

    setTimeout(
        function () {
            notification.classList.add(
                "show"
            );
        },
        10
    );

    setTimeout(
        function () {
            notification.classList.remove(
                "show"
            );

            setTimeout(
                function () {
                    notification.remove();
                },
                300
            );
        },
        2200
    );
}


/* =========================================
   TEXT HELPERS
========================================= */

function shortenText(
    text,
    maximumLength
) {
    const safeText =
        String(text || "");

    if (
        safeText.length <=
        maximumLength
    ) {
        return safeText;
    }

    return (
        safeText
            .substring(
                0,
                maximumLength
            )
            .trim() + "..."
    );
}


function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

})();
