import { useState, useEffect, useRef, useMemo, type MouseEvent } from 'react';

type Priority = 'high' | 'medium' | 'low';
type Category = 'Work' | 'Personal' | 'Study' | 'Coding';
type FilterStatus = 'all' | 'active' | 'completed';

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  pinned: boolean;
  priority: Priority;
  category: Category;
  dueDate: string;
  createdAt: number;
}

const STORAGE_KEY = 'liquid_glass_todos_v1';

const DEFAULT_TODOS: TodoItem[] = [
  {
    id: '1',
    text: 'Deploy Sunlit Citrus Liquid Glass To-Do App on Vercel',
    completed: true,
    pinned: true,
    priority: 'high',
    category: 'Coding',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: Date.now() - 3600000,
  },
  {
    id: '2',
    text: 'Review Spring Boot REST API & JPA entity mappings',
    completed: false,
    pinned: true,
    priority: 'high',
    category: 'Study',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: Date.now() - 2400000,
  },
  {
    id: '3',
    text: 'Refine portfolio project case studies and GitHub READMEs',
    completed: false,
    pinned: false,
    priority: 'medium',
    category: 'Work',
    dueDate: '',
    createdAt: Date.now() - 1200000,
  },
];

export function App() {
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as TodoItem[]) : DEFAULT_TODOS;
    } catch {
      return DEFAULT_TODOS;
    }
  });

  const [newText, setNewText] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newCategory, setNewCategory] = useState<Category>('Work');
  const [newDueDate, setNewDueDate] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const [deletedBackup, setDeletedBackup] = useState<TodoItem | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [curtainHidden, setCurtainHidden] = useState(false);
  const [wordsShown, setWordsShown] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const rippleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rectCacheRef = useRef<WeakMap<HTMLElement, DOMRect>>(new WeakMap());

  const pointerRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 500,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 400,
    nx: 0.5,
    ny: 0.5,
    smoothX: 0.5,
    smoothY: 0.5,
    speed: 0,
  });
  const scrollYRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Ignore storage quota errors
    }
  }, [todos]);

  // 1. Preloader Curtain & Hero Word Stagger
  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setLoadProgress(100);
      setCurtainHidden(true);
      setWordsShown(true);
      return;
    }

    let current = 0;
    const interval = window.setInterval(() => {
      current += Math.floor(Math.random() * 20) + 18;
      if (current >= 100) {
        current = 100;
        setLoadProgress(100);
        window.clearInterval(interval);
        window.setTimeout(() => {
          setCurtainHidden(true);
          setWordsShown(true);
        }, 160);
      } else {
        setLoadProgress(current);
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, []);

  // 2. WebGL Sunlit Citrus Fluid Refraction Background
  useEffect(() => {
    const canvas = rippleCanvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      }) || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }

    let animId = 0;

    if (!gl) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize2D = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize2D();
      window.addEventListener('resize', resize2D);

      const draw2D = (now: number) => {
        const t = prefersReduced ? 0 : now * 0.0004;
        ctx.fillStyle = '#FFFBF2';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const g1 = ctx.createRadialGradient(
          canvas.width * (0.28 + Math.sin(t) * 0.1),
          canvas.height * (0.3 + Math.cos(t * 0.8) * 0.1),
          40,
          canvas.width * 0.28,
          canvas.height * 0.3,
          canvas.width * 0.55
        );
        g1.addColorStop(0, 'rgba(255, 168, 52, 0.36)');
        g1.addColorStop(0.5, 'rgba(255, 224, 102, 0.22)');
        g1.addColorStop(1, 'rgba(255, 251, 242, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (!prefersReduced) {
          animId = requestAnimationFrame(draw2D);
        }
      };

      animId = requestAnimationFrame(draw2D);
      return () => {
        window.removeEventListener('resize', resize2D);
        cancelAnimationFrame(animId);
      };
    }

    const vertexSource = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fragmentSource = `
      precision mediump float;
      varying vec2 v_uv;
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_ripple;
      uniform float u_scroll;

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
        vec2 uv = v_uv;
        float aspect = u_res.x / max(u_res.y, 1.0);
        vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
        p.y -= u_scroll * 0.00022;

        vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
        vec2 diff = p - m;
        float dist = length(diff);
        float rippleWave = sin(dist * 22.0 - u_time * 4.2) * exp(-dist * 3.8) * (0.022 + u_ripple * 0.036);
        vec2 dir = dist > 0.001 ? diff / dist : vec2(0.0);
        vec2 warped = p + dir * rippleWave;

        float ca = 0.011 + u_ripple * 0.015;
        float rField = liquidField(warped + vec2(ca, 0.0), u_time);
        float gField = liquidField(warped, u_time);
        float bField = liquidField(warped - vec2(ca, 0.005), u_time);

        vec3 creamBase  = vec3(1.000, 0.984, 0.949);
        vec3 lemonGold  = vec3(1.000, 0.902, 0.502);
        vec3 tangerine  = vec3(1.000, 0.670, 0.340);
        vec3 coralPeach = vec3(1.000, 0.720, 0.620);
        vec3 freshLime  = vec3(0.820, 0.960, 0.600);

        float ribbonR = smoothstep(0.45, 0.95, rField);
        float ribbonB = smoothstep(0.50, 0.96, bField);

        vec3 col = creamBase;
        col = mix(col, lemonGold, gField * 0.42);
        col = mix(col, tangerine, ribbonR * 0.44);
        col = mix(col, coralPeach, smoothstep(0.55, 0.92, rField * gField) * 0.38);
        col = mix(col, freshLime, ribbonB * 0.34);

        float mouseGlow = exp(-dist * 3.4) * (0.28 + u_ripple * 0.24);
        col = mix(col, vec3(1.0, 0.995, 0.97), mouseGlow * 0.72);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compileShader = (type: number, source: string) => {
      if (!gl) return null;
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uRipple = gl.getUniformLocation(program, 'u_ripple');
    const uScroll = gl.getUniformLocation(program, 'u_scroll');

    const resizeGL = () => {
      if (!gl || !canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resizeGL();
    window.addEventListener('resize', resizeGL);

    const startTime = performance.now();
    let rippleEnergy = 0;

    const renderGL = (now: number) => {
      if (!gl || !canvas) return;
      const elapsed = prefersReduced ? 0 : (now - startTime) * 0.001;
      const ptr = pointerRef.current;

      ptr.smoothX += (ptr.nx - ptr.smoothX) * 0.06;
      ptr.smoothY += (ptr.ny - ptr.smoothY) * 0.06;
      rippleEnergy += (Math.min(ptr.speed * 0.04, 1.0) - rippleEnergy) * 0.08;
      ptr.speed *= 0.88;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, ptr.smoothX, 1.0 - ptr.smoothY);
      gl.uniform1f(uRipple, rippleEnergy);
      gl.uniform1f(uScroll, scrollYRef.current);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!prefersReduced) {
        animId = requestAnimationFrame(renderGL);
      }
    };

    animId = requestAnimationFrame(renderGL);

    return () => {
      window.removeEventListener('resize', resizeGL);
      cancelAnimationFrame(animId);
    };
  }, []);

  // 3. Floating Refractive Liquid Glass Droplets & Bokeh Layer
  useEffect(() => {
    const canvas = orbCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;

    const resizeOrbs = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeOrbs();
    window.addEventListener('resize', resizeOrbs);

    const orbCount = width < 768 ? 8 : 12;
    const moteCount = width < 768 ? 14 : 24;

    const orbs = Array.from({ length: orbCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 14 + Math.random() * 28,
      depth: 0.3 + Math.random() * 0.8,
      vy: -0.14 - Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2,
      tint:
        i % 3 === 0
          ? 'rgba(255, 168, 52, 0.22)'
          : i % 3 === 1
            ? 'rgba(163, 230, 53, 0.20)'
            : 'rgba(255, 130, 92, 0.18)',
    }));

    const motes = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.0 + Math.random() * 2.0,
      vy: -0.15 - Math.random() * 0.28,
      alpha: 0.22 + Math.random() * 0.4,
      twinkle: Math.random() * Math.PI * 2,
    }));

    let animId = 0;

    const drawOrbs = () => {
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;
      const parallaxX = (ptr.smoothX - 0.5) * 36;
      const parallaxY = (ptr.smoothY - 0.5) * 36;

      for (const mote of motes) {
        if (!prefersReduced) {
          mote.y += mote.vy;
          mote.twinkle += 0.024;
          if (mote.y < -10) {
            mote.y = height + 10;
            mote.x = Math.random() * width;
          }
        }
        const a = mote.alpha * (0.65 + 0.35 * Math.sin(mote.twinkle));
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.fill();
      }

      for (const orb of orbs) {
        if (!prefersReduced) {
          orb.y += orb.vy;
          orb.phase += 0.014;
          if (orb.y < -100) {
            orb.y = height + 100;
            orb.x = Math.random() * width;
          }
        }

        const drawX = orb.x + Math.sin(orb.phase) * 10 - parallaxX * orb.depth;
        const rawY =
          (((orb.y - scrollYRef.current * 0.14 * orb.depth) % (height + 200)) + (height + 200)) %
            (height + 200) -
          100;
        const drawY = rawY - parallaxY * orb.depth;

        const grad = ctx.createRadialGradient(
          drawX - orb.r * 0.32,
          drawY - orb.r * 0.32,
          orb.r * 0.08,
          drawX,
          drawY,
          orb.r
        );
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
        grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.22)');
        grad.addColorStop(0.82, orb.tint);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.55)');

        ctx.beginPath();
        ctx.arc(drawX, drawY, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.lineWidth = 1.1;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(drawX, drawY, orb.r * 0.76, Math.PI * 1.12, Math.PI * 1.48);
        ctx.lineWidth = Math.max(1.4, orb.r * 0.08);
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.stroke();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(drawOrbs);
      }
    };

    animId = requestAnimationFrame(drawOrbs);

    return () => {
      window.removeEventListener('resize', resizeOrbs);
      cancelAnimationFrame(animId);
    };
  }, []);

  // 4. Passive Pointer & Scroll Tracking
  useEffect(() => {
    const onMouseMove = (e: globalThis.MouseEvent) => {
      const ptr = pointerRef.current;
      const dx = e.clientX - ptr.x;
      const dy = e.clientY - ptr.y;
      ptr.speed = Math.sqrt(dx * dx + dy * dy);
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.nx = e.clientX / Math.max(window.innerWidth, 1);
      ptr.ny = e.clientY / Math.max(window.innerHeight, 1);
    };

    const onScroll = () => {
      scrollYRef.current = window.scrollY || 0;
      setIsScrolled(scrollYRef.current > 32);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Zero-Reflow GPU Specular Sheen (No hover tilt/translateY to prevent edge shaking)
  const handleGlassEnter = (e: MouseEvent<HTMLElement>) => {
    rectCacheRef.current.set(e.currentTarget, e.currentTarget.getBoundingClientRect());
  };

  const handleGlassMove = (e: MouseEvent<HTMLElement>) => {
    const card = e.currentTarget;
    const rect = rectCacheRef.current.get(card) || card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const sheen = card.firstElementChild as HTMLElement | null;
    if (sheen && sheen.classList.contains('specular-sheen')) {
      sheen.style.transform = `translate3d(${x - 170}px, ${y - 170}px, 0)`;
    }
  };

  // To-Do Actions
  const handleAddTodo = () => {
    const trimmed = newText.trim();
    if (!trimmed) return;

    const item: TodoItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      completed: false,
      pinned: false,
      priority: newPriority,
      category: newCategory,
      dueDate: newDueDate,
      createdAt: Date.now(),
    };

    setTodos((prev) => [item, ...prev]);
    setNewText('');
    setNewDueDate('');
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo))
    );
  };

  const togglePin = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, pinned: !todo.pinned } : todo))
    );
  };

  const deleteTodo = (id: string) => {
    const target = todos.find((t) => t.id === id);
    if (!target) return;

    setTodos((prev) => prev.filter((t) => t.id !== id));
    setDeletedBackup(target);

    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedBackup(null);
    }, 5000);
  };

  const handleUndoDelete = () => {
    if (!deletedBackup) return;
    setTodos((prev) => [deletedBackup, ...prev]);
    setDeletedBackup(null);
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
  };

  const startEditing = (todo: TodoItem) => {
    setEditingId(todo.id);
    setEditingText(todo.text);
  };

  const saveEdit = (id: string) => {
    const trimmed = editingText.trim();
    if (trimmed) {
      setTodos((prev) =>
        prev.map((todo) => (todo.id === id ? { ...todo, text: trimmed } : todo))
      );
    }
    setEditingId(null);
    setEditingText('');
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const filteredTodos = useMemo(() => {
    return todos
      .filter((todo) => {
        if (statusFilter === 'active' && todo.completed) return false;
        if (statusFilter === 'completed' && !todo.completed) return false;
        if (categoryFilter !== 'All' && todo.category !== categoryFilter) return false;
        if (
          searchQuery.trim() &&
          !todo.text.toLowerCase().includes(searchQuery.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return b.createdAt - a.createdAt;
      });
  }, [todos, statusFilter, categoryFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, active, rate };
  }, [todos]);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  const priorityBadgeStyle: Record<Priority, string> = {
    high: 'bg-orange-500/15 text-orange-800 border-orange-300/80',
    medium: 'bg-amber-400/20 text-amber-900 border-amber-300/80',
    low: 'bg-lime-500/15 text-lime-900 border-lime-300/80',
  };

  return (
    <div className="min-h-screen relative">
      {/* Full-Screen WebGL Sunlit Citrus Fluid Refraction Canvas */}
      <canvas ref={rippleCanvasRef} className="ripple-canvas" aria-hidden="true" />

      {/* Floating Refractive Liquid Glass Droplets & Bokeh Layer */}
      <canvas ref={orbCanvasRef} className="orb-layer" aria-hidden="true" />

      {/* Soft Vignette Overlay */}
      <div className="vignette-overlay" aria-hidden="true" />

      {/* Intro Preloader Curtain */}
      <div className={`intro-curtain ${curtainHidden ? 'is-hidden' : ''}`} aria-hidden="true">
        <div className="liquid-glass preloader-pill">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white shadow-md">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div className="preloader-count">{loadProgress}%</div>
          <div className="preloader-line">
            <div className="preloader-fill" style={{ width: `${loadProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Floating Glass Header Bar */}
      <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
        <div className="header-bar liquid-glass">
          <a href="#top" className="brand-mark">
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-sm">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span>
              Task <em>Flow</em>
            </span>
          </a>

          <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-stone-700">
            <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-white/60 border border-white/80">
              {formattedDate}
            </span>
            <span className="px-3.5 py-1 rounded-full bg-orange-500/15 text-orange-900 border border-white/80 font-semibold">
              {stats.active} Active
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="relative z-10 pt-32 pb-16 px-4 sm:px-6 max-w-4xl mx-auto">
        {/* Centerpiece Liquid Glass Prism-Wing Aura */}
        <div className="prism-aura-wrap" aria-hidden="true">
          <div className="prism-wing-card">
            <div className="prism-wing prism-wing-left" />
            <div className="prism-wing prism-wing-right" />
            <div className="prism-core-glow" />
          </div>
        </div>

        {/* Hero Heading */}
        <section className="relative z-10 text-center mb-10">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-orange-700 px-5 py-2 rounded-full liquid-glass mb-5">
            <span>Sunlit Liquid Glass Workspace</span>
          </div>

          <h1 className="serif-display text-5xl sm:text-6xl md:text-7xl font-medium tracking-tight text-stone-900 mb-3">
            {['Organize', 'your', 'day', 'with'].map((word, i) => (
              <span
                key={word}
                style={{ transitionDelay: `${i * 75}ms` }}
                className={`reveal-word mr-3 ${wordsShown ? 'is-shown' : ''}`}
              >
                {word}
              </span>
            ))}
            <span
              style={{ transitionDelay: '300ms' }}
              className={`reveal-word italic text-orange-600 ${wordsShown ? 'is-shown' : ''}`}
            >
              clarity.
            </span>
          </h1>
          <p className="text-stone-700/80 text-sm sm:text-base max-w-xl mx-auto">
            Capture tasks, set priorities, and glide through your schedule in a calm, refractive
            glass workspace.
          </p>
        </section>

        {/* Stats Row */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-7">
          {[
            { label: 'Total Tasks', value: stats.total, accent: 'text-stone-900' },
            { label: 'In Progress', value: stats.active, accent: 'text-orange-600' },
            { label: 'Completed', value: stats.completed, accent: 'text-lime-700' },
            { label: 'Completion', value: `${stats.rate}%`, accent: 'text-amber-700' },
          ].map((stat) => (
            <div
              key={stat.label}
              onMouseEnter={handleGlassEnter}
              onMouseMove={handleGlassMove}
              className="glass-panel liquid-glass p-4 sm:p-5 text-center"
            >
              <div className="specular-sheen" aria-hidden="true" />
              <div className="relative z-10">
                <div className={`serif-display text-3xl sm:text-4xl font-semibold ${stat.accent}`}>
                  {stat.value}
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-600 mt-1">
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Add Task Composer Card */}
        <section
          onMouseEnter={handleGlassEnter}
          onMouseMove={handleGlassMove}
          className="glass-panel liquid-glass p-5 sm:p-6 mb-6"
        >
          <div className="specular-sheen" aria-hidden="true" />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddTodo();
            }}
            className="relative z-10 space-y-4"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="What would you like to accomplish today?"
                className="glass-input flex-1 px-4 py-3.5 rounded-2xl text-sm sm:text-base placeholder:text-stone-500"
              />
              <button type="submit" className="btn-prism shrink-0">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Add Task</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="text-stone-600 font-medium">Priority:</span>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as Priority)}
                  className="glass-input px-3 py-1.5 rounded-full font-medium cursor-pointer"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-stone-600 font-medium">Category:</span>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as Category)}
                  className="glass-input px-3 py-1.5 rounded-full font-medium cursor-pointer"
                >
                  <option value="Work">Work</option>
                  <option value="Study">Study</option>
                  <option value="Coding">Coding</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-stone-600 font-medium">Due:</span>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="glass-input px-3 py-1.5 rounded-full font-medium cursor-pointer"
                />
              </div>
            </div>
          </form>
        </section>

        {/* Search & Filter Toolbar */}
        <section className="glass-panel liquid-glass p-4 sm:p-5 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['all', 'active', 'completed'] as FilterStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
                    statusFilter === status
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'bg-white/60 text-stone-700 hover:bg-white/90'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="glass-input px-3.5 py-1.5 rounded-full text-xs sm:text-sm w-44 sm:w-52"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="glass-input px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Work">Work</option>
                <option value="Study">Study</option>
                <option value="Coding">Coding</option>
                <option value="Personal">Personal</option>
              </select>

              {stats.completed > 0 && (
                <button
                  type="button"
                  onClick={clearCompleted}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold text-rose-700 bg-rose-500/10 hover:bg-rose-500/20 border border-white/80 transition cursor-pointer"
                >
                  Clear Done
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Task List */}
        <section className="space-y-3.5">
          {filteredTodos.length === 0 ? (
            <div className="glass-panel liquid-glass p-10 text-center">
              <p className="serif-display text-2xl text-stone-800 mb-1">No tasks found</p>
              <p className="text-sm text-stone-600">
                Add a new task above or adjust your active filters.
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <article
                key={todo.id}
                onMouseEnter={handleGlassEnter}
                onMouseMove={handleGlassMove}
                className={`glass-panel liquid-glass p-4 sm:p-5 transition-opacity ${
                  todo.completed ? 'opacity-75' : 'opacity-100'
                }`}
              >
                <div className="specular-sheen" aria-hidden="true" />
                <div className="relative z-10 flex items-start sm:items-center justify-between gap-3.5">
                  <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTodo(todo.id)}
                      aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
                      className={`mt-0.5 sm:mt-0 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition cursor-pointer ${
                        todo.completed
                          ? 'bg-gradient-to-br from-orange-500 to-amber-500 border-white text-white shadow-sm'
                          : 'bg-white/75 border-stone-300 hover:border-orange-500'
                      }`}
                    >
                      {todo.completed && (
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      {editingId === todo.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEdit(todo.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            autoFocus
                            className="glass-input flex-1 px-3 py-1.5 rounded-xl text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit(todo.id)}
                            className="px-3 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <p
                          onDoubleClick={() => startEditing(todo)}
                          className={`text-sm sm:text-base font-medium break-words cursor-pointer ${
                            todo.completed ? 'line-through text-stone-500' : 'text-stone-900'
                          }`}
                        >
                          {todo.text}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                            priorityBadgeStyle[todo.priority]
                          }`}
                        >
                          {todo.priority}
                        </span>
                        <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/75 border border-white/90 text-stone-700">
                          {todo.category}
                        </span>
                        {todo.dueDate && (
                          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-white/80 text-amber-900">
                            Due: {todo.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePin(todo.id)}
                      title={todo.pinned ? 'Unpin task' : 'Pin task'}
                      className={`p-2 rounded-full border transition cursor-pointer ${
                        todo.pinned
                          ? 'bg-amber-400/30 border-amber-400 text-amber-800'
                          : 'bg-white/60 border-white/80 text-stone-500 hover:text-amber-700'
                      }`}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill={todo.pinned ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      onClick={() => startEditing(todo)}
                      title="Edit task"
                      className="p-2 rounded-full bg-white/60 border border-white/80 text-stone-600 hover:text-orange-700 transition cursor-pointer"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteTodo(todo.id)}
                      title="Delete task"
                      className="p-2 rounded-full bg-white/60 border border-white/80 text-stone-600 hover:text-rose-600 transition cursor-pointer"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Water-Reflection Shimmer Footer */}
        <footer className="mt-20 pt-8 text-center">
          <h2 className="serif-display text-3xl sm:text-4xl font-medium text-stone-900 mb-1">
            Focus on what <em className="italic text-orange-600">matters</em> most
          </h2>
          <div className="overflow-hidden select-none pointer-events-none mb-8" aria-hidden="true">
            <div className="water-horizon" />
            <div className="reflection-text text-3xl sm:text-4xl font-medium">
              Focus on what <em className="italic text-orange-600/40">matters</em> most
            </div>
          </div>
          <p className="text-xs text-stone-600 tracking-wider">
            &copy; 2026 Omkar Bankar &bull; Crafted with Liquid Glass UI
          </p>
        </footer>
      </main>

      {/* Undo Delete Toast */}
      {deletedBackup && (
        <div className="fixed bottom-6 right-6 z-50 liquid-glass px-5 py-3.5 rounded-full flex items-center gap-4 shadow-xl">
          <span className="text-sm font-medium text-stone-800">Task deleted</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="text-xs font-bold uppercase tracking-wider text-orange-700 hover:text-orange-900 underline cursor-pointer"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
