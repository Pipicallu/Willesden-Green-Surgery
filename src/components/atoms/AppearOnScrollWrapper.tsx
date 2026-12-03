import { useEffect, useState, useRef } from "react";

function AppearOnScrollWrapper({
  children,
  className = "",
  transitionDuration = 500,
  transitionDelay = 0,
  animateSelf = true,
}: {
  children: React.ReactNode;
  className?: string;
  transitionDuration?: number;
  transitionDelay?: number;
  animateSelf?: boolean;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduceMotion(true);
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      data-appear-visible={isVisible}
      style={{
        opacity: !animateSelf || isVisible ? 1 : 0,
        transform: !animateSelf || isVisible ? "none" : "translateY(20px)",
        transition: reduceMotion
          ? "none"
          : `opacity ${transitionDuration}ms ease-in-out, transform ${transitionDuration}ms ease-in-out`,
        transitionDelay: reduceMotion ? "0ms" : `${transitionDelay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default AppearOnScrollWrapper;
