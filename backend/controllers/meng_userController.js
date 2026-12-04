/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 用户控制器（注册 / 登录 / 个人信息 / 收藏）
 */
const meng_userModel = require('../models/meng_userModel');
const meng_commentModel = require('../models/meng_commentModel');
const {
  meng_success,
  meng_fail,
  meng_createSalt,
  meng_hashPassword,
  meng_signToken
} = require('../utils/meng_auth');

const meng_USERNAME_REG = /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/;
const meng_PHONE_REG = /^1[3-9]\d{9}$/;

// POST /api/user/register
async function meng_register(req, res) {
  try {
    const meng_username = (req.body.meng_username || '').trim();
    const meng_password = req.body.meng_password || '';
    const meng_phone = (req.body.meng_phone || '').trim();
    const meng_nickname = (req.body.meng_nickname || '').trim() || meng_username;

    if (!meng_USERNAME_REG.test(meng_username)) {
      return meng_fail(res, '用户名需以字母开头，3-16 位字母数字下划线');
    }
    if (meng_password.length < 6 || meng_password.length > 20) {
      return meng_fail(res, '密码长度需为 6-20 位');
    }
    if (meng_phone && !meng_PHONE_REG.test(meng_phone)) {
      return meng_fail(res, '手机号格式不正确');
    }

    const meng_exists = await meng_userModel.meng_findByUsername(meng_username);
    if (meng_exists) return meng_fail(res, '用户名已存在');

    const meng_salt = meng_createSalt();
    const meng_id = await meng_userModel.meng_create({
      meng_username,
      meng_nickname,
      meng_password: meng_hashPassword(meng_salt, meng_password),
      meng_salt,
      meng_phone,
      meng_role: 'user'
    });
    console.log('[MENG][user] 注册成功：', meng_username);
    meng_success(res, { meng_id, meng_username }, '注册成功，请登录');
  } catch (meng_err) {
    console.error('[MENG][user] 注册失败：', meng_err.message);
    meng_fail(res, '注册失败：' + meng_err.message);
  }
}

// POST /api/user/login
async function meng_login(req, res) {
  try {
    const meng_username = (req.body.meng_username || '').trim();
    const meng_password = req.body.meng_password || '';
    if (!meng_username || !meng_password) return meng_fail(res, '请输入用户名和密码');

    const meng_user = await meng_userModel.meng_findByUsername(meng_username);
    if (!meng_user) return meng_fail(res, '用户名或密码错误');

    const meng_hash = meng_hashPassword(meng_user.meng_salt, meng_password);
    if (meng_hash !== meng_user.meng_password) return meng_fail(res, '用户名或密码错误');

    const meng_token = meng_signToken({
      meng_id: meng_user.meng_id,
      meng_username: meng_user.meng_username,
      meng_nickname: meng_user.meng_nickname,
      meng_role: meng_user.meng_role
    });
    console.log('[MENG][user] 登录成功：', meng_username);
    meng_success(
      res,
      {
        meng_token,
        meng_user: {
          meng_id: meng_user.meng_id,
          meng_username: meng_user.meng_username,
          meng_nickname: meng_user.meng_nickname,
          meng_avatar: meng_user.meng_avatar,
          meng_role: meng_user.meng_role
        }
      },
      '登录成功'
    );
  } catch (meng_err) {
    console.error('[MENG][user] 登录失败：', meng_err.message);
    meng_fail(res, '登录失败：' + meng_err.message);
  }
}

// GET /api/user/info
async function meng_info(req, res) {
  try {
    const meng_user = await meng_userModel.meng_findById(req.meng_user.meng_id);
    if (!meng_user) return meng_fail(res, '用户不存在', 404);
    const meng_favorites = await meng_commentModel.meng_listFavorite(req.meng_user.meng_id);
    meng_success(res, { meng_user, meng_favorite_count: meng_favorites.length }, '用户信息查询成功');
  } catch (meng_err) {
    console.error('[MENG][user] 信息失败：', meng_err.message);
    meng_fail(res, '用户信息查询失败：' + meng_err.message);
  }
}

// GET /api/user/favorites
async function meng_favoriteList(req, res) {
  try {
    const meng_list = await meng_commentModel.meng_listFavorite(req.meng_user.meng_id);
    meng_success(res, { meng_total: meng_list.length, meng_list }, '收藏列表查询成功');
  } catch (meng_err) {
    console.error('[MENG][user] 收藏查询失败：', meng_err.message);
    meng_fail(res, '收藏列表查询失败：' + meng_err.message);
  }
}

// POST /api/user/favorite
async function meng_favoriteAdd(req, res) {
  try {
    const meng_recipeId = Number(req.body.meng_recipe_id);
    if (!meng_recipeId) return meng_fail(res, '缺少菜谱 id');
    const meng_has = await meng_commentModel.meng_isFavorite(req.meng_user.meng_id, meng_recipeId);
    if (meng_has) return meng_success(res, { meng_favorite: true }, '已收藏过该菜谱');
    await meng_commentModel.meng_addFavorite(req.meng_user.meng_id, meng_recipeId);
    meng_success(res, { meng_favorite: true }, '收藏成功');
  } catch (meng_err) {
    console.error('[MENG][user] 收藏失败：', meng_err.message);
    meng_fail(res, '收藏失败：' + meng_err.message);
  }
}

// DELETE /api/user/favorite?recipeId=3
async function meng_favoriteRemove(req, res) {
  try {
    const meng_recipeId = Number(req.query.recipeId || req.body.meng_recipe_id);
    if (!meng_recipeId) return meng_fail(res, '缺少菜谱 id');
    await meng_commentModel.meng_removeFavorite(req.meng_user.meng_id, meng_recipeId);
    meng_success(res, { meng_favorite: false }, '已取消收藏');
  } catch (meng_err) {
    console.error('[MENG][user] 取消收藏失败：', meng_err.message);
    meng_fail(res, '取消收藏失败：' + meng_err.message);
  }
}

module.exports = { meng_register, meng_login, meng_info, meng_favoriteList, meng_favoriteAdd, meng_favoriteRemove };
