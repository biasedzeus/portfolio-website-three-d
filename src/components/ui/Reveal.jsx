import { useInView } from "react-intersection-observer";

/**
 * Fades content up once when it enters the viewport.
 * Motion is disabled globally under prefers-reduced-motion (see index.css).
 */
export default function Reveal({ as: Tag = "div", className = "", delay = 0, children, ...rest }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.12 });

  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
