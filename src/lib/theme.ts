export type Theme = "light" | "dark";

export const THEME_KEY = "ro:theme";

/**
 * Выполняется в <head> до первой отрисовки, чтобы страница не мигала светлым.
 * Сохранённый выбор важнее системной настройки.
 */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)})()`;
