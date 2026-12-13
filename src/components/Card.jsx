export default function Card({ as: Component = "div", className = "", children, ...props }) {
  return (
    <Component className={`panel ${className}`} {...props}>
      {children}
    </Component>
  );
}
