let isSaving = false;
const messageQueue = [];

async function processQueue() {
    if (isSaving || messageQueue.length === 0) return;
    isSaving = true;

    const data = messageQueue.shift();
    
    await new Promise((resolve) => {
        chrome.storage.local.get("workHistory", (result) => {
            let history = result.workHistory || {};
            if (!history[data.workId]) {
                history[data.workId] = { title: data.title, snapshots: [] };
            }
            if (data.title !== "Unknown Title") history[data.workId].title = data.title;

            let snapshots = history[data.workId].snapshots;
            const last = snapshots[snapshots.length - 1];
            
            const changed = !last || last.views !== data.views || last.likes !== data.likes || last.bookmarks !== data.bookmarks;

            if (changed) {
                snapshots.push({
                    views: data.views,
                    likes: data.likes,
                    bookmarks: data.bookmarks,
                    timestamp: data.timestamp
                });
                if (snapshots.length > 100) snapshots.shift();
                chrome.storage.local.set({ "workHistory": history }, resolve);
            } else {
                resolve();
            }
        });
    });

    isSaving = false;
    processQueue();
}

chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "SAVE_STAT_SNAPSHOT") {
        messageQueue.push(message.data);
        processQueue();
    }
});