# Coordinador de Salón — TP Final

Asistente de IA para coordinar mesas y pedidos en un café, usando n8n, Groq y Supabase.

## Arquitectura

- **Model**: Supabase (Postgres) — tablas `mesas`, `pedidos`, `alertas`
- **Controller**: n8n (en Docker) — orquesta las consultas y llama a Groq
- **View**: HTML/JS — grilla de mesas + chat con el asistente

## Requisitos

- Docker y Docker Compose instalados
- Cuenta de [Supabase](https://supabase.com) (gratis)
- Cuenta de [Groq](https://console.groq.com) (gratis) con API Key

## Instalación

### 1. Clonar el repo

```bash
git clone <URL_DE_TU_REPO>
cd <carpeta_del_repo>
```

### 2. Levantar n8n

```bash
docker compose up -d
```

Esto deja n8n corriendo en `http://localhost:5678`. La primera vez te va a pedir crear un usuario owner (email + contraseña, queda local).

### 3. Base de datos

1. Creá un proyecto en Supabase.
2. Andá a **SQL Editor** y ejecutá el contenido de [`schema.sql`](./schema.sql) — crea las tablas y carga datos de prueba.
3. En **Project Settings → API**, copiá el **Project URL** y la **Publishable key**.

### 4. Importar el workflow de n8n

1. Entrá a `http://localhost:5678`.
2. **Workflows → Import from File** → seleccioná `workflow-coordinador.json` (exportado desde n8n, ver sección abajo).
3. Abrí el nodo de credenciales de Supabase y Groq, y completá con tus propias claves (no vienen incluidas en el export por seguridad).
4. Click en **Publish** para activar el webhook en modo producción.

### 5. Configurar el frontend

Abrí `salon-cafe.html` y completá, dentro del `<script>`:

```javascript
const SUPABASE_URL = "https://TU_PROYECTO.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_TU_KEY";
const N8N_WEBHOOK_URL = "http://localhost:5678/webhook/consulta-mozo";
```

Guardá y abrí el archivo en el navegador.

## Cómo exportar tu workflow de n8n (para actualizar el repo)

1. Abrí el workflow en n8n.
2. Menú de los 3 puntos (arriba a la derecha) → **Download**.
3. Guardá el archivo como `workflow-coordinador.json` en la raíz del repo.
4. Repetí para el segundo workflow (alertas) como `workflow-alertas.json`.

## Estructura del repo

```
├── docker-compose.yml       # Levanta n8n
├── schema.sql                # Tablas + datos de prueba para Supabase
├── salon-cafe.html           # Frontend
├── workflow-coordinador.json # Export del workflow principal (agregar manualmente)
├── workflow-alertas.json     # Export del workflow de alertas (agregar manualmente)
├── .env.example               # Plantilla de variables — copiar a .env
└── README.md
```

## Notas de diseño (para la defensa oral)

- Se usó **Groq** en vez de Ollama local para asegurar estabilidad en la demo, sin depender de recursos de GPU durante la presentación.
- RLS (Row Level Security) no está activado en las tablas de Supabase por simplicidad del MVP académico; en un entorno productivo real se configurarían políticas de acceso.
- El patrón de arquitectura sigue MVC: Supabase (Model), n8n (Controller), HTML (View).
