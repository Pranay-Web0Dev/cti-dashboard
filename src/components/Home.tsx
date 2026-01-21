import { Shield, AlertTriangle, Activity, Lock, Cpu, Zap, Globe, Users, Eye, BarChart3, Server, Brain, TrendingUp, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { MatrixBackground } from "./MatrixBackground";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useRef, ReactNode } from "react";
import { LucideIcon } from "lucide-react";

// Type definitions
interface AnimationVariant {
  initial: { opacity: number; y?: number; scale?: number };
  animate: { opacity: number; y?: number; scale?: number | number[] };
  transition?: { duration: number; ease?: string; repeat?: number; repeatType?: string; staggerChildren?: number };
}

interface StaggerContainer extends Omit<AnimationVariant, 'animate'> {
  animate: {
    transition: {
      staggerChildren: number;
    };
  };
}

interface FloatingAnimation extends Omit<AnimationVariant, 'animate'> {
  animate: {
    y: number[];
    transition: {
      duration: number;
      repeat: number;
      ease: string;
    };
  };
}

interface PulseAnimation extends Omit<AnimationVariant, 'animate'> {
  animate: {
    scale: number[];
    transition: {
      duration: number;
      repeat: number;
      ease: string;
    };
  };
}

interface StatItem {
  value: string;
  label: string;
  icon: LucideIcon;
}

interface ThreatStat {
  title: string;
  value: string;
  desc: string;
  color: string;
}

interface Feature {
  icon: LucideIcon;
  title: string;
  desc: string;
  gradient: string;
  features: string[];
}

interface StatCardProps {
  stat: StatItem;
  index: number;
}

