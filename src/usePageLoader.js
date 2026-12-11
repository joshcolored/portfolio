import { useLayoutEffect } from "react";

export default function usePageLoader() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    let navigationTimeout;

    const hideLoader = () => {
      window.clearTimeout(navigationTimeout);
      delete root.dataset.pageLoading;
    };

    const handlePageShow = (event) => {
      if (event.persisted) hideLoader();
    };

    const handleNavigation = (event) => {
      if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = event.target.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") ||
        (link.target && link.target.toLowerCase() !== "_self")) return;

      const current = window.location;
      const destination = new URL(link.href);
      const samePage = destination.pathname === current.pathname && destination.search === current.search;
      if (destination.origin !== current.origin || samePage) return;

      root.dataset.pageLoading = "leaving";
      // A stopped navigation can leave the current document in place.
      window.clearTimeout(navigationTimeout);
      navigationTimeout = window.setTimeout(hideLoader, 10000);
    };

    hideLoader();
    document.addEventListener("click", handleNavigation);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      hideLoader();
      document.removeEventListener("click", handleNavigation);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);
}
