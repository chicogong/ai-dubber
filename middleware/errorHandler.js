// 简单的错误类型定义
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// 简化的错误处理中间件
const errorHandler = (err, req, res, next) => {
  console.error('API错误:', err.message);

  let code = 500;
  let msg = '服务器内部错误';

  // 简单的错误类型判断
  if (err.statusCode) {
    code = err.statusCode;
    msg = err.message;
  } else if (err.name === 'ValidationError') {
    code = 400;
    msg = '参数验证失败';
  } else if (err.code === 11000) {
    code = 400;
    msg = '资源已存在';
  } else if (err.name === 'CastError') {
    code = 404;
    msg = '资源不存在';
  } else if (err.isAxiosError) {
    code = 500;
    msg = '外部服务异常: ' + err.message;
  } else if (err.code === 'ENOENT') {
    code = 404;
    msg = '文件不存在';
  } else if (err.message) {
    msg = err.message;
  }

  res.status(200).json({
    code,
    msg,
    data: null
  });
};

// 异步错误捕获包装器
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  AppError,
  errorHandler,
  asyncHandler
};