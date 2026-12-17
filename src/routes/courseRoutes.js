const express = require('express');
const {
  getCourses,
  searchCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');

const router = express.Router();

// Route /search phải đặt trước /:id để tránh bị hiểu nhầm "search" là id
router.get('/search', searchCourses);
router.get('/', getCourses);
router.get('/:id', getCourseById);

// Các route CRUD mở rộng với MongoDB
router.post('/', createCourse);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);

module.exports = router;
