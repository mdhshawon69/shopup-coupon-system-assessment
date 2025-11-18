const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();


const createUser = async (req, res, next) => {
  try {
    const user = await prisma.user.create({ data: req.body, include: { tCoupons: true, cCoupons: true } });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.user.delete({ where: { id: parseInt(id, 10) } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createUser,
  getUsers,
  deleteUser
};