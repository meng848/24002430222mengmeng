/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * AI 美食助手页：提交问题到 POST /api/ai/chat，渲染对话、本地模式提示与推荐菜谱卡片
 */
(function (meng_window) {
  const meng_box = document.getElementById('meng_chat_box');
  const meng_form = document.getElementById('meng_chat_form');
  const meng_text = document.getElementById('meng_chat_text');
  const meng_send = document.getElementById('meng_chat_send');
  const meng_API_PATH = '/ai/chat';
  let meng_busy = false;

  // 滚动到最新一条消息
  function meng_scrollToBottom() {
    const meng_last = meng_box.lastElementChild;
    if (meng_last) meng_last.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // 用户提问
  function meng_appendMe(meng_content) {
    const meng_msg = document.createElement('div');
    meng_msg.className = 'meng_chat-msg meng_me';
    meng_msg.textContent = meng_content;
    meng_box.appendChild(meng_msg);
    meng_scrollToBottom();
  }

  // 助手回答：文本 + 本地模式提示 + 菜谱卡片
  function meng_appendBot(meng_data) {
    const meng_msg = document.createElement('div');
    meng_msg.className = 'meng_chat-msg meng_bot';
    meng_msg.textContent = meng_data.meng_answer || '（接口未返回回答内容）';

    if (meng_data.meng_mode === 'local') {
      const meng_local = document.createElement('small');
      meng_local.className = 'meng_ai-local';
      meng_local.textContent = '当前为本地推荐模式（未配置大模型密钥）';
      meng_msg.appendChild(meng_local);
    }

    if (Array.isArray(meng_data.meng_recipes) && meng_data.meng_recipes.length > 0) {
      const meng_wrap = document.createElement('div');
      meng_wrap.className = 'meng_ai-recipes';
      meng_data.meng_recipes.forEach((meng_recipe) => {
        const meng_minutes =
          Number(meng_recipe.meng_prep_minutes || 0) + Number(meng_recipe.meng_cook_minutes || 0);
        const meng_link = document.createElement('a');
        meng_link.className = 'meng_ai-card';
        meng_link.href = 'detail.html?id=' + meng_recipe.meng_id;
        meng_link.innerHTML =
          `<img src="${meng_img(meng_recipe.meng_cover)}" alt="${meng_recipe.meng_title}" />` +
          `<div><b>${meng_recipe.meng_title}</b>` +
          `<span>${meng_recipe.meng_category_name || '家常菜'} · ${meng_minutes} 分钟 · ${meng_recipe.meng_difficulty || '简单'}</span></div>`;
        meng_wrap.appendChild(meng_link);
      });
      meng_msg.appendChild(meng_wrap);
    }

    meng_box.appendChild(meng_msg);
    meng_scrollToBottom();
  }

  // 错误提示气泡
  function meng_appendError(meng_textMsg) {
    const meng_msg = document.createElement('div');
    meng_msg.className = 'meng_chat-msg meng_bot meng_ai-typing';
    meng_msg.textContent = '⚠️ ' + meng_textMsg;
    meng_box.appendChild(meng_msg);
    meng_scrollToBottom();
  }

  async function meng_submit(meng_question) {
    if (meng_busy) return;
    const meng_q = (meng_question || '').trim();
    if (!meng_q) {
      meng_toast('请输入你的美食问题');
      meng_text.focus();
      return;
    }

    meng_busy = true;
    meng_appendMe(meng_q);
    meng_text.value = '';
    meng_send.disabled = true;
    meng_send.textContent = '思考中…';

    const meng_typing = document.createElement('div');
    meng_typing.className = 'meng_chat-msg meng_bot meng_ai-typing';
    meng_typing.textContent = '思考中…';
    meng_box.appendChild(meng_typing);
    meng_scrollToBottom();

    try {
      const meng_json = await meng_api(meng_API_PATH, {
        method: 'POST',
        body: JSON.stringify({ meng_question: meng_q })
      });
      meng_typing.remove();

      if (meng_json.code === 0 && meng_json.data) {
        console.log('[MENG] AI 助手返回数据', meng_json.data);
        meng_appendBot(meng_json.data);
      } else {
        console.error('[MENG] AI 助手接口返回异常', meng_json);
        meng_toast(meng_json.msg || 'AI 助手暂时不可用');
        meng_appendError(meng_json.msg || 'AI 助手暂时不可用');
      }
    } catch (meng_err) {
      meng_typing.remove();
      console.error('[MENG] AI 助手请求失败', meng_err);
      meng_toast('请求失败，请稍后再试');
      meng_appendError('请求失败：' + meng_err.message);
    } finally {
      meng_busy = false;
      meng_send.disabled = false;
      meng_send.textContent = '发送';
      meng_text.focus();
    }
  }

  // 表单提交
  meng_form.addEventListener('submit', (meng_event) => {
    meng_event.preventDefault();
    meng_submit(meng_text.value);
  });

  // Enter 发送（Shift + Enter 换行）
  meng_text.addEventListener('keydown', (meng_event) => {
    if (meng_event.key === 'Enter' && !meng_event.shiftKey) {
      meng_event.preventDefault();
      meng_submit(meng_text.value);
    }
  });

  // 推荐问题点击：填入并直接发送
  const meng_tips = document.getElementById('meng_chat_tips');
  if (meng_tips) {
    meng_tips.addEventListener('click', (meng_event) => {
      const meng_btn = meng_event.target.closest('.meng_tip-btn');
      if (!meng_btn) return;
      meng_text.value = meng_btn.textContent.trim();
      meng_submit(meng_text.value);
    });
  }

  console.log('[MENG] AI 助手页面就绪，接口：POST /api/ai/chat（完整地址 ' + meng_apiUrl(meng_API_PATH) + '）');
})(window);
