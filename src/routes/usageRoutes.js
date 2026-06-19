const express = require("express");
const { LEGISTAR_ENDPOINTS } = require("../config/endpoints");
const { fetchLegistar } = require("../services/legistarClient");

const router = express.Router();

router.get("/endpoints", (req, res) => {
  res.json({
    defaultUser: "nashville",
    endpoints: LEGISTAR_ENDPOINTS
  });
});

router.post("/usage-report", async (req, res) => {
  const user = (req.body.user || "nashville").trim().toLowerCase();
  const usedKeys = Array.isArray(req.body.usedEndpoints) ? req.body.usedEndpoints : [];

  const usedSet = new Set(usedKeys);
  const used = LEGISTAR_ENDPOINTS.filter((endpoint) => usedSet.has(endpoint.key));
  const unused = LEGISTAR_ENDPOINTS.filter((endpoint) => !usedSet.has(endpoint.key));

  const checks = await Promise.allSettled(
    LEGISTAR_ENDPOINTS.map(async (endpoint) => {
      try {
        await fetchLegistar(user, endpoint.path, { "$top": 1 });
        return {
          key: endpoint.key,
          path: endpoint.path,
          reachable: true
        };
      } catch (error) {
        return {
          key: endpoint.key,
          path: endpoint.path,
          reachable: false,
          status: error.status || 500
        };
      }
    })
  );

  const endpointHealth = checks.map((result) =>
    result.status === "fulfilled"
      ? result.value
      : { key: "unknown", path: "unknown", reachable: false, status: 500 }
  );

  res.json({
    user,
    summary: {
      total: LEGISTAR_ENDPOINTS.length,
      used: used.length,
      unused: unused.length
    },
    used,
    unused,
    endpointHealth
  });
});

module.exports = router;
