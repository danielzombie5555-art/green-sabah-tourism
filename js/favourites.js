/* =========================================
   GREEN SABAH - FAVOURITE.JS
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeFavouritePage
);


function initializeFavouritePage() {
    displayFavourites();

    const clearButton =
        document.getElementById(
            "clearFavouritesButton"
        );

    if (clearButton) {
        clearButton.addEventListener(
            "click",
            clearAllFavourites
        );
    }
}


/* =========================================
   GET FAVOURITES
========================================= */

function getFavourites() {
    try {
        const savedFavourites =
            localStorage.getItem(
                "greenSabahFavourites"
            );

        return savedFavourites
            ? JSON.parse(savedFavourites)
            : [];

    } catch (error) {
        console.error(
            "Unable to read favourites:",
            error
        );

        return [];
    }
}


/* =========================================
   SAVE FAVOURITES
========================================= */

function saveFavourites(favourites) {
    localStorage.setItem(
        "greenSabahFavourites",
        JSON.stringify(favourites)
    );
}


/* =========================================
   DISPLAY FAVOURITES
========================================= */

function displayFavourites() {
    const container =
        document.getElementById(
            "favourites-container"
        );

    const count =
        document.getElementById(
            "favourite-count"
        );

    const clearButton =
        document.getElementById(
            "clearFavouritesButton"
        );

    if (!container) {
        return;
    }

    const favourites = getFavourites();

    if (count) {
        count.textContent =
            favourites.length === 1
                ? "1 destination saved"
                : `${favourites.length} destinations saved`;
    }

    if (clearButton) {
        clearButton.disabled =
            favourites.length === 0;
    }

    if (favourites.length === 0) {
        container.innerHTML = `
            <div class="favourites-empty-state">

                <div class="empty-heart">
                    ♡
                </div>

                <h2>No Favourite Destinations Yet</h2>

                <p>
                    Explore destinations and select
                    the Favourite button to save them here.
                </p>

                <a
                    href="destinations.html"
                    class="details-button"
                >
                    Explore Destinations
                </a>

            </div>
        `;

        return;
    }

    container.innerHTML = "";

    favourites.forEach(
        function (destination) {
            const card =
                createFavouriteCard(destination);

            container.appendChild(card);
        }
    );
}


/* =========================================
   CREATE FAVOURITE CARD
========================================= */

function createFavouriteCard(destination) {
    const article =
        document.createElement("article");

    article.className = "favourite-card";

    const image =
        destination.image ||
        "images/placeholder.jpg";

    const name =
        destination.name ||
        "Sabah Destination";

    const category =
        destination.category ||
        "Attraction";

    const location =
        destination.location ||
        "Sabah, Malaysia";

    const description =
        destination.description ||
        "Discover this destination in Sabah.";

    const ecoScore =
        destination.ecoScore ?? "N/A";

    article.innerHTML = `
        <div class="favourite-image-wrapper">

            <img
                src="${escapeHTML(image)}"
                data-destination-name="${escapeHTML(name)}"
                alt="${escapeHTML(name)}"
                loading="lazy"
                onerror="
                    this.onerror=null;
                    this.src='images/placeholder.jpg';
                "
            >

            <button
                type="button"
                class="remove-favourite-button"
                aria-label="Remove ${escapeHTML(name)} from favourites"
                title="Remove from favourites"
            >
                ×
            </button>

        </div>

        <div class="favourite-card-content">

            <span class="category-badge">
                ${escapeHTML(category)}
            </span>

            <h3>
                ${escapeHTML(name)}
            </h3>

            <p class="favourite-location">
                📍 ${escapeHTML(location)}
            </p>

            <p>
                ${escapeHTML(
                    shortenText(description, 145)
                )}
            </p>

            <div class="favourite-card-footer">

                <span class="eco-score-small">
                    🌿 Eco Score: ${escapeHTML(ecoScore)}
                </span>

                <a
                    href="details.html?id=${encodeURIComponent(
                        destination.id
                    )}"
                    class="details-button"
                >
                    View Details
                </a>

            </div>

        </div>
    `;

    const removeButton =
        article.querySelector(
            ".remove-favourite-button"
        );

    removeButton.addEventListener(
        "click",
        function () {
            removeFavourite(destination.id);
        }
    );

    return article;
}


/* =========================================
   REMOVE ONE FAVOURITE
========================================= */

function removeFavourite(destinationId) {
    const favourites = getFavourites();

    const updatedFavourites =
        favourites.filter(
            function (destination) {
                return String(destination.id) !==
                    String(destinationId);
            }
        );

    saveFavourites(updatedFavourites);
    displayFavourites();

    showFavouriteNotification(
        "Destination removed from favourites."
    );
}


/* =========================================
   CLEAR ALL FAVOURITES
========================================= */

function clearAllFavourites() {
    const favourites = getFavourites();

    if (favourites.length === 0) {
        return;
    }

    const confirmed =
        window.confirm(
            "Remove all saved destinations?"
        );

    if (!confirmed) {
        return;
    }

    localStorage.removeItem(
        "greenSabahFavourites"
    );

    displayFavourites();

    showFavouriteNotification(
        "All favourites have been removed."
    );
}


/* =========================================
   NOTIFICATION
========================================= */

function showFavouriteNotification(message) {
    const existingNotification =
        document.querySelector(
            ".favourite-notification"
        );

    if (existingNotification) {
        existingNotification.remove();
    }

    const notification =
        document.createElement("div");

    notification.className =
        "favourite-notification";

    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(function () {
        notification.classList.add("show");
    }, 10);

    setTimeout(function () {
        notification.classList.remove("show");

        setTimeout(function () {
            notification.remove();
        }, 300);

    }, 2200);
}


/* =========================================
   HELPERS
========================================= */

function shortenText(text, maximumLength) {
    if (!text) {
        return "";
    }

    if (text.length <= maximumLength) {
        return text;
    }

    return (
        text
            .substring(0, maximumLength)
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