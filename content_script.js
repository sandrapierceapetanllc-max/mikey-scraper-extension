chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "extract") {
        extractData().then(data => sendResponse({ data }));
        return true;
    }
});

async function extractData() {
    const results = [];
    const cards = document.querySelectorAll('div[role="article"]');

    for (const card of cards) {
        const name = card.querySelector("h3")?.innerText || "";
        const link = card.querySelector("a[href*='/place/']")?.href || "";
        const phone = card.innerText.match(/\+?\d[\d\-\s()]{8,}/)?.[0] || "";
        const website = "";
        const address = card.querySelector("div[aria-label]")?.innerText || "";

        let single = {
            name,
            address,
            phone,
            website,
            link,
            place_id: extractPlaceId(link)
        };

        single = { ...single, ...(await scanWebsiteForEmails(website)) };

        results.push(single);
    }

    return results;
}

function extractPlaceId(url) {
    const match = url.match(/\/place\/([^\/]+)/);
    return match ? decodeURIComponent(match[1]) : "";
}

async function scanWebsiteForEmails(site) {
    if (!site) return { emails: "", socials: "" };

    try {
        const response = await fetch("YOUR_API_URL/scrape?url=" + site);
        return await response.json();
    } catch (e) {
        return { emails: "", socials: "" };
    }
}