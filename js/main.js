document.addEventListener("DOMContentLoaded", function () {
  const openBtn = document.getElementById("openModal");
  const closeBtn = document.getElementById("closeModal");
  const popup = document.getElementById("modal");

  const submitBtn = document.querySelector(".header__btn");
  const submitModal = document.getElementById("submitModal");
  const closeSubmit = document.getElementById("closeSubmit");

  const loginLink = document.querySelector(".menu__login-link");
  const submitForm = document.querySelector(".submit-form");

  const authBtn = document.getElementById("authBtn");
  const firstNameInput = document.querySelector(".modal__firstname");
  const lastNameInput = document.querySelector(".modal__lastname");
  const emailInput = document.querySelector(".modal__email");
  const passwordInput = document.querySelector(".modal__password");
  const modalMsg = document.getElementById("modalMsg");

  if (!openBtn || !closeBtn || !popup) return;

  let logged = false;
  let uName = "";

  fetch("/api/me")
    .then((res) => res.json())
    .then((data) => {
      if (data.ok) {
        logged = true;
        uName = data.name;
        updateUI();
      }
    });

  function updateUI() {
    if (logged) {
      loginLink.innerHTML =
        '<img src="images/Icon.svg" alt="User icon" class="menu__login-icon" /> My Account (' +
        uName +
        ")";
    } else {
      loginLink.innerHTML =
        '<img src="images/Icon.svg" alt="User icon" class="menu__login-icon" /> Sign in';
    }
  }

  openBtn.addEventListener("click", function (e) {
    e.preventDefault();
    if (logged) {
      showAlreadyLoggedIn();
      return;
    }
    popup.style.display = "flex";
  });

  closeBtn.addEventListener("click", function () {
    popup.style.display = "none";
  });

  submitBtn.addEventListener("click", function () {
    if (!logged) {
      alert("Спочатку увійдіть або зареєструйтесь.");
      popup.style.display = "flex";
      return;
    }
    submitModal.style.display = "flex";
  });

  closeSubmit.addEventListener("click", function () {
    submitModal.style.display = "none";
  });

  authBtn.addEventListener("click", function () {
    const name = firstNameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const lastName = lastNameInput.value.trim();

    if (!email || !password) {
      modalMsg.style.color = "red";
      modalMsg.textContent = "Введіть email та пароль";
      return;
    }

    fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          logged = true;
          uName = data.name;
          updateUI();
          popup.style.display = "none";
          modalMsg.textContent = "";
          alert("Ви успішно увійшли!");
        } else {
          if (!name) {
            modalMsg.style.color = "red";
            modalMsg.textContent = "Для реєстрації введіть ім'я";
            return;
          }
          fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: name + " " + lastName,
              email,
              password,
            }),
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.ok) {
                logged = true;
                uName = data.name;
                updateUI();
                popup.style.display = "none";
                modalMsg.textContent = "";
                alert("Реєстрація успішна! Ви увійшли як " + uName);
              } else {
                modalMsg.style.color = "red";
                modalMsg.textContent = data.error;
              }
            });
        }
      });
  });

  function showAlreadyLoggedIn() {
    const modalContent = document.querySelector(".modal-login");
    modalContent.innerHTML = `
      <span id="closeModal" class="modal__close">&times;</span>
      <h2 class="modal__title">Ви вже увійшли</h2>
      <p class="modal__text">Ви авторизовані як ${uName}</p>
      <button id="logoutBtn" class="modal__btn">Вийти</button>
    `;
    popup.style.display = "flex";

    document.getElementById("logoutBtn").addEventListener("click", logout);
    document
      .getElementById("closeModal")
      .addEventListener("click", function () {
        popup.style.display = "none";
      });
  }

  function logout() {
    fetch("/logout").then(() => {
      logged = false;
      uName = "";
      updateUI();
      popup.style.display = "none";
      alert("Ви вийшли з акаунту");
      location.reload();
    });
  }

  const carList = [
    {
      title: "Mercedes-Benz, C Class",
      price: "$35,000",
      fuel: "Petrol",
      miles: "100 Miles",
      gear: "Automatic",
      image: "images/Tabpanel.jpg",
    },
    {
      title: "Ranger Black – 2021",
      price: "$165,000",
      fuel: "Petrol",
      miles: "250 Miles",
      gear: "Manual",
      image: "images/Ranger.jpg",
    },
    {
      title: "Maserati Quattroporte VI",
      price: "$108,000",
      fuel: "Petrol",
      miles: "0 Miles",
      gear: "Automatic",
      image: "images/Maserati.jpg",
    },
  ];

  let idx = 0;
  const top = document.querySelector(".top");
  const title = document.querySelector(".top__title");
  const price = document.querySelector(".top__price");
  const spans = document.querySelectorAll(".top__feature span");
  const prevBtn = document.querySelector(".top__arrow-prev");
  const nextBtn = document.querySelector(".top__arrow-next");

  function renderCar(car) {
    title.textContent = car.title;
    price.textContent = car.price;
    spans[0].textContent = car.fuel;
    spans[1].textContent = car.miles;
    spans[2].textContent = car.gear;
    top.style.backgroundImage = "url(" + car.image + ")";
  }

  if (nextBtn)
    nextBtn.addEventListener("click", function () {
      idx = (idx + 1) % carList.length;
      renderCar(carList[idx]);
    });
  if (prevBtn)
    prevBtn.addEventListener("click", function () {
      idx = (idx - 1 + carList.length) % carList.length;
      renderCar(carList[idx]);
    });

  if (submitForm) {
    submitForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const inputs = submitForm.querySelectorAll("input, select, textarea");
      let isValid = true;
      inputs.forEach((input) => {
        input.classList.remove("error");
      });
      inputs.forEach((input) => {
        if (!input.value.trim()) {
          input.classList.add("error");
          isValid = false;
        }
      });
      if (!isValid) {
        alert("Заповніть всі поля!");
        return;
      }
      alert("Вашу заявку відправлено на перевірку.");
      submitModal.style.display = "none";
      submitForm.reset();
    });
  }

  window.addEventListener("click", function (e) {
    if (e.target === popup) popup.style.display = "none";
    if (e.target === submitModal) submitModal.style.display = "none";
  });

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      popup.style.display = "none";
      submitModal.style.display = "none";
    }
  });
});
