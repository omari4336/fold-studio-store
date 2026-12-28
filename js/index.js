let previous = scrollY;
addEventListener("scroll", () => {
  document
    .querySelector("header")
    .classList.toggle("hide", scrollY > 80 && scrollY > previous);
  previous = scrollY;
});
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries)
    if (entry.isIntersecting) {
      entry.target.classList.add("enter");
      observer.unobserve(entry.target);
    }
});
document
  .querySelectorAll("section")
  .forEach((section) => observer.observe(section));
document
  .querySelectorAll("[aria-disabled]")
  .forEach((card) => (card.onclick = () => card.focus()));
