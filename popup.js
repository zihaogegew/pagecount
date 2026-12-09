// 在网页里运行：取正文并统计
function collectStats() {
  var text = document.body ? document.body.innerText : "";
  var clean = text.replace(/\s+/g, " ").trim();
  var cjk = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
  var en = (clean.replace(/[\u4e00-\u9fff]/g, " ").match(/[A-Za-z0-9]+/g) || []).length;
  var words = cjk + en;
  var paras = text.split(/\n+/).filter(function (p) { return p.trim().length > 0; }).length;
  return { words: words, chars: clean.replace(/ /g, "").length, paras: paras,
    minutes: Math.max(1, Math.ceil(words / 400)), text: text };
}

var lastText = "";
document.addEventListener("DOMContentLoaded", async function () {
  var tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  var tab = tabs[0];
  if (!tab || !tab.id) { return; }
  try {
    var results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectStats
    });
    var s = results[0].result;
    lastText = s.text;
    document.getElementById("words").textContent = s.words;
    document.getElementById("chars").textContent = s.chars;
    document.getElementById("paras").textContent = s.paras;
    document.getElementById("minutes").textContent = s.minutes + " 分钟";
  } catch (e) {
    document.getElementById("msg").textContent = "这个页面不允许统计，换个普通网页试试。";
  }
  document.getElementById("copyBtn").addEventListener("click", async function () {
    await navigator.clipboard.writeText(lastText);
    document.getElementById("msg").textContent = "已复制，去任意文档里粘贴即可。";
  });
});
