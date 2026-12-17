const Course = require('../models/Course');

const COURSE_PROJECTION = {
  _id: 0,
  id: 1,
  courseName: 1,
  duration: 1,
  tuition: 1,
  description: 1,
  status: 1,
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseBooleanQuery(value) {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') return true;
  if (normalized === 'false' || normalized === '0') return false;
  return undefined;
}

// GET /api/courses (hỗ trợ lọc ?status=true | ?status=false | ?open=true)
async function getCourses(req, res, next) {
  try {
    const filter = {};
    const statusParam = req.query.status ?? req.query.open ?? req.query.active;

    if (statusParam !== undefined) {
      const parsedStatus = parseBooleanQuery(String(statusParam));
      if (parsedStatus === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Tham số lọc trạng thái không hợp lệ. Vui lòng dùng status=true hoặc status=false.',
        });
      }
      filter.status = parsedStatus;
    }

    const courses = await Course.find(filter, COURSE_PROJECTION).sort({ id: 1 }).lean();

    return res.status(200).json({
      success: true,
      total: courses.length,
      data: courses,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/courses/search?name=React
async function searchCourses(req, res, next) {
  try {
    const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tham số tìm kiếm "name". Ví dụ: /api/courses/search?name=React',
      });
    }

    const filter = {
      courseName: { $regex: escapeRegex(name), $options: 'i' },
    };

    if (req.query.status !== undefined) {
      const parsedStatus = parseBooleanQuery(String(req.query.status));
      if (parsedStatus === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Tham số lọc trạng thái không hợp lệ. Vui lòng dùng status=true hoặc status=false.',
        });
      }
      filter.status = parsedStatus;
    }

    const courses = await Course.find(filter, COURSE_PROJECTION).sort({ id: 1 }).lean();

    return res.status(200).json({
      success: true,
      keyword: name,
      total: courses.length,
      message:
        courses.length > 0
          ? `Tìm thấy ${courses.length} khóa học phù hợp.`
          : `Không tìm thấy khóa học nào chứa từ khóa "${name}".`,
      data: courses,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/courses/:id
async function getCourseById(req, res, next) {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Mã khóa học (id) phải là một số nguyên dương hợp lệ.',
      });
    }

    const course = await Course.findOne({ id: courseId }, COURSE_PROJECTION).lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy khóa học với mã id = ${courseId}.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/courses (mở rộng để thêm khóa học mới vào MongoDB)
async function createCourse(req, res, next) {
  try {
    const { id, courseName, duration, tuition, description, status } = req.body;

    if (!courseName || duration === undefined || tuition === undefined || !description) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin bắt buộc: courseName, duration, tuition, description.',
      });
    }

    let nextId = id !== undefined ? Number(id) : null;
    if (nextId !== null && (!Number.isInteger(nextId) || nextId <= 0)) {
      return res.status(400).json({
        success: false,
        message: 'Mã khóa học (id) phải là số nguyên dương.',
      });
    }

    if (nextId === null) {
      const latestCourse = await Course.findOne({}, { id: 1 }).sort({ id: -1 }).lean();
      nextId = latestCourse ? latestCourse.id + 1 : 1;
    } else {
      const existing = await Course.findOne({ id: nextId }).lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Khóa học với mã id = ${nextId} đã tồn tại.`,
        });
      }
    }

    const created = await Course.create({
      id: nextId,
      courseName: String(courseName).trim(),
      duration: Number(duration),
      tuition: Number(tuition),
      description: String(description).trim(),
      status: status === undefined ? true : Boolean(status),
    });

    return res.status(201).json({
      success: true,
      message: 'Thêm khóa học mới thành công.',
      data: {
        id: created.id,
        courseName: created.courseName,
        duration: created.duration,
        tuition: created.tuition,
        description: created.description,
        status: created.status,
      },
    });
  } catch (error) {
    return next(error);
  }
}

// PUT /api/courses/:id (mở rộng để cập nhật khóa học)
async function updateCourse(req, res, next) {
  try {
    const courseId = Number(req.params.id);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Mã khóa học (id) phải là một số nguyên dương hợp lệ.',
      });
    }

    const allowedFields = ['courseName', 'duration', 'tuition', 'description', 'status'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updated = await Course.findOneAndUpdate(
      { id: courseId },
      { $set: updates },
      { new: true, runValidators: true, projection: COURSE_PROJECTION }
    ).lean();

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy khóa học với mã id = ${courseId}.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Cập nhật khóa học thành công.',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /api/courses/:id (mở rộng để xóa khóa học)
async function deleteCourse(req, res, next) {
  try {
    const courseId = Number(req.params.id);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Mã khóa học (id) phải là một số nguyên dương hợp lệ.',
      });
    }

    const deleted = await Course.findOneAndDelete({ id: courseId }, { projection: COURSE_PROJECTION }).lean();

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy khóa học với mã id = ${courseId}.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Đã xóa khóa học có mã id = ${courseId}.`,
      data: deleted,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCourses,
  searchCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
