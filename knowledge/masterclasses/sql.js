const examples = [...document.querySelectorAll("main > section")];
const choose = document.querySelector("select");
if (location.protocol === "file:") {
  for (const link of document.links) link.hidden = true;
} else {
  try {
    document.documentElement.dataset.theme = localStorage.getItem("tmh.theme") || "light";
  } catch { /* The default color scheme still works. */ }
}
examples.forEach((section,i) => {
  section.id = String(i+1);
  choose.add(new Option(section.querySelector("h2").textContent, section.id));
});

function jump() {
  const example = examples.find(section => section.id === location.hash.slice(1));
  if (example) {
    choose.value = example.id;
    example.scrollIntoView({block:"start"});
  }
}
choose.onchange = () => {
  if (location.hash.slice(1) === choose.value) jump();
  else location.hash = choose.value;
};
document.querySelector("#top").onclick = () => {
  history.replaceState(null,"",location.pathname + location.search);
  window.scrollTo(0,0);
};
window.addEventListener("hashchange",jump);
window.addEventListener("scroll",() => {
  const current = examples.filter(section => section.getBoundingClientRect().top <= 100).at(-1);
  if (document.activeElement !== choose) choose.value = current?.id || "1";
}, {passive:true});
jump();
