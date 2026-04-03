// Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "read_selected_text",
    title: "Read with AI",
    contexts: ["selection"]
  });
});

async function getSelectionText(tabId: number) {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => window.getSelection()?.toString() || ""
    });
    return results[0]?.result || "";
  } catch (e) {
    console.error("Failed to execute script for selection text", e);
    return "";
  }
}

chrome.contextMenus.onClicked.addListener(async (info: chrome.contextMenus.OnClickData, tab?: chrome.tabs.Tab) => {
  if (info.menuItemId === "read_selected_text" && tab?.id) {
    // Info contains selectionText without newlines cleanly in some cases, so we explicitly try fetching DOM text if possible.
    const browserText = await getSelectionText(tab.id);
    chrome.tabs.sendMessage(tab.id, {
      action: "START_READING",
      text: browserText || info.selectionText
    });
  }
});

chrome.commands.onCommand.addListener(async (command: string) => {
  if (command === "read_selected_text") {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    
    const text = await getSelectionText(tab.id);
    if (text) {
      chrome.tabs.sendMessage(tab.id, {
        action: "START_READING",
        text: text
      });
    }
  }
});
