const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openapiSpec = require('./openapi.json');

const router = express.Router();

const SWAGGER_CDN_BASE =
  'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14';

const swaggerOptions = {
  explorer: true,
  customSiteTitle: 'EcoTrack REST API Docs',
  customCssUrl: `${SWAGGER_CDN_BASE}/swagger-ui.min.css`,
  customJs: [
    `${SWAGGER_CDN_BASE}/swagger-ui-bundle.min.js`,
    `${SWAGGER_CDN_BASE}/swagger-ui-standalone-preset.min.js`,
  ],
};

router.get('/openapi.json', (req, res) => {
  res.status(200).json(openapiSpec);
});

router.use('/', swaggerUi.serve, swaggerUi.setup(openapiSpec, swaggerOptions));

router.openapiSpec = openapiSpec;

module.exports = router;
