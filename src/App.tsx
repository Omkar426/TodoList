import { useEffect, useMemo, useRef, useState } from 'react';
import type { FilterType, Priority, Todo } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { TaskStats } from './components/TaskStats';
import { AddTodoForm } from './components/AddTodoForm';
import { FilterTabs } from './components/FilterTabs';
import { TodoItem } from './components/TodoItem';

const INITIAL_TODOS: Todo[] = [
  {
    id: 'seed-1',
    text: 'Ship high-priority API endpoints & auth flow',
    completed: false,
    priority: 'high',
    category: 'Development',
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'seed-2',
    text: 'Tune recommendation similarity matrix parameters',
    completed: false,
    priority: 'medium',
    category: 'AI / ML',
    createdAt: Date.now() - 1800000,
  },
  {
    id: 'seed-3',
    text: 'Organize weekend reading & notes archive',
    completed: true,
    priority: 'low',
    category: 'Personal',
    createdAt: Date.now() - 600000,
  },
];

export function App() {
  const [todos, setTodos] = useLocalStorage<Todo[]>('omkar_liquid_todos_v2', INITIAL_TODOS);
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fluidCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRingRef = useRef<HTMLDivElement | null>(null);
  const prismGroupRef = useRef<HTMLDivElement | null>(null);
  const bgGlass1Ref = useRef<HTMLDivElement | null>(null);
  const bgGlass2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const pointer = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      nx: 0.5,
      ny: 0.5,
      smoothX: 0.5,
      smoothY: 0.5,
      speed: 0,
    };

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - pointer.x;
      const dy = e.clientY - pointer.y;
      pointer.speed = Math.sqrt(dx * dx + dy * dy);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.nx = e.clientX / Math.max(window.innerWidth, 1);
      pointer.ny = e.clientY / Math.max(window.innerHeight, 1);

      if (cursorRingRef.current) {
        cursorRingRef.current.style.left = `${e.clientX}px`;
        cursorRingRef.current.style.top = `${e.clientY}px`;
      }

      if (!prefersReducedMotion) {
        const offsetX = (pointer.nx - 0.5) * 28;
        const offsetY = (pointer.ny - 0.5) * 28;

        if (prismGroupRef.current) {
          prismGroupRef.current.style.transform = `translate3d(${offsetX * 0.5}px, ${offsetY * 0.5}px, 0)`;
        }
        if (bgGlass1Ref.current) {
          bgGlass1Ref.current.style.transform = `translate3d(${-offsetX * 0.8}px, ${-offsetY * 0.6}px, 0)`;
        }
        if (bgGlass2Ref.current) {
          bgGlass2Ref.current.style.transform = `translate3d(${offsetX * 0.7}px, ${offsetY * 0.8}px, 0)`;
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 1. Full-Screen WebGL Sunlit Citrus Fluid Shader (Boosted Vivid Palette)
    const canvas = fluidCanvasRef.current;
    let glAnimId = 0;
    let resizeGL: (() => void) | null = null;

    if (canvas) {
      const gl =
        (canvas.getContext('webgl', { alpha: false }) as WebGLRenderingContext | null) ||
        (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

      if (gl) {
        const vsSrc = `
          attribute vec2 a_pos;
          varying vec2 v_uv;
          void main() {
            v_uv = a_pos * 0.5 + 0.5;
            gl_Position = vec4(a_pos, 0.0, 1.0);
          }
        `;
        const fsSrc = `
          precision mediump float;
          varying vec2 v_uv;
          uniform vec2 u_res;
          uniform float u_time;
          uniform vec2 u_mouse;
          uniform float u_ripple;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }

          float liquidField(vec2 p, float t) {
            float n1 = noise(p * 1.6 + vec2(t * 0.12, -t * 0.08));
            float n2 = noise(p * 2.8 - vec2(t * 0.09, t * 0.14) + n1 * 1.35);
            float wave = sin(p.x * 2.1 + n2 * 3.8 + t * 0.36) * cos(p.y * 1.9 - n1 * 3.2 - t * 0.28);
            return wave * 0.5 + 0.5;
          }

          void main() {
            float aspect = u_res.x / max(u_res.y, 1.0);
            vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
            vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
            vec2 diff = p - m;
            float dist = length(diff);
            float rippleWave = sin(dist * 22.0 - u_time * 4.2) * exp(-dist * 3.8) * (0.02 + u_ripple * 0.035);
            vec2 dir = dist > 0.001 ? diff / dist : vec2(0.0);
            vec2 warped = p + dir * rippleWave;

            float gField = liquidField(warped, u_time);
            float rField = liquidField(warped + vec2(0.012, 0.0), u_time);
            float bField = liquidField(warped - vec2(0.012, 0.005), u_time);

            vec3 creamBase  = vec3(1.000, 0.984, 0.949);
            vec3 lemonGold  = vec3(1.000, 0.870, 0.360);
            vec3 tangerine  = vec3(1.000, 0.560, 0.200);
            vec3 coralPeach = vec3(1.000, 0.640, 0.520);
            vec3 freshLime  = vec3(0.740, 0.940, 0.460);

            vec3 col = creamBase;
            col = mix(col, lemonGold, gField * 0.52);
            col = mix(col, tangerine, smoothstep(0.42, 0.94, rField) * 0.54);
            col = mix(col, coralPeach, smoothstep(0.52, 0.92, rField * gField) * 0.44);
            col = mix(col, freshLime, smoothstep(0.48, 0.95, bField) * 0.42);

            float mouseGlow = exp(-dist * 3.4) * (0.28 + u_ripple * 0.24);
            col = mix(col, vec3(1.0, 0.995, 0.97), mouseGlow * 0.72);
            gl_FragColor = vec4(col, 1.0);
          }
        `;

        const compile = (type: number, source: string) => {
          const s = gl.createShader(type);
          if (!s) return null;
          gl.shaderSource(s, source);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            gl.deleteShader(s);
            return null;
          }
          return s;
        };

        const vs = compile(gl.VERTEX_SHADER, vsSrc);
        const fs = compile(gl.FRAGMENT_SHADER, fsSrc);

        if (vs && fs) {
          const prog = gl.createProgram();
          if (prog) {
            gl.attachShader(prog, vs);
            gl.attachShader(prog, fs);
            gl.linkProgram(prog);
            gl.useProgram(prog);

            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW
            );

            const posLoc = gl.getAttribLocation(prog, 'a_pos');
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            const uRes = gl.getUniformLocation(prog, 'u_res');
            const uTime = gl.getUniformLocation(prog, 'u_time');
            const uMouse = gl.getUniformLocation(prog, 'u_mouse');
            const uRipple = gl.getUniformLocation(prog, 'u_ripple');

            resizeGL = () => {
              const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
              canvas.width = Math.floor(window.innerWidth * dpr);
              canvas.height = Math.floor(window.innerHeight * dpr);
              gl.viewport(0, 0, canvas.width, canvas.height);
            };
            resizeGL();
            window.addEventListener('resize', resizeGL);

            const start = performance.now();
            let rippleEnergy = 0;

            const renderGL = (now: number) => {
              const elapsed = prefersReducedMotion ? 0 : (now - start) * 0.001;
              pointer.smoothX += (pointer.nx - pointer.smoothX) * 0.06;
              pointer.smoothY += (pointer.ny - pointer.smoothY) * 0.06;
              rippleEnergy += (Math.min(pointer.speed * 0.04, 1.0) - rippleEnergy) * 0.08;
              pointer.speed *= 0.88;

              gl.uniform2f(uRes, canvas.width, canvas.height);
              gl.uniform1f(uTime, elapsed);
              gl.uniform2f(uMouse, pointer.smoothX, 1.0 - pointer.smoothY);
              gl.uniform1f(uRipple, rippleEnergy);
              gl.drawArrays(gl.TRIANGLES, 0, 6);

              if (!prefersReducedMotion) {
                glAnimId = requestAnimationFrame(renderGL);
              }
            };
            glAnimId = requestAnimationFrame(renderGL);
          }
        }
      }
    }

    // 2. Floating Refractive Glass Orbs & Specular Rim Highlights
    const orbCanvas = orbCanvasRef.current;
    let orbAnimId = 0;
    let resizeOrbs: (() => void) | null = null;

    if (orbCanvas) {
      const ctx = orbCanvas.getContext('2d');
      if (ctx) {
        let width = window.innerWidth;
        let height = window.innerHeight;

        resizeOrbs = () => {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          width = window.innerWidth;
          height = window.innerHeight;
          orbCanvas.width = Math.floor(width * dpr);
          orbCanvas.height = Math.floor(height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resizeOrbs();
        window.addEventListener('resize', resizeOrbs);

        const orbs = Array.from({ length: width < 768 ? 12 : 20 }, (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 14 + Math.random() * 34,
          depth: 0.25 + Math.random() * 0.85,
          vy: -0.14 - Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2,
          tint:
            i % 3 === 0
              ? 'rgba(255, 168, 52, 0.28)'
              : i % 3 === 1
              ? 'rgba(163, 230, 53, 0.24)'
              : 'rgba(255, 130, 92, 0.22)',
        }));

        const renderOrbs = () => {
          ctx.clearRect(0, 0, width, height);
          const px = (pointer.smoothX - 0.5) * 42;
          const py = (pointer.smoothY - 0.5) * 42;

          for (const orb of orbs) {
            if (!prefersReducedMotion) {
              orb.y += orb.vy;
              orb.phase += 0.014;
              if (orb.y < -90) {
                orb.y = height + 90;
                orb.x = Math.random() * width;
              }
            }
            const dx = orb.x + Math.sin(orb.phase) * 12 - px * orb.depth;
            const dy = orb.y - py * orb.depth;

            const grad = ctx.createRadialGradient(
              dx - orb.r * 0.32,
              dy - orb.r * 0.32,
              orb.r * 0.08,
              dx,
              dy,
              orb.r
            );
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.82)');
            grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.24)');
            grad.addColorStop(0.82, orb.tint);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0.58)');

            ctx.beginPath();
            ctx.arc(dx, dy, orb.r, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.lineWidth = 1.1;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
            ctx.stroke();

            // Top-left glossy highlight arc
            ctx.beginPath();
            ctx.arc(dx, dy, orb.r * 0.76, Math.PI * 1.12, Math.PI * 1.48);
            ctx.lineWidth = Math.max(1.4, orb.r * 0.08);
            ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.stroke();
          }

          if (!prefersReducedMotion) {
            orbAnimId = requestAnimationFrame(renderOrbs);
          }
        };
        orbAnimId = requestAnimationFrame(renderOrbs);
      }
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (resizeGL) window.removeEventListener('resize', resizeGL);
      if (resizeOrbs) window.removeEventListener('resize', resizeOrbs);
      cancelAnimationFrame(glAnimId);
      cancelAnimationFrame(orbAnimId);
    };
  }, []);

  const addTodo = (text: string, priority: Priority, category: string) => {
    const newTodo: Todo = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`,
      text,
      completed: false,
      priority,
      category,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const editTodo = (id: string, newText: string) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, text: newText } : todo))
    );
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  };

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && !todo.completed) ||
        (filter === 'completed' && todo.completed);
      const matchesSearch =
        !searchQuery.trim() ||
        todo.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        todo.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        todo.priority.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [todos, filter, searchQuery]);

  const completedCount = useMemo(
    () => todos.filter((t) => t.completed).length,
    [todos]
  );

  return (
    <div className="relative min-h-screen text-[#1F1914]">
      {/* Hidden SVG Optical Refraction Filter */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id="liquid-refraction" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Fixed WebGL Citrus Shader & Floating Refractive Orbs */}
      <canvas
        ref={fluidCanvasRef}
        className="fixed inset-0 w-screen h-screen z-0 pointer-events-none"
        aria-hidden="true"
      />
      <canvas
        ref={orbCanvasRef}
        className="fixed inset-0 w-screen h-screen z-[1] pointer-events-none"
        aria-hidden="true"
      />

      {/* Additional Background Liquid Glass Elements */}
      <div
        ref={bgGlass1Ref}
        aria-hidden="true"
        className="ambient-glass-orb z-[1] w-44 h-44 sm:w-64 sm:h-64 -top-12 -left-12 transition-transform duration-300 ease-out"
      />
      <div
        ref={bgGlass2Ref}
        aria-hidden="true"
        className="ambient-glass-orb z-[1] w-52 h-52 sm:w-72 sm:h-72 -bottom-16 -right-14 transition-transform duration-300 ease-out"
      />
      <div
        aria-hidden="true"
        className="ambient-glass-ring z-[1] w-36 h-36 sm:w-52 sm:h-52 top-28 right-[8%]"
      />
      <div
        aria-hidden="true"
        className="ambient-glass-ring z-[1] w-28 h-28 sm:w-44 sm:h-44 bottom-32 left-[7%]"
      />

      {/* Light Luminous Vignette Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[2] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.06) 0%, rgba(255,246,230,0.24) 100%)',
        }}
      />

      {/* Custom Liquid Lens Cursor */}
      <div ref={cursorRingRef} className="cursor-ring" aria-hidden="true" />

      {/* Main Content Layer */}
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-16">
        {/* Floating iOS Liquid Glass Header Pill */}
        <header className="liquid-glass rounded-full px-5 py-3 mb-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <svg
              className="w-4 h-4 text-[#F06A00]"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6L12 0Z" />
            </svg>
            <span className="font-serif-display text-xl sm:text-2xl font-semibold text-[#1A1410]">
              Omkar <em className="italic font-normal text-[#D95300]">Bankar</em>
            </span>
          </div>

          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C2410C] bg-white/80 border border-white/95 px-3.5 py-1 rounded-full">
            Task Studio
          </span>
        </header>

        {/* Hero Title with Centerpiece Refractive Prism Wings */}
        <section className="relative text-center mb-10 py-5">
          <div
            ref={prismGroupRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10 transition-transform duration-300 ease-out"
            aria-hidden="true"
          >
            <div className="prism-wing prism-wing-left" />
            <div className="prism-wing prism-wing-right" />
          </div>

          <div className="liquid-glass inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C2410C] mb-3">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
            </svg>
            <span>Liquid Glass Workspace</span>
          </div>

          <h1 className="font-serif-display text-4xl sm:text-6xl font-medium text-[#1A1410] leading-tight">
            Focused <em className="italic font-normal text-[#D95300]">Execution</em>
          </h1>
          <p className="text-sm sm:text-base text-[#1F1914]/75 max-w-lg mx-auto mt-2">
            Organize daily milestones, AI/ML experiments, and engineering sprints with clear priority signals.
          </p>
        </section>

        {/* Stats Dashboard */}
        <TaskStats todos={todos} />

        {/* Add Task Composer */}
        <AddTodoForm onAdd={addTodo} />

        {/* Filter & Search Bar */}
        <FilterTabs
          filter={filter}
          onFilterChange={setFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          completedCount={completedCount}
          onClearCompleted={clearCompleted}
        />

        {/* Task List */}
        <main className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="liquid-glass rounded-[28px] p-10 text-center">
              <p className="font-serif-display italic text-2xl text-[#1A1410]">
                No tasks match this view
              </p>
              <p className="text-sm text-[#1F1914]/65 mt-1">
                Add a new task above or clear your active search filter.
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
              />
            ))
          )}
        </main>

        {/* Portfolio-Inspired Footer */}
        <footer className="mt-14 pt-6 border-t border-[#1F1914]/10 text-center text-xs text-[#1F1914]/60 tracking-wider">
          Crafted with precision &amp; light &bull; Omkar Bankar
        </footer>
      </div>
    </div>
  );
}

export default App;
