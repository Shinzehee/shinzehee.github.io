
async function loadArenaChannel(channelSlug, targetId) {
  const target = document.getElementById(targetId);
  target.dataset.showingDetail = "false";

  try {
    const response = await fetch(
      `https://api.are.na/v2/channels/${channelSlug}/contents?per=100`
    );

    if (!response.ok) throw new Error("Are.na API error");

    const data = await response.json();

    const imageBlocks = (data.contents || [])
      .filter(block => block.class === "Image")
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    target.innerHTML = "";

    imageBlocks.forEach(block => {
      const imgUrl = block.image?.display?.url || block.image?.original?.url;
      if (!imgUrl) return;

      const link = document.createElement("a");
      link.href = "#";

      link.addEventListener("click", (e) => {
        e.preventDefault();

        const detailHTML = `
          <img id="detail-image" src="${imgUrl}" alt="">
          <div id="detail-title">${block.title || ""}</div>
          <div id="detail-description">${block.description || ""}</div>
        `;

        history.pushState(
          { category: "archive", detailHTML },
          "",
          "#detail"
        );

        target.dataset.showingDetail = "true";
        target.innerHTML = detailHTML;

        const detailImage = target.querySelector("#detail-image");

        detailImage.addEventListener("click", () => {
          history.back();
        });

        window.scrollTo(0, 0);
      });

      const img = document.createElement("img");
      img.src = imgUrl;
      img.alt = block.title || "Are.na image";

      link.appendChild(img);
      target.appendChild(link);
    });

  } catch (error) {
    console.error("Are.na 이미지 로딩 실패:", error);
    target.innerHTML = "<p>이미지를 불러오지 못했습니다.</p>";
  }
}





// 카테고리끼리 하나만 열리도록 설정
const categories = document.querySelectorAll("body > details");

history.scrollRestoration = "manual";

categories.forEach(category => {

  category.querySelector("summary").addEventListener("click", () => {
    if (category.classList.contains("archive")) {
      const target = document.getElementById("arena-01");

      if (category.open) {
        target.innerHTML = "";
        target.dataset.showingDetail = "false";
      } else {
        loadArenaChannel("i-love-bag", "arena-01");
      }
    }
  });

  category.addEventListener("toggle", () => {

    if (category.open) {
      window.scrollTo(0, 0);
      history.pushState(
        { category: category.className },
        "",
        location.href
      );

      categories.forEach(other => {
        if (other !== category) {
          other.open = false;
        }
      });
    }
  });
});


// Are.na 이미지 불러오기
loadArenaChannel("i-love-bag", "arena-01");


window.addEventListener("popstate", (e) => {
  const target = document.getElementById("arena-01");

  // 모든 카테고리 닫기
  categories.forEach(category => {
    category.open = false;
  });

  // 이전 기록이 카테고리라면 해당 카테고리 열기
  if (e.state?.category) {
    const category = document.querySelector(
      `.${e.state.category}`
    );

    if (category) {
      category.open = true;
    }
  }

  // Archive 상세 화면 복원
  if (e.state?.detailHTML) {
    target.dataset.showingDetail = "true";
    target.innerHTML = e.state.detailHTML;
    window.scrollTo(0, 0);
    document.querySelector(".archive").open = true;
  } else {
    target.dataset.showingDetail = "false";

    if (target.querySelector("#detail-image")) {
      loadArenaChannel("i-love-bag", "arena-01");
    }
  }

  window.scrollTo(0, 0);
});