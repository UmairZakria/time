'use client';

import { useEffect, useRef } from 'react';
import { WeatherCategory } from '@/app/utils/images';

interface WeatherParticlesProps {
  weather: WeatherCategory;
  isNight: boolean;
}

interface Particle {
  x: number;
  y: number;
  speedY: number;
  speedX: number;
  size: number;
  opacity: number;
  swingAngle?: number;
  swingSpeed?: number;
  color?: string;
}

export default function WeatherParticles({ weather, isNight }: WeatherParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 250);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 800);

    // Re-adjust size on resize
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || 250;
      height = canvas.height = canvas.parentElement?.clientHeight || 800;
    };

    window.addEventListener('resize', handleResize);

    // Generate Particles
    let particles: Particle[] = [];
    const maxParticles = weather === 'rain' ? 80 : weather === 'snow' ? 50 : weather === 'fog' ? 12 : 30;

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < maxParticles; i++) {
        if (weather === 'rain') {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height - height,
            speedY: 8 + Math.random() * 6,
            speedX: -2 - Math.random() * 2, // Slanted rain
            size: 1 + Math.random() * 1.5,
            opacity: 0.15 + Math.random() * 0.35,
          });
        } else if (weather === 'snow') {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            speedY: 0.5 + Math.random() * 1.2,
            speedX: -0.5 + Math.random() * 1,
            size: 1.5 + Math.random() * 3.5,
            opacity: 0.3 + Math.random() * 0.5,
            swingAngle: Math.random() * Math.PI * 2,
            swingSpeed: 0.01 + Math.random() * 0.02,
          });
        } else if (weather === 'clear' && isNight) {
          // Twinkling stars
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height * 0.7, // Keep stars mostly in upper 70% of sky
            speedY: 0,
            speedX: 0,
            size: 0.5 + Math.random() * 1.5,
            opacity: Math.random(),
            swingSpeed: 0.01 + Math.random() * 0.03, // reused for twinkle speed
            swingAngle: Math.random() * Math.PI, // reused for start phase
          });
        } else if (weather === 'clear' && !isNight) {
          // Warm solar particles (Day)
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            speedY: -0.1 - Math.random() * 0.2, // Drifting upwards
            speedX: -0.2 + Math.random() * 0.4,
            size: 20 + Math.random() * 60,
            opacity: 0.02 + Math.random() * 0.08,
            color: `rgba(${250 + Math.floor(Math.random() * 5)}, ${230 + Math.floor(Math.random() * 25)}, 180, `,
          });
        } else if (weather === 'clouds' || weather === 'fog') {
          // Fog/Cloud sheets
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            speedY: -0.05 + Math.random() * 0.1,
            speedX: 0.05 + Math.random() * 0.15,
            size: 80 + Math.random() * 150,
            opacity: 0.04 + Math.random() * 0.08,
          });
        }
      }
    };

    initParticles();

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw & Update particles
      particles.forEach((p) => {
        if (weather === 'rain') {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(174, 219, 255, ${p.opacity})`;
          ctx.lineWidth = p.size;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.speedX * 1.5, p.y + p.speedY * 1.5);
          ctx.stroke();

          p.y += p.speedY;
          p.x += p.speedX;

          // Recycle
          if (p.y > height) {
            p.y = -20;
            p.x = Math.random() * width;
            p.speedY = 8 + Math.random() * 6;
          }
          if (p.x < -20) p.x = width + 20;
        } else if (weather === 'snow') {
          if (p.swingAngle !== undefined && p.swingSpeed !== undefined) {
            p.swingAngle += p.swingSpeed;
            p.x += Math.sin(p.swingAngle) * 0.4;
          }

          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          p.y += p.speedY;

          // Recycle
          if (p.y > height) {
            p.y = -10;
            p.x = Math.random() * width;
          }
        } else if (weather === 'clear' && isNight) {
          // Twinkle
          if (p.swingAngle !== undefined && p.swingSpeed !== undefined) {
            p.swingAngle += p.swingSpeed;
            p.opacity = 0.2 + Math.abs(Math.sin(p.swingAngle)) * 0.8;
          }

          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          // Occasional spark / flare
          if (p.size > 1.2 && Math.random() > 0.98) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${p.opacity * 0.5})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(p.x - p.size * 3, p.y);
            ctx.lineTo(p.x + p.size * 3, p.y);
            ctx.moveTo(p.x, p.y - p.size * 3);
            ctx.lineTo(p.x, p.y + p.size * 3);
            ctx.stroke();
          }
        } else if (weather === 'clear' && !isNight) {
          // Soft solar particles
          ctx.beginPath();
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `${p.color}${p.opacity})`);
          grad.addColorStop(1, `${p.color}0)`);
          ctx.fillStyle = grad;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          p.y += p.speedY;
          p.x += p.speedX;

          // Recycle
          if (p.y < -p.size) {
            p.y = height + p.size;
            p.x = Math.random() * width;
          }
          if (p.x < -p.size || p.x > width + p.size) {
            p.x = Math.random() * width;
          }
        } else if (weather === 'clouds' || weather === 'fog') {
          // Mist clouds
          ctx.beginPath();
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          const color = weather === 'fog' ? '200, 205, 215' : '150, 160, 180';
          grad.addColorStop(0, `rgba(${color}, ${p.opacity})`);
          grad.addColorStop(0.5, `rgba(${color}, ${p.opacity * 0.4})`);
          grad.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = grad;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          p.x += p.speedX;
          p.y += p.speedY;

          // Recycle
          if (p.x > width + p.size) {
            p.x = -p.size;
            p.y = Math.random() * height;
          }
        }
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [weather, isNight]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 w-full h-full mix-blend-screen opacity-80"
    />
  );
}
