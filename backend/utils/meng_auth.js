/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 公共工具：统一响应、密码加盐哈希、token 签发与鉴权中间件
 */
const crypto = require('crypto');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

const meng_TOKEN_SECRET = process.env.MENG_TOKEN_SECRET || 'meng_token_secret_24002430222';
const meng_TOKEN_EXPIRE = 24 * 3600 * 1000;

// 统一成功响应
function meng_success(res, data = {}, msg = 'ok') {
  res.json({ code: 0, msg, data });
}

// 统一失败响应
function meng_fail(res, msg = '操作失败', code = 1, data = null) {
  res.json({ code, msg, data });
}

function meng_createSalt() {
  return crypto.randomBytes(8).toString('hex');
}

// 与数据库种子数据一致：sha256(salt + password)
function meng_hashPassword(meng_salt, meng_password) {
  return crypto.createHash('sha256').update(meng_salt + meng_password).digest('hex');
}

// token = base64url(payload) + '.' + hmac 签名
function meng_signToken(meng_payload) {
  const meng_body = Buffer.from(
    JSON.stringify({ ...meng_payload, meng_expire: Date.now() + meng_TOKEN_EXPIRE })
  ).toString('base64url');
  const meng_sig = crypto.createHmac('sha256', meng_TOKEN_SECRET).update(meng_body).digest('hex');
  return `${meng_body}.${meng_sig}`;
}

function meng_verifyToken(meng_token) {
  if (!meng_token || typeof meng_token !== 'string' || !meng_token.includes('.')) return null;
  const [meng_body, meng_sig] = meng_token.split('.');
  const meng_expect = crypto.createHmac('sha256', meng_TOKEN_SECRET).update(meng_body).digest('hex');
  if (meng_sig !== meng_expect) return null;
  try {
    const meng_payload = JSON.parse(Buffer.from(meng_body, 'base64url').toString('utf8'));
    if (!meng_payload.meng_expire || meng_payload.meng_expire < Date.now()) return null;
    return meng_payload;
  } catch (meng_err) {
    return null;
  }
}

function meng_readToken(req) {
  const meng_header = req.headers.authorization || '';
  if (meng_header.startsWith('Bearer ')) return meng_header.slice(7).trim();
  return req.headers['x-meng-token'] || '';
}

// 登录校验：未登录统一返回 code 401
function meng_requireAuth(req, res, next) {
  const meng_payload = meng_verifyToken(meng_readToken(req));
  if (!meng_payload) {
    return res.json({ code: 401, msg: '未登录', data: null });
  }
  req.meng_user = meng_payload;
  next();
}

// 管理员校验
function meng_requireAdmin(req, res, next) {
  const meng_payload = meng_verifyToken(meng_readToken(req));
  if (!meng_payload) {
    return res.json({ code: 401, msg: '未登录', data: null });
  }
  if (meng_payload.meng_role !== 'admin') {
    return res.json({ code: 403, msg: '无管理权限', data: null });
  }
  req.meng_user = meng_payload;
  next();
}

module.exports = {
  meng_success,
  meng_fail,
  meng_createSalt,
  meng_hashPassword,
  meng_signToken,
  meng_verifyToken,
  meng_requireAuth,
  meng_requireAdmin
};
