import express from 'express';
import {
  getPlaces,
  getWeather,
  getRoute,
  geocode,
  getExchangeRate
} from '../controllers/explore.controller.js';

const router = express.Router();

router.get('/places', getPlaces);
router.get('/weather', getWeather);
router.get('/route', getRoute);
router.get('/geocode', geocode);
router.get('/exchange-rate', getExchangeRate);

export default router;


