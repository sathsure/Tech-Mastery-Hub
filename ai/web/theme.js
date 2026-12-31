// Applies the saved (or system) colour theme before the page draws, so there is no flash.
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem("tmh.theme");
  } catch {
    saved = null; // Storage blocked: follow the system theme.
  }
  var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0b0e1a" : "#ffffff";
})();
