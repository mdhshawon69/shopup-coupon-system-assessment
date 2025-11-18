const { Router } = require('express');
const { getCoupons, createCoupon, updateCouponUsers, redeemCoupon } = require('../controllers/couponController');

const router = Router();

router.get('/', getCoupons);
router.post('/', createCoupon);
router.patch('/:couponType/:id/users', updateCouponUsers);
router.post('/redeem', redeemCoupon);

module.exports = router;
