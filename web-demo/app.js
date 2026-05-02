const stateProfiles = {
  green: {
    glucose: 92,
    trend: "↘ 下降中",
    summary: "目前看起來很穩定",
    chart: [98, 110, 128, 142, 138, 124, 112, 78, 86, 120, 134, 128, 116, 108, 102, 92],
    tir: 95,
    chips: [
      { label: "穩定中", tone: "" },
      { label: "無急升", tone: "" },
      { label: "餐後可散步", tone: "" },
    ],
  },
  orange: {
    glucose: 168,
    trend: "↗ 接近高點",
    summary: "有接近警戒範圍的趨勢",
    chart: [112, 124, 138, 156, 144, 130, 122, 88, 96, 128, 142, 156, 162, 174, 172, 168],
    tir: 71,
    chips: [
      { label: "需留意", tone: "orange" },
      { label: "緩升中", tone: "orange" },
      { label: "可飯後活動", tone: "" },
    ],
  },
  red: {
    glucose: 202,
    trend: "↑ 明顯升高",
    summary: "目前已超出建議範圍",
    chart: [124, 142, 188, 196, 168, 138, 124, 62, 78, 132, 158, 178, 196, 218, 210, 202],
    tir: 58,
    chips: [
      { label: "超出範圍", tone: "red" },
      { label: "夜間曾偏低", tone: "orange" },
      { label: "建議補水", tone: "" },
    ],
  },
};

const stateOrder = ["green", "orange", "red"];
let activeState = "green";

const currentProfile = () => stateProfiles[activeState];

const avatarForGlucose = (value) => {
  if (value < 70 || value > 180) return "red";
  if (value < 80 || value >= 160) return "orange";
  return "green";
};

const aiInsights = [
  {
    title: "早餐後出現短暫高峰",
    body: "上午 8 點附近血糖爬升較快，推測與早餐碳水量或進食速度有關；之後有回到目標範圍。",
    icon: "餐",
    tone: "orange",
  },
  {
    title: "中午前有一次偏低",
    body: "接近 11 點曾降到低血糖警戒附近，可能和活動量、早餐後間隔太久或胰島素作用尾端有關。",
    icon: "低",
    tone: "red",
  },
  {
    title: "下午高峰需要追蹤",
    body: "下午 4 點後有第二次明顯高峰，若常發生，建議比對點心、飲料或久坐後進食的習慣。",
    icon: "勢",
    tone: "blue",
  },
];

const restaurants = [
  {
    name: "穩穩食堂",
    distance: "350 m",
    rating: "4.8",
    dishes: ["雞胸溫沙拉", "半飯糙米便當", "無糖豆漿"],
    note: "12 位用戶回報：餐後 2 小時多維持在目標範圍。",
    tone: "green",
  },
  {
    name: "小禾低 GI 廚房",
    distance: "620 m",
    rating: "4.6",
    dishes: ["藜麥鮭魚碗", "蔬菜加量", "飯量半份"],
    note: "多數回饋指出上升較平緩，適合午餐時段。",
    tone: "orange",
  },
  {
    name: "慢慢吃早午餐",
    distance: "900 m",
    rating: "4.7",
    dishes: ["蛋白質拼盤", "酪梨蛋沙拉", "無糖優格"],
    note: "用戶建議：醬料分開放，飯後血糖較穩。",
    tone: "blue",
  },
];

const peers = [
  {
    name: "慧敏",
    tag: "T2D 5 年",
    avatar: "./assets/peer-huimin.png",
    body: "週末會去打高爾夫，家裡養了兩隻荷蘭兔，喜歡記錄餐後散步前後的血糖差異。",
    matches: [
      "和你一樣在觀察早餐後 90 分鐘血糖",
      "球場用餐時段曾出現相似的下午高峰",
    ],
  },
  {
    name: "衣珊",
    tag: "T1D 12 年",
    avatar: "./assets/peer-yishan.png",
    body: "全職股票投資人，盯盤時容易忘記吃飯，最近在試「開盤前先補蛋白質」的方案。",
    matches: [
      "和你一樣留意壓力與血糖的連動",
      "上午 10 點時段血糖波動模式接近",
    ],
  },
];

