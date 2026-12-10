/** localStorage key for the visitor's light / dark choice. */
export const THEME_KEY = "theme";

/**
 * Runs in <head> before the page paints:
 * - light / dark: the saved choice, or the device's setting when there is none,
 *   so dark-mode visitors never see a white flash;
 * - programme colours: orange when the link is for Global Teacher
 *   (?programme=teacher, or a details page opened from a Teacher search).
 * Pages then keep data-programme in step with <ProgrammeTheme>.
 */
export const THEME_SCRIPT = `(function(){var h=document.documentElement;try{var t=localStorage.getItem("${THEME_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)h.classList.add("dark")}catch(e){}try{var q=new URLSearchParams(location.search);var p=q.get("programme")||new URLSearchParams(q.get("back")||"").get("programme");if(p&&p.toLowerCase()==="teacher")h.setAttribute("data-programme","teacher")}catch(e){}})();`;
