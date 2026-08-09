const escapeHtml = (text) => String(text).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));

export function renderShop(state) {
  const canRedeem = state.points >= state.redeemCost && state.rewardPool.length > 0;
  return `<main class="screen shop-screen">
    <section class="hero compact">
      <div><span class="eyebrow">惊喜盲盒</span><h1>攒星星，开惊喜</h1><p>每一次坚持，都会变成一份期待。</p></div>
      <div class="hero-badge">🎁</div>
    </section>
    <section class="gacha-card">
      <div class="gacha-machine" aria-hidden="true"><div class="gacha-window">${['⭐','🎈','🎟️','🍿','🎲','🌈'].map(x => `<span>${x}</span>`).join('')}</div><div class="gacha-base"><i></i></div></div>
      <div class="cost"><strong>${state.redeemCost}</strong><span>颗星星 / 次</span></div>
      <button class="primary wide" id="redeem-button" ${canRedeem ? '' : 'disabled'}>${state.rewardPool.length ? (canRedeem ? '扭动旋钮' : `还差 ${state.redeemCost - state.points} 颗星`) : '请家长先添加奖励'}</button>
    </section>
    <section class="panel"><div class="section-title"><h2>我的惊喜记录</h2><span>${state.redemptionLog.length} 次</span></div>
      <div class="reward-log">${state.redemptionLog.length ? state.redemptionLog.slice(0, 10).map((item) => `<article><span>🎊</span><div><strong>${escapeHtml(item.reward)}</strong><small>${new Date(item.at).toLocaleString('zh-CN')}</small></div></article>`).join('') : '<div class="empty">完成任务攒星星，第一个惊喜在等你。</div>'}</div>
    </section>
  </main>`;
}
