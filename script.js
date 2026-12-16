// فهرست نمونه منو؛ اگر بک‌اند در دسترس نباشد از همین داده‌ها استفاده می‌شود.
let menuItems = [
  {
    id: 1, name: "اسپرسو", category: "قهوه گرم", price: 85000,
    description: "قهوه‌ای غلیظ با عطر و طعم ماندگار.",
    image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 2, name: "کاپوچینو", category: "قهوه گرم", price: 125000,
    description: "ترکیب اسپرسو، شیر بخار داده‌شده و فوم لطیف.",
    image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 3, name: "لاته", category: "قهوه گرم", price: 135000,
    description: "قهوه‌ای ملایم با شیر گرم و بافتی نرم.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 4, name: "آیس لاته", category: "نوشیدنی سرد", price: 145000,
    description: "اسپرسو و شیر خنک، انتخاب روزهای گرم.",
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 5, name: "آیس آمریکانو", category: "نوشیدنی سرد", price: 115000,
    description: "اسپرسو، آب خنک و یخ؛ ساده و پرانرژی.",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 6, name: "چای دارچین", category: "چای و دمنوش", price: 95000,
    description: "چای خوش‌عطر با چوب دارچین و حس گرم خانه.",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 7, name: "چای سبز", category: "چای و دمنوش", price: 90000,
    description: "دمنوشی سبک و آرامش‌بخش برای هر ساعت روز.",
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 8, name: "چیزکیک", category: "دسر", price: 160000,
    description: "چیزکیک لطیف با بافت خامه‌ای و بیسکویت ترد.",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 9, name: "براونی شکلاتی", category: "دسر", price: 145000,
    description: "کیک شکلاتی نرم با طعم عمیق شکلات.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80"
  }
];

const menuGrid = document.getElementById("menuGrid");
const searchInput = document.getElementById("searchInput");
const categoryList = document.getElementById("categoryList");
const emptyMessage = document.getElementById("emptyMessage");
const toast = document.getElementById("toast");

// وقتی فرانت از روی سرور بک‌اند (پورت ۳۰۰۰) باز نشده، آدرس بک‌اند را مستقیم می‌زنیم
const API_BASE =
  location.hostname === "localhost" && location.port !== "3000" ? "http://localhost:3000" : "";

let selectedCategory = "همه";
let toastTimer;

function formatPrice(price) {
  return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
}

function renderMenu() {
  const searchText = searchInput.value.trim().toLowerCase();

  const filteredItems = menuItems.filter(item => {
    const matchesCategory =
      selectedCategory === "همه" || item.category === selectedCategory;

    const matchesSearch =
      item.name.toLowerCase().includes(searchText) ||
      item.description.toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  menuGrid.innerHTML = "";
  emptyMessage.hidden = filteredItems.length !== 0;

  filteredItems.forEach(item => {
    const card = document.createElement("article");
    card.className = "menu-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "card-image";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;
    image.loading = "lazy";
    imageWrap.appendChild(image);

    const info = document.createElement("div");
    info.className = "card-info";

    const top = document.createElement("div");
    top.className = "card-top";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatPrice(item.price);

    const description = document.createElement("p");
    description.textContent = item.description;

    const button = document.createElement("button");
    button.className = "add-button";
    button.type = "button";
    button.textContent = "افزودن به سفارش";
    button.addEventListener("click", () => showToast(`${item.name} به سفارش شما اضافه شد.`));

    top.append(title, price);
    info.append(top, description, button);
    card.append(imageWrap, info);
    menuGrid.appendChild(card);
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

categoryList.addEventListener("click", event => {
  const button = event.target.closest(".category-btn");
  if (!button) return;

  document.querySelectorAll(".category-btn").forEach(item => {
    item.classList.remove("active");
  });

  button.classList.add("active");
  selectedCategory = button.dataset.category;
  renderMenu();
});

searchInput.addEventListener("input", renderMenu);

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.querySelector(".main-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

async function loadMenuFromApi() {
  try {
    const response = await fetch(`${API_BASE}/api/menu`);
    if (!response.ok) throw new Error("API error");
    menuItems = await response.json();
    renderMenu();
  } catch (error) {
    console.warn("بک‌اند در دسترس نیست؛ از داده‌های نمونه استفاده شد.", error);
  }
}

renderMenu();
loadMenuFromApi();
