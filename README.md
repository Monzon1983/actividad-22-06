# Desafíos Contemporáneos en el Desarrollo de Software: LLD y Patrones aplicados

Este repositorio contiene la resolución práctica y arquitectónica de los desafíos de Diseño de Bajo Nivel (LLD) planteados para la actividad del 22-06-2026. Cada componente fue estructurado aplicando principios SOLID y patrones de diseño específicos para garantizar la escalabilidad, atomicidad y tolerancia a fallos.

## 🛠️ Tecnologías y Enfoque de Desarrollo
* **Lenguaje:** JavaScript (Node.js v24)
* **Metodología:** Diseño de Bajo Nivel (LLD) y Programación Orientada a Objetos (POO) pura.
* **Declaración de Autoría:** La lógica de negocio, las restricciones arquitectónicas y el control de invariantes fueron definidos y supervisados por mí. Utilicé Inteligencia Artificial como asistente técnico para la generación de plantillas de código, refactorización de estructuras legadas y optimización de la sintaxis.

---

## 🏗️ Desafíos Implementados

### 1. Refactorización de Sistemas Legados (Kata "Gilded Rose")
* **Patrones utilizados:** *Strategy* y *Simple Factory*.
* **Resolución:** Se aisló el código condicional monolítico en estrategias polimórficas independientes que heredan de una clase base. Se incorporó el nuevo requerimiento `Conjured` bajo el Principio de Abierto/Cerrado (OCP) sin modificar el motor principal.

### 2. Control Transicional (Máquina Expendedora)
* **Patrón utilizado:** *State*.
* **Resolución:** Sistema impulsado por su estado (*State-driven*). Cada fase (Idle, HasMoney, Dispense) encapsula sus operaciones legales, bloqueando mediante excepciones cualquier intento de fraude o transición inválida en el ciclo de vida.

### 3. Modelado Espacial (Sistema de Estacionamiento)
* **Patrón utilizado:** *Facade*.
* **Resolución:** La clase `ParkingLot` actúa como fachada operacional. Para mitigar cuellos de botella en picos de demanda, la búsqueda de lugares compatibles se optimizó a tiempo constante $O(1)$ mediante pools de datos segregados por tamaño de vehículo.

### 4. Sistemas Distribuidos (Uber/Cab Booking)
* **Patrón utilizado:** *Observer*.
* **Resolución:** Control de telemetría asíncrona en tiempo real. Los pasajeros actúan como observadores que se suscriben al flujo de coordenadas GPS del conductor asignado. Al finalizar el viaje (`COMPLETED`), el canal se purga de forma segura (`unsubscribe`).

### 5. Arquitectura Inteligente (Orquestación Multiagente de IA)
* **Patrones utilizados:** *Chain of Responsibility* (Handoff) y *Command*.
* **Resolución:** Simulación de un clúster cognitivo donde un agente inicial deriva solicitudes mediante *Handoff*. El uso de herramientas críticas del sistema está blindado por un guardarraíl determinista (*Command*) que intercepta queries destructivas y escala el flujo a un operador humano (*Human-in-the-Loop*).

---

## 🚀 Ejecución de las Pruebas

Cada desafío incluye un script de simulación con datos de prueba operacionales. Para correrlos, ejecutá en la terminal:

```bash
# Probar Desafío 1
node gilded_rose.js

# Probar Desafío 2
node vending_machine.js

# Probar Desafío 3
node parking_lot.js

# Probar Desafío 4
node ride_sharing.js

# Probar Desafío 5
node agent_orchestrator.js