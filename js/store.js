const products = $("products"),
  category = $("category"),
  search = $("search"),
  sort = $("sort");
const pageSize = 8;
let catalog = [],
  page = 1,
  query = "",
  timer,
  ready = false;
const money = (n) => "$" + n.toFixed(2);
function make(tag, text, cls) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function button(label, action) {
  const el = make("button", label);
  el.onclick = action;
  return el;
}
function image(p) {
  const el = make("img");
  el.src = p.image;
  el.onerror = () => {
    el.onerror = null;
    el.src = "images/mark.svg";
  };
  el.alt = p.title;
  return el;
}
function view(mode) {
  localStorage.layout = mode;
  products.className = mode;
  for (const id of ["grid", "list"])
    $(id).setAttribute("aria-pressed", id === mode);
}
$("grid").onclick = () => view("grid");
$("list").onclick = () => view("list");
view(localStorage.layout || "grid");
async function request(path) {
  const res = await fetch("https://fakestoreapi.com/products" + path);
  if (!res.ok) throw Error(res.status);
  return res.json();
}
async function load() {
  $("status").textContent = "Loading products…";
  products.replaceChildren(
    ...Array.from({ length: pageSize }, () => make("div", "", "card skeleton")),
  );
  try {
    const [items, categories] = await Promise.all([
      request(""),
      request("/categories"),
    ]);
    catalog = items;
    categories.forEach((c) => category.add(new Option(c, c)));
    category.className = "";
    ready = true;
    render();
  } catch (err) {
    products.replaceChildren();
    $("status").replaceChildren(
      "Could not load products ",
      button("Try again", load),
    );
    console.info("[catalog] unavailable", err.message);
  }
}
function reset() {
  page = 1;
  if (ready) render();
}
search.oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    query = search.value.trim();
    console.log("[search] running for", query);
    reset();
  }, 300);
};
for (const el of [category, sort])
  el.onchange = () => {
    console.log("[filter]", el.id, el.value);
    reset();
  };
function render() {
  // Keep catalog intact. Sort the filtered copy before slicing one page.
  const matches = catalog
    .filter((p) => !category.value || p.category === category.value)
    .filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));
  if (sort.value)
    matches.sort((a, b) => Number(sort.value) * (a.price - b.price));
  const start = (page - 1) * pageSize,
    total = matches.length;
  products.replaceChildren();
  $("pages").replaceChildren();
  if (!total) {
    $("status").replaceChildren(
      "No products match “" + query + "” ",
      button("Clear filters", () => {
        clearTimeout(timer);
        search.value = query = category.value = sort.value = "";
        reset();
      }),
    );
    return;
  }
  $("status").textContent =
    "Showing " +
    (start + 1) +
    "–" +
    Math.min(start + pageSize, total) +
    " of " +
    total;
  for (const p of matches.slice(start, start + pageSize)) {
    const card = make("article", null, "card");
    const open = button("", () => details(p));
    open.append(image(p), make("strong", p.title));
    card.append(open, make("b", money(p.price)), addButton(p));
    products.append(card);
  }
  const last = Math.ceil(total / pageSize);
  function link(label, n) {
    const el = button(label, () => {
      page = n;
      render();
      $("status").scrollIntoView({ block: "center" });
    });
    el.disabled = n < 1 || n > last;
    if (n === page) el.setAttribute("aria-current", "page");
    $("pages").append(el);
  }
  link("Previous", page - 1);
  for (let n = 1; n <= last; n++) link(n, n);
  link("Next", page + 1);
}
const dialog = document.querySelector("dialog"),
  content = $("content");
let opener;
function show(title, ...nodes) {
  opener = document.activeElement;
  $("title").textContent = title;
  content.replaceChildren(...nodes);
  dialog.showModal();
}
$("close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
dialog.onclose = () => opener?.focus();
function details(p) {
  show(
    p.title,
    image(p),
    make("p", p.category + " · " + money(p.price)),
    make("p", p.description),
    addButton(p),
  );
}
function readBag() {
  try {
    return JSON.parse(localStorage.bag || "{}") || {};
  } catch {
    return {};
  }
}
let bag = readBag();
addEventListener("storage", (event) => {
  if (event.key === "bag") {
    bag = readBag();
    count();
    if (dialog.open && $("title").textContent === "Your bag") paintBag();
  }
});
function count() {
  $("cart").textContent =
    "Bag · " + Object.values(bag).reduce((sum, p) => sum + p.qty, 0);
}
function update(p, qty) {
  if (qty > 0) bag[p.id] = { ...p, qty };
  else delete bag[p.id];
  localStorage.bag = JSON.stringify(bag);
  console.log("[cart] product", p.id, "quantity", qty);
  count();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("cart").animate(
      [{ transform: "scale(1.15)" }, { transform: "scale(1)" }],
      300,
    );
}
function addButton(p) {
  const add = button("Add to cart", () => {
    update(p, (bag[p.id]?.qty || 0) + 1);
    add.textContent = "✓ Added";
    add.disabled = true;
    setTimeout(() => {
      add.textContent = "Add to cart";
      add.disabled = false;
    }, 700);
  });
  return add;
}
function paintBag() {
  content.replaceChildren();
  let total = 0;
  for (const p of Object.values(bag)) {
    const row = make("div", null, "row");
    const change = (qty) => {
      if (qty <= 0) {
        const confirm = $("confirm");
        $("itemName").textContent = p.title;
        confirm.returnValue = "keep";
        confirm.onclose = () => {
          if (confirm.returnValue === "remove") {
            update(p, 0);
            paintBag();
            $("close").focus();
          }
        };
        confirm.onclick = (e) => {
          if (e.target === confirm) confirm.close("keep");
        };
        confirm.showModal();
        return;
      }
      update(p, qty);
      paintBag();
      content
        .querySelector(
          '[data-id="' +
            p.id +
            '"] button:nth-of-type(' +
            (qty > p.qty ? 2 : 1) +
            ")",
        )
        ?.focus();
    };
    row.dataset.id = p.id;
    row.append(
      make("span", p.title),
      button("−", () => change(p.qty - 1)),
      make("b", p.qty),
      button("+", () => change(p.qty + 1)),
      button("Remove", () => change(0)),
      make("b", money(p.price * p.qty)),
    );
    total += p.price * p.qty;
    content.append(row);
  }
  content.append(
    make("h3", total ? "Total " + money(total) : "Your bag is empty"),
  );
}
$("cart").onclick = () => {
  show("Your bag");
  paintBag();
};
count();
load();
