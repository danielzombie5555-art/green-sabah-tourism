/* =========================================
   GREEN SABAH - REAL DESTINATION IMAGE RESOLVER
   Uses Wikipedia/Wikimedia page thumbnails and keeps a local cache.
========================================= */

(function () {
    "use strict";

    const CACHE_KEY = "greenSabahRealImageCacheV1";
    const FALLBACK_IMAGE = "images/placeholder.jpg";

    const titleAliases = {
        "Mount Kinabalu": "Mount Kinabalu",
        "Sipadan Island": "Sipadan",
        "Danum Valley Conservation Area": "Danum Valley Conservation Area",
        "Sepilok Orangutan Rehabilitation Centre": "Sepilok Orangutan Rehabilitation Centre",
        "Kundasang": "Kundasang",
        "Kinabalu Park": "Kinabalu Park",
        "Poring Hot Spring": "Poring Hot Spring",
        "Desa Dairy Farm": "Desa Cattle Dairy Farm",
        "Tunku Abdul Rahman Marine Park": "Tunku Abdul Rahman National Park",
        "Mabul Island": "Mabul Island",
        "Kota Kinabalu City Mosque": "Kota Kinabalu City Mosque",
        "Mari Mari Cultural Village": "Mari Mari Cultural Village",
        "Tanjung Aru Beach": "Tanjung Aru",
        "Kinabatangan River": "Kinabatangan River",
        "Bornean Sun Bear Conservation Centre": "Bornean Sun Bear Conservation Centre",
        "Gomantong Cave": "Gomantong Caves",
        "Maliau Basin Conservation Area": "Maliau Basin",
        "Imbak Canyon Conservation Area": "Imbak Canyon Conservation Area",
        "Tip of Borneo": "Tip of Borneo",
        "Sabah State Museum": "Sabah State Museum",
        "Signal Hill Observatory Platform": "Signal Hill Observatory Tower",
        "Mataking Island": "Mataking Island",
        "Lankayan Island": "Lankayan Island",
        "Pulau Tiga National Park": "Pulau Tiga",
        "Tabin Wildlife Reserve": "Tabin Wildlife Reserve",
        "Madai Cave": "Madai Cave",
        "Madai Caves": "Madai Cave"
    };

    function getCache() {
        try {
            return JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
        } catch (_) {
            return {};
        }
    }

    function saveCache(cache) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
        } catch (_) {}
    }

    function buildApiUrl(name) {
        const preferredTitle = titleAliases[name] || name;
        const query = preferredTitle.toLowerCase().includes("sabah")
            ? preferredTitle
            : `${preferredTitle} Sabah Malaysia`;

        const parameters = new URLSearchParams({
            action: "query",
            format: "json",
            origin: "*",
            generator: "search",
            gsrsearch: query,
            gsrnamespace: "0",
            gsrlimit: "5",
            prop: "pageimages|info",
            inprop: "url",
            piprop: "thumbnail|original",
            pithumbsize: "1200"
        });

        return `https://en.wikipedia.org/w/api.php?${parameters.toString()}`;
    }

    function scorePage(page, name) {
        const pageTitle = String(page.title || "").toLowerCase();
        const target = String(titleAliases[name] || name).toLowerCase();
        let score = 0;

        if (pageTitle === target) score += 100;
        if (pageTitle.includes(target)) score += 60;
        target.split(/\s+/).forEach(word => {
            if (word.length > 3 && pageTitle.includes(word)) score += 5;
        });
        if (page.thumbnail || page.original) score += 15;
        if (pageTitle.includes("sabah")) score += 10;

        return score;
    }

    async function findRealImage(name) {
        const cache = getCache();
        if (cache[name]) return cache[name];

        const response = await fetch(buildApiUrl(name));
        if (!response.ok) throw new Error(`Wikipedia image request failed: ${response.status}`);

        const data = await response.json();
        const pages = Object.values((data.query && data.query.pages) || {});
        const usablePages = pages.filter(page => page.thumbnail || page.original);

        if (!usablePages.length) return null;

        usablePages.sort((a, b) => scorePage(b, name) - scorePage(a, name));
        const bestPage = usablePages[0];
        const imageUrl =
            (bestPage.original && bestPage.original.source) ||
            (bestPage.thumbnail && bestPage.thumbnail.source) ||
            null;

        if (imageUrl) {
            cache[name] = imageUrl;
            saveCache(cache);
        }

        return imageUrl;
    }

    async function resolveImageElement(image) {
        if (!image || image.dataset.realImageResolved === "true") return;

        const name = (image.dataset.destinationName || image.alt || "").trim();
        if (!name) return;

        image.dataset.realImageResolved = "true";
        image.classList.add("real-image-loading");

        const originalSource = image.getAttribute("src") || FALLBACK_IMAGE;

        try {
            const realImage = await findRealImage(name);
            if (!realImage) throw new Error("No Wikimedia thumbnail found");

            const tester = new Image();
            tester.onload = function () {
                image.src = realImage;
                image.classList.remove("real-image-loading");
                image.classList.add("real-image-ready");
            };
            tester.onerror = function () {
                image.src = originalSource || FALLBACK_IMAGE;
                image.classList.remove("real-image-loading");
            };
            tester.src = realImage;
        } catch (error) {
            console.warn(`Real image unavailable for ${name}:`, error);
            image.src = originalSource || FALLBACK_IMAGE;
            image.classList.remove("real-image-loading");
        }
    }

    function scan(root) {
        const scope = root && root.querySelectorAll ? root : document;
        scope.querySelectorAll("img[data-destination-name]").forEach(resolveImageElement);
        if (root && root.matches && root.matches("img[data-destination-name]")) {
            resolveImageElement(root);
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        scan(document);

        const observer = new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                mutation.addedNodes.forEach(function (node) {
                    if (node.nodeType === 1) scan(node);
                });
            });
        });

        observer.observe(document.body, { childList: true, subtree: true });
    });

    window.resolveGreenSabahImages = scan;
})();
