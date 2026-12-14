import { useState, useEffect, useRef, useMemo, type MouseEvent } from 'react';

type Priority = 'low' | 'medium' | 'high';
type Category = 'Work' | 'Study' | 'Personal' | 'Ideas';
type FilterStatus = 'all' | 'active' | 'completed';

interface TaskItem {
  id: string;
  text: string;
  priority: Priority;
  category: Category;
  dueDate: string;
  completed: boolean;
  pinned: boolean;
  createdAt: number;
}

const STORAGE_KEY = 'liquid_tasks_v1';

function getInitialTasks(): TaskItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const todayStr = new Date().toISOString().split('T')[0];
      const starter: TaskItem[] = [
        {
          id: 'starter-1',
          text: 'Deploy the Liquid Glass To-Do app to GitHub & Vercel',
          priority: 'high',
          category: 'Work',
          dueDate: todayStr,
          completed: false,
          pinned: true,
          createdAt: Date.now() - 3000,
        },
        {
          id: 'starter-2',
          text: 'Review Spring Boot REST API & JPA entity mappings',
          priority: 'medium',
          category: 'Study',
          dueDate: '',
          completed: false,
          pinned: false,
          createdAt: Date.now() - 2000,
        },
        {
          id: 'starter-3',
          text: 'Take a 15-minute evening walk and hydrate',
          priority: 'low',
          category: 'Personal',
          dueDate: '',
          completed: true,
          pinned: false,
          createdAt: Date.now() - 1000,
        },
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [tasks, setTasks] = useState<TaskItem[]>(getInitialTasks);
  const [taskInput, setTaskInput] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<Priority>('medium');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Work');
  const [dueInput, setDueInput] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const [toast, setToast] = useState<{
    message: string;
    canUndo: boolean;
  } | null>(null);
  const lastDeletedRef = useRef<{ item: TaskItem; index: number } | null>(null);
  const previousClearedRef = useRef<TaskItem[] | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [curtainHidden, setCurtainHidden] = useState(false);
  const [wordsShown, setWordsShown] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const rippleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prismWingRef = useRef<HTMLDivElement | null>(null);
  const cursorRingRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  const triggerToast = (message: string, canUndo = false) => {
    setToast({ message, canUndo });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      lastDeletedRef.current = null;
      previousClearedRef.current = null;
    }, 4200);
  };

  // 1. Preloader Curtain & Staggered Hero Reveal
  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setLoadProgress(100);
      setCurtainHidden(true);
      setWordsShown(true);
      return;
    }

    let progress = 0;
    const timer = window.setInterval(() => {
      progress += Math.floor(Math.random() * 18) + 18;
      if (progress >= 100) {
        progress = 100;
        setLoadProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => {
          setCurtainHidden(true);
          setWordsShown(true);
        }, 160);
      } else {
        setLoadProgress(progress);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, []);

  // 2. Full-Screen WebGL Sunlit Citrus Liquid Fluid Shader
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

    const orbCount = width < 768 ? 9 : 15;
    const moteCount = width < 768 ? 18 : 32;

    const orbs = Array.from({ length: orbCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 14 + Math.random() * 30,
      depth: 0.3 + Math.random() * 0.8,
      vy: -0.14 - Math.random() * 0.22,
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
      vy: -0.15 - Math.random() * 0.3,
      alpha: 0.22 + Math.random() * 0.4,
      twinkle: Math.random() * Math.PI * 2,
    }));

    let animId = 0;

    const drawOrbs = () => {
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;
      const parallaxX = (ptr.smoothX - 0.5) * 40;
      const parallaxY = (ptr.smoothY - 0.5) * 40;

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

  // 4. GPU-Composited Liquid Lens Cursor, Prism Wing Parallax & Scroll Listener
  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let ringX = pointerRef.current.x;
    let ringY = pointerRef.current.y;
    let ringAnimId = 0;

    const onMouseMove = (e: globalThis.MouseEvent) => {
      const ptr = pointerRef.current;
      const dx = e.clientX - ptr.x;
      const dy = e.clientY - ptr.y;
      ptr.speed = Math.sqrt(dx * dx + dy * dy);
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.nx = e.clientX / Math.max(window.innerWidth, 1);
      ptr.ny = e.clientY / Math.max(window.innerHeight, 1);

      if (cursorDotRef.current && cursorRingRef.current && isFinePointer) {
        cursorDotRef.current.style.opacity = '1';
        cursorRingRef.current.style.opacity = '1';
        cursorDotRef.current.style.transform = `translate3d(${e.clientX - 3}px, ${e.clientY - 3}px, 0)`;
      }

      if (prismWingRef.current && !prefersReduced) {
        const tiltX = (ptr.ny - 0.5) * -14;
        const tiltY = (ptr.nx - 0.5) * 16;
        prismWingRef.current.style.transform = `rotateX(${tiltX.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg)`;
      }
    };

    const onScroll = () => {
      scrollYRef.current = window.scrollY || 0;
      setIsScrolled(scrollYRef.current > 30);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    if (isFinePointer && !prefersReduced) {
      const updateRing = () => {
        ringX += (pointerRef.current.x - ringX) * 0.16;
        ringY += (pointerRef.current.y - ringY) * 0.16;
        if (cursorRingRef.current) {
          cursorRingRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0)`;
        }
        ringAnimId = requestAnimationFrame(updateRing);
      };
      ringAnimId = requestAnimationFrame(updateRing);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(ringAnimId);
    };
  }, []);

  // Zero-Reflow GPU Specular Sheen Handlers
  const handlePanelEnter = (e: MouseEvent<HTMLElement>) => {
    rectCacheRef.current.set(e.currentTarget, e.currentTarget.getBoundingClientRect());
  };

  const handlePanelMove = (e: MouseEvent<HTMLElement>) => {
    const card = e.currentTarget;
    const rect = rectCacheRef.current.get(card) || card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const sheen = card.firstElementChild as HTMLElement | null;
    if (sheen && sheen.classList.contains('specular-sheen')) {
      sheen.style.transform = `translate3d(${x - 170}px, ${y - 170}px, 0)`;
    }
  };

  // Safe Inner 3D Tilt for Stat Cards (Outer .stat-tilt-slot never moves, preventing hover shake)
  const handleStatTiltMove = (e: MouseEvent<HTMLDivElement>) => {
    const slot = e.currentTarget;
    const rect = rectCacheRef.current.get(slot) || slot.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const inner = slot.firstElementChild as HTMLElement | null;
    if (!inner) return;

    const sheen = inner.firstElementChild as HTMLElement | null;
    if (sheen && sheen.classList.contains('specular-sheen')) {
      sheen.style.transform = `translate3d(${x - 170}px, ${y - 170}px, 0)`;
    }

    const rx = (y / rect.height - 0.5) * -8;
    const ry = (x / rect.width - 0.5) * 8;
    inner.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  };

  const handleStatTiltLeave = (e: MouseEvent<HTMLDivElement>) => {
    const inner = e.currentTarget.firstElementChild as HTMLElement | null;
    if (inner) {
      inner.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
  };

  // Task Operations
  const handleAddTask = () => {
    const text = taskInput.trim();
    if (!text) return;

    const newTask: TaskItem = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      priority: selectedPriority,
      category: selectedCategory,
      dueDate: dueInput,
      completed: false,
      pinned: false,
      createdAt: Date.now(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTaskInput('');
    setDueInput('');
    triggerToast('Task added to your flow');
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const togglePin = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t)));
  };

  const deleteTask = (id: string) => {
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return;

    lastDeletedRef.current = { item: tasks[idx], index: idx };
    previousClearedRef.current = null;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    triggerToast('Task deleted', true);
  };

  const handleClearCompleted = () => {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      triggerToast('No completed tasks to clear');
      return;
    }
    previousClearedRef.current = [...tasks];
    lastDeletedRef.current = null;
    setTasks((prev) => prev.filter((t) => !t.completed));
    triggerToast(
      `Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`,
      true
    );
  };

  const handleUndo = () => {
    if (lastDeletedRef.current) {
      const { item, index } = lastDeletedRef.current;
      setTasks((prev) => {
        const next = [...prev];
        next.splice(Math.min(index, next.length), 0, item);
        return next;
      });
      lastDeletedRef.current = null;
    } else if (previousClearedRef.current) {
      setTasks(previousClearedRef.current);
      previousClearedRef.current = null;
    }
    setToast(null);
  };

  const startEdit = (task: TaskItem) => {
    setEditingId(task.id);
    setEditingText(task.text);
  };

  const commitEdit = (id: string) => {
    const val = editingText.trim();
    if (val) {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, text: val } : t)));
      triggerToast('Task updated');
    }
    setEditingId(null);
    setEditingText('');
  };

  const formatDueDate = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    const due = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const isOverdue = due < today;
    let label = due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (due.getTime() === today.getTime()) label = 'Today';
    return { label, isOverdue };
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const remaining = total - completed;
    const pinned = tasks.filter((t) => t.pinned).length;
    const highActive = tasks.filter((t) => !t.completed && t.priority === 'high').length;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, remaining, pinned, highActive, pct };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((task) => {
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
        if (q && !task.text.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return b.createdAt - a.createdAt;
      });
  }, [tasks, statusFilter, categoryFilter, searchQuery]);

  const liveDateLabel = useMemo(() => {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  return (
    <>
      {/* Full-Screen WebGL Sunlit Citrus Fluid Refraction Shader Canvas */}
      <canvas ref={rippleCanvasRef} className="ripple-canvas" aria-hidden="true" />

      {/* Floating Refractive Liquid Glass Droplets & Caustic Bokeh Layer */}
      <canvas ref={orbCanvasRef} className="orb-layer" aria-hidden="true" />

      {/* Soft Luminous Overlay for Text Contrast */}
      <div className="vignette-overlay" aria-hidden="true" />

      {/* Intro Preloader Curtain */}
      <div className={`intro-curtain ${curtainHidden ? 'is-hidden' : ''}`} aria-hidden="true">
        <div className="liquid-glass preloader-pill">
          <svg className="preloader-star" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
          </svg>
          <div className="preloader-count">{loadProgress}%</div>
          <div className="preloader-line">
            <div className="preloader-fill" style={{ width: `${loadProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Custom Liquid Lens Cursor (Desktop Only) */}
      <div ref={cursorRingRef} className="cursor-ring" aria-hidden="true" />
      <div ref={cursorDotRef} className="cursor-dot" aria-hidden="true" />

      {/* Main Application Content */}
      <div className="page-content">
        {/* Floating iOS Liquid Glass Navigation Pill */}
        <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
          <div className="header-bar liquid-glass">
            <a href="#top" className="brand-mark">
              <svg className="brand-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6L12 0Z" />
              </svg>
              <span>
                Assign <em>Tasks</em>
              </span>
            </a>

            <div className="header-meta">
              <span className="date-badge">{liveDateLabel}</span>
              <span className="header-pill-stat">
                <span className="header-pill-dot" />
                <span>{stats.remaining} Active</span>
              </span>
            </div>
          </div>
        </header>

        <main id="top">
          {/* Hero Header with Breathing Prism-Wing Aura */}
          <section className="hero-stage">
            <div className="prism-aura-wrap" aria-hidden="true">
              <div ref={prismWingRef} className="prism-wing-card">
                <div className="prism-wing prism-wing-left" />
                <div className="prism-wing prism-wing-right" />
                <div className="prism-core-glow" />
              </div>
            </div>

            <div className="content-wrap hero-inner">
              <div className="hero-eyebrow liquid-glass">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
                </svg>
                <span>Daily Focus Workspace</span>
              </div>

              <h1 className="hero-title">
                <span
                  style={{ transitionDelay: '0ms' }}
                  className={`reveal-word mr-3 ${wordsShown ? 'is-shown' : ''}`}
                >
                  Your
                </span>
                <span
                  style={{ transitionDelay: '90ms' }}
                  className={`reveal-word mr-3 ${wordsShown ? 'is-shown' : ''}`}
                >
                  Daily
                </span>
                <span
                  style={{ transitionDelay: '180ms' }}
                  className={`reveal-word ${wordsShown ? 'is-shown' : ''}`}
                >
                  <em>Flow</em>
                </span>
              </h1>

              <p className="hero-subtitle">
                Organize priorities with calm clarity. Every task is saved automatically in your
                browser.
              </p>
            </div>
          </section>

          <div className="content-wrap">
            {/* Stats Overview Row (3 Liquid Glass Cards with Non-Shaking 3D Tilt) */}
            <section className="stats-grid" aria-label="Task Statistics">
              <div
                className="stat-tilt-slot"
                onMouseEnter={handlePanelEnter}
                onMouseMove={handleStatTiltMove}
                onMouseLeave={handleStatTiltLeave}
              >
                <div className="stat-crystal-inner liquid-glass">
                  <div className="specular-sheen" aria-hidden="true" />
                  <div className="stat-content">
                    <div className="stat-label">Total Tasks</div>
                    <div className="stat-row">
                      <span className="stat-value">{stats.total}</span>
                      <span className="stat-sub">{stats.pinned} pinned</span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="stat-tilt-slot"
                onMouseEnter={handlePanelEnter}
                onMouseMove={handleStatTiltMove}
                onMouseLeave={handleStatTiltLeave}
              >
                <div className="stat-crystal-inner liquid-glass">
                  <div className="specular-sheen" aria-hidden="true" />
                  <div className="stat-content">
                    <div className="stat-label">Completed</div>
                    <div className="stat-row">
                      <span className="stat-value">{stats.completed}</span>
                      <span className="stat-sub">{stats.pct}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${stats.pct}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="stat-tilt-slot"
                onMouseEnter={handlePanelEnter}
                onMouseMove={handleStatTiltMove}
                onMouseLeave={handleStatTiltLeave}
              >
                <div className="stat-crystal-inner liquid-glass">
                  <div className="specular-sheen" aria-hidden="true" />
                  <div className="stat-content">
                    <div className="stat-label">Focus Remaining</div>
                    <div className="stat-row">
                      <span className="stat-value">{stats.remaining}</span>
                      <span className="stat-sub">{stats.highActive} high priority</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Task Composer Panel */}
            <section
              onMouseEnter={handlePanelEnter}
              onMouseMove={handlePanelMove}
              className="glass-panel liquid-glass composer-panel"
              aria-label="Add New Task"
            >
              <div className="specular-sheen" aria-hidden="true" />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddTask();
                }}
                className="composer-inner"
              >
                <div className="composer-top-row">
                  <input
                    type="text"
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    className="glass-input"
                    placeholder="What would you like to accomplish today?"
                    autoComplete="off"
                    aria-label="New task description"
                    required
                  />
                  <button type="submit" className="btn-prism shrink-0">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    <span>Add Task</span>
                  </button>
                </div>

                <div className="composer-controls">
                  {/* Priority Pills */}
                  <div className="control-group" role="group" aria-label="Select Priority">
                    <span className="control-label">Priority</span>
                    {(['low', 'medium', 'high'] as Priority[]).map((prio) => (
                      <button
                        key={prio}
                        type="button"
                        data-priority={prio}
                        onClick={() => setSelectedPriority(prio)}
                        className={`pill-choice ${selectedPriority === prio ? 'is-selected' : ''}`}
                      >
                        {prio.charAt(0).toUpperCase() + prio.slice(1)}
                      </button>
                    ))}
                  </div>

                  {/* Category Pills */}
                  <div className="control-group" role="group" aria-label="Select Category">
                    <span className="control-label">Category</span>
                    {(['Work', 'Study', 'Personal', 'Ideas'] as Category[]).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`pill-choice ${selectedCategory === cat ? 'is-selected' : ''}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Due Date */}
                  <div className="control-group">
                    <label htmlFor="task-due" className="control-label">
                      Due
                    </label>
                    <input
                      id="task-due"
                      type="date"
                      value={dueInput}
                      onChange={(e) => setDueInput(e.target.value)}
                      className="date-input"
                    />
                  </div>
                </div>
              </form>
            </section>

            {/* Filter & Search Bar */}
            <section className="filter-bar liquid-glass" aria-label="Filter and Search Tasks">
              <div className="filter-bar-inner">
                <div className="search-wrap">
                  <svg
                    className="search-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                    placeholder="Search tasks..."
                    aria-label="Search tasks"
                  />
                </div>

                <div className="filter-pills" role="group" aria-label="Filter by Status">
                  {(['all', 'active', 'completed'] as FilterStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`filter-pill ${statusFilter === status ? 'is-active' : ''}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="category-select"
                  aria-label="Filter by Category"
                >
                  <option value="all">All Categories</option>
                  <option value="Work">Work</option>
                  <option value="Study">Study</option>
                  <option value="Personal">Personal</option>
                  <option value="Ideas">Ideas</option>
                </select>

                <button
                  type="button"
                  onClick={handleClearCompleted}
                  className="btn-glass liquid-glass"
                >
                  Clear Completed
                </button>
              </div>
            </section>

            {/* Interactive Task List */}
            <section className="task-list" aria-live="polite">
              {filteredTasks.length === 0 ? (
                <div className="empty-state liquid-glass">
                  <div className="empty-state-title">All clear in this view</div>
                  <p className="empty-state-sub">
                    Add a new task above or adjust your filters to see more items.
                  </p>
                </div>
              ) : (
                filteredTasks.map((task) => {
                  const dueInfo = formatDueDate(task.dueDate);
                  return (
                    <article
                      key={task.id}
                      onMouseEnter={handlePanelEnter}
                      onMouseMove={handlePanelMove}
                      className={`task-card liquid-glass ${task.completed ? 'is-completed' : ''} ${
                        task.pinned ? 'is-pinned' : ''
                      }`}
                    >
                      <div className="specular-sheen" aria-hidden="true" />
                      <div className="task-row">
                        {/* Circular Checkbox */}
                        <button
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          className="task-check"
                          aria-label={task.completed ? 'Mark task active' : 'Mark task completed'}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </button>

                        {/* Body */}
                        <div className="task-body">
                          {editingId === task.id ? (
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  commitEdit(task.id);
                                } else if (e.key === 'Escape') {
                                  setEditingId(null);
                                }
                              }}
                              onBlur={() => commitEdit(task.id)}
                              autoFocus
                              className="task-edit-input"
                            />
                          ) : (
                            <div
                              onDoubleClick={() => startEdit(task)}
                              title="Double-click to edit"
                              className="task-title"
                            >
                              {task.text}
                            </div>
                          )}

                          <div className="task-meta">
                            <span className="meta-chip">{task.category}</span>
                            <span className={`meta-chip priority-${task.priority}`}>
                              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}{' '}
                              Priority
                            </span>
                            {dueInfo && (
                              <span
                                className={`due-chip ${
                                  dueInfo.isOverdue && !task.completed ? 'is-overdue' : ''
                                }`}
                              >
                                {dueInfo.isOverdue && !task.completed ? 'Overdue · ' : 'Due · '}
                                {dueInfo.label}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="task-actions">
                          <button
                            type="button"
                            onClick={() => togglePin(task.id)}
                            title={task.pinned ? 'Unpin task' : 'Pin to top'}
                            aria-label={task.pinned ? 'Unpin task' : 'Pin task to top'}
                            className={`icon-btn ${task.pinned ? 'is-pinned' : ''}`}
                          >
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill={task.pinned ? 'currentColor' : 'none'}
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => startEdit(task)}
                            title="Edit task"
                            aria-label="Edit task"
                            className="icon-btn"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            title="Delete task"
                            aria-label="Delete task"
                            className="icon-btn delete-btn"
                          >
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          </div>
        </main>

        {/* Footer with Mirrored Water-Reflection Shimmer */}
        <footer className="site-footer-section">
          <div className="content-wrap">
            <h2 className="footer-headline">
              Stay clear, stay <em>focused</em>
            </h2>
            <div className="footer-reflection" aria-hidden="true">
              <div className="water-horizon" />
              <div className="reflection-text">
                Stay clear, stay <em>focused</em>
              </div>
            </div>
            <div className="copyright-line">
              <p>&copy; 2026 Omkar Bankar &bull; Liquid Tasks. Crafted with precision &amp; light.</p>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating Liquid Glass Toast Notification */}
      {toast && (
        <div className="toast-container" aria-live="polite">
          <div className="toast-item liquid-glass">
            <span>{toast.message}</span>
            {toast.canUndo && (
              <button type="button" onClick={handleUndo} className="toast-undo">
                Undo
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
