let currentPage = 1;

function loadComments(page) {
  fetch("/api/comments?page=" + page + "&perPage=4")
    .then((res) => res.json())
    .then((data) => {
      const list = document.getElementById("comments-list");
      if (data.items.length === 0) {
        list.innerHTML = "<p>Коментарів поки немає</p>";
      } else {
        list.innerHTML = data.items
          .map(
            (c) => `
          <div class="comment__card">
            <div class="comment__header">
              <strong class="comment__author">${c.author}</strong>
              <span class="comment__date">${c.date}</span>
            </div>
            <p class="comment__text">${c.text}</p>
          </div>
        `,
          )
          .join("");
      }

      const pag = document.getElementById("pagination");

      if (data.totalPages <= 1) {
        pag.innerHTML = "";
      } else {
        let html = "";

        for (let i = 1; i <= data.totalPages; i++) {
          html += `
      <button
        class="comment__page-btn ${i === page ? "active" : ""}"
        onclick="loadComments(${i})"
      >
        ${i}
      </button>
    `;
        }

        pag.innerHTML = html;
      }
      currentPage = page;

      document.getElementById("add-comment").innerHTML = `
        <h3 class="comments__subtitle">Залишити коментар</h3>
        <textarea id="comment-text" class="comment__textarea" rows="3" placeholder="Ваш коментар..."></textarea>
        <button class="comment__submit" onclick="submitComment()">Надіслати</button>
        <p id="comment-msg"></p>
      `;
    });
}

function submitComment() {
  const text = document.getElementById("comment-text").value;
  fetch("/api/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  })
    .then((res) => res.json())
    .then((data) => {
      const msg = document.getElementById("comment-msg");
      if (data.ok) {
        msg.style.color = "green";
        msg.textContent = "Коментар додано!";
        loadComments(currentPage);
      } else {
        msg.style.color = "red";
        msg.textContent = data.error;
      }
    });
}

loadComments(1);
