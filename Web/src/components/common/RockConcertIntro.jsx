import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import Logo from "../../assets/logo-ticket.png";
import "./RockConcertIntro.css";

// Audio helper functions
const createAudioContext = () => {
  try {
    return new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    console.warn("Web Audio API not supported");
    return null;
  }
};

// Generate bass/guitar rumble sound
const playBassRumble = (audioContext) => {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.type = "sawtooth";
  oscillator.frequency.setValueAtTime(60, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 0.3);
  
  gainNode.gain.setValueAtTime(0, audioContext.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
};

// Generate audience cheer sound
const playCheer = (audioContext) => {
  if (!audioContext) return;

  // Create multiple oscillators for crowd effect
  for (let i = 0; i < 5; i++) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(200 + Math.random() * 100, audioContext.currentTime);
    
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
    
    oscillator.start(audioContext.currentTime + i * 0.05);
    oscillator.stop(audioContext.currentTime + 0.8 + i * 0.05);
  }
};

function RockConcertIntro({ onComplete }) {
  const [displayedText, setDisplayedText] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [isDisintegrating, setIsDisintegrating] = useState(false);
  
  const canvasRef = useRef(null);
  const smokeCanvasRef = useRef(null);
  const particlesCanvasRef = useRef(null);
  const disintegrationCanvasRef = useRef(null);
  
  const particlesRef = useRef([]);
  const lightStreaksRef = useRef([]);
  const logoParticlesRef = useRef([]);
  
  const animationFrameRef = useRef(null);
  const smokeAnimationRef = useRef(null);
  const particlesAnimationRef = useRef(null);
  const disintegrationAnimationRef = useRef(null);
  
  const audioContextRef = useRef(null);
  const timelineRef = useRef(null);
  const logoRef = useRef(null);
  const horizontalStreakRef = useRef(null);

  const fullText = "Chào bạn đến với TanConcern – nơi hội tụ những buổi trình diễn đỉnh cao.";
  const wordsRef = useRef(fullText.split(" ").filter(word => word && word.trim() !== "" && word.trim() !== "undefined"));

  // Initialize audio context
  useEffect(() => {
    audioContextRef.current = createAudioContext();
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Initialize background particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particleCount = 60;
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2 + 1,
      speedX: (Math.random() - 0.5) * 0.8,
      speedY: (Math.random() - 0.5) * 0.8,
      opacity: Math.random() * 0.6 + 0.4,
      color: [
        "rgba(160, 32, 240, 0.9)", // purple #A020F0
        "rgba(255, 20, 147, 0.9)", // pink #FF1493
        "rgba(0, 191, 255, 0.9)",  // cyan-blue #00BFFF
      ][Math.floor(Math.random() * 3)],
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach((particle) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = particle.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Initialize smoke effect
  useEffect(() => {
    const canvas = smokeCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const smokeParticles = [];
    const smokeCount = 10;

    for (let i = 0; i < smokeCount; i++) {
      smokeParticles.push({
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 300,
        radius: Math.random() * 120 + 60,
        opacity: Math.random() * 0.4 + 0.15,
        speed: Math.random() * 0.8 + 0.3,
        angle: Math.random() * Math.PI * 2,
      });
    }

    const animateSmoke = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.03)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      smokeParticles.forEach((smoke) => {
        smoke.y -= smoke.speed;
        smoke.x += Math.sin(smoke.angle) * 0.8;
        smoke.angle += 0.015;

        if (smoke.y < -smoke.radius) {
          smoke.y = canvas.height + smoke.radius;
          smoke.x = Math.random() * canvas.width;
        }

        const gradient = ctx.createRadialGradient(
          smoke.x,
          smoke.y,
          0,
          smoke.x,
          smoke.y,
          smoke.radius
        );
        gradient.addColorStop(0, `rgba(160, 32, 240, ${smoke.opacity})`);
        gradient.addColorStop(0.5, `rgba(255, 20, 147, ${smoke.opacity * 0.6})`);
        gradient.addColorStop(1, `rgba(0, 191, 255, 0)`);

        ctx.beginPath();
        ctx.arc(smoke.x, smoke.y, smoke.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      smokeAnimationRef.current = requestAnimationFrame(animateSmoke);
    };

    smokeAnimationRef.current = requestAnimationFrame(animateSmoke);

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (smokeAnimationRef.current) {
        cancelAnimationFrame(smokeAnimationRef.current);
      }
    };
  }, []);

  // Initialize light streaks around text
  useEffect(() => {
    const streakCount = 8;
    lightStreaksRef.current = Array.from({ length: streakCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      angle: Math.random() * Math.PI * 2,
      length: Math.random() * 100 + 50,
      speed: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.3,
    }));
  }, []);

  // Draw light streaks
  useEffect(() => {
    if (!displayedText) return;

    const canvas = particlesCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const animateStreaks = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      lightStreaksRef.current.forEach((streak) => {
        streak.angle += 0.02;
        streak.x += Math.cos(streak.angle) * streak.speed;
        streak.y += Math.sin(streak.angle) * streak.speed;

        if (streak.x < 0) streak.x = canvas.width;
        if (streak.x > canvas.width) streak.x = 0;
        if (streak.y < 0) streak.y = canvas.height;
        if (streak.y > canvas.height) streak.y = 0;

        const gradient = ctx.createLinearGradient(
          streak.x,
          streak.y,
          streak.x + Math.cos(streak.angle) * streak.length,
          streak.y + Math.sin(streak.angle) * streak.length
        );
        gradient.addColorStop(0, `rgba(160, 32, 240, ${streak.opacity})`);
        gradient.addColorStop(0.5, `rgba(255, 20, 147, ${streak.opacity})`);
        gradient.addColorStop(1, `rgba(0, 191, 255, 0)`);

        ctx.beginPath();
        ctx.moveTo(streak.x, streak.y);
        ctx.lineTo(
          streak.x + Math.cos(streak.angle) * streak.length,
          streak.y + Math.sin(streak.angle) * streak.length
        );
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = `rgba(255, 20, 147, ${streak.opacity})`;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      particlesAnimationRef.current = requestAnimationFrame(animateStreaks);
    };

    particlesAnimationRef.current = requestAnimationFrame(animateStreaks);

    return () => {
      if (particlesAnimationRef.current) {
        cancelAnimationFrame(particlesAnimationRef.current);
      }
    };
  }, [displayedText]);

  // Fireworks effect - big colorful fireworks when ending
  useEffect(() => {
    if (!isDisintegrating) return;

    const canvas = disintegrationCanvasRef.current;
    if (!canvas || !logoRef.current) return;

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const fireworks = [];
    const fireworkCount = 8; // Multiple fireworks

    // Create multiple fireworks
    for (let i = 0; i < fireworkCount; i++) {
      const delay = i * 150; // Stagger fireworks
      const angle = (Math.PI * 2 / fireworkCount) * i;
      const distance = 100 + Math.random() * 150;
      
      setTimeout(() => {
        const particles = [];
        const particleCount = 150; // Many particles per firework
        const fireworkX = centerX + Math.cos(angle) * distance;
        const fireworkY = centerY + Math.sin(angle) * distance;

        for (let j = 0; j < particleCount; j++) {
          const particleAngle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 8 + 4;
          particles.push({
            x: fireworkX,
            y: fireworkY,
            vx: Math.cos(particleAngle) * speed,
            vy: Math.sin(particleAngle) * speed,
            radius: Math.random() * 4 + 3,
            opacity: 1,
            life: 1,
            color: [
              "rgba(255, 20, 147, 1)", // pink
              "rgba(160, 32, 240, 1)", // purple
              "rgba(0, 191, 255, 1)",  // cyan-blue
              "rgba(255, 215, 0, 1)",   // gold
              "rgba(255, 69, 0, 1)",   // orange-red
            ][Math.floor(Math.random() * 5)],
          });
        }

        let frame = 0;
        const maxFrames = 60;
        const animateFirework = () => {
          particles.forEach((particle) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.2; // Gravity
            particle.vx *= 0.98; // Friction
            particle.opacity -= 0.015;
            particle.life -= 0.015;

            if (particle.life > 0 && particle.opacity > 0) {
              ctx.beginPath();
              ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
              ctx.fillStyle = particle.color.replace("1)", `${particle.opacity})`);
              ctx.shadowBlur = 25;
              ctx.shadowColor = particle.color;
              ctx.fill();
              ctx.shadowBlur = 0;
            }
          });

          frame++;
          if (frame < maxFrames) {
            requestAnimationFrame(animateFirework);
          }
        };

        animateFirework();
      }, delay);
    }

    // Main animation loop
    const animate = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Redraw all particles
      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (disintegrationAnimationRef.current) {
        cancelAnimationFrame(disintegrationAnimationRef.current);
      }
    };
  }, [isDisintegrating]);

  // Main animation timeline - Precise 4 second timing
  useEffect(() => {
    const timeline = gsap.timeline();
    timelineRef.current = timeline;

    // Play bass rumble when logo appears
    setTimeout(() => {
      if (audioContextRef.current) {
        playBassRumble(audioContextRef.current);
        setTimeout(() => {
          playCheer(audioContextRef.current);
        }, 200);
      }
    }, 100);

    // Phase 1: Logo fade-in at center top (0-1.5 seconds)
    timeline
      .from(".intro-logo", {
        scale: 0.9,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
      })
      .to(".intro-logo-glow", {
        opacity: 1,
        duration: 0.6,
        ease: "power2.out",
      }, "-=0.8")
      // Logo subtle glow pulse
      .to(".intro-logo", {
        filter: "brightness(1.2) drop-shadow(0 0 40px rgba(160, 32, 240, 0.8))",
        duration: 0.2,
        ease: "power2.inOut",
        repeat: 1,
        yoyo: true,
      }, "-=0.4")
      // Phase 2: Text fade-in below logo (1.5-3 seconds)
      .to(".intro-text-container", {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out",
      }, "-=0.3")
      .call(() => {
        // Start typewriter effect after text container fades in
        let currentIndex = 0;
        const words = wordsRef.current;
        let textCompleteTime = 0;
        
        const typeInterval = setInterval(() => {
          if (currentIndex < words.length) {
            const word = words[currentIndex];
            if (word && word.trim() !== "" && word.trim() !== "undefined") {
              setDisplayedText((prev) => {
                const newText = prev + (prev ? " " : "") + word;
                return newText;
              });
            }
            currentIndex++;
          } else {
            clearInterval(typeInterval);
            textCompleteTime = Date.now();
            // After text completes, wait 5 seconds then proceed
            setTimeout(() => {
              setIsDisintegrating(true); // Trigger fireworks instead of disintegration
              // Logo scales up and stays visible
              gsap.to(".intro-logo", {
                scale: 1.8,
                duration: 0.8,
                ease: "power2.out",
              });
              gsap.to(".intro-logo-glow", {
                opacity: 1,
                scale: 2.5,
                duration: 0.8,
                ease: "power2.out",
              });
              // Text fades out
              gsap.to(".intro-text-container", {
                opacity: 0,
                y: -20,
                duration: 0.8,
                ease: "power2.in",
              });
              // Container fades out after fireworks
              setTimeout(() => {
                gsap.to(".intro-container", {
                  opacity: 0,
                  duration: 0.8,
                  ease: "power2.in",
                  onComplete: () => {
                    setTimeout(() => {
                      setIsComplete(true);
                      if (onComplete) {
                        onComplete();
                      }
                    }, 200);
                  },
                });
              }, 1000); // Wait for fireworks to play
            }, 5000); // Wait 5 seconds after text completes
          }
        }, 120); // Typing speed to finish by ~3 seconds
      }, null, "+=1.0") // Start at 1 second mark
      // Phase 3: Light beam sweep after text completes (3-4 seconds)
      .from(".light-beam-sweep", {
        x: "-100%",
        opacity: 0,
        duration: 0.4,
        ease: "power2.inOut",
      }, "-=0.3") // Start slightly before text completes
      .to(".light-beam-sweep", {
        x: "100%",
        opacity: 1,
        duration: 0.8,
        ease: "power2.inOut",
      }, "-=0.4")
      .to(".light-beam-sweep", {
        opacity: 0,
        duration: 0.2,
        ease: "power2.out",
      })
      // Show skip button after text appears
      .call(() => setShowSkip(true), null, "+=0.3");

    return () => {
      timeline.kill();
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    setIsComplete(true);
    // Mark as shown in session (already handled in App.jsx)
    if (onComplete) {
      onComplete();
    }
  };

  return (
    <AnimatePresence mode="wait">
      {!isComplete && (
        <motion.div
          className="intro-container fixed inset-0 z-[9999] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
        {/* Vibrant gradient glow background with purple-blue tones */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-indigo-950 via-purple-900 to-black">
          {/* Animated gradient glow overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/30 via-blue-600/30 via-indigo-600/30 to-purple-600/30 animate-pulse" 
            style={{
              backgroundSize: "200% 200%",
              animation: "gradient-flow 8s ease infinite",
            }}
          />
          {/* Soft particles layer */}
          <div className="absolute inset-0 opacity-70" style={{
            backgroundImage: `radial-gradient(3px 3px at 15% 25%, rgba(160, 32, 240, 0.8), transparent),
                              radial-gradient(2px 2px at 45% 55%, rgba(0, 191, 255, 0.7), transparent),
                              radial-gradient(2px 2px at 75% 35%, rgba(147, 51, 234, 0.8), transparent),
                              radial-gradient(3px 3px at 25% 75%, rgba(59, 130, 246, 0.6), transparent),
                              radial-gradient(2px 2px at 85% 65%, rgba(160, 32, 240, 0.7), transparent),
                              radial-gradient(2px 2px at 55% 15%, rgba(0, 191, 255, 0.8), transparent),
                              radial-gradient(3px 3px at 35% 85%, rgba(147, 51, 234, 0.6), transparent),
                              radial-gradient(2px 2px at 65% 45%, rgba(59, 130, 246, 0.7), transparent)`,
            backgroundSize: '100% 100%',
            animation: "particle-drift 20s ease infinite",
          }} />
          {/* Neon glow effects */}
          <div className="absolute inset-0 opacity-40" style={{
            background: `radial-gradient(circle at 20% 30%, rgba(160, 32, 240, 0.4), transparent 40%),
                         radial-gradient(circle at 80% 70%, rgba(0, 191, 255, 0.4), transparent 40%),
                         radial-gradient(circle at 50% 50%, rgba(147, 51, 234, 0.3), transparent 50%)`,
            filter: "blur(60px)",
          }} />
        </div>

        {/* Light beams */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="light-beam light-beam-1" />
          <div className="light-beam light-beam-2" />
          <div className="light-beam light-beam-3" />
          <div className="light-beam light-beam-4" />
        </div>

        {/* Smoke canvas */}
        <canvas
          ref={smokeCanvasRef}
          className="absolute inset-0 opacity-70"
          style={{ mixBlendMode: "screen" }}
        />

        {/* Background particles canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 opacity-90"
        />

        {/* Light streaks canvas */}
        <canvas
          ref={particlesCanvasRef}
          className="absolute inset-0 opacity-60"
        />

        {/* Disintegration particles canvas */}
        {isDisintegrating && (
          <canvas
            ref={disintegrationCanvasRef}
            className="absolute inset-0 z-20"
          />
        )}

        {/* Content - Centered layout */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full">
          {/* Logo at center top */}
          <div className="relative mb-10 flex items-center justify-center">
            <div className="intro-logo-glow absolute opacity-0 blur-3xl" />
            
            <motion.img
              ref={logoRef}
              src={Logo}
              alt="TanConcern Logo"
              className="intro-logo relative z-10 w-40 h-40 md:w-48 md:h-48 lg:w-56 lg:h-56 object-contain"
              style={{
                filter: "drop-shadow(0 0 50px rgba(160, 32, 240, 0.9)) drop-shadow(0 0 100px rgba(0, 191, 255, 0.7))",
                transition: "filter 0.2s ease",
              }}
            />
          </div>

          {/* Text below logo - centered */}
          <div className="intro-text-container text-center max-w-5xl px-6" style={{ opacity: 0, transform: "translateY(20px)" }}>
            <h1
              className="intro-text text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black tracking-wide leading-relaxed"
              style={{
                background: "linear-gradient(135deg, #a020f0 0%, #a020f0 25%, #9333ea 50%, #00bfff 75%, #00bfff 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                backgroundSize: "200% 200%",
                animation: "gradient-shift 4s ease infinite",
                textShadow: "0 0 50px rgba(160, 32, 240, 0.6), 0 0 100px rgba(0, 191, 255, 0.4), 0 0 150px rgba(160, 32, 240, 0.3)",
                fontFamily: "'Poppins', 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                letterSpacing: "0.03em",
                lineHeight: "1.4",
                fontWeight: 800,
                color: displayedText ? "transparent" : "rgba(255, 255, 255, 0.1)",
              }}
            >
              {displayedText || ""}
              {displayedText && <span className="blinking-cursor ml-1" style={{ color: "#a020f0" }}>|</span>}
            </h1>
          </div>

          {/* Skip button */}
          {showSkip && (
            <motion.button
              onClick={handleSkip}
              className="absolute bottom-8 px-6 py-3 text-sm font-semibold text-white bg-white/10 backdrop-blur-sm border border-white/20 rounded-full hover:bg-white/20 transition-all hover:scale-105"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Bỏ qua
            </motion.button>
          )}
        </div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}

export default RockConcertIntro;
