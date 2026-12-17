const express = require('express');
const { getCenterInfo } = require('../controllers/centerController');

const router = express.Router();

router.get('/', getCenterInfo);

module.exports = router;
