const express = require("express");
const { LEGISTAR_ENDPOINTS } = require("../config/endpoints");
const { fetchLegistar } = require("../services/legistarClient");

const router = express.Router();

function addEndpointRoute(pathName) {
  router.get(`/${pathName}`, async (req, res) => {
    try {
      const data = await fetchLegistar(req.params.client, pathName, req.query);
      res.json({
        endpoint: pathName,
        client: req.params.client,
        data
      });
    } catch (error) {
      res.status(error.status || 500).json({
        endpoint: pathName,
        client: req.params.client,
        message: "Failed to call Legistar endpoint",
        details: error.details || error.message
      });
    }
  });
}

router.get("/", (req, res) => {
  res.json({
    client: req.params.client,
    endpoints: LEGISTAR_ENDPOINTS.map((endpoint) => endpoint.path)
  });
});

addEndpointRoute("Events");
addEndpointRoute("EventItems");
addEndpointRoute("EventItemVotes");
addEndpointRoute("Matters");
addEndpointRoute("MatterStatuses");
addEndpointRoute("MatterTypes");
addEndpointRoute("MatterAttachments");
addEndpointRoute("Bodies");
addEndpointRoute("BodyTypes");
addEndpointRoute("Offices");
addEndpointRoute("Departments");
addEndpointRoute("People");
addEndpointRoute("PersonOfficeRecords");

module.exports = router;