export function Home(): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Parallax effects with proper typing
  const y: MotionValue<string> = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity: MotionValue<number> = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.8, 0.6]);

  const fadeInUp: AnimationVariant = {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: "easeOut" }
  };

  const fadeIn: AnimationVariant = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 1.2, ease: "easeOut" }
  };

  const staggerContainer: StaggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const floatingAnimation: FloatingAnimation = {
    initial: { y: 0 },
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const pulseAnimation: PulseAnimation = {
    initial: { scale: 1 },
    animate: {
      scale: [1, 1.05, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  // Stats data
  const statsData: StatItem[] = [
    { value: "10M+", label: "Threats Analyzed", icon: BarChart3 },
    { value: "24/7", label: "Real-time Monitoring", icon: Server },
    { value: "99.9%", label: "Detection Rate", icon: Shield },
    { value: "50+", label: "Threat Feeds", icon: Globe },
  ];

  const threatStats: ThreatStat[] = [
    { title: "Ransomware Attacks", value: "+65%", desc: "Increase in targeted ransomware attacks", color: "text-red-500" },
    { title: "Phishing Campaigns", value: "2.3B", desc: "Phishing emails detected monthly", color: "text-amber-500" },
    { title: "Zero-Day Exploits", value: "+40%", desc: "More zero-day vulnerabilities discovered", color: "text-purple-500" },
    { title: "IoT Vulnerabilities", value: "300K+", desc: "New IoT devices vulnerable to attacks", color: "text-cyan-500" },
  ];

  const featuresData: Feature[] = [
    {
      icon: Shield,
      title: "Advanced Threat Prevention",
      desc: "Real-time blocking of sophisticated attacks using behavioral analysis",
      gradient: "from-blue-500 to-cyan-500",
      features: ["Zero-day protection", "AI-driven detection", "Automated response"]
    },
    {
      icon: Activity,
      title: "Continuous Monitoring",
      desc: "24/7 surveillance of networks, endpoints, and cloud environments",
      gradient: "from-green-500 to-emerald-500",
      features: ["Real-time alerts", "Network traffic analysis", "Log aggregation"]
    },
    {
      icon: Users,
      title: "Threat Intelligence Sharing",
      desc: "Collaborative platform for sharing indicators of compromise",
      gradient: "from-purple-500 to-pink-500",
      features: ["Community feeds", "Custom integrations", "API access"]
    },
    {
      icon: Lock,
      title: "Data Encryption",
      desc: "Military-grade encryption for data at rest and in transit",
      gradient: "from-amber-500 to-orange-500",
      features: ["AES-256 encryption", "SSL/TLS 1.3", "Key management"]
    },
    {
      icon: Zap,
      title: "Instant Response",
      desc: "Automated incident response and threat containment",
      gradient: "from-red-500 to-rose-500",
      features: ["Playbook automation", "SOAR integration", "Forensic analysis"]
    },
    {
      icon: Globe,
      title: "Global Threat Map",
      desc: "Visualize worldwide attack patterns and emerging threats",
      gradient: "from-indigo-500 to-violet-500",
      features: ["Live attack tracking", "Geographic analysis", "Trend visualization"]
    }
  ];

  // Helper component for stat cards
  const StatCard: React.FC<StatCardProps> = ({ stat, index }) => (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -5 }}
      className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
    >
      <div className="flex items-center justify-between mb-2">
        <stat.icon className="w-6 h-6 text-cyan-400" />
        <span className="text-2xl font-bold text-white">{stat.value}</span>
      </div>
      <p className="text-sm text-slate-400">{stat.label}</p>
    </motion.div>
  );

  return (
    <div ref={containerRef} className="relative min-h-screen bg-slate-900 text-white overflow-hidden">
      {/* Enhanced Matrix Background with particles */}
      <div className="fixed inset-0 z-0">
        <MatrixBackground />
        {/* Floating particles */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i: number) => (
            <motion.div
              key={i}
              className="absolute w-[2px] h-[2px] bg-blue-500 rounded-full"
              initial={{
                x: `${Math.random() * 100}vw`,
                y: `${Math.random() * 100}vh`,
              }}
              animate={{
                y: [null, '-100vh'],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: Math.random() * 5 + 5,
                repeat: Infinity,
                delay: Math.random() * 5,
                ease: "linear"
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10">
        {/* Fixed Navbar */}
        <motion.nav
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/30 shadow-xl"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="relative"
              >
                <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
                <Shield className="w-8 h-8 text-blue-500 relative z-10" />
              </motion.div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient">
                Sentinel CTI
              </span>
            </motion.div>

            <div className="flex items-center space-x-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative"
              >
                <Link
                  to="/login"
                  className="relative inline-flex items-center px-5 py-2.5 sm:px-6 sm:py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold text-sm sm:text-base transition-all duration-300 overflow-hidden group"
                >
                  {/* Animated border effect */}
                  <div className="absolute -inset-[1px] bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-[1px]" />
                  
                  {/* Button background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg z-0" />
                  
                  {/* Hover gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                  
                  {/* Text with icon */}
                  <span className="relative flex items-center space-x-2 z-20">
                    <motion.span
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    >
                      <Zap className="w-4 h-4" />
                    </motion.span>
                    <span>Launch Dashboard</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.nav>

        {/* Hero Section */}
        <motion.section
          initial="initial"
          animate="animate"
          variants={staggerContainer}
          className="relative min-h-[90vh] flex items-center justify-center px-4 sm:px-6 py-20"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-slate-900/30 to-slate-900 z-0" />
          
          {/* Animated grid overlay */}
          <div className="absolute inset-0 z-0 opacity-10">
            <div 
              className="absolute inset-0" 
              style={{
                backgroundImage: `linear-gradient(to right, #0ea5e9 1px, transparent 1px),
                                 linear-gradient(to bottom, #0ea5e9 1px, transparent 1px)`,
                backgroundSize: '50px 50px',
              }} 
            />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto text-center">
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center space-x-3 mb-6 px-4 py-2 rounded-full bg-slate-800/50 backdrop-blur-sm border border-slate-700"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              >
                <Cpu className="w-4 h-4 text-cyan-400" />
              </motion.div>
              <span className="text-sm text-cyan-300">Real-time Threat Intelligence</span>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight"
            >
              <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient">
                Cyber Threat Intelligence
              </span>
              <br />
              <span className="text-2xl sm:text-3xl md:text-5xl text-slate-300">Advanced Security Platform</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed"
            >
              Proactive threat detection, AI-powered analysis, and real-time response
              against sophisticated cyber attacks including APTs, ransomware, and zero-day exploits.
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-10"
            >
              {/* Free Trial Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto"
              >
                <Link
                  to="/login"
                  className="relative inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold text-sm sm:text-base transition-all duration-300 overflow-hidden group w-full sm:w-auto"
                >
                  {/* Button background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl z-0" />
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                  
                  {/* Content */}
                  <span className="relative flex items-center space-x-2 z-20">
                    <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-sm sm:text-base font-semibold">Start Free Trial</span>
                  </span>
                </Link>
              </motion.div>
              
              {/* Live Demo Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto"
              >
                <Link
                  to="/demo"
                  className="relative inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 rounded-xl border border-cyan-500/50 hover:border-cyan-500 text-white font-semibold text-sm sm:text-base transition-all duration-300 overflow-hidden group w-full sm:w-auto"
                >
                  {/* Background on hover */}
                  <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0" />
                  
                  {/* Content */}
                  <span className="relative flex items-center space-x-2 z-10">
                    <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-sm sm:text-base font-semibold">View Live Demo</span>
                  </span>
                </Link>
              </motion.div>
            </motion.div>

            {/* Stats bar */}
            <motion.div
              variants={fadeIn}
              className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto"
            >
              {statsData.map((stat, index) => (
                <StatCard key={index} stat={stat} index={index} />
              ))}
            </motion.div>
          </div>

          {/* Floating elements */}
          <motion.div
            variants={floatingAnimation}
            className="absolute top-1/4 left-4 sm:left-10 z-0 opacity-20"
          >
            <Lock className="w-16 h-16 sm:w-24 sm:h-24 text-blue-500" />
          </motion.div>
          <motion.div
            variants={floatingAnimation}
            animate={{ y: [-20, 20, -20], rotate: [0, 360] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute bottom-1/4 right-4 sm:right-10 z-0 opacity-20"
          >
            <Shield className="w-20 h-20 sm:w-32 sm:h-32 text-cyan-500" />
          </motion.div>
        </motion.section>

        {/* Threat Landscape Section */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1 }}
          className="py-12 sm:py-20 bg-gradient-to-b from-slate-900 to-slate-800"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12 sm:mb-16">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                className="inline-block mb-4"
              >
                <div className="p-3 rounded-full bg-red-500/10 border border-red-500/30">
                  <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-red-500" />
                </div>
              </motion.div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Global Threat Landscape 2024</h2>
              <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto">
                Understanding the evolving cyber threat environment
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="space-y-4 sm:space-y-6">
                  {threatStats.map((stat, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ x: 10 }}
                      className="bg-slate-800/50 p-4 sm:p-6 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-all"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-base sm:text-lg font-semibold mb-1">{stat.title}</h3>
                          <p className="text-sm sm:text-base text-slate-400">{stat.desc}</p>
                        </div>
                        <span className={`text-xl sm:text-2xl font-bold ${stat.color}`}>{stat.value}</span>
                      </div>
                      <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${70 + i * 10}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, delay: i * 0.2 }}
                          className={`h-full ${stat.color.replace('text-', 'bg-')}`}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ x: 50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="relative mt-8 lg:mt-0"
              >
                {/* Mirrored image positioned to the right */}
                <motion.div
                  variants={floatingAnimation}
                  className="absolute -bottom-10 -right-20 z-10 opacity-80 hidden lg:block"
                >
                  <img
                    src="/cybersecurity.png"
                    alt="Cybersecurity Illustration"
                    className="w-58 h-48 object-contain transform -scale-x-100"
                  />
                </motion.div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-700 shadow-2xl">
                  <div className="flex items-center space-x-3 mb-6">
                    <Brain className="w-6 h-6 sm:w-8 sm:h-8 text-cyan-500" />
                    <h3 className="text-xl sm:text-2xl font-bold">AI-Powered Threat Intelligence</h3>
                  </div>
                  <div className="space-y-4">
                    <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                      Our platform leverages machine learning algorithms to analyze billions of data points,
                      identifying emerging threats before they become widespread attacks.
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-6">
                      {[
                        "Behavioral Analysis",
                        "Pattern Recognition",
                        "Predictive Analytics",
                        "Automated Response"
                      ].map((feature, i) => (
                        <div key={i} className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-cyan-500 rounded-full" />
                          <span className="text-xs sm:text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating badges - corrected positioning */}
                <motion.div
                  variants={floatingAnimation}
                  className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 bg-gradient-to-r from-blue-600 to-cyan-600 p-3 sm:p-4 rounded-xl shadow-lg z-20"
                >
                  <span className="font-bold text-sm sm:text-base">99.7% Accuracy</span>
                </motion.div>
                <motion.div
                  variants={floatingAnimation}
                  animate={{ y: [-10, 10, -10], rotate: [0, 5, -5, 0] }}
                  className="absolute -bottom-3 -left-3 sm:-bottom-4 sm:-left-4 bg-gradient-to-r from-purple-600 to-pink-600 p-3 sm:p-4 rounded-xl shadow-lg z-20"
                >
                  <span className="font-bold text-sm sm:text-base">50ms Response</span>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Features Grid */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="py-12 sm:py-20 bg-slate-900"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Comprehensive Threat Protection</h2>
              <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto">
                End-to-end security solutions for modern enterprises
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {featuresData.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="group relative bg-slate-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl border border-slate-700/50 hover:border-slate-600 transition-all duration-300 overflow-hidden"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                  
                  <div className="relative z-10">
                    <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${feature.gradient} mb-6`}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <h3 className="text-lg sm:text-xl font-bold mb-3">{feature.title}</h3>
                    <p className="text-slate-400 mb-6 text-sm sm:text-base">{feature.desc}</p>
                    
                    <div className="space-y-2">
                      {feature.features.map((item, j) => (
                        <div key={j} className="flex items-center space-x-2 text-xs sm:text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                          <span className="text-slate-300">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* CTA Section */}
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="py-12 sm:py-20 relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 via-slate-900/50 to-cyan-900/20 z-0" />
          
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
            <motion.div
              variants={pulseAnimation}
              className="inline-block mb-6 sm:mb-8"
            >
              <div className="p-3 sm:p-4 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse">
                <TrendingUp className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
              </div>
            </motion.div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              Ready to Transform Your Security?
            </h2>
            
            <p className="text-base sm:text-lg lg:text-xl text-slate-300 mb-8 sm:mb-10 max-w-3xl mx-auto">
              Join thousands of organizations that trust our platform to protect
              their digital assets from evolving cyber threats.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {/* Free Trial Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto"
              >
                <Link
                  to="/login"
                  className="relative inline-flex items-center justify-center px-6 py-4 sm:px-10 sm:py-5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold text-sm sm:text-base transition-all duration-300 overflow-hidden group w-full sm:w-auto shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40"
                >
                  {/* Button background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl z-0" />
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                  
                  {/* Content */}
                  <span className="relative flex items-center space-x-3 z-20">
                    <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span className="text-sm sm:text-base font-semibold">Start 30-Day Free Trial</span>
                  </span>
                </Link>
              </motion.div>
              
              {/* Schedule Demo Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto"
              >
                <Link
                  to="/contact"
                  className="relative inline-flex items-center justify-center px-6 py-4 sm:px-10 sm:py-5 rounded-xl border-2 border-cyan-500/50 hover:border-cyan-500 text-white font-semibold text-sm sm:text-base transition-all duration-300 overflow-hidden group w-full sm:w-auto"
                >
                  {/* Background on hover */}
                  <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0" />
                  
                  {/* Content */}
                  <span className="relative flex items-center space-x-3 z-10">
                    <Users className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span className="text-sm sm:text-base font-semibold">Schedule a Demo</span>
                  </span>
                </Link>
              </motion.div>
            </div>
            
            <p className="mt-6 sm:mt-8 text-slate-400 text-xs sm:text-sm md:text-base">
              No credit card required • 24/7 Support • Enterprise-Grade Security
            </p>
          </div>
        </motion.section>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="py-8 sm:py-12 border-t border-slate-800 bg-slate-900/50 backdrop-blur-sm"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center space-x-3 mb-6 md:mb-0">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
                </motion.div>
                <div>
                  <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
                    Sentinel CTI
                  </span>
                  <p className="text-xs sm:text-sm text-slate-400">Advanced Threat Intelligence Platform</p>
                </div>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                {['Privacy Policy', 'Terms of Service', 'Documentation', 'Blog'].map((item, i) => (
                  <motion.a
                    key={i}
                    href="#"
                    whileHover={{ y: -2 }}
                    className="text-slate-400 hover:text-white transition-colors text-sm sm:text-base"
                  >
                    {item}
                  </motion.a>
                ))}
              </div>
            </div>
            
            <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-slate-800 text-center text-slate-500 text-xs sm:text-sm">
              <p>© 2024 Sentinel CTI. All rights reserved. Protecting digital frontiers.</p>
              <p className="mt-2">This is a demonstration platform for cyber threat intelligence education.</p>
            </div>
          </div>
        </motion.footer>
      </div>
    </div>
  );
}