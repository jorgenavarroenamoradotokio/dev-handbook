---
id: "jenkins-06"
title: "Observabilidad"
technology: "jenkins"
category: "infrastructure"
type: "module"
module: 6
versions: []
content: "in_progress"
technical_review: "pending"
validation: "pending"
freshness: "unknown"
---

[Índice de la serie](README.md)

# Jenkins — Módulo 06: Observabilidad

> **Requisito:** Módulos 01-05 completados. Versión de referencia: Jenkins `2.568.2` LTS · Plugin Prometheus Metrics `latest verificado contra el update center antes de fijar versión` · Plugin Audit Trail y JobConfigHistory (verificar última versión estable antes de producción).

## 1. 🎯 El Gran Cuadro (The Big Picture)

Un Jenkins sin observabilidad es una caja negra: sabes que "algo falló" cuando un desarrollador se queja, no antes. La observabilidad convierte a Jenkins de un sistema reactivo (te enteras cuando ya duele) a uno proactivo (te enteras antes de que duela, y sabes exactamente por qué).

**El problema que resuelve:** sin métricas ni logs centralizados, diagnosticar "por qué el build de esta mañana tardó 3x más de lo normal" significa revisar manualmente consola por consola. Con observabilidad real, es una consulta en un dashboard.

**Analogía:** los logs y métricas son el **panel de instrumentos del avión**, no la ventanilla. Mirar por la ventanilla (revisar consola de build por build) te dice si hay tormenta ahora mismo. El panel de instrumentos (Grafana + Prometheus) te dice la tendencia de combustible, altitud y velocidad — te permite anticipar el problema antes de que sea visible a simple vista.

## 2. 🧱 Arquitectura y Componentes (Para Profesionales)

Tres pilares independientes, con propósitos distintos — no son sustitutos entre sí:

1. **Métricas (Prometheus/Grafana)**: series temporales numéricas — duración de builds, uso de CPU/RAM del controller, número de executors ocupados. Responden "¿cuánto?" y "¿cómo evoluciona?".
2. **Logs centralizados (ELK/Loki)**: texto estructurado de cada job y del sistema. Responden "¿qué pasó exactamente, con qué mensaje de error?".
3. **Audit Trail**: registro de **quién cambió qué configuración**, no de builds. Responde "¿quién modificó el RBAC el martes a las 4pm?" — crítico para compliance, no opcional en entornos regulados.

## 3. 🛠️ Implementación Paso a Paso (Hands-On)

### 3.1 Exponer métricas Prometheus vía JCasC

```yaml
# casc.d/05-observability.yaml
unclassified:
  prometheusConfiguration:
    path: "prometheus"          # expone /prometheus en vez del genérico /metrics
    collectingMetricsPeriodInSeconds: 60
```

Scrape config del lado de Prometheus:
```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'jenkins'
    metrics_path: '/prometheus'
    static_configs:
      - targets: ['jenkins-controller:8080']
```

### 3.2 Dashboard Grafana — qué métricas importan de verdad

**❌ MAL:** Dashboard con 40 paneles genéricos exportados de una plantilla comunitaria, sin relación con tus SLOs reales.
**✅ BIEN:** Un dashboard enfocado en las métricas que realmente predicen problemas:

| Métrica Prometheus | Qué te dice | Umbral de alerta razonable |
|---|---|---|
| `jenkins_executor_count_value` vs `jenkins_executor_in_use_value` | Saturación de capacidad de build | > 90% de executors ocupados sostenido > 10 min |
| `jenkins_job_duration_seconds` (por job) | Degradación de performance de un pipeline específico | Desviación > 50% respecto a la media móvil de 7 días |
| `jenkins_queue_size_value` | Builds esperando por falta de agentes disponibles | Cola sostenida > 5 builds durante > 5 min |
| `jvm_memory_used_bytes` (controller) | Riesgo de OOM del propio controller | > 85% del `-Xmx` configurado |

### 3.3 Alertas accionables (Alertmanager)

```yaml
groups:
  - name: jenkins-alerts
    rules:
      - alert: JenkinsQueueSaturada
        expr: jenkins_queue_size_value > 5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Cola de Jenkins saturada — considerar escalar agentes"
          description: "{{ $value }} builds en cola por más de 5 minutos."
```

**Regla de oro:** cada alerta debe tener una acción clara asociada. Si la respuesta a la alerta es "mirar el dashboard a ver qué pasa", la alerta está mal diseñada — debería decirte directamente qué hacer (escalar agentes, revisar el job X, etc.).

### 3.4 Audit Trail vía JCasC

```yaml
unclassified:
  auditTrailConfig:
    logBuildCause: true
    loggers:
      - log:
          log: "/var/jenkins_home/logs/audit-trail.log"
          limit: 100
          count: 10   # rotación: 10 archivos de 100MB antes de sobrescribir
```

## 4. 🚨 Errores Comunes y Buenas Prácticas (Troubleshooting)

| Síntoma | Causa raíz | Solución |
|---|---|---|
| Dashboard de Grafana bonito pero nadie lo mira hasta que hay incidente | Métricas sin alertas activas configuradas — el dashboard es pasivo | Configurar Alertmanager con umbrales reales desde el día uno, no "lo agregamos después" |
| `jenkins_queue_size_value` alto pero agentes K8s con capacidad disponible | `containerCapStr` (Módulo 02) demasiado bajo para la demanda real | Ajustar el cap tras observar métricas reales de 1-2 semanas, no un número arbitrario inicial |
| Logs de build no aparecen en ELK | Falta el shipper (Filebeat/Fluentd) apuntando al path correcto de `JENKINS_HOME/jobs/*/builds/*/log` | Verificar montaje del volumen de logs y configuración del shipper explícitamente, no asumir auto-descubrimiento |
| Audit Trail no registra cambios de RBAC | El logger de Audit Trail solo captura eventos de builds por defecto, no cambios de configuración de seguridad | Verificar explícitamente que `logBuildCause` y los loggers cubran el namespace de configuración, no solo builds |

---
**Siguiente módulo:** `Modulo-07-Integraciones-Kubernetes-y-Cloud.md` — despliegues reales a K8s desde el pipeline (Helm/Kustomize) y agentes nativos en AWS/Azure/GCP.