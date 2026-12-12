/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试控制器（database.html 使用）
 */
const mysql = require('mysql2/promise');

// POST /api/db/test 使用页面传入的用户名、密码测试 MySQL 连接
async function meng_testConnection(req, res) {
  // 用户名或密码留空时使用 backend/.env 中配置的数据库账号，避免把密码写进页面
  const meng_inputUser = (req.body.meng_user || '').trim();
  const meng_inputPassword = typeof req.body.meng_password === 'string' ? req.body.meng_password : '';
  const meng_user = meng_inputUser || process.env.DB_USER || 'root';
  const meng_password = meng_inputPassword !== '' ? meng_inputPassword : process.env.DB_PASSWORD || '';
  const meng_passwordFromEnv = meng_inputPassword === '';
  const meng_host = (req.body.meng_host || '').trim() || process.env.DB_HOST || '127.0.0.1';
  const meng_dbname = process.env.DB_NAME;

  let meng_conn = null;
  try {
    meng_conn = await mysql.createConnection({
      host: meng_host,
      port: 3306,
      user: meng_user,
      password: meng_password,
      connectTimeout: 8000,
      // MySQL 8 默认 caching_sha2_password，本地测试允许获取公钥以便拿到明确的账号密码错误提示
      allowPublicKeyRetrieval: true
    });
    const [meng_versionRows] = await meng_conn.query('SELECT VERSION() AS meng_version');
    const [meng_nameRows] = await meng_conn.query(
      'SELECT table_name AS meng_table FROM information_schema.tables WHERE table_schema = ? AND table_name LIKE ? ORDER BY table_name ASC',
      [meng_dbname, 'meng\\_%']
    );

    // 逐表统计记录数，供数据库仪表盘展示（连接未选库，需用 库名.表名 全限定）
    const meng_tables = [];
    let meng_tableCount = 0;
    const meng_dbSafe = /^[A-Za-z0-9_]+$/.test(meng_dbname) ? meng_dbname : '';
    for (const meng_nameRow of meng_nameRows) {
      const meng_table = meng_nameRow.meng_table;
      if (!/^meng_[a-z0-9_]+$/.test(meng_table) || !meng_dbSafe) continue;
      const [meng_countRows] = await meng_conn.query(
        'SELECT COUNT(*) AS meng_count FROM `' + meng_dbSafe + '`.`' + meng_table + '`'
      );
      meng_tables.push({ meng_table, meng_rows: Number(meng_countRows[0].meng_count) || 0 });
      meng_tableCount += 1;
    }

    console.log(`[MENG][db] 连接成功：${meng_user}@${meng_host}`);
    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        meng_user,
        meng_host,
        meng_password_length: meng_password.length,
        meng_password_from_env: meng_passwordFromEnv,
        meng_server_version: meng_versionRows[0].meng_version,
        meng_database: meng_dbname,
        meng_table_count: meng_tableCount,
        meng_tables
      }
    });
  } catch (meng_err) {
    console.error('[MENG][db] 连接失败：', meng_err.message);
    res.json({
      code: 1,
      msg: '数据库连接失败：' + meng_err.message,
      data: { meng_user, meng_host }
    });
  } finally {
    if (meng_conn) {
      try {
        await meng_conn.end();
      } catch (meng_ignored) {
        // 关闭连接失败忽略即可
      }
    }
  }
}

module.exports = {
  meng_testConnection
};
