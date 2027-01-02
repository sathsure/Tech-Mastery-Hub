// Applies the saved (or default) colour theme before the page draws, so there is no flash.
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem("tmh.theme");
  } catch {
    saved = null; // Storage blocked: follow the default theme.
  }
  var dark = saved ? saved === "dark" : true;
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0B0F17" : "#ffffff";
})();
