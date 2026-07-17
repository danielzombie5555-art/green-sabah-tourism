/* =========================================
   GREEN SABAH - PLANNER.JS
========================================= */

let plannerDestinations = [];

document.addEventListener(
    "DOMContentLoaded",
    initializePlanner
);


async function initializePlanner() {
    const form =
        document.getElementById("plannerForm");

    if (!form) {
        return;
    }

    try {
        const response = await fetch(
            "data/destinations.json"
        );

        if (!response.ok) {
            throw new Error(
                "Unable to load destinations."
            );
        }

        plannerDestinations =
            await response.json();

    } catch (error) {
        console.error(error);

        displayPlannerError(
            "Destination data could not be loaded. " +
            "Please use Live Server."
        );
    }

    form.addEventListener(
        "submit",
        function (event) {
            event.preventDefault();
            generateTrip();
        }
    );
}


/* =========================================
   GENERATE TRIP
========================================= */

function generateTrip() {
    if (plannerDestinations.length === 0) {
        displayPlannerError(
            "No destination data is available."
        );

        return;
    }

    const location =
        document.getElementById(
            "plannerLocation"
        ).value;

    const category =
        document.getElementById(
            "plannerCategory"
        ).value;

    const numberOfDays =
        Number(
            document.getElementById(
                "plannerDays"
            ).value
        );

    const minimumEcoScore =
        Number(
            document.getElementById(
                "plannerEco"
            ).value
        );

    let filteredDestinations =
        plannerDestinations.filter(
            function (destination) {
                const matchesLocation =
                    location === "all" ||
                    String(
                        destination.location
                    )
                        .toLowerCase()
                        .includes(
                            location.toLowerCase()
                        );

                const matchesCategory =
                    category === "all" ||
                    String(
                        destination.category
                    )
                        .toLowerCase()
                        .includes(
                            category.toLowerCase()
                        );

                const matchesEcoScore =
                    Number(
                        destination.ecoScore
                    ) >= minimumEcoScore;

                return (
                    matchesLocation &&
                    matchesCategory &&
                    matchesEcoScore
                );
            }
        );

    if (
        filteredDestinations.length <
        numberOfDays
    ) {
        filteredDestinations =
            plannerDestinations.filter(
                function (destination) {
                    const matchesCategory =
                        category === "all" ||
                        String(
                            destination.category
                        )
                            .toLowerCase()
                            .includes(
                                category.toLowerCase()
                            );

                    const matchesEcoScore =
                        Number(
                            destination.ecoScore
                        ) >= minimumEcoScore;

                    return (
                        matchesCategory &&
                        matchesEcoScore
                    );
                }
            );
    }

    const selectedDestinations =
        shuffleArray(filteredDestinations)
            .slice(0, numberOfDays);

    displayTrip(
        selectedDestinations,
        numberOfDays
    );
}


/* =========================================
   DISPLAY TRIP
========================================= */

function displayTrip(
    destinations,
    numberOfDays
) {
    const results =
        document.getElementById(
            "plannerResults"
        );

    if (!results) {
        return;
    }

    if (destinations.length === 0) {
        results.innerHTML = `
            <div class="planner-empty-state">

                <h2>No Suitable Destinations Found</h2>

                <p>
                    Try reducing the minimum Eco Score
                    or selecting All Sabah.
                </p>

            </div>
        `;

        return;
    }

    let itineraryHTML = `
        <div class="planner-result-header">

            <h2>
                Your ${numberOfDays}-Day Sabah Itinerary
            </h2>

            <p>
                A sustainable travel recommendation
                based on your selected preferences.
            </p>

        </div>

        <div class="itinerary-list">
    `;

    destinations.forEach(
        function (destination, index) {
            itineraryHTML += `
                <article class="itinerary-card">

                    <div class="itinerary-day">
                        Day ${index + 1}
                    </div>

                    <img
                        src="${escapeHTML(
                            destination.image
                        )}"
                        data-destination-name="${escapeHTML(
                            destination.name
                        )}"
                        alt="${escapeHTML(
                            destination.name
                        )}"
                        loading="lazy"
                        onerror="
                            this.onerror=null;
                            this.src='images/placeholder.jpg';
                        "
                    >

                    <div class="itinerary-content">

                        <span class="category-badge">
                            ${escapeHTML(
                                destination.category
                            )}
                        </span>

                        <h3>
                            ${escapeHTML(
                                destination.name
                            )}
                        </h3>

                        <p class="itinerary-location">
                            📍
                            ${escapeHTML(
                                destination.location
                            )}
                        </p>

                        <p>
                            ${escapeHTML(
                                shortenText(
                                    destination.description,
                                    170
                                )
                            )}
                        </p>

                        <div class="itinerary-information">

                            <span>
                                🌿 Eco Score:
                                ${escapeHTML(
                                    destination.ecoScore
                                )}
                            </span>

                        </div>

                        <a
                            href="details.html?id=${encodeURIComponent(
                                destination.id
                            )}"
                            class="details-button"
                        >
                            View Destination
                        </a>

                    </div>

                </article>
            `;
        }
    );

    itineraryHTML += `
        </div>

        <div class="planner-tips">

            <h2>♻️ Sustainable Travel Reminder</h2>

            <p>
                Use reusable bottles, support local
                businesses, reduce plastic waste and
                respect Sabah's natural and cultural
                heritage during your journey.
            </p>

        </div>
    `;

    results.innerHTML = itineraryHTML;

    results.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


/* =========================================
   SHUFFLE DESTINATIONS
========================================= */

function shuffleArray(array) {
    const shuffledArray = [...array];

    for (
        let index =
            shuffledArray.length - 1;
        index > 0;
        index--
    ) {
        const randomIndex =
            Math.floor(
                Math.random() *
                (index + 1)
            );

        [
            shuffledArray[index],
            shuffledArray[randomIndex]
        ] = [
            shuffledArray[randomIndex],
            shuffledArray[index]
        ];
    }

    return shuffledArray;
}


/* =========================================
   HELPERS
========================================= */

function shortenText(
    text,
    maximumLength
) {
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


function displayPlannerError(message) {
    const results =
        document.getElementById(
            "plannerResults"
        );

    if (!results) {
        return;
    }

    results.innerHTML = `
        <div class="error-message">

            <h2>Planner Error</h2>

            <p>${escapeHTML(message)}</p>

        </div>
    `;
}


function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}