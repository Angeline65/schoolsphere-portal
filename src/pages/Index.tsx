import { GraduationCap, Users, UserCheck, Shield, ArrowRight, Sparkles, BookOpen, Award, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { ThemeToggle } from "@/components/ThemeToggle";

const portalCards = [
  {
    title: "Parent Portal",
    description: "View your child's academic progress, attendance records, and fee receipts in real-time",
    icon: Users,
    href: "/parent/auth",
    gradient: "gradient-parent",
    glowClass: "shadow-glow-parent",
    features: ["View Marks", "Attendance", "Fee Receipts", "Progress Reports"],
    color: "parent",
  },
  {
    title: "Administrative Portal",
    description: "Manage fees, staff salaries, and student records with powerful admin tools",
    icon: UserCheck,
    href: "/admin/auth",
    gradient: "gradient-admin",
    glowClass: "shadow-glow-admin",
    features: ["Fee Management", "Staff Salaries", "Student Records", "Reports"],
    color: "admin",
  },
  {
    title: "Principal Portal",
    description: "Complete oversight of school operations with comprehensive analytics dashboard",
    icon: Shield,
    href: "/principal/auth",
    gradient: "gradient-principal",
    glowClass: "shadow-glow-principal",
    features: ["Dashboard", "Analytics", "Reports", "Parent Credentials"],
    color: "principal",
  },
];

const features = [
  { icon: BookOpen, title: "Academic Excellence", description: "Track student progress with detailed reports" },
  { icon: Award, title: "Performance Analytics", description: "Comprehensive insights for better decisions" },
  { icon: Clock, title: "Real-time Updates", description: "Instant notifications and live data sync" },
  { icon: Sparkles, title: "Modern Interface", description: "Beautiful, intuitive user experience" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <AnimatedBackground variant="hero" />
      
      {/* Navigation */}
      <nav className="relative z-10 container mx-auto px-4 py-6 flex items-center justify-between">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3"
        >
          <div className="p-2 rounded-xl gradient-primary shadow-lg">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">EduManage Pro</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <ThemeToggle />
        </motion.div>
      </nav>

      {/* Hero Section */}
      <div className="relative container mx-auto px-4 pt-12 pb-20">
        <motion.div 
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm"
          >
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-sm font-semibold text-primary">Next-Gen School Management</span>
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-foreground mb-6 leading-tight tracking-tight">
            Modern School
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="block text-gradient"
            >
              Management System
            </motion.span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            Streamline your educational institution with our comprehensive management platform. 
            Connect parents, administrators, and principals seamlessly with real-time data and beautiful interfaces.
          </motion.p>
        </motion.div>

        {/* Portal Cards */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-24"
        >
          {portalCards.map((portal, index) => (
            <motion.div key={portal.title} variants={itemVariants}>
              <Link 
                to={portal.href}
                className="group block h-full"
              >
                <motion.div 
                  whileHover={{ y: -8, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative h-full p-8 rounded-3xl glass-card hover:shadow-xl transition-all duration-500 overflow-hidden"
                >
                  {/* Animated gradient border */}
                  <div className={`absolute inset-0 ${portal.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl`} />
                  
                  {/* Glow effect on hover */}
                  <div className={`absolute -inset-1 ${portal.gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`} />
                  
                  {/* Icon with 3D effect */}
                  <motion.div 
                    whileHover={{ rotateY: 15, rotateX: -10 }}
                    transition={{ duration: 0.3 }}
                    className={`relative inline-flex p-5 rounded-2xl ${portal.gradient} shadow-lg mb-6`}
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <portal.icon className="h-8 w-8 text-primary-foreground" />
                  </motion.div>
                  
                  {/* Content */}
                  <h2 className="text-2xl font-bold text-card-foreground mb-3 group-hover:text-primary transition-colors">
                    {portal.title}
                  </h2>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {portal.description}
                  </p>
                  
                  {/* Features */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {portal.features.map((feature) => (
                      <motion.span 
                        key={feature}
                        whileHover={{ scale: 1.05 }}
                        className="px-3 py-1.5 text-xs font-medium rounded-full bg-secondary/80 text-secondary-foreground border border-border/50"
                      >
                        {feature}
                      </motion.span>
                    ))}
                  </div>
                  
                  {/* CTA */}
                  <div className="flex items-center text-sm font-semibold text-primary group-hover:gap-3 transition-all duration-300">
                    <span>Access Portal</span>
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Why Choose EduManage Pro?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built with the latest technology to deliver an exceptional experience for schools
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="p-6 rounded-2xl glass-card text-center group"
              >
                <div className="inline-flex p-3 rounded-xl bg-primary/10 text-primary mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 py-8 border-t border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">EduManage Pro</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 EduManage Pro. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
