const BASE_URL = "https://webapi.legistar.com/v1";

function buildUrl(client, endpointPath, query = {}) {
  const clientSlug = encodeURIComponent(client || "nashville");
  const endpointSlug = encodeURIComponent(endpointPath);
  const url = new URL(`${BASE_URL}/${clientSlug}/${endpointSlug}`);

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

async function fetchLegistar(client, endpointPath, query = {}) {
  const url = buildUrl(client, endpointPath, query);
  const response = await fetch(url, {
    headers: {
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    const error = new Error(`Legistar request failed with ${response.status}`);
    error.status = response.status;
    error.details = errorText;
    throw error;
  }

  return response.json();
}

module.exports = {
  buildUrl,
  fetchLegistar
};