const circles = [
  {
    title: "Beta 早餐圈",
    members: "1,248 位成員",
    body: "分享低 GI 早餐、份量調整與餐後曲線。",
    tone: "orange",
    emoji: "🌅",
  },
  {
    title: "飯後散步隊",
    members: "856 位成員",
    body: "找附近貝友一起完成 10-15 分鐘輕鬆步行。",
    tone: "green",
    emoji: "🚶‍♀️",
  },
  {
    title: "夜間低點守望",
    members: "392 位成員",
    body: "討論睡前點心、警示設定與夜間照護經驗。",
    tone: "blue",
    emoji: "🌙",
  },
];

const posts = [
  {
    author: "穩穩食堂實測",
    badge: "餐後回報",
    content: "今天選半飯糙米便當，加一份青菜，餐後 2 小時從 104 到 142，沒有明顯尖峰。",
    reactions: "32 人覺得有幫助",
  },
  {
    author: "下午點心觀察",
    badge: "經驗分享",
    content: "無糖優格加堅果比餅乾穩很多，但份量太大還是會慢慢上升。",
    reactions: "18 則回覆",
  },
];

const screen = document.querySelector("#screen");
const tabButtons = [...document.querySelectorAll(".tab-button")];

const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const chipRow = (items) => `
  <div class="filter-row">
    ${items.map((item) => `<span class="chip">${esc(item)}</span>`).join("")}
  </div>
`;

const metric = (title, value, unit, color = "") => `
  <article class="metric-card">
    <small>${esc(title)}</small>
    <div class="metric-value" style="${color ? `color:${color}` : ""}">${esc(value)}</div>
    <div class="unit">${esc(unit)}</div>
  </article>
`;

const insightCard = ({ title, body, icon, tone }) => `
  <article class="card insight-card">
    <div class="icon-tile ${tone}">${esc(icon)}</div>
    <div>
      <h3>${esc(title)}</h3>
      <p>${esc(body)}</p>
    </div>
  </article>
`;

const restaurantCard = (restaurant) => `
  <article class="card restaurant-card">
    <div class="row-between">
      <div>
        <h3>${esc(restaurant.name)}</h3>
        <p>${esc(restaurant.distance)}</p>
      </div>
      <span class="rating" style="background: var(--${restaurant.tone})">♥ ${esc(restaurant.rating)}</span>
    </div>
    <div>
      <span class="muted-label">推薦餐點</span>
      <div class="tag-stack" style="margin-top: 8px">
        ${restaurant.dishes.map((dish) => `<span class="mini-tag">${esc(dish)}</span>`).join("")}
      </div>
    </div>
    <p>👥 ${esc(restaurant.note)}</p>
  </article>
`;

const glucoseChart = () => {
  const chartValues = currentProfile().chart;
  const min = 50;
  const max = 230;
  const width = 360;
  const height = 188;
  const left = 44;
  const right = 12;
  const top = 12;
  const bottom = 30;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const points = chartValues.map((value, index) => {
    const x = left + (plotW * index) / (chartValues.length - 1);
    const y = top + plotH * (1 - (value - min) / (max - min));
    return { x, y, value };
  });

  const segments = points.slice(0, -1).map((point, index) => {
    const next = points[index + 1];
    const high = Math.max(point.value, next.value);
    const low = Math.min(point.value, next.value);
    const color = high >= 180 ? "#df2929" : low <= 70 ? "#ef8e21" : high >= 160 ? "#ef8e21" : "#16864b";
    const width = high >= 180 ? 5 : 4.2;
    const prev = points[Math.max(index - 1, 0)];
    const after = points[Math.min(index + 2, points.length - 1)];
    const c1x = point.x + (next.x - prev.x) / 6;
    const c1y = point.y + (next.y - prev.y) / 6;
    const c2x = next.x - (after.x - point.x) / 6;
    const c2y = next.y - (after.y - point.y) / 6;
    return `<path d="M ${point.x} ${point.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${next.x} ${next.y}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round" />`;
  });

  const highIdx = chartValues.indexOf(Math.max(...chartValues));
  const lowIdx = chartValues.indexOf(Math.min(...chartValues));
  const lastIdx = chartValues.length - 1;
  const markerIdx = Array.from(new Set([3, highIdx, lowIdx, lastIdx])).sort((a, b) => a - b);
  const markers = markerIdx
    .map((index) => {
      const point = points[index];
      const isLast = index === lastIdx;
      const fill = isLast ? "#101615" : point.value >= 180 ? "#ff3030" : point.value <= 70 ? "#ef8e21" : "#2c8dd8";
      return `<circle cx="${point.x}" cy="${point.y}" r="${isLast ? 8 : 7}" fill="${fill}" stroke="#fff" stroke-width="4" />`;
    })
    .join("");

  return `
    <article class="card chart-card">
      <div class="card-header">
        <h3>血糖波動圖</h3>
        <span class="muted-label">mg/dL</span>
      </div>
      <div class="chart-wrap">
        <div class="target-zone"></div>
        <span class="axis-label high">180</span>
        <span class="axis-label low">70</span>
        <svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-label="今日血糖波動折線圖">
          <line x1="${left}" y1="${height - bottom}" x2="${width - right}" y2="${height - bottom}" stroke="rgba(32, 55, 46, 0.25)" />
          ${segments.join("")}
          ${markers}
        </svg>
        <div class="time-labels">
          <span>00:00</span><span>04:00</span><span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span>
        </div>
      </div>
    </article>
  `;
};

