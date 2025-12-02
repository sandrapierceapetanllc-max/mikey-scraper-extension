const scanBtn = document.getElementById("scanBtn");
const exportBtn = document.getElementById("exportBtn");
const statusBox = document.getElementById("status");

let finalData = [];

scanBtn.onclick = async () => {
    statusBox.innerText = "Extracting...";

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content_script.js"]
    });

    chrome.tabs.sendMessage(tab.id, { action: "extract" }, (response) => {
        if (!response || !response.data) {
            statusBox.innerText = "Could not read Google Maps.";
            return;
        }

        finalData = response.data;
        exportBtn.disabled = false;
        statusBox.innerText = "Extracted " + finalData.length + " records.";
    });
};

exportBtn.onclick = () => {
    if (!finalData.length) return;

    const csv = convertToCSV(finalData);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    chrome.downloads.download({
        url,
        filename: "mikey-scraper-export.csv"
    });
};

function convertToCSV(rows) {
    const headers = Object.keys(rows[0]);
    const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;

    const csv = [
        headers.map(escape).join(","),
        ...rows.map(row => headers.map(h => escape(row[h] || "")).join(","))
    ];

    return csv.join("\n");
}