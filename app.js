const express = require('express');
const { PrismaClient } = require('@prisma/client');
const couponRoutes = require('./routes/couponRoutes');
const userRoutes = require('./routes/userRoutes');


const app = express();
const prisma = new PrismaClient();

app.use(express.json());

app.use((req, res, next) => {
  req.context = { prisma };
  next();
});

app.use('/coupons', couponRoutes);
app.use("/users", userRoutes);

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});