document.addEventListener('DOMContentLoaded', function() {
    chrome.storage.local.get("workHistory", (result) => {
        const history = result.workHistory || {};
        document.getElementById('workCount').innerText = Object.keys(history).length;
    });

    document.getElementById('clearData').addEventListener('click', () => {
        if (confirm("Permanently wipe all tracking data?")) {
            chrome.storage.local.set({ "workHistory": {} }, () => location.reload());
        }
    });
});