const usageForm = document.getElementById("usage-form");
const endpointGrid = document.getElementById("endpoint-grid");
const toggleAllBtn = document.getElementById("toggle-all");
const resultsSection = document.getElementById("results");
const summaryEl = document.getElementById("summary");
const usedListEl = document.getElementById("used-list");
const unusedListEl = document.getElementById("unused-list");

let endpointMeta = [];
let toggleState = false;

function renderEndpoints() {
  endpointGrid.innerHTML = "";

  endpointMeta.forEach((endpoint) => {
    const wrapper = document.createElement("label");
    wrapper.className = "endpoint-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "usedEndpoints";
    checkbox.value = endpoint.key;

    const text = document.createElement("span");
    text.textContent = `${endpoint.label} (${endpoint.path})`;

    wrapper.appendChild(checkbox);
    wrapper.appendChild(text);
    endpointGrid.appendChild(wrapper);
  });
}

async function loadEndpoints() {
  const response = await fetch("/api/endpoints");
  const payload = await response.json();
  endpointMeta = payload.endpoints;
  renderEndpoints();
}

function setAll(checked) {
  const checkboxes = endpointGrid.querySelectorAll('input[type="checkbox"]');
  checkboxes.forEach((box) => {
    box.checked = checked;
  });
}

function renderReport(report) {
  resultsSection.hidden = false;
  summaryEl.textContent = `User: ${report.user}. Total: ${report.summary.total}. Used: ${report.summary.used}. Unused: ${report.summary.unused}.`;

  usedListEl.innerHTML = "";
  unusedListEl.innerHTML = "";

  report.used.forEach((endpoint) => {
    const item = document.createElement("li");
    const health = report.endpointHealth.find((entry) => entry.key === endpoint.key);
    item.innerHTML = `${endpoint.label} (<code>${endpoint.path}</code>) - <span class="${
      health && health.reachable ? "health-ok" : "health-warn"
    }">${health && health.reachable ? "reachable" : "not reachable"}</span>`;
    usedListEl.appendChild(item);
  });

  report.unused.forEach((endpoint) => {
    const item = document.createElement("li");
    const health = report.endpointHealth.find((entry) => entry.key === endpoint.key);
    item.innerHTML = `${endpoint.label} (<code>${endpoint.path}</code>) - <span class="${
      health && health.reachable ? "health-ok" : "health-warn"
    }">${health && health.reachable ? "reachable" : "not reachable"}</span>`;
    unusedListEl.appendChild(item);
  });
}

usageForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(usageForm);
  const user = String(formData.get("user") || "nashville");
  const usedEndpoints = formData.getAll("usedEndpoints");

  const response = await fetch("/api/usage-report", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ user, usedEndpoints })
  });

  const payload = await response.json();
  renderReport(payload);
});

toggleAllBtn.addEventListener("click", () => {
  toggleState = !toggleState;
  setAll(toggleState);
});

loadEndpoints().catch((error) => {
  summaryEl.textContent = `Failed to load endpoints: ${error.message}`;
  resultsSection.hidden = false;
});
