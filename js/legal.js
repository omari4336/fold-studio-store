const tabs = [...document.querySelectorAll("[role=tab]")];
function display() {
  const active = location.hash === "#terms" ? "terms" : "privacy";
  tabs.forEach((tab) => {
    const id = tab.getAttribute("aria-controls");
    tab.setAttribute("aria-selected", id === active);
    tab.tabIndex = id === active ? 0 : -1;
    $(id).hidden = id !== active;
  });
}
tabs.forEach((tab, i) => {
  tab.onclick = () => {
    location.hash = tab.getAttribute("aria-controls");
    display();
  };
  tab.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = tabs[e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - i];
    next.focus();
    next.click();
  };
});
addEventListener("hashchange", display);
display();
