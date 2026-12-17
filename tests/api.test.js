const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../src/app');
const Center = require('../src/models/Center');
const Course = require('../src/models/Course');
const { centerSeedData, coursesSeedData } = require('../src/data/seedData');

let server;
let baseUrl;
let mockCourses = [];

// Lưu lại method gốc để khôi phục sau khi test
const originalCenterFindOne = Center.findOne;
const originalCourseFind = Course.find;
const originalCourseFindOne = Course.findOne;
const originalCourseCreate = Course.create;

function makeQuery(result) {
  return {
    sort(sortSpec) {
      if (Array.isArray(result) && sortSpec && sortSpec.id) {
        result = [...result].sort((a, b) => (a.id - b.id) * sortSpec.id);
      } else if (!Array.isArray(result) && sortSpec && sortSpec.id === -1 && mockCourses.length > 0) {
        result = [...mockCourses].sort((a, b) => b.id - a.id)[0];
      }
      return this;
    },
    lean() {
      return Promise.resolve(result);
    },
  };
}

describe('Training Center Backend API', () => {
  before(async () => {
    Center.findOne = () => makeQuery({ ...centerSeedData });

    Course.find = (filter = {}) => {
      let matched = [...mockCourses];
      if (filter.status !== undefined) {
        matched = matched.filter((c) => c.status === filter.status);
      }
      if (filter.courseName && filter.courseName.$regex) {
        const regex = new RegExp(filter.courseName.$regex, filter.courseName.$options || '');
        matched = matched.filter((c) => regex.test(c.courseName));
      }
      return makeQuery(matched);
    };

    Course.findOne = (filter = {}) => {
      if (filter.id !== undefined) {
        const found = mockCourses.find((c) => c.id === filter.id) || null;
        return makeQuery(found);
      }
      return makeQuery(mockCourses[0] || null);
    };

    Course.create = async (doc) => {
      mockCourses.push(doc);
      return doc;
    };

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  beforeEach(() => {
    mockCourses = coursesSeedData.map((c) => ({ ...c }));
  });

  after(async () => {
    Center.findOne = originalCenterFindOne;
    Course.find = originalCourseFind;
    Course.findOne = originalCourseFindOne;
    Course.create = originalCourseCreate;
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /health trả về trạng thái server hoạt động', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'OK');
    assert.ok(body.message);
  });

  it('GET /api/center trả về đầy đủ thông tin trung tâm', async () => {
    const res = await fetch(`${baseUrl}/api/center`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.name, centerSeedData.name);
    assert.equal(body.data.address, centerSeedData.address);
    assert.equal(body.data.phone, centerSeedData.phone);
    assert.equal(body.data.email, centerSeedData.email);
  });

  it('GET /api/courses trả về toàn bộ danh sách khóa học', async () => {
    const res = await fetch(`${baseUrl}/api/courses`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.total, coursesSeedData.length);
    assert.equal(body.data.length, coursesSeedData.length);
  });

  it('GET /api/courses?status=true chỉ trả về khóa học đang mở', async () => {
    const res = await fetch(`${baseUrl}/api/courses?status=true`);
    assert.equal(res.status, 200);
    const body = await res.json();
    const expectedOpen = coursesSeedData.filter((c) => c.status === true);
    assert.equal(body.total, expectedOpen.length);
    assert.ok(body.data.every((c) => c.status === true));
  });

  it('GET /api/courses?status=invalid trả về 400', async () => {
    const res = await fetch(`${baseUrl}/api/courses?status=invalid`);
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('GET /api/courses/1 trả về chi tiết khóa học tồn tại', async () => {
    const res = await fetch(`${baseUrl}/api/courses/1`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.id, 1);
    assert.equal(body.data.courseName, coursesSeedData[0].courseName);
  });

  it('GET /api/courses/999 trả về 404 khi không tìm thấy khóa học', async () => {
    const res = await fetch(`${baseUrl}/api/courses/999`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.match(body.message, /999/);
  });

  it('GET /api/courses/abc trả về 400 khi id không hợp lệ', async () => {
    const res = await fetch(`${baseUrl}/api/courses/abc`);
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('GET /api/courses/search?name=react tìm kiếm không phân biệt hoa thường', async () => {
    const res = await fetch(`${baseUrl}/api/courses/search?name=react`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.total, 2);
    assert.ok(body.data.every((c) => c.courseName.toLowerCase().includes('react')));
  });

  it('GET /api/courses/search không có tham số name trả về 400', async () => {
    const res = await fetch(`${baseUrl}/api/courses/search`);
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('POST /api/courses thêm khóa học mới thành công', async () => {
    const res = await fetch(`${baseUrl}/api/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseName: 'Docker cơ bản',
        duration: 20,
        tuition: 2000000,
        description: 'Học đóng gói container với Docker',
        status: true,
      }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.id, 7);
    assert.equal(body.data.courseName, 'Docker cơ bản');
  });
});