const pages = {
  home: () => {
    const profile = currentProfile();
    const todayHigh = Math.max(...profile.chart);
    const todayLow = Math.min(...profile.chart);
    const reminderText =
      activeState === "green"
        ? "血糖目前穩定，若準備運動可先再次確認 CGM 與身體感受。"
        : activeState === "orange"
          ? "血糖逐漸接近警戒範圍，建議飯後散步 10-15 分鐘並留意點心份量。"
          : "已超出建議範圍，請依照個人照護計畫處理，並注意是否需要補水或聯絡照護者。";
    return `
    <section class="page">
      <article class="hero">
        <span class="eyebrow">CGM 即時狀態</span>
        <h1>晚安，今天也穩穩前進</h1>
        <p class="hero-slogan">不只控糖，更懂你的生活</p>
        <p style="margin-top: 8px">目前血糖狀態：${esc(profile.summary)}</p>
      </article>

      <article class="card glucose-card">
        <div>
          <span class="muted-label">即時血糖</span>
          <div class="glucose-value"><strong>${profile.glucose}</strong><span class="unit">mg/dL</span></div>
          <span class="trend ${activeState}">${esc(profile.trend)}</span>
          <button class="state-toggle" type="button" data-action="cycle-state">模擬下一個狀態</button>
        </div>
        <img
          class="avatar"
          src="./assets/avatar-${avatarForGlucose(profile.glucose)}.png"
          alt="目前血糖狀態角色"
        />
      </article>

      <div class="chips">
        ${profile.chips
          .map((chip) => `<span class="chip ${chip.tone}">${esc(chip.label)}</span>`)
          .join("")}
      </div>

      ${glucoseChart()}

      <div class="metric-row">
        ${metric("目標範圍時間", String(profile.tir), "%", "var(--green)")}
        ${metric("今日最高", String(todayHigh), "mg/dL", todayHigh >= 180 ? "var(--red)" : "var(--orange)")}
        ${metric("今日最低", String(todayLow), "mg/dL", todayLow <= 70 ? "var(--red)" : "var(--orange)")}
      </div>

      <article class="card">
        <h3>AI 小提醒</h3>
        <p>${esc(reminderText)}</p>
      </article>
    </section>
  `;
  },

  ai: () => `
    <section class="page">
      <article class="hero">
        <span class="eyebrow">AI 血糖洞察</span>
        <h1>今天的血糖報告</h1>
        <p style="margin-top: 8px">已分析今日 CGM 模擬紀錄，幫你整理出高峰、低點與可能影響因素。</p>
      </article>

      <div class="metric-row">
        ${metric("目前", "92", "mg/dL")}
        ${metric("範圍內", "82", "%", "var(--blue)")}
        ${metric("最高", "202", "mg/dL", "var(--red)")}
      </div>

      <article class="card">
        <h3>今日關鍵洞察</h3>
        <p>今天大多數時間維持在目標範圍內，整體狀態偏穩定。不過上午與下午各有一次明顯上升，午餐前也出現一次偏低，建議把這三個時段當作今天的觀察重點。</p>
      </article>

      ${aiInsights.map(insightCard).join("")}

      <article class="card">
        <h3>可能原因</h3>
        <p>AI 推測高峰可能和早餐或下午點心的碳水比例、用餐速度、飯後活動量不足有關；中午前偏低則可能與上午活動量、進食間隔過長，或前一餐後血糖回落速度較快有關。</p>
      </article>

      <article class="card">
        <h3>建議行動</h3>
        <p>下一餐可先嘗試把澱粉份量減少一點，搭配蛋白質與蔬菜，並在飯後 10-15 分鐘輕鬆散步。</p>
      </article>

      <article class="card">
        <h3>問問 AI</h3>
        <div class="chat-input" style="margin-top: 12px">
          <span>例如：下午高峰可能和什麼有關？</span>
          <button class="send-button" type="button">➜</button>
        </div>
      </article>

      <p class="disclaimer">AI 建議僅供日常血糖管理參考，不能取代醫師、營養師或糖尿病衛教師的專業醫療建議。</p>
    </section>
  `,

  map: () => `
    <section class="page">
      <article class="hero">
        <span class="eyebrow">貝友友善地圖</span>
        <h1>找附近較穩定的餐點選擇</h1>
        <p style="margin-top: 8px">以合作商家、用戶血糖回饋與可客製化餐點為主，降低點餐時的不確定感。</p>
      </article>

      ${chipRow(["低碳", "低 GI", "高蛋白", "飯量可調", "用戶推薦"])}

      <div class="soft-map" aria-label="貝友友善合作商家地圖">
        <span class="map-park" style="left: 8%; top: 8%">
          <span class="park-icon">🌳</span><span class="park-icon">🌲</span><span class="park-icon">🌳</span>
          <span class="park-label">中山公園</span>
        </span>
        <span class="map-block" style="left: 78%; top: 8%">
          <span class="block-icon">🏫</span>
          <span class="block-label">和平國小</span>
        </span>
        <span class="map-block" style="left: 14%; top: 76%">
          <span class="block-icon">🏥</span>
          <span class="block-label">市立醫院</span>
        </span>
        <span class="map-block" style="left: 84%; top: 78%">
          <span class="block-icon">🏪</span>
          <span class="block-label">超商</span>
        </span>
        <span class="map-block" style="left: 24%; top: 22%">
          <span class="block-icon">☕</span>
        </span>
        <span class="map-block" style="left: 70%; top: 56%">
          <span class="block-icon">🍱</span>
        </span>

        <span class="map-house" style="left: 22%; top: 56%">🏠</span>
        <span class="map-house" style="left: 78%; top: 36%">🏠</span>
        <span class="map-house" style="left: 36%; top: 80%">🏡</span>
        <span class="map-house" style="left: 60%; top: 18%">🏡</span>
        <span class="map-house" style="left: 16%; top: 38%">🏠</span>

        <span class="road"></span>
        <span class="road vertical"></span>
        <span class="road-label" style="left: 8%; top: 55%">和平東路</span>
        <span class="road-label vertical" style="left: 51%; top: 6%">復興街</span>

        <span class="me-dot" title="你在這">
          <span class="me-dot-inner">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="white" aria-hidden="true">
              <path d="M12 2 L19 20 L12 16 L5 20 Z"/>
            </svg>
          </span>
          <span class="me-dot-label">你在這</span>
        </span>

        <span class="map-pin" style="left: 26%; top: 32%">
          <span class="pin">★ 4.8</span>
          <span class="pin-name">穩穩食堂</span>
        </span>
        <span class="map-pin" style="left: 66%; top: 30%">
          <span class="pin orange">★ 4.6</span>
          <span class="pin-name">小禾低 GI</span>
        </span>
        <span class="map-pin" style="left: 44%; top: 66%">
          <span class="pin blue">★ 4.7</span>
          <span class="pin-name">慢慢吃早午</span>
        </span>
      </div>

      <h2 class="section-title">附近合作商家</h2>
      ${restaurants.map(restaurantCard).join("")}
    </section>
  `,

  community: () => `
    <section class="page">
      <article class="hero">
        <span class="eyebrow">貝友社群</span>
        <h1>找懂你日常的人</h1>
        <p style="margin-top: 8px">用餐、運動、睡眠和情緒都會影響血糖。這裡讓貝友用安全、友善的方式交換經驗。</p>
      </article>

      ${chipRow(["附近貝友", "餐後分享", "運動夥伴", "新手友善", "夜間互助"])}

      <button class="card insight-card community-prompt" type="button" data-action="dev">
        <span class="icon-tile orange pencil-tile" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 20h9"/>
            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4z"/>
          </svg>
        </span>
        <span class="prompt-body">
          <h3>想寫點什麼？</h3>
          <p>分享一餐、一次運動或一個血糖觀察，系統會幫你隱藏敏感資訊，只留下對社群有幫助的重點。</p>
          <span class="chip orange" style="margin-top: 10px; display: inline-flex">發布經驗 +5 貢獻點</span>
        </span>
      </button>

      <h2 class="section-title">推薦貝友</h2>
      ${peers
        .map(
          (peer) => `
            <article class="card peer-card">
              <img class="peer-avatar" src="${esc(peer.avatar)}" alt="${esc(peer.name)} 的頭像" />
              <div>
                <h3>${esc(peer.name)} <span class="mini-tag">${esc(peer.tag)}</span></h3>
                <p>${esc(peer.body)}</p>
                ${peer.matches
                  .map(
                    (m) => `<p class="peer-match">✦ ${esc(m)}</p>`,
                  )
                  .join("")}
              </div>
              <button class="plus-btn" type="button" data-action="dev" aria-label="加為好友">+</button>
            </article>
          `,
        )
        .join("")}

      <h2 class="section-title">互助圈</h2>
      ${circles
        .map(
          (c) => `
            <button class="card insight-card circle-card" type="button" data-action="dev">
              <span class="circle-emoji ${c.tone}">${c.emoji}</span>
              <span class="circle-body">
                <span class="row-between">
                  <h3>${esc(c.title)}</h3>
                  <span class="unit">${esc(c.members)}</span>
                </span>
                <p>${esc(c.body)}</p>
              </span>
            </button>
          `,
        )
        .join("")}

      <h2 class="section-title">今日分享</h2>
      ${posts
        .map(
          (post) => `
            <article class="card post-card">
              <div>
                <h3>${esc(post.author)}</h3>
                <span class="unit">${esc(post.badge)}</span>
              </div>
              <p style="color: var(--ink)">${esc(post.content)}</p>
              <div class="row-between">
                <span class="unit">👍 ${esc(post.reactions)}</span>
                <button class="mini-tag mini-tag-btn" type="button" data-action="dev">回覆</button>
              </div>
            </article>
          `,
        )
        .join("")}

      <p class="disclaimer">建議預設匿名分享，不公開精確位置、電話、完整病歷或用藥劑量。社群內容是生活經驗交流，不應作為診斷、治療或用藥調整依據。</p>
    </section>
  `,
};

