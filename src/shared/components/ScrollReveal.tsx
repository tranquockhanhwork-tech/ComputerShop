"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const visibleClass = "is-visible";
    const sectionClass = "scroll-section";
    const observedSections = new Set<Element>();

    const markInitialVisibility = (section: Element) => {
      const rect = section.getBoundingClientRect();

      if (rect.top < window.innerHeight * 0.92) {
        section.classList.add(visibleClass);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(visibleClass);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.12,
      },
    );

    const observeSections = () => {
      document.querySelectorAll("section").forEach((section) => {
        if (observedSections.has(section)) {
          return;
        }

        section.classList.add(sectionClass);
        markInitialVisibility(section);
        observer.observe(section);
        observedSections.add(section);
      });

      root.classList.add("reveal-ready");
    };

    observeSections();

    const mutationObserver = new MutationObserver(observeSections);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}
