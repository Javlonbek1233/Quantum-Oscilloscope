import { useEffect, useRef } from "react";

export default function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    interface Star {
      x: number;
      y: number;
      size: number;
      opacity: number;
      speed: number;
      blinkSpeed: number;
    }

    interface ShootingStar {
      x: number;
      y: number;
      length: number;
      speed: number;
      angle: number;
      opacity: number;
      active: boolean;
    }

    let stars: Star[] = [];
    const maxStars = 120;
    const shootingStar: ShootingStar = {
      x: 0,
      y: 0,
      length: 0,
      speed: 0,
      angle: 0,
      opacity: 0,
      active: false,
    };

    function initStars() {
      stars = [];
      for (let i = 0; i < maxStars; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.5 + 0.5,
          opacity: Math.random(),
          speed: Math.random() * 0.05 + 0.02,
          blinkSpeed: Math.random() * 0.02 + 0.005,
        });
      }
    }

    function triggerShootingStar() {
      shootingStar.x = Math.random() * width;
      shootingStar.y = Math.random() * (height * 0.5);
      shootingStar.length = Math.random() * 80 + 40;
      shootingStar.speed = Math.random() * 15 + 10;
      shootingStar.angle = Math.PI / 6 + Math.random() * (Math.PI / 12); // around 30-45 degrees
      shootingStar.opacity = 1;
      shootingStar.active = true;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        width = Math.floor(newWidth);
        height = Math.floor(newHeight);
        canvas.width = width;
        canvas.height = height;
        initStars();
      }
    });

    resizeObserver.observe(container);

    let lastTick = 0;

    function render(time: number) {
      ctx!.clearRect(0, 0, width, height);

      // Create nebula background radial gradient
      const gradient = ctx!.createRadialGradient(
        width * 0.5,
        height * 0.5,
        10,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.8
      );
      gradient.addColorStop(0, "rgba(22, 10, 48, 0.45)"); // Deep mystical purple glow
      gradient.addColorStop(0.5, "rgba(10, 4, 25, 0.85)");
      gradient.addColorStop(1, "rgba(5, 2, 15, 1)");
      ctx!.fillStyle = gradient;
      ctx!.fillRect(0, 0, width, height);

      // Draw and drift stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        // Blink opacity
        s.opacity += s.blinkSpeed;
        if (s.opacity > 1 || s.opacity < 0.1) {
          s.blinkSpeed = -s.blinkSpeed;
        }

        // Drifting movement
        s.y -= s.speed;
        if (s.y < 0) {
          s.y = height;
          s.x = Math.random() * width;
        }

        ctx!.fillStyle = `rgba(235, 220, 255, ${Math.max(0.1, s.opacity)})`;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Draw shooting star
      if (shootingStar.active) {
        ctx!.strokeStyle = `rgba(186, 114, 255, ${shootingStar.opacity})`;
        ctx!.lineWidth = 1.5;
        ctx!.beginPath();
        ctx!.moveTo(shootingStar.x, shootingStar.y);
        const dx = Math.cos(shootingStar.angle) * shootingStar.length;
        const dy = Math.sin(shootingStar.angle) * shootingStar.length;
        ctx!.lineTo(shootingStar.x - dx, shootingStar.y - dy);
        ctx!.stroke();

        // Update shooting star coordinates
        shootingStar.x += Math.cos(shootingStar.angle) * shootingStar.speed;
        shootingStar.y += Math.sin(shootingStar.angle) * shootingStar.speed;
        shootingStar.opacity -= 0.015;

        if (
          shootingStar.opacity <= 0 ||
          shootingStar.x > width ||
          shootingStar.y > height
        ) {
          shootingStar.active = false;
        }
      } else {
        // Randomly trigger shooting star
        if (Math.random() < 0.003 && time - lastTick > 5000) {
          triggerShootingStar();
          lastTick = time;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    }

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden -z-20 pointer-events-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
      {/* Dynamic nebula dust layer */}
      <div className="absolute inset-0 bg-radial-at-t from-fuchsia-950/20 via-transparent to-black/40 mix-blend-color-dodge pointer-events-none opacity-40 transition-opacity duration-1000" />
    </div>
  );
}
