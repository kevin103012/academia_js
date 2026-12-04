import type { CourseMaterial } from '../types/learning'

export const passingScore = 67

export const materials: Record<string, CourseMaterial> = {
  science: {
    lessons: [
      {
        id: 'circuit-basics',
        title: 'Flujo de corriente y señal digital',
        summary: 'Identifica los nodos de un circuito cerrado y diferencia niveles lógicos alto y bajo.',
        minutes: 8,
        videoTitle: 'Simulación de compuertas digitales · SOPORTE visual',
        videoUrl: 'https://www.youtube.com/watch?v=dYfOFVdhvB4',
        reading: [
          'Un circuito eléctrico requiere un lazo cerrado entre fuente, carga y tierra para que circule corriente. En electrónica digital, esos niveles de tensión representan estados binarios: 1 lógico (encendido) y 0 lógico (apagado).',
          'Si un interruptor abre la malla, la corriente cae a cero y la salida pasa a estado bajo. Comprender esta base física evita errores comunes al cablear microcontroladores y protoboards.',
        ],
        keySteps: [
          'Verifica alimentación de 5 V y referencia común (GND).',
          'Calcula la resistencia limitadora para proteger el LED.',
          'Mide el nivel lógico a la salida de la etapa digital.',
        ],
        formulaOrCode: `// Malla LED digital 5 V
V_out = (A && B) ? 5.0 : 0.0   // Nivel lógico ALTO / BAJO
I_LED = (5.0V - 2.0V) / 330Ω   // ≈ 9.1 mA de conducción`,
        exercise: 'Activa el lazo cerrado con la compuerta AND y ambas entradas en 1 para encender el LED.',
        exercises: [{
          id: 'circuit-check-and',
          question: 'Si A vale 1 y B vale 0, ¿cuál es la salida de una compuerta AND?',
          options: ['0', '1', 'Depende del orden de las entradas'],
          correctIndex: 0,
          explanation: 'AND entrega 1 solo cuando ambas entradas están activas.',
        }],
        labKind: 'circuit',
        labGoal: 'Configura la compuerta AND con A = 1 y B = 1 para validar conducción a 4.9 V.',
        labHint: 'Con una compuerta AND, basta que una entrada valga 0 para abrir la conducción hacia el LED.',
      },
      {
        id: 'circuit-materials',
        title: 'Compuertas lógicas y conductores',
        summary: 'Aplica tablas de verdad AND/OR/NOT y compara materiales conductores y aislantes.',
        minutes: 7,
        videoTitle: 'Tablas de verdad de NAND y otras compuertas · Clases en Línea',
        videoUrl: 'https://www.youtube.com/watch?v=793BPwWgBjc',
        reading: [
          'Una compuerta AND entrega 1 únicamente cuando todas sus entradas valen 1, mientras que una compuerta OR entrega 1 si al menos una entrada está activa. Combinarlas permite construir sumadores y multiplexores.',
          'Al implementar circuitos físicos, el cobre y las pistas de PCB conducen la señal con baja resistencia, mientras que el encapsulado aislante protege contra cortocircuitos entre nodos adyacentes.',
        ],
        keySteps: [
          'Selecciona el operador lógico adecuado (AND, OR, NAND, XOR).',
          'Evalúa las 4 combinaciones binarias de la tabla de verdad.',
          'Identifica la única combinación que apaga una compuerta NAND.',
        ],
        formulaOrCode: `// Tabla lógica NAND: Q = !(A · B)
A=0, B=0 -> Q=1  |  A=0, B=1 -> Q=1
A=1, B=0 -> Q=1  |  A=1, B=1 -> Q=0`,
        exercise: 'Configura la compuerta NAND en el simulador y comprueba qué combinación apaga la salida.',
        exercises: [{
          id: 'circuit-check-nand',
          question: '¿Con qué entradas entrega 0 una compuerta NAND?',
          options: ['A = 0, B = 0', 'A = 1, B = 0', 'A = 1, B = 1'],
          correctIndex: 2,
          explanation: 'NAND invierte AND. AND vale 1 cuando las dos entradas valen 1.',
        }],
        labKind: 'circuit',
        labGoal: 'Selecciona NAND con A = 1 y B = 1 para comprobar que la salida cae a 0.',
        labHint: 'NAND invierte la salida de AND: cuando ambas entradas están en alto (1, 1), la salida pasa a 0.',
      },
      {
        id: 'circuit-evidence',
        title: 'Verificación y telemetría de nodos',
        summary: 'Registra mediciones de voltaje y contraste lógico para validar el prototipo.',
        minutes: 9,
        videoTitle: 'Comprobación de la salida XOR en el simulador · SOPORTE visual',
        videoUrl: 'https://www.youtube.com/watch?v=dYfOFVdhvB4',
        reading: [
          'Antes de energizar un diseño, formula una hipótesis sobre el voltaje esperado en cada nodo de prueba. Luego contrasta la medición real con un multímetro o simulador lógico.',
          'Cuando un LED no enciende, revisa polaridad, resistencia de protección y continuidad a tierra antes de reemplazar componentes.',
        ],
        keySteps: [
          'Contrasta el voltaje medido frente a la tabla de verdad esperada.',
          'Aísla fallas por etapas: fuente → compuerta → resistencia → carga.',
          'Valida un detector de desigualdad usando compuerta XOR.',
        ],
        formulaOrCode: `// Comparador binario XOR: Q = A ⊕ B
Q = (A !== B) ? 1 : 0   // Activa alerta cuando las señales difieren`,
        exercise: 'Simula una condición de discrepancia entre A y B con la compuerta XOR.',
        exercises: [{
          id: 'circuit-check-xor',
          question: '¿Qué condición enciende la salida del detector XOR?',
          options: ['Dos entradas iguales', 'Dos entradas distintas', 'Solo dos entradas en 0'],
          correctIndex: 1,
          explanation: 'La salida XOR indica que los dos valores son diferentes.',
        }],
        labKind: 'circuit',
        labGoal: 'Selecciona XOR con entradas distintas (ej. A = 1, B = 0) para disparar la señal de control.',
        labHint: 'XOR entrega 1 lógico exclusivamente cuando A y B tienen estados opuestos.',
      },
    ],
    questions: [
      { prompt: '¿Qué condición necesita un circuito básico para que circule corriente?', options: ['Un interruptor abierto', 'Un camino cerrado entre fuente y tierra', 'Un cable aislante en serie'], answer: 1, explanation: 'La corriente requiere continuidad eléctrica en un lazo cerrado.' },
      { prompt: '¿Cuándo entrega 1 una compuerta AND de dos entradas?', options: ['Cuando ambas entradas son 1', 'Cuando ambas entradas son 0', 'Cuando solo una entrada es 1'], answer: 0, explanation: 'La operación lógica AND exige que todas sus entradas estén en estado alto.' },
      { prompt: '¿Qué dato corresponde a una verificación empírica en laboratorio?', options: ['Suponer que la fuente funciona', 'Registrar 4.9 V medidos en el nodo de salida', 'Cambiar el LED sin medir'], answer: 1, explanation: 'La verificación se basa en una medición registrada durante la prueba.' },
    ],
  },
  math: {
    lessons: [
      {
        id: 'proportion-ratio',
        title: 'Matrices, vectores y dimensiones',
        summary: 'Representa sistemas de datos e imágenes mediante arreglos matriciales y operaciones lineales.',
        minutes: 7,
        videoTitle: 'Transformaciones lineales y matrices · Fundamentos visuales',
        videoUrl: 'https://www.youtube.com/watch?v=kYB8IZa5AuE',
        videoDuration: '10:58',
        reading: [
          'Una matriz de tamaño m × n organiza datos en m filas y n columnas. En ingeniería de sistemas se usa desde gráficos 3D hasta pesos de capas en redes neuronales.',
          'Para multiplicar una matriz A (m × k) por B (k × n), el número de columnas de A debe coincidir con el número de filas de B, produciendo una matriz resultante m × n.',
        ],
        keySteps: [
          'Verifica compatibilidad de dimensiones internas (k == k).',
          'Calcula el determinante det(A) para saber si la matriz es invertible.',
          'Inspecciona el vector resultante en el laboratorio matricial.',
        ],
        formulaOrCode: `A = [ 2  1 ]   x = [ x₁ ]   b = [  5 ]
    [ 4  3 ]       [ x₂ ]       [ 11 ]
det(A) = (2·3) - (1·4) = 2 ≠ 0  => solución única`,
        exercise: 'Usa el laboratorio de la derecha para reducir parcialmente el sistema y comprobar el rango completo.',
        labKind: 'matrix',
        labGoal: 'Lleva el sistema aumentado [2 1 | 5; 4 3 | 11] a la forma identidad reducida.',
        labHint: 'Primero elimina el coeficiente 4 debajo del pivote (R2 ← R2 - 2·R1), luego normaliza y limpia hacia arriba.',
      },
      {
        id: 'proportion-unit',
        title: 'Eliminación de Gauss-Jordan y rango',
        summary: 'Escala y reduce sistemas lineales por filas para determinar unicidad de soluciones.',
        minutes: 8,
        videoTitle: 'Sistemas lineales, matrices inversas y espacio columna',
        videoUrl: 'https://www.youtube.com/watch?v=kYB8IZa5AuE',
        videoDuration: '10:58',
        reading: [
          'Las operaciones elementales por filas (intercambiar filas, multiplicar por un escalar no nulo y sumar múltiplos de otra fila) preservan el conjunto solución del sistema.',
          'Al llevar la matriz aumentada a su forma escalonada reducida identificas los pivotes. La cantidad de pivotes define el rango de la matriz y revela si el sistema es compatible determinado, indeterminado o incompatible.',
        ],
        keySteps: [
          'Elimina las entradas debajo del pivote 1 con R2 ← R2 - 2·R1.',
          'Escala la fila del pivote a 1 (R1 ← R1 / 2).',
          'Limpia sobre el segundo pivote (R1 ← R1 - 0.5·R2) para leer [x₁, x₂].',
        ],
        formulaOrCode: `[ 2  1 |  5 ]  ──(R2 ← R2 - 2·R1)──▶  [ 2  1 | 5 ]
[ 4  3 | 11 ]                        [ 0  1 | 1 ]
Resultado escalonado:  x₁ = 2,  x₂ = 1  (Rango = 2)`,
        exercise: 'Ejecuta los 3 pasos elementales de Gauss-Jordan en el laboratorio matricial hasta obtener I₂.',
        labKind: 'matrix',
        labGoal: 'Completa la matriz identidad [[1, 0 | 2], [0, 1 | 1]] aplicando las operaciones por fila.',
        labHint: 'Aplica las tres operaciones en orden de arriba hacia abajo: eliminación inferior, normalización y eliminación superior.',
      },
      {
        id: 'proportion-check',
        title: 'Transformaciones lineales y autovalores',
        summary: 'Interpreta cómo una matriz rota o escala vectores y cuándo mantiene su dirección.',
        minutes: 7,
        videoTitle: 'Autovectores y autovalores · Interpretación geométrica',
        videoUrl: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
        videoDuration: '17:15',
        reading: [
          'Una transformación lineal T(v) = A·v mapea vectores preservando sumas y escalamientos. Los autovectores son direcciones especiales que solo se estiran o invierten por un factor escalar λ (autovalor).',
          'En análisis de datos y machine learning, los autovalores permiten reducir dimensiones (PCA) y analizar la estabilidad de iteraciones matriciales.',
        ],
        keySteps: [
          'Resuelve la ecuación característica det(A - λI) = 0.',
          'Verifica que los pivotes de una matriz diagonal determinan sus autovalores.',
          'Valida la invertibilidad y solución en el panel interactivo.',
        ],
        formulaOrCode: `A · v = λ · v   ⟺   (A - λI) · v = 0
Ejemplo: si A es invertible (det ≠ 0), rango(A) = n y λᵢ ≠ 0`,
        exercise: 'Verifica que el sistema del laboratorio tiene rango 2 y solución única mediante reducción completa.',
        labKind: 'matrix',
        labGoal: 'Obtén rango = 2 y forma escalonada reducida en el laboratorio matricial.',
        labHint: 'Cuando el determinante es distinto de cero, ninguna fila se anula durante Gauss-Jordan.',
      },
    ],
    questions: [
      { prompt: 'Si A es de tamaño 3 × 4 y B de tamaño 4 × 2, ¿qué dimensión tiene A · B?', options: ['4 × 4', '3 × 2', 'No se pueden multiplicar'], answer: 1, explanation: 'Coinciden las dimensiones internas (4) y el producto hereda 3 filas y 2 columnas.' },
      { prompt: '¿Qué indica el rango de una matriz escalonada?', options: ['El número de filas nulas', 'La cantidad de pivotes no nulos o filas linealmente independientes', 'La suma de la diagonal'], answer: 1, explanation: 'Cada pivote corresponde a una dirección linealmente independiente.' },
      { prompt: '¿Qué cumple un autovector v respecto a la matriz A y su autovalor λ?', options: ['A · v = λ · v', 'A + v = λ', 'det(A) = 0 siempre'], answer: 0, explanation: 'Al aplicar A, el autovector conserva su dirección multiplicado por el escalar λ.' },
    ],
  },
  language: {
    lessons: [
      {
        id: 'reading-main-idea',
        title: 'Arquitectura modular y separación de capas',
        summary: 'Divide la aplicación en tipos, servicios, hooks y vistas para desacoplar UI y datos.',
        minutes: 6,
        videoTitle: 'Arquitectura desacoplada de módulos y servicios TypeScript',
        videoUrl: 'https://www.youtube.com/watch?v=GC-KD7XpG5w',
        videoDuration: '02:32',
        reading: [
          'Un componente de interfaz no debería conocer detalles de fetch, tokens o localStorage. Al encapsular la persistencia detrás de interfaces en services/, podés cambiar mocks locales por una API REST sin reescribir páginas.',
          'Separar carpetas por responsabilidad (types, data, services, context, hooks, features) acelera el mantenimiento en equipo y evita archivos monolíticos difíciles de probar.',
        ],
        keySteps: [
          'Define contratos de dominio puros dentro de src/types/.',
          'Encapsula HTTP y localStorage detrás de adaptadores en src/services/.',
          'Consume el estado desde src/hooks/ o src/context/ dentro de features/.',
        ],
        formulaOrCode: `// Contrato desacoplado (src/services/auth/authService.ts)
export interface AuthService {
  signIn(email: string, password: string): Promise<DemoUser>
  signOut(): Promise<void>
}`,
        exercise: 'Asigna la responsabilidad correcta a cada capa en el validador interactivo y ejecuta las pruebas.',
        labKind: 'architecture',
        labGoal: 'Mapea correctamente types/, services/ y hooks/ y corre la suite de contratos.',
        labHint: 'La capa services/ es la única autorizada para hablar con fetch o localStorage.',
      },
      {
        id: 'reading-evidence',
        title: 'Contratos tipados y manejo de estado',
        summary: 'Usa TypeScript estricto y contextos reactivos para sincronizar flujos de usuario.',
        minutes: 8,
        videoTitle: 'Contratos tipados y manejo limpio de servicios en React y TS',
        videoUrl: 'https://www.youtube.com/watch?v=GC-KD7XpG5w',
        videoDuration: '02:32',
        reading: [
          'Definir tipos explícitos para entidades de dominio y respuestas HTTP detecta inconsistencias en tiempo de compilación antes de llegar a producción.',
          'Un wrapper HTTP centralizado (como apiClient) estandariza headers JSON, credenciales y errores ApiError en toda la plataforma.',
        ],
        keySteps: [
          'Activa strict y verbatimModuleSyntax en tsconfig.json.',
          'Centraliza cabeceras y manejo de status HTTP en apiClient.',
          'Valida la separación entre contratos, adaptadores y hooks.',
        ],
        formulaOrCode: `export async function getCourse(id: string): Promise<Course> {
  return apiClient.get<Course>(\`/courses/\${encodeURIComponent(id)}\`)
}`,
        exercise: 'Valida el contrato de capas en el panel derecho y ejecuta los tests de integración mock.',
        labKind: 'architecture',
        labGoal: 'Ejecuta la suite de arquitectura verificando 0 fugas entre UI y persistencia.',
        labHint: 'Los hooks exponen estado y acciones reactivas; nunca construyen queries SQL ni leen storage directo.',
      },
      {
        id: 'reading-discussion',
        title: 'Integración progresiva de APIs y rutas',
        summary: 'Configura variables de entorno y rutas protegidas para migrar módulo por módulo.',
        minutes: 7,
        videoTitle: 'Adaptadores HTTP, PostgreSQL y migración progresiva',
        videoUrl: 'https://www.youtube.com/watch?v=n2Fluyr3lbc',
        videoDuration: '02:36',
        reading: [
          'Usar banderas de entorno como VITE_API_URL permite alternar limpiamente entre adaptadores locales y endpoints reales módulo por módulo.',
          'Las rutas protegidas en el frontend mejoran la experiencia de navegación, pero la autorización definitiva siempre debe validarse en el backend.',
        ],
        keySteps: [
          'Mantén env.useMocks como conmutador por servicio.',
          'Protege las vistas privadas con ProtectedRoute y validación de rol.',
          'Re-valida permisos en el backend por cada endpoint REST.',
        ],
        formulaOrCode: `export const aiService: AiService =
  env.useMocks ? localAiService : httpAiService`,
        exercise: 'Confirma el mapa de responsabilidades de arquitectura limpia y corre la verificación.',
        labKind: 'architecture',
        labGoal: 'Valida las 3 capas del módulo para habilitar la migración al backend REST.',
        labHint: 'types/ define modelos puros, services/ implementa I/O, y hooks/ conecta con React.',
      },
    ],
    questions: [
      { prompt: '¿Qué ventaja clave aporta dividir puertos y adaptadores en arquitectura limpia?', options: ['Acoplar SQL dentro del JSX', 'Cambiar almacenamiento local por API REST sin reescribir la UI', 'Ocultar errores de compilación'], answer: 1, explanation: 'La inversión de dependencias desacopla la lógica de interfaz de la infraestructura.' },
      { prompt: '¿Qué ventaja aporta TypeScript estricto con contratos compartidos en types/?', options: ['Detecta desajustes de propiedades antes de ejecutar en navegador', 'Elimina la necesidad de pruebas', 'Convierte CSS en JavaScript'], answer: 0, explanation: 'El chequeo estático valida modelos de dominio entre servicios y UI.' },
      { prompt: '¿Dónde debe aplicarse la validación de permisos de forma definitiva?', options: ['Solo ocultando botones en React', 'En el backend para cada endpoint y recurso', 'En el título del documento HTML'], answer: 1, explanation: 'El backend es la frontera de seguridad real; el frontend solo refleja estado y UX.' },
    ],
  },
  fpga: {
    lessons: [
      {
        id: 'fpga-entity',
        title: 'Entidades, puertos y lógica combinacional VHDL',
        summary: 'Define entradas std_logic y síntesis concurrente en tarjetas FPGA.',
        minutes: 8,
        videoTitle: 'Entidades y lógica combinacional digital · Simulación visual',
        videoUrl: 'https://www.youtube.com/watch?v=dYfOFVdhvB4',
        videoDuration: '06:30',
        reading: [
          'En VHDL, una entidad declara los pines físicos (std_logic) hacia LEDs o pulsadores, mientras que la arquitectura describe el circuito combinacional concurrente.',
          'Al sintetizar sobre FPGA, las expresiones booleanas como Q <= A AND B se mapean directamente en tablas de consulta (LUTs).',
        ],
        keySteps: [
          'Declara pines de entrada y salida en la entidad VHDL.',
          'Describe asignaciones concurrentes en la arquitectura.',
          'Verifica el estado lógico con entradas A=1 y B=1 en el simulador.',
        ],
        formulaOrCode: `entity and_gate is
  port (A, B : in std_logic; Q : out std_logic);
end entity;
Q <= A and B;`,
        exercise: 'Valida la compuerta AND combinacional en el simulador lógico de la derecha.',
        labKind: 'circuit',
        labGoal: 'Activa AND con A = 1 y B = 1 para comprobar síntesis de nivel alto.',
        labHint: 'Una compuerta AND solo sintetiza salida 1 cuando ambos pines de entrada reciben tensión alta.',
      },
      {
        id: 'fpga-nand',
        title: 'Universalidad NAND y reducción de LUTs',
        summary: 'Construye inversores y sumadores mínimos usando compuertas NAND.',
        minutes: 7,
        videoTitle: 'Tablas de verdad y compuerta universal NAND · Clases en Línea',
        videoUrl: 'https://www.youtube.com/watch?v=793BPwWgBjc',
        videoDuration: '05:45',
        reading: [
          'Las compuertas NAND permiten construir cualquier función lógica booleana con menos transistores CMOS.',
          'En diseños embebidos, reducir niveles lógicos disminuye el retardo de propagación entre flip-flops.',
        ],
        keySteps: [
          'Evalúa el complemento lógico de la multiplicación binaria.',
          'Comprueba cuándo se apaga la salida NAND.',
        ],
        formulaOrCode: `Q <= not (A and B);  -- Retardo típico ~1.8 ns en LUT4`,
        exercise: 'Comprueba la condición de apagado de NAND en el simulador.',
        labKind: 'circuit',
        labGoal: 'Selecciona NAND con A = 1 y B = 1 para validar salida en 0.',
        labHint: 'Cambia la compuerta a NAND y asegúrate de tener ambas entradas en 1.',
      },
    ],
    questions: [
      { prompt: '¿En qué bloque de hardware FPGA se mapean las funciones booleanas?', options: ['Look-Up Tables (LUTs)', 'Discos NVMe', 'Servidores DNS'], answer: 0, explanation: 'Las LUTs almacenan las tablas de verdad configurables en el tejido FPGA.' },
      { prompt: '¿Qué salida entrega Q <= not (A and B) cuando A=1 y B=1?', options: ['1 lógico', '0 lógico', 'Alta impedancia'], answer: 1, explanation: 'NAND niega el resultado alto de AND, entregando 0.' },
    ],
  },
  calculus: {
    lessons: [
      {
        id: 'calc-grad',
        title: 'Gradientes, jacobianos y descenso iterativo',
        summary: 'Calcula derivadas parciales para minimizar funciones de pérdida en modelos de IA.',
        minutes: 9,
        videoTitle: 'Descenso por gradiente y optimización multivariable',
        videoUrl: 'https://www.youtube.com/watch?v=IHZwWFHWa-w',
        videoDuration: '21:00',
        reading: [
          'El vector gradiente apunta en la dirección de máximo crecimiento de f(x, y). Al multiplicar por -η (learning rate), descendemos hacia el mínimo de error.',
          'En redes neuronales y regresión lineal normalizada, resolver sistemas por eliminación gaussiana complementa la optimización iterativa.',
        ],
        keySteps: [
          'Plantea las condiciones de optimalidad ∇f(x) = 0 como sistema lineal.',
          'Resuelve el sistema resultante por reducción de Gauss-Jordan.',
        ],
        formulaOrCode: `∇L(w) = [ ∂L/∂w₁, ∂L/∂w₂ ]ᵀ = 0
w_next = w - η · ∇L(w)   (η = learning rate)`,
        exercise: 'Resuelve el sistema lineal de optimalidad [2 1 | 5; 4 3 | 11] en el laboratorio matricial.',
        labKind: 'matrix',
        labGoal: 'Reduce el sistema a I₂ para obtener el punto crítico [x₁=2, x₂=1].',
        labHint: 'Aplica R₂ ← R₂ - 2·R₁, luego normaliza R₁ y limpia hacia arriba.',
      },
      {
        id: 'calc-jacobian',
        title: 'Matrices jacobianas y multiplicadores de Lagrange',
        summary: 'Evalúa restricciones de optimización y puntos silla en múltiples variables.',
        minutes: 9,
        videoTitle: 'Jacobianos y curvatura local',
        videoUrl: 'https://www.youtube.com/watch?v=IHZwWFHWa-w',
        videoDuration: '14:20',
        reading: [
          'La matriz jacobiana recopila todas las derivadas parciales de primer orden de una función vectorial.',
        ],
        exercise: 'Analiza el sistema lineal en el panel.',
        labKind: 'matrix',
        labGoal: 'Completa la reducción del sistema para comprobar independencia lineal.',
        labHint: 'Reduce filas hasta dejar la matriz identidad.',
      },
    ],
    questions: [
      { prompt: '¿Hacia dónde apunta el negativo del gradiente (-∇f)?', options: ['Dirección de máximo descenso local', 'Dirección ortogonal fija al eje X', 'Siempre hacia infinito'], answer: 0, explanation: 'Por eso el descenso de gradiente actualiza los pesos restando η·∇L.' },
    ],
  },
  nestjs: {
    lessons: [
      {
        id: 'nest-hex',
        title: 'Puertos, casos de uso y adaptadores PostgreSQL en NestJS',
        summary: 'Organiza módulos NestJS con inyección de dependencias sobre interfaces puras.',
        minutes: 8,
        videoTitle: 'NestJS y arquitectura hexagonal en microservicios TypeScript',
        videoUrl: 'https://www.youtube.com/watch?v=GC-KD7XpG5w',
        videoDuration: '02:32',
        reading: [
          'En Arquitectura Hexagonal con NestJS, los casos de uso dependen de tokens de interfaz (puertos) y nunca de implementaciones directas de TypeORM o Prisma.',
          'Esto permite ejecutar pruebas unitarias en milisegundos con repositorios en memoria y conectar PostgreSQL en producción.',
        ],
        keySteps: [
          'Define entidades y puertos en domain/ sin decoradores HTTP.',
          'Implementa repositorios e integraciones externas en infrastructure/.',
          'Conecta controladores e inyección de dependencias desde el módulo.',
        ],
        formulaOrCode: `@Injectable()
export class EnrollCourseUseCase {
  constructor(@Inject(COURSE_REPO) private readonly repo: CourseRepository) {}
}`,
        exercise: 'Valida las responsabilidades de capas en el validador de arquitectura.',
        labKind: 'architecture',
        labGoal: 'Alinea contratos, servicios I/O y capa reactiva sin fugas.',
        labHint: 'Asegúrate de mantener contratos puros en types/ y el acceso a datos en services/.',
      },
      {
        id: 'nest-events',
        title: 'Colas de eventos, CQRS e idempotencia',
        summary: 'Desacopla comandos asíncronos entre microservicios con reintentos seguros.',
        minutes: 9,
        videoTitle: 'Mensajería asíncrona entre servicios',
        videoUrl: 'https://www.youtube.com/watch?v=GC-KD7XpG5w',
        videoDuration: '06:10',
        reading: [
          'Un consumidor idempotente procesa eventos duplicados sin corromper saldos ni registros.',
        ],
        exercise: 'Verifica la separación entre adaptadores y contratos.',
        labKind: 'architecture',
        labGoal: 'Valida las 3 capas antes de conectar el broker.',
        labHint: 'Mantén los adaptadores de cola dentro de services/.',
      },
    ],
    questions: [
      { prompt: '¿Qué logra inyectar un puerto en lugar de un repositorio TypeORM concreto?', options: ['Desacoplar lógica de negocio de la base de datos', 'Duplicar consultas SQL', 'Eliminar el tipado'], answer: 0, explanation: 'Permite intercambiar adaptadores y testear casos de uso aislados.' },
    ],
  },
  'algorithms-cpp': {
    lessons: [
      {
        id: 'alg-big-o',
        title: 'Grafos, Dijkstra y análisis asintótico en C++',
        summary: 'Modela listas de adyacencia con std::priority_queue en O((V + E) log V).',
        minutes: 9,
        videoTitle: 'Clase 1: Listas de adyacencia y min-heap en Dijkstra',
        videoUrl: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
        videoDuration: '06:40',
        reading: [
          'Representar grafos dispersos mediante vector<vector<pair<int,int>>> reduce la memoria de O(V²) a O(V + E).',
          'Con un min-heap (std::priority_queue), el algoritmo de Dijkstra encuentra caminos mínimos sin pesos negativos en tiempo cuasi-lineal.',
        ],
        sublessons: [
          {
            id: 'alg-sub-1',
            title: '1.1 Representación dispersa vs. matriz',
            content: 'Para grafos con E ≪ V², una lista de adyacencia evita recorrer filas vacías durante la relajación.',
          },
          {
            id: 'alg-sub-2',
            title: '1.2 Invariante de relajación greedy',
            content: 'Cada arista solo se relaja cuando d[u] + w < d[v], garantizando optimalidad con pesos no negativos.',
          },
        ],
        keySteps: [
          'Inicializa distancias en INF y origen en 0.',
          'Relaja aristas salientes manteniendo invariante de menor costo.',
          'Verifica separación modular en el laboratorio de contratos.',
        ],
        formulaOrCode: `priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
// Complejidad: O((V + E) log V)`,
        exercise: 'Comprueba la separación limpia entre modelos, algoritmos/servicios y estado.',
        exercises: [
          {
            id: 'alg-ex-1',
            question: '¿Cuál es la complejidad temporal de Dijkstra usando lista de adyacencia y binary min-heap?',
            options: ['O(V²)', 'O((V + E) log V)', 'O(V · E)'],
            correctIndex: 1,
            explanation: 'Cada vértice entra y sale del heap O(log V) veces y cada arista se inspecciona una vez.',
          },
        ],
        labKind: 'architecture',
        labGoal: 'Valida la separación de responsabilidades antes de pasar al reto de grafos.',
        labHint: 'Mantén estructuras de datos puras separadas de la capa de I/O.',
      },
    ],
    questions: [
      { prompt: '¿Qué estructura optimiza la extracción del siguiente nodo mínimo en Dijkstra?', options: ['Pila LIFO simple', 'Min-Heap / priority_queue', 'Lista enlazada sin ordenar'], answer: 1, explanation: 'Un min-heap extrae el vértice mínimo en O(log V).' },
    ],
  },
  'comp-prog-live': {
    lessons: [
      {
        id: 'cp-backtracking',
        title: 'Patrones de backtracking, poda alfa-beta y dos punteros',
        summary: 'Optimiza búsquedas exhaustivas y ventanas deslizantes en rondas cronometradas en vivo.',
        minutes: 90,
        videoTitle: 'Sesión sincrónica: Poda y dos punteros',
        videoUrl: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
        reading: [
          'En problemas de entrevista técnica, identificar invariantes de monotonicidad permite bajar de O(n²) a O(n) con dos punteros.',
        ],
        exercise: 'Verifica la separación entre modelos de grafo y estado en React.',
        labKind: 'architecture',
        labGoal: 'Confirma separación modular para el juez cronometrado.',
        labHint: 'Separa contratos en types/ y lógica en services/.',
      },
      {
        id: 'cp-graphs',
        title: 'Grafos dirigidos, orden topológico y detección de ciclos',
        summary: 'Resuelve dependencias DAG mediante algoritmo de Kahn y simulación en vivo con el docente.',
        minutes: 90,
        videoTitle: 'Sesión sincrónica: Orden topológico y BFS',
        videoUrl: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
        reading: [
          'El algoritmo de Kahn mantiene grados de entrada y una cola FIFO para resolver prerequisitos en O(V + E).',
        ],
        exercise: 'Completa la comprobación de capas antes de la sesión práctica.',
        labKind: 'architecture',
        labGoal: 'Valida las 3 capas del simulador.',
        labHint: 'Los hooks consumen servicios; nunca acceden directo a storage.',
      },
    ],
    questions: [
      { prompt: '¿Cuál es la complejidad del algoritmo de Kahn usando cola y lista de adyacencia?', options: ['O(V + E)', 'O(V³)', 'O(2^V)'], answer: 0, explanation: 'Cada vértice y cada arista se procesan exactamente una vez.' },
    ],
  },
  'redes-cyber': {
    lessons: [
      {
        id: 'net-vlsm',
        title: 'Subredes VLSM, enrutamiento y reglas nftables',
        summary: 'Calcula máscaras de longitud variable y segmenta tráfico en servidores Linux.',
        minutes: 10,
        videoTitle: 'Clase 1: Diseño de subredes VLSM y firewall stateless/stateful',
        videoUrl: 'https://www.youtube.com/watch?v=dYfOFVdhvB4',
        videoDuration: '08:15',
        reading: [
          'El direccionamiento VLSM optimiza el uso de bloques IPv4 asignando prefijos /26, /27 o /30 según la cantidad exacta de hosts por segmento de red.',
          'En Linux moderno, nftables reemplaza a iptables unificando IPv4/IPv6 y aplicando políticas default-drop en la cadena input.',
        ],
        sublessons: [
          {
            id: 'net-sub-1',
            title: '1.1 Cálculo de máscara mínima (2^h - 2)',
            content: 'Para 28 hosts útiles necesitas al menos 5 bits de host (30 utilizables → prefijo /27).',
          },
          {
            id: 'net-sub-2',
            title: '1.2 Tabla inet filter en nftables',
            content: 'Acepta primero tráfico established/related y limita el acceso SSH por subred administrativa.',
          },
        ],
        keySteps: [
          'Ordena los segmentos de mayor a menor demanda de hosts.',
          'Asigna dirección de red, rango útil y broadcast sin solapamientos.',
          'Aplica reglas mínimas de exposición de puertos en el servicio.',
        ],
        formulaOrCode: `table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    tcp dport 22 ip saddr 10.20.0.0/27 accept
  }
}`,
        exercise: 'Verifica el acoplamiento limpio de políticas de red e I/O en el panel de arquitectura.',
        exercises: [
          {
            id: 'net-ex-1',
            question: '¿Qué prefijo CIDR ofrece exactamente 30 direcciones IP útiles para hosts?',
            options: ['/26 (62 útiles)', '/27 (30 útiles)', '/28 (14 útiles)'],
            correctIndex: 1,
            explanation: 'Un /27 deja 5 bits de host: 2^5 - 2 = 30 direcciones asignables.',
          },
        ],
        labKind: 'architecture',
        labGoal: 'Alinea contratos de configuración, capa de servicios de red y UI reactiva.',
        labHint: 'Separa la validación de reglas en services/ antes de exponer estado.',
      },
      {
        id: 'net-wireshark',
        title: 'Inspección de paquetes TCP/TLS y endurecimiento SSH',
        summary: 'Diagnostica handshakes en Wireshark y refuerza servidores Linux con llaves Ed25519.',
        minutes: 9,
        videoTitle: 'Diagnóstico TCP y hardening Linux',
        videoUrl: 'https://www.youtube.com/watch?v=dYfOFVdhvB4',
        videoDuration: '07:40',
        reading: [
          'Capturar trazas TCP revela retransmisiones, resets y cuellos de latencia sin modificar la aplicación.',
        ],
        exercise: 'Valida la separación de capas.',
        labKind: 'architecture',
        labGoal: 'Confirma separación modular de políticas e interfaces.',
        labHint: 'Mantén las reglas de seguridad aisladas en services/.',
      },
    ],
    questions: [
      { prompt: '¿Por qué ordenamos los bloques de mayor a menor en VLSM?', options: ['Por estética del documento', 'Para evitar fragmentación y solapamiento de rangos IP', 'Porque TCP lo exige en capa 4'], answer: 1, explanation: 'Asignar primero las subredes más grandes respeta los límites binarios naturales.' },
    ],
  },
  'sql-cloud': {
    lessons: [
      {
        id: 'sql-rls',
        title: 'Índices PostgreSQL, transacciones ACID y políticas RLS',
        summary: 'Protege datos multi-inquilino desde el motor relacional y acelera consultas.',
        minutes: 9,
        videoTitle: 'Clase 1: Row Level Security (RLS) y planes EXPLAIN ANALYZE',
        videoUrl: 'https://www.youtube.com/watch?v=n2Fluyr3lbc',
        videoDuration: '07:50',
        reading: [
          'Row Level Security en PostgreSQL evalúa políticas por cada fila directamente en el motor de base de datos, impidiendo fugas entre estudiantes o docentes aunque cambie el cliente.',
          'Combinar llaves foráneas indexadas (B-Tree) con EXPLAIN ANALYZE evita sequential scans costosos cuando las tablas crecen.',
        ],
        sublessons: [
          {
            id: 'sql-sub-1',
            title: '1.1 Índices en llaves foráneas',
            content: 'PostgreSQL crea índice para PRIMARY KEY y UNIQUE, pero las columnas FOREIGN KEY requieren CREATE INDEX explícito.',
          },
          {
            id: 'sql-sub-2',
            title: '1.2 Políticas USING vs WITH CHECK',
            content: 'USING filtra lecturas y borrados; WITH CHECK valida nuevas filas insertadas o actualizadas.',
          },
        ],
        keySteps: [
          'Habilita RLS en cada tabla pública expuesta por Data API.',
          'Indexa columnas usadas en políticas y JOINs frecuentes.',
          'Verifica desacoplamiento del cliente Supabase en src/services/.',
        ],
        formulaOrCode: `CREATE INDEX idx_submissions_activity ON public.activity_submissions(activity_id);
ALTER TABLE public.activity_submissions ENABLE ROW LEVEL SECURITY;`,
        exercise: 'Valida la separación de capas entre contratos SQL, servicios Supabase y UI.',
        exercises: [
          {
            id: 'sql-ex-1',
            question: '¿Qué cláusula de una política RLS valida los datos al ejecutar INSERT o UPDATE?',
            options: ['USING', 'WITH CHECK', 'ORDER BY'],
            correctIndex: 1,
            explanation: 'WITH CHECK verifica que la fila resultante cumpla la regla antes de confirmar escritura.',
          },
        ],
        labKind: 'architecture',
        labGoal: 'Confirma el aislamiento de consultas PostgreSQL dentro de services/.',
        labHint: 'Las vistas React solo invocan métodos del servicio, nunca queries directas.',
      },
    ],
    questions: [
      { prompt: '¿Qué índice crea PostgreSQL automáticamente sin declaración manual?', options: ['Para todas las FOREIGN KEY', 'Para PRIMARY KEY y constraints UNIQUE', 'Para todas las columnas TEXT'], answer: 1, explanation: 'Las llaves foráneas deben indexarse manualmente para optimizar JOINs.' },
    ],
  },
}

