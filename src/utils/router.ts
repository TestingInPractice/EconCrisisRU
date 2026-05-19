type RouteHandler = (params: Record<string, string>, query: URLSearchParams) => void | Promise<void>;

export class Router {
  private routes = new Map<string, RouteHandler>();
  private root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    window.addEventListener('hashchange', () => this.resolve());
  }

  on(path: string, handler: RouteHandler): void {
    this.routes.set(path, handler);
  }

  navigate(path: string): void {
    window.location.hash = path;
  }

  resolve(): void {
    const hash = window.location.hash.slice(1) || '/';
    const [pathPart, queryString] = hash.split('?');
    const query = new URLSearchParams(queryString || '');
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${pathPart}`);
    });

    for (const [pattern, handler] of this.routes) {
      const match = this.matchRoute(pattern, pathPart);
      if (match !== null) {
        this.root.innerHTML = '';
        const result = handler(match, query);
        if (result instanceof Promise) result.catch(console.error);
        return;
      }
    }

    this.root.innerHTML = '<div class="page-title">404 — Страница не найдена</div>';
  }

  private matchRoute(pattern: string, path: string): Record<string, string> | null {
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');
    if (patternParts.length !== pathParts.length) return null;
    const params: Record<string, string> = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        params[patternParts[i].slice(1)] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }
    return params;
  }
}
