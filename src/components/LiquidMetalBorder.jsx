export default function LiquidMetalBorder({ className = '' }) {
  return (
    <div
      className={`liquid-metal-border${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    />
  );
}
