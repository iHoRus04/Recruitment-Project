import { useEffect, useRef, useState } from "react";

function Reveal({
  children,
  mode = "self",
  className = "",
  as = "div",
  ...rest
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    if (visible || !ref.current || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -60px 0px" },
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  const TagName = as;
  const combinedClass =
    mode === "self"
      ? `ed-reveal${className ? ` ${className}` : ""}`
      : className || undefined;

  return (
    <TagName
      ref={ref}
      data-visible={visible ? "true" : "false"}
      className={combinedClass}
      {...rest}
    >
      {children}
    </TagName>
  );
}

export default Reveal;