let currentPage = "home";

const render = (pageName) => {
  currentPage = pageName;
  screen.innerHTML = pages[pageName]();
  screen.scrollTo({ top: 0, behavior: "instant" });
  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.screen === pageName);
  });
};

tabButtons.forEach((button) => {
  button.addEventListener("click", () => render(button.dataset.screen));
});

screen.addEventListener("click", (event) => {
  const cycle = event.target.closest("[data-action='cycle-state']");
  if (cycle) {
    const idx = stateOrder.indexOf(activeState);
    activeState = stateOrder[(idx + 1) % stateOrder.length];
    render(currentPage);
    return;
  }
  const dev = event.target.closest("[data-action='dev']");
  if (dev) openDevPopup();
});

const devPopupRoot = document.querySelector(".dev-popup-root");

function openDevPopup() {
  if (!devPopupRoot) return;
  devPopupRoot.hidden = false;
  devPopupRoot.setAttribute("aria-hidden", "false");
  requestAnimationFrame(() => devPopupRoot.classList.add("visible"));
}

function closeDevPopup() {
  if (!devPopupRoot) return;
  devPopupRoot.classList.remove("visible");
  setTimeout(() => {
    devPopupRoot.hidden = true;
    devPopupRoot.setAttribute("aria-hidden", "true");
  }, 200);
}

if (devPopupRoot) {
  devPopupRoot.addEventListener("click", (event) => {
    if (event.target.closest("[data-popup-close]")) closeDevPopup();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !devPopupRoot.hidden) closeDevPopup();
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}

render("home");
