const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const normalizeUserIds = (ids = []) => {
  if (!Array.isArray(ids)) {
    return [];
  }
  return ids
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value));
};

const getCoupons = async (req, res, next) => {
  try {
    const cCoupons = await prisma.cCoupon.findMany({ include: { users: true } });
    const tCoupons = await prisma.tCoupon.findMany({ include: { users: true } });

    res.json({coupons: { cCoupons, tCoupons }});
  } catch (error) {
    next(error);
  }
};

const createCoupon = async (req, res, next) => {
  try {
    const { couponType, userIds = [], ...couponData } = req.body;

    if (!couponType) {
      return res.status(400).json({ error: 'couponType is required' });
    }

    const userConnections = normalizeUserIds(userIds).map((id) => ({ id }));

    if (couponType === 'cCoupon') {
      const data = { ...couponData, couponType };
      if (userConnections.length) {
        data.users = { connect: userConnections };
      }

      const coupon = await prisma.cCoupon.create({
        data,
        include: { users: true },
      });

      return res.status(201).json(coupon);
    }

    if (couponType === 'tCoupon') {
      const data = { ...couponData, couponType };
      if (userConnections.length) {
        data.users = { connect: userConnections };
      }

      const coupon = await prisma.tCoupon.create({
        data,
        include: { users: true },
      });

      return res.status(201).json(coupon);
    }

    return res.status(400).json({ error: 'Invalid coupon type' });
  } catch (error) {
    next(error);
  }
};

const updateCouponUsers = async (req, res, next) => {
  try {
    const { couponType, id } = req.params;
    const { connectUserIds = [], disconnectUserIds = [] } = req.body;

    const couponId = Number(id);

    if (!couponType || Number.isNaN(couponId)) {
      return res.status(400).json({ error: 'Valid coupon type and id are required' });
    }

    const connect = normalizeUserIds(connectUserIds).map((value) => ({ id: value }));
    const disconnect = normalizeUserIds(disconnectUserIds).map((value) => ({ id: value }));

    if (!connect.length && !disconnect.length) {
      return res.status(400).json({ error: 'Provide at least one user id to connect or disconnect' });
    }

    const usersUpdate = {};
    if (connect.length) {
      usersUpdate.connect = connect;
    }
    if (disconnect.length) {
      usersUpdate.disconnect = disconnect;
    }

    let coupon;

    if (couponType === 'cCoupon') {
      coupon = await prisma.cCoupon.update({
        where: { id: couponId },
        data: { users: usersUpdate },
        include: { users: true },
      });
    } else if (couponType === 'tCoupon') {
      coupon = await prisma.tCoupon.update({
        where: { id: couponId },
        data: { users: usersUpdate },
        include: { users: true },
      });
    } else {
      return res.status(400).json({ error: 'Invalid coupon type' });
    }

    res.json(coupon);
  } catch (error) {
    next(error);
  }
};

const redeemCoupon = async (req, res, next) => {
  try {
    const { code, couponType, userId } = req.body;

    const numericUserId = Number(userId);
    const now = new Date();

    if (!code || !couponType || Number.isNaN(numericUserId)) {
      return res.status(400).json({ error: 'Valid code, couponType and userId are required' });
    }

    const user = await prisma.user.findUnique({ where: { id: numericUserId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let coupon;

    if (couponType === 'cCoupon') {
      coupon = await prisma.cCoupon.findUnique({
        where: { code },
        include: { users: { select: { id: true } } },
      });

      if (!coupon) {
        return res.status(404).json({ error: 'Coupon not found' });
      }

      if (!coupon.isActive || coupon.isRedeemed) {
        return res.status(409).json({ error: 'Coupon has already been redeemed' });
      }

      if (coupon.expiration && coupon.expiration < now) {
        return res.status(409).json({ error: 'Coupon has expired' });
      }

      const isUserEligible = coupon.users.some(({ id }) => id === numericUserId);
      if (!isUserEligible) {
        return res.status(403).json({ error: 'User has already redeemed this coupon' });
      }

      await prisma.cCoupon.update({
        where: { id: coupon.id },
        data: {
          redemptions: { increment: 1 },
          isRedeemed: true,
          isActive: false,
          users: { disconnect: { id: numericUserId } },
        },
      });

      return res.json({ message: 'Coupon redeemed successfully' });
    }

    if (couponType === 'tCoupon') {
      coupon = await prisma.tCoupon.findUnique({
        where: { code },
        include: { users: { select: { id: true } } },
      });

      if (!coupon) {
        return res.status(404).json({ error: 'Coupon not found' });
      }

      if (!coupon.isActive) {
        return res.status(409).json({ error: 'Coupon is no longer active' });
      }

      if (coupon.expiration && coupon.expiration < now) {
        return res.status(409).json({ error: 'Coupon has expired' });
      }

      if (coupon.redemptions >= coupon.redemptionsLimit) {
        return res.status(409).json({ error: 'Coupon redemption limit reached' });
      }

      const isUserEligible = coupon.users.some(({ id }) => id === numericUserId);
      if (!isUserEligible) {
        return res.status(403).json({ error: 'User has already redeemed all assigned tCoupons' });
      }

      const willDeactivate = coupon.redemptions + 1 >= coupon.redemptionsLimit;

      await prisma.tCoupon.update({
        where: { id: coupon.id },
        data: {
          redemptions: { increment: 1 },
          ...(willDeactivate ? { isActive: false } : {}),
          users: { disconnect: { id: numericUserId } },
        },
      });

      return res.json({ message: 'Coupon redeemed successfully' });
    }

    return res.status(400).json({ error: 'Invalid coupon type' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCoupons,
  createCoupon,
  updateCouponUsers,
  redeemCoupon,
};

