
import {
  colors,
  fonts,
  gradients,
  shadows,
  spacing,
  radius,
} from "../utils";

function Hero() {
  return (
    <section
      style={{
        background: gradients.background,
        padding: spacing["4xl"],
        fontFamily: fonts.body,
        color: colors.text,
      }}
    >
      <h1
        style={{
          fontFamily: fonts.heading,
          color: colors.accent,
        }}
      >
        Build Something Amazing.
      </h1>

      <div
        style={{
          background: colors.surface,
          border: `1px solid ${colors.border}`,
          borderRadius: radius.lg,
          padding: spacing.xl,
          boxShadow: shadows.soft,
        }}
      >
        <p>Welcome to my portfolio.</p>
      </div>
    </section>
  );
}

export default Hero;
