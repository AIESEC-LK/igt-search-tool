/** localStorage key for the visitor's light / dark choice. */
export const THEME_KEY = "theme";

/**
 * Runs in <head> before the page paints: uses the saved choice, or the device's
 * setting when there is none, so dark-mode visitors never see a white flash.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark")}catch(e){}})();`;
