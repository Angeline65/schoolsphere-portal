import { motion } from "framer-motion";

interface AnimatedBackgroundProps {
  variant?: "hero" | "parent" | "admin" | "principal";
  className?: string;
}

export const AnimatedBackground = ({ variant = "hero", className = "" }: AnimatedBackgroundProps) => {
  const colors = {
    hero: ["hsl(217, 91%, 60%)", "hsl(262, 83%, 58%)", "hsl(25, 95%, 53%)"],
    parent: ["hsl(142, 76%, 36%)", "hsl(158, 64%, 42%)", "hsl(160, 60%, 50%)"],
    admin: ["hsl(262, 83%, 58%)", "hsl(280, 70%, 60%)", "hsl(290, 65%, 55%)"],
    principal: ["hsl(25, 95%, 53%)", "hsl(38, 92%, 50%)", "hsl(45, 90%, 55%)"],
  };

  const gradientColors = colors[variant];

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Animated gradient orbs */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
        style={{ background: `radial-gradient(circle, ${gradientColors[0]} 0%, transparent 70%)` }}
        animate={{
          x: ["-20%", "10%", "-20%"],
          y: ["-20%", "30%", "-20%"],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute right-0 top-1/4 w-[500px] h-[500px] rounded-full opacity-15 blur-3xl"
        style={{ background: `radial-gradient(circle, ${gradientColors[1]} 0%, transparent 70%)` }}
        animate={{
          x: ["20%", "-10%", "20%"],
          y: ["0%", "20%", "0%"],
          scale: [1.1, 0.9, 1.1],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full opacity-10 blur-3xl"
        style={{ background: `radial-gradient(circle, ${gradientColors[2]} 0%, transparent 70%)` }}
        animate={{
          x: ["-10%", "20%", "-10%"],
          y: ["10%", "-20%", "10%"],
          scale: [0.8, 1.3, 0.8],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Grid pattern overlay */}
      <div 
        className="absolute inset-0 opacity-[0.02] dark:opacity-[0.05]"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Floating particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-primary/20 dark:bg-primary/10"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* 3D geometric shapes */}
      <motion.div
        className="absolute top-20 right-20 w-16 h-16 border border-primary/20 dark:border-primary/10"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateX: [0, 360],
          rotateY: [0, 360],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      <motion.div
        className="absolute bottom-32 left-16 w-12 h-12 border border-primary/15 dark:border-primary/10 rotate-45"
        animate={{
          rotateZ: [45, 405],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      <motion.div
        className="absolute top-1/2 right-1/4 w-8 h-8 rounded-full border border-primary/20 dark:border-primary/10"
        animate={{
          scale: [1, 2, 1],
          opacity: [0.2, 0.5, 0.2],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
};