export const orientationMaterial: CourseMaterial = {
  lessons: [
    {
      id: 'orientation-plan',
      title: 'Configura tu entorno técnico',
      summary: 'Prepara repositorio, dependencias y objetivos verificables para el módulo.',
      minutes: 5,
      videoTitle: 'Arquitectura modular y entorno técnico del campus',
      videoUrl: 'https://www.youtube.com/watch?v=GC-KD7XpG5w',
      videoDuration: '02:32',
      reading: [
        'Esta guía inicial acompaña a los cursos técnicos nuevos mientras se carga el temario extendido. Empieza revisando requisitos de entorno, versiones de runtime y criterios de evaluación.',
        'Define un entregable concreto por semana, como un módulo tipado, una simulación lógica o una demostración matricial.',
      ],
      keySteps: [
        'Aísla tipos, servicios y hooks antes de escribir componentes.',
        'Ejecuta la suite de validación en el entorno interactivo.',
      ],
      formulaOrCode: `npm install && npm run build  // Verifica tsc --noEmit + Vite bundle`,
      exercise: 'Valida la arquitectura base en el panel interactivo de la derecha.',
      labKind: 'architecture',
      labGoal: 'Asigna las 3 capas del entorno y corre la verificación.',
      labHint: 'types/ modela entidades, services/ habla con I/O y hooks/ conecta con UI.',
    },
    {
      id: 'orientation-reflect',
      title: 'Documenta pruebas y hallazgos',
      summary: 'Registra casos de prueba, errores encontrados y la solución aplicada.',
      minutes: 5,
      videoTitle: 'Trazabilidad de pruebas y verificación en laboratorio',
      videoUrl: 'https://www.youtube.com/watch?v=n2Fluyr3lbc',
      videoDuration: '02:36',
      reading: [
        'Comparar la salida obtenida frente a la esperada permite aislar fallos de lógica, de configuración o de datos.',
        'Cuando consultes al tutor o al docente, comparte el error exacto, el código o cálculo probado y qué resultado esperabas.',
      ],
      keySteps: [
        'Registra entrada, salida esperada y traza observada.',
        'Confirma que la compilación y las pruebas pasan tras el cambio.',
      ],
      formulaOrCode: `expect(actualOutput).toEqual(expectedOutput)`,
      exercise: 'Completa la comprobación de capas y observa la consola de resultados.',
      labKind: 'architecture',
      labGoal: 'Ejecuta la validación del entorno para registrar el caso verificado.',
      labHint: 'Usa las selecciones de cada capa para completar las 3 aserciones.',
    },
  ],
  questions: [
    { prompt: '¿Qué define mejor una meta técnica verificable?', options: ['Leer rápido la documentación', 'Implementar y probar un caso concreto con salida esperada', 'Evitar hacer pruebas'], answer: 1, explanation: 'Una prueba concreta permite verificar si el resultado cumple la especificación.' },
    { prompt: '¿Qué información ayuda más al pedir soporte técnico?', options: ['Solo decir que no funciona', 'Indicar qué probaste, el error exacto y el resultado esperado', 'Omitir el contexto del módulo'], answer: 1, explanation: 'El contexto y la traza permiten diagnosticar la causa raíz.' },
    { prompt: '¿Cómo validas un cambio en un módulo?', options: ['Asumiendo que compila sin probar', 'Ejecutando compilación, tipos y pruebas del flujo afectado', 'Borrando el historial'], answer: 1, explanation: 'Compilación, tipado y prueba funcional confirman la integridad del cambio.' },
  ],
}
