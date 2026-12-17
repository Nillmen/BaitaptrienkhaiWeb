const Center = require('../models/Center');

const CENTER_PROJECTION = {
  _id: 0,
  name: 1,
  address: 1,
  phone: 1,
  email: 1,
};

async function getCenterInfo(req, res, next) {
  try {
    const center = await Center.findOne({}, CENTER_PROJECTION).lean();

    if (!center) {
      return res.status(404).json({
        success: false,
        message: 'Chưa có thông tin trung tâm trong cơ sở dữ liệu.',
      });
    }

    return res.status(200).json({
      success: true,
      data: center,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCenterInfo,
};
