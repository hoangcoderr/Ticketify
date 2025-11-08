import { useState, useRef, useEffect, useCallback } from "react";

function useHorizontalScroll(dependencies = [], scrollAmount = 320) {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollContainerRef = useRef(null);

  // Check if container can scroll left or right
  const checkScrollability = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    setCanScrollLeft(scrollLeft > 1);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
  }, []);

  // Setup scroll listeners
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Initial check
    checkScrollability();

    // Event listeners
    const handleResize = () => checkScrollability();
    const handleScroll = () => checkScrollability();

    window.addEventListener("resize", handleResize);
    container.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("scroll", handleScroll);
    };
  }, [checkScrollability, ...dependencies]);

  // Scroll handler
  const handleScroll = useCallback(
    (direction) => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const amount = direction === "left" ? -scrollAmount : scrollAmount;
      container.scrollBy({ left: amount, behavior: "smooth" });
    },
    [scrollAmount]
  );

  return {
    scrollContainerRef,
    canScrollLeft,
    canScrollRight,
    handleScroll,
    checkScrollability,
  };
}

export default useHorizontalScroll;
