// Visitante fora do Brasil (pelo IP) vai para a versão em inglês do site.
// Quem escolheu um idioma no seletor PT | EN tem o cookie thr_lang e não é redirecionado.
// Só age em páginas HTML em português; arquivos, /en/, /livro/ e afins passam direto.
export default async (request, context) => {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method !== "GET") return;
  if (/^\/(en|livro|pt|zohoverify|tags|categories|toolbox)(\/|$)/.test(path)) return;
  if (/\.[a-z0-9]{2,5}$/i.test(path) && !path.endsWith(".html")) return;
  if (/thr_lang=/.test(request.headers.get("cookie") || "")) return;
  if (/bot|crawl|spider|slurp|lighthouse/i.test(request.headers.get("user-agent") || "")) return;
  const country = context.geo && context.geo.country && context.geo.country.code;
  if (!country || country === "BR") return;
  const target = new URL("/en" + path + url.search, url);
  return Response.redirect(target, 302);
};

export const config = {
  path: "/*",
  excludedPath: ["/en/*", "/livro/*", "/css/*", "/js/*", "/img/*", "/images/*", "/fonts/*", "/vendor/*"]
};
