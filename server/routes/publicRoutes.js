const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  getCategories,
  getVendorProfile,
  getVendorReviews,
  getPublicContent,
  getPublicContentList,
} = require('../controllers/publicController');

router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.get('/categories', getCategories);
router.get('/vendors/:id', getVendorProfile);
router.get('/vendors/:id/reviews', getVendorReviews);
router.get('/content', getPublicContentList);
router.get('/content/:key', getPublicContent);

module.exports = router;
